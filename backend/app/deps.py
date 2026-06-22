"""
deps.py
=======

FastAPI Dependencies für die Authelia-Header-basierte Authentifizierung.

Da Authelia als Reverse-Proxy-Guard eingesetzt wird, enthält jede Anfrage,
die das Backend erreicht, bereits verifizierte HTTP-Header von Authelia.
Wir müssen kein Token validieren - wir lesen nur die Header aus.

Authelia-Header, die nach erfolgreicher Authentifizierung gesetzt werden:
  Remote-User   → Benutzername (z.B. "thomas")
  Remote-Name   → Vollständiger Name (z.B. "Thomas Collisi")
  Remote-Email  → E-Mail-Adresse
  Remote-Groups → Kommagetrennte Gruppen (z.B. "admins,users")

Sicherheitshinweis:
  Diese Dependency vertraut den Headern bedingungslos. Das ist sicher,
  WEIL der Backend-Port nicht direkt von außen erreichbar ist (Docker
  `expose` statt `ports`). Caddy/Authelia setzen die Header und
  überschreiben dabei jeden gleichnamigen Client-Header.
"""

from fastapi import Request, HTTPException, status
from app.schemas import AutheliaUser


def get_current_user(request: Request) -> AutheliaUser:
    """
    Liest den aktuell eingeloggten User aus den Authelia-Headern.

    FastAPI ruft diese Dependency automatisch auf, wenn eine Route
    `current_user: AutheliaUser = Depends(get_current_user)` definiert.

    Ist der Remote-User-Header leer, wurde die Anfrage nicht durch
    Authelia authentifiziert - wir lehnen sie mit 401 ab.
    In Produktionsbetrieb hinter Caddy+Authelia sollte das nie passieren,
    ist aber eine sinnvolle Absicherung für direkte Aufrufe in der
    Entwicklung (z.B. wenn man das Backend direkt aufruft ohne Proxy).
    """
    username = request.headers.get("Remote-User", "").strip()

    if not username:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=(
                "Kein authentifizierter Benutzer gefunden. "
                "Stelle sicher, dass die Anfrage über Caddy+Authelia läuft."
            ),
        )

    return AutheliaUser(
        username=username,
        name=request.headers.get("Remote-Name", username),
        email=request.headers.get("Remote-Email", ""),
        groups=[
            g.strip()
            for g in request.headers.get("Remote-Groups", "").split(",")
            if g.strip()
        ],
    )
