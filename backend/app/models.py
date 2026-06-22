"""
models.py
=========

Hier definieren wir die Datenbank-Tabellen als Python-Klassen (ORM = Object
Relational Mapping). Jede Klasse, die von `Base` erbt, wird automatisch zu
einer echten Tabelle in der SQLite-Datenbank.

Warum ORM statt rohes SQL?
-----------------------------
- Wir schreiben Python statt SQL-Strings -> weniger Tippfehler, IDE-Autovervollständigung.
- SQLAlchemy übernimmt automatisch das Escaping von Werten -> Schutz vor SQL-Injection.
- Beziehungen zwischen Tabellen (z.B. "ein User hat viele Items") lassen sich
  elegant als Python-Objekte navigieren, statt manuelle JOINs zu schreiben.

Dieses Rumpf-Projekt enthält nur das Modell `User` als Beispiel.
Eigene Tabellen (z.B. für dein Dashboard-Daten) fügst du nach demselben
Muster hinzu: neue Klasse hier definieren, die von Base erbt.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, String, Boolean, DateTime
from app.database import Base


def _generate_uuid() -> str:
    """
    Erzeugt eine zufällige, eindeutige ID (UUID4) als String.

    Warum UUID statt einer einfachen hochzählenden Zahl (1, 2, 3, ...)?
    - UUIDs lassen sich nicht erraten (Sicherheit: niemand kann einfach
      durch IDs "durchprobieren" und fremde Datensätze finden).
    - Praktisch, falls man später mal Daten zwischen mehreren Datenbanken
      zusammenführen möchte - es gibt keine Kollisionen.
    """
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    """
    Gibt die aktuelle Zeit in UTC zurück.

    Warum UTC und nicht lokale Zeit?
    Server können in unterschiedlichen Zeitzonen laufen. Wenn wir konsequent
    in UTC speichern, sind Zeitstempel immer eindeutig vergleichbar. Die
    Umrechnung in die Zeitzone des Nutzers passiert dann erst im Frontend.
    """
    return datetime.now(timezone.utc)


class User(Base):
    """
    Repräsentiert einen registrierten Benutzer der Anwendung.

    Tabellenname in der Datenbank: "users" (siehe __tablename__ unten).
    """

    __tablename__ = "users"

    # --- Primärschlüssel ---
    # `primary_key=True` markiert dies als eindeutigen Identifikator der Zeile.
    # `default=_generate_uuid` ruft die Funktion automatisch auf, wenn ein
    # neuer User erstellt wird, ohne dass wir die ID manuell vergeben müssen.
    id = Column(String, primary_key=True, default=_generate_uuid)

    # --- Login-Daten ---
    # `unique=True` sorgt dafür, dass die Datenbank selbst verhindert, dass
    # zwei User dieselbe E-Mail-Adresse haben (zusätzlicher Schutz, auch wenn
    # wir das im Code in auth.py bereits prüfen).
    # `index=True` beschleunigt Suchanfragen nach E-Mail (z.B. beim Login),
    # da die Datenbank dafür einen Suchindex anlegt statt jede Zeile zu durchsuchen.
    email = Column(String, unique=True, index=True, nullable=False)

    # WICHTIG: Hier wird NIEMALS das Klartext-Passwort gespeichert!
    # Stattdessen speichern wir einen "Hash" - eine Einwegfunktion, die aus
    # dem Passwort eine Zeichenkette erzeugt, aus der man das Original NICHT
    # zurückrechnen kann. Die Erzeugung passiert in auth.py (hash_password).
    hashed_password = Column(String, nullable=False)

    # --- Zusatzinformationen ---
    full_name = Column(String, nullable=True)  # Optional, kann leer (NULL) sein

    # Erlaubt es, Nutzer zu sperren ohne sie zu löschen (z.B. bei Missbrauch).
    is_active = Column(Boolean, default=True, nullable=False)

    # --- Zeitstempel ---
    # `default=_utcnow` setzt den Wert automatisch beim Erstellen der Zeile.
    created_at = Column(DateTime, default=_utcnow, nullable=False)

    def __repr__(self) -> str:
        """
        Definiert, wie ein User-Objekt in Debug-Ausgaben/Logs dargestellt wird.
        Hilfreich beim Debuggen, z.B. wenn man `print(user)` in der Konsole macht.
        Wir geben absichtlich NICHT das Passwort-Hash aus, um Logs sauber
        und das Auge nicht mit sensiblen Daten zu "verschmutzen".
        """
        return f"<User id={self.id} email={self.email}>"
