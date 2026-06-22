"""
schemas.py
==========

Pydantic-Schemas für Request/Response-Validierung.

Mit Authelia als Auth-Layer entfallen die User-Registrierungs- und
Login-Schemas. Übrig bleibt:
  - AutheliaUser: repräsentiert den eingeloggten User aus den Authelia-Headern
  - Weitere Schemas für eigene Dashboard-Daten (hier als Beispiel)
"""

from pydantic import BaseModel, ConfigDict


class AutheliaUser(BaseModel):
    """
    Repräsentiert den durch Authelia authentifizierten User.

    Wird von der Dependency get_current_user() (deps.py) aus den
    HTTP-Headern befüllt, die Authelia nach erfolgreicher Authentifizierung
    setzt. Dieses Objekt wird dann in geschützten Routen als Parameter
    injiziert:

        @router.get("/me")
        def read_me(user: AutheliaUser = Depends(get_current_user)):
            return user
    """

    username: str        # Remote-User Header: z.B. "thomas"
    name: str            # Remote-Name Header: z.B. "Thomas Collisi"
    email: str           # Remote-Email Header
    groups: list[str]    # Remote-Groups Header, als Liste geparst

    model_config = ConfigDict(from_attributes=True)

    def is_in_group(self, group: str) -> bool:
        """
        Hilfsmethode: Prüft ob der User einer bestimmten Gruppe angehört.

        Verwendung in einer Route:
            if not current_user.is_in_group("admins"):
                raise HTTPException(status_code=403, detail="Nur für Admins")
        """
        return group in self.groups
