"""
routers/users.py
=================

Endpunkt, der die Authelia-User-Daten an das Frontend weitergibt.

GET /users/me → Gibt zurück, wer laut Authelia-Headern eingeloggt ist.

Das Frontend ruft diesen Endpunkt beim Start auf, um den aktuellen
User anzuzeigen (Name in der Navigationsleiste etc.).
"""

from fastapi import APIRouter, Depends

from app.deps import get_current_user
from app.schemas import AutheliaUser

router = APIRouter(prefix="/users", tags=["Benutzer"])


@router.get("/me", response_model=AutheliaUser)
def read_current_user(current_user: AutheliaUser = Depends(get_current_user)) -> AutheliaUser:
    """
    Gibt die User-Daten des aktuell eingeloggten Benutzers zurück.

    Die Daten stammen aus den Authelia-Headern (Remote-User, Remote-Name,
    Remote-Email, Remote-Groups), die Caddy+Authelia bei jeder Anfrage setzen.

    Beispiel-Antwort:
        {
            "username": "thomas",
            "name": "Thomas Collisi",
            "email": "thomas@collisi.com",
            "groups": ["admins", "users"]
        }

    Das Frontend nutzt diesen Endpoint beim App-Start, um zu wissen
    wer eingeloggt ist - kein eigenes Token-Management nötig.
    """
    return current_user
