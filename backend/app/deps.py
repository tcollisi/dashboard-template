"""
deps.py
=======

"Dependencies" sind FastAPI's Mechanismus, um wiederverwendbare Logik
(z.B. "hole die aktuelle DB-Session" oder "prüfe, wer eingeloggt ist")
in Routen einzuhängen, ohne sie in jeder einzelnen Route neu zu schreiben.

Wie benutzt man eine Dependency?
------------------------------------
In einer Route schreibt man z.B.:

    @router.get("/me")
    def read_me(current_user: User = Depends(get_current_user)):
        return current_user

FastAPI ruft dann automatisch get_current_user() auf, BEVOR der eigentliche
Routen-Code läuft, und reicht das Ergebnis als Parameter rein. Schlägt die
Dependency fehl (z.B. ungültiges Token), wird die Route gar nicht erst
aufgerufen - stattdessen direkt der Fehler (z.B. 401) zurückgegeben.

Das hält den Code in den eigentlichen Routen schlank und DRY (Don't Repeat
Yourself), weil Auth-Logik nicht in jeder Route einzeln dupliziert wird.
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth import decode_access_token
from app.models import User

# --- OAuth2PasswordBearer ---
# Dies ist ein "Helfer", der FastAPI sagt: "Erwarte einen Bearer-Token im
# Authorization-Header". `tokenUrl` zeigt auf unseren Login-Endpoint und
# wird NUR für die automatische /docs-Oberfläche genutzt (damit man dort
# direkt einen "Authorize"-Button zum Einloggen sieht) - hat aber sonst
# keine funktionale Auswirkung auf unsere eigene Login-Logik.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """
    Ermittelt den aktuell eingeloggten User anhand des mitgeschickten JWT-Tokens.

    Ablauf:
    1. FastAPI extrahiert automatisch den Token aus dem
       "Authorization: Bearer <token>"-Header (dank oauth2_scheme).
    2. Wir validieren das Token und holen die enthaltene User-ID.
    3. Wir laden den zugehörigen User aus der Datenbank.
    4. Existiert kein gültiger User dazu, lehnen wir die Anfrage mit
       401 Unauthorized ab.

    Diese Funktion wird als Dependency in JEDER geschützten Route verwendet,
    z.B.: `current_user: User = Depends(get_current_user)`
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Konnte Anmeldedaten nicht validieren",
        # Dieser Header ist Teil des OAuth2-Standards und sagt dem Client,
        # WIE er sich authentifizieren soll - hilfreich für Debugging-Tools.
        headers={"WWW-Authenticate": "Bearer"},
    )

    user_id = decode_access_token(token)
    if user_id is None:
        # Token ist abgelaufen, manipuliert, oder generell ungültig.
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        # Token war zwar technisch gültig, aber der User existiert nicht
        # mehr (z.B. wurde der Account zwischenzeitlich gelöscht).
        raise credentials_exception

    if not user.is_active:
        # User-Account wurde deaktiviert/gesperrt.
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Dieser Account wurde deaktiviert",
        )

    return user
