"""
routers/users.py
=================

Beispiel für eine GESCHÜTZTE Route, die nur mit gültigem JWT-Token
aufgerufen werden kann. Dient als Vorlage für eigene geschützte Endpunkte.

Verfügbare Routen:
- GET /users/me -> Gibt die Daten des aktuell eingeloggten Users zurück
"""

from fastapi import APIRouter, Depends

from app.deps import get_current_user
from app.models import User
from app.schemas import UserOut

router = APIRouter(prefix="/users", tags=["Benutzer"])


@router.get("/me", response_model=UserOut)
def read_current_user(current_user: User = Depends(get_current_user)) -> User:
    """
    Gibt die Profildaten des aktuell eingeloggten Users zurück.

    Das Wichtige hier ist `Depends(get_current_user)`: Diese eine Zeile
    sorgt dafür, dass FastAPI VOR Ausführung dieser Funktion automatisch:
    1. Den "Authorization: Bearer <token>"-Header aus der Anfrage liest
    2. Das Token validiert
    3. Den zugehörigen User aus der Datenbank lädt
    4. Bei jedem Fehler (kein Token, ungültiges Token, User existiert
       nicht mehr) automatisch mit 401/403 antwortet, OHNE dass wir
       hier in der Route selbst irgendeine Prüfung schreiben müssen.

    Das ist das Muster, das du für JEDE eigene Route verwendest, die nur
    eingeloggte Nutzer aufrufen dürfen - einfach denselben Parameter
    `current_user: User = Depends(get_current_user)` hinzufügen.
    """
    return current_user
