"""
routers/auth.py
================

Endpunkte rund um Registrierung und Login.

Verfügbare Routen:
- POST /auth/register  -> Neuen User anlegen
- POST /auth/login     -> Einloggen, liefert JWT-Token zurück
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import UserCreate, UserOut, UserLogin, Token
from app.auth import hash_password, verify_password, create_access_token

# `prefix` wird vor JEDE Route in dieser Datei gehängt, z.B. wird aus
# @router.post("/register") automatisch POST /auth/register.
# `tags` gruppiert die Routen in der automatischen API-Dokumentation (/docs).
router = APIRouter(prefix="/auth", tags=["Authentifizierung"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)) -> User:
    """
    Registriert einen neuen Benutzer.

    Ablauf:
    1. Prüfen, ob die E-Mail-Adresse bereits vergeben ist.
    2. Passwort hashen (NIEMALS im Klartext speichern!).
    3. Neuen User in der Datenbank anlegen.

    `response_model=UserOut` sorgt dafür, dass FastAPI die Antwort
    automatisch auf die in UserOut definierten Felder beschränkt - selbst
    wenn wir aus Versehen das komplette User-Objekt (inkl. Passwort-Hash)
    zurückgeben würden, würde dieses Feld NICHT in der JSON-Antwort landen.
    Das ist eine wichtige Sicherheitsnetz-Funktion von Pydantic-Response-Models.
    """
    # Schritt 1: Existiert die E-Mail bereits?
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Diese E-Mail-Adresse ist bereits registriert.",
        )

    # Schritt 2 & 3: Passwort hashen und User-Objekt erstellen.
    new_user = User(
        email=user_in.email,
        hashed_password=hash_password(user_in.password),
        full_name=user_in.full_name,
    )

    # `db.add()` markiert das Objekt zum Speichern, ist aber noch nicht
    # in der Datenbank. `db.commit()` schreibt die Änderung tatsächlich
    # dauerhaft in die Datenbank-Datei.
    db.add(new_user)
    db.commit()

    # `db.refresh()` lädt das Objekt nach dem Commit neu aus der DB,
    # damit z.B. die automatisch generierte ID und created_at korrekt
    # befüllt im new_user-Objekt stehen (statt nur die Werte, die wir
    # selbst vor dem Speichern gesetzt haben).
    db.refresh(new_user)

    return new_user


@router.post("/login", response_model=Token)
def login(credentials: UserLogin, db: Session = Depends(get_db)) -> Token:
    """
    Loggt einen User ein und gibt bei Erfolg ein JWT-Access-Token zurück.

    Wir geben absichtlich eine GENERISCHE Fehlermeldung zurück, egal ob
    die E-Mail nicht existiert ODER das Passwort falsch ist. Würden wir
    unterscheiden ("E-Mail nicht gefunden" vs. "Passwort falsch"), könnte
    ein Angreifer damit systematisch herausfinden, welche E-Mail-Adressen
    überhaupt registriert sind (sogenanntes "User Enumeration"-Risiko).
    """
    user = db.query(User).filter(User.email == credentials.email).first()

    # Wichtig: Wir prüfen `user is None` UND das Passwort in derselben
    # if-Bedingung, damit bei nicht existierender E-Mail kein Sonderfall
    # entsteht, der z.B. zeitlich messbar schneller antwortet (Timing-Angriff).
    if user is None or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-Mail oder Passwort ist falsch.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Dieser Account wurde deaktiviert.",
        )

    access_token = create_access_token(user_id=user.id)
    return Token(access_token=access_token)
