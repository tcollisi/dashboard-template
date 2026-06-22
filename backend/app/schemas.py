"""
schemas.py
==========

Pydantic-Schemas definieren, wie Daten AUSSEHEN, wenn sie über die API
rein- oder rausgehen (JSON <-> Python-Objekte). Sie sind bewusst getrennt
von den SQLAlchemy-Modellen in models.py.

Warum trennen wir Schemas (schemas.py) von Datenbank-Modellen (models.py)?
-------------------------------------------------------------------------
Das Datenbank-Modell `User` enthält z.B. `hashed_password`. Das darf NIEMALS
über die API nach außen gegeben werden! Mit eigenen "Response-Schemas"
legen wir explizit fest, welche Felder der Client zu sehen bekommt.

Außerdem brauchen wir für unterschiedliche Situationen unterschiedliche
Formen derselben Daten:
- Beim Registrieren (UserCreate) braucht man ein Klartext-Passwort.
- Beim Anzeigen (UserOut) NIEMALS ein Passwort, dafür aber die generierte ID.

FastAPI nutzt diese Schemas automatisch für:
1. Validierung eingehender Daten (z.B. "ist email wirklich eine gültige Mail-Adresse?")
2. Automatische OpenAPI-Dokumentation (sichtbar unter /docs)
3. Serialisierung der Antwort (Python-Objekt -> JSON)
"""

from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict, Field


# ---------------------------------------------------------------------------
# User-Schemas
# ---------------------------------------------------------------------------

class UserCreate(BaseModel):
    """
    Erwartete Daten bei der Registrierung eines neuen Users (POST /auth/register).

    `EmailStr` validiert automatisch, dass die Eingabe wie eine echte
    E-Mail-Adresse aussieht (z.B. "name@beispiel.de"), ohne dass wir
    selbst einen Regex schreiben müssen.
    """

    email: EmailStr
    password: str = Field(
        min_length=8,
        description="Mindestens 8 Zeichen. Wird serverseitig gehasht, nie im Klartext gespeichert.",
    )
    full_name: str | None = None  # "| None" bedeutet: dieses Feld ist optional


class UserLogin(BaseModel):
    """Erwartete Daten beim Login (POST /auth/login)."""

    email: EmailStr
    password: str


class UserOut(BaseModel):
    """
    Daten, die wir über einen User nach AUSSEN geben (z.B. als Antwort auf
    GET /users/me). Bewusst OHNE hashed_password!
    """

    id: str
    email: EmailStr
    full_name: str | None = None
    is_active: bool
    created_at: datetime

    # `model_config` mit from_attributes=True erlaubt es, dieses Schema
    # direkt aus einem SQLAlchemy-Modell-Objekt zu erzeugen, z.B.:
    #   UserOut.model_validate(db_user)
    # Ohne dieses Flag müsste man die Felder manuell einzeln kopieren.
    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Auth / Token-Schemas
# ---------------------------------------------------------------------------

class Token(BaseModel):
    """
    Antwort nach erfolgreichem Login: ein JWT-Access-Token, das der Client
    bei zukünftigen Anfragen im Header mitschickt:
        Authorization: Bearer <access_token>
    """

    access_token: str
    token_type: str = "bearer"  # Standard-Konvention für JWT-basierte APIs


class TokenPayload(BaseModel):
    """
    Repräsentiert die Daten, die WIR INNERHALB des JWT-Tokens speichern
    (der sogenannte "Payload"). Wird beim Erstellen und beim Entschlüsseln/
    Validieren des Tokens in auth.py verwendet.

    `sub` ("subject") ist die Standard-JWT-Konvention für "wer ist das Token
    eigentlich für" - bei uns die User-ID.
    """

    sub: str  # User-ID
    exp: int  # Ablaufzeitpunkt (Unix-Timestamp), wird automatisch von jose geprüft
