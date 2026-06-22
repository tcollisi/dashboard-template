"""
auth.py
=======

Alles rund um Authentifizierung: Passwörter sicher hashen/prüfen, sowie
JWT-Tokens erstellen und validieren.

Was ist ein JWT (JSON Web Token) und warum nutzen wir es?
-------------------------------------------------------------
Ein JWT ist eine kompakte, signierte Zeichenkette, die Informationen
("Claims") enthält - bei uns: welcher User ist eingeloggt und bis wann
gilt das Token. Der Trick: das Token ist mit unserem `secret_key` digital
signiert. Das bedeutet:

- Der Server kann mit dem secret_key prüfen, ob das Token wirklich von IHM
  ausgestellt wurde (und nicht gefälscht ist).
- Der Server muss sich NICHT merken, welche Tokens gerade "gültig" sind
  (kein Session-Speicher nötig) - das macht JWTs gut horizontal skalierbar.
- Der Client (Frontend) speichert das Token (z.B. im Local Storage) und
  schickt es bei jeder Anfrage im Header mit:
      Authorization: Bearer <token>

Ablauf im Überblick:
1. User loggt sich mit Email+Passwort ein (POST /auth/login)
2. Server prüft Passwort, erstellt bei Erfolg ein JWT mit create_access_token()
3. Client speichert das Token und schickt es bei jeder weiteren Anfrage mit
4. Server validiert das Token bei jeder geschützten Route über deps.py
"""

from datetime import datetime, timedelta, timezone

from jose import jwt, JWTError
from passlib.context import CryptContext

from app.config import settings

# --- Password Hashing Setup ---
# Wir nutzen bcrypt, einen bewährten, langsamen (absichtlich!) Hash-Algorithmus
# speziell für Passwörter. "Langsam" ist hier ein Feature: Es macht
# Brute-Force-Angriffe (massenhaftes Ausprobieren von Passwörtern) unpraktikabel,
# selbst wenn ein Angreifer die Datenbank mit den Hashes erbeutet.
#
# NIEMALS eigene Hash-Algorithmen schreiben oder schnelle Hashes wie MD5/SHA256
# für Passwörter nutzen - diese sind für Passwort-Sicherheit ungeeignet!
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain_password: str) -> str:
    """
    Erzeugt aus einem Klartext-Passwort einen sicheren Hash zum Speichern.

    Wichtig: Der Hash enthält automatisch einen zufälligen "Salt"
    (Zufallswert), d.h. zwei User mit demselben Passwort bekommen trotzdem
    unterschiedliche Hashes. Das verhindert sogenannte Rainbow-Table-Angriffe.
    """
    return pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Prüft, ob ein eingegebenes Klartext-Passwort zum gespeicherten Hash passt.

    Wird beim Login verwendet: Wir können den Hash nicht "entschlüsseln",
    aber wir können prüfen, ob ein neu gehashtes Eingabe-Passwort zum
    gespeicherten Hash passt.
    """
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(user_id: str) -> str:
    """
    Erstellt ein neues JWT-Access-Token für einen User.

    Args:
        user_id: Die eindeutige ID des Users, für den das Token gilt.

    Returns:
        Das fertig signierte JWT als String, z.B.:
        "eyJhbGciOiJIUzI1NiIs..."
    """
    # Ablaufzeitpunkt berechnen: aktuelle UTC-Zeit + konfigurierte Gültigkeitsdauer
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.access_token_expire_minutes
    )

    # "Claims" = die Daten, die im Token gespeichert werden.
    # "sub" (subject) ist JWT-Standard-Konvention für die User-ID.
    # "exp" (expiration) wird von der jose-Bibliothek automatisch geprüft -
    # abgelaufene Tokens werden bei der Validierung automatisch abgelehnt.
    to_encode = {"sub": user_id, "exp": expire}

    # Signiert die Claims mit unserem geheimen Schlüssel. Jeder, der den
    # secret_key NICHT kennt, kann zwar den Inhalt des Tokens lesen
    # (JWTs sind nur signiert, nicht verschlüsselt!), aber keine gültige
    # neue Signatur erzeugen - Fälschungen werden also erkannt.
    encoded_jwt = jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)
    return encoded_jwt


def decode_access_token(token: str) -> str | None:
    """
    Prüft ein JWT-Token auf Gültigkeit und gibt bei Erfolg die User-ID zurück.

    Gibt None zurück, wenn:
    - die Signatur ungültig ist (Token wurde manipuliert oder gefälscht)
    - das Token abgelaufen ist
    - das Token generell nicht dem erwarteten Format entspricht

    Diese Funktion wird von deps.py (get_current_user) genutzt, um bei
    jeder geschützten Anfrage zu prüfen, wer der Absender ist.
    """
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        user_id: str | None = payload.get("sub")
        return user_id
    except JWTError:
        # JWTError deckt u.a. abgelaufene Tokens und ungültige Signaturen ab.
        # Wir geben hier bewusst None zurück statt die Exception weiterzureichen,
        # damit der Aufrufer (deps.py) einheitlich entscheiden kann, wie er
        # mit "kein gültiges Token" umgeht (z.B. 401 Unauthorized werfen).
        return None
