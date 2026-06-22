"""
database.py
============

Hier wird die Verbindung zur Datenbank aufgebaut.

Wie funktioniert SQLAlchemy grob?
-----------------------------------
1. `engine`   = die eigentliche Verbindung zur Datenbank (z.B. zur SQLite-Datei).
2. `SessionLocal` = eine "Fabrik", die bei jedem Aufruf eine neue Datenbank-
   Session erzeugt. Eine Session ist wie ein "Gesprächsfenster" mit der DB:
   man öffnet sie, macht Abfragen/Änderungen, und schließt sie wieder.
3. `Base`     = die Basisklasse, von der alle unsere Tabellen-Modelle
   (siehe models.py) erben. SQLAlchemy nutzt das, um zu wissen, welche
   Python-Klassen zu welchen Datenbanktabellen gehören.

Warum eine Session pro Request statt eine globale Session?
-------------------------------------------------------------
Wenn mehrere Nutzer gleichzeitig Anfragen stellen, dürfen sie sich nicht
dieselbe Datenbank-Session teilen (sonst gibt es Race Conditions / Fehler).
Deshalb erstellt FastAPI über die Dependency `get_db()` (siehe unten)
für JEDEN einzelnen Request eine frische, isolierte Session.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.config import settings

# --- Engine erstellen ---
# `connect_args={"check_same_thread": False}` ist eine SQLite-Besonderheit:
# Standardmäßig erlaubt SQLite eine Connection nur im Thread, der sie
# erstellt hat. FastAPI kann Requests aber in unterschiedlichen Threads
# bearbeiten, daher müssen wir diese Einschränkung hier aufheben.
# Bei anderen Datenbanken (Postgres, MySQL) braucht man dieses Flag NICHT.
connect_args = {}
if settings.database_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    settings.database_url,
    connect_args=connect_args,
    echo=settings.debug,  # Bei debug=True werden alle SQL-Queries geloggt (super zum Lernen!)
)

# --- Session-Fabrik ---
# autocommit=False: Änderungen müssen explizit per .commit() gespeichert werden.
#                    Das verhindert, dass halbfertige/fehlerhafte Änderungen
#                    versehentlich in der DB landen.
# autoflush=False:   SQLAlchemy schickt Änderungen nicht "automatisch" vorzeitig
#                     an die DB, sondern erst wenn wir es explizit wollen.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# --- Basisklasse für alle Modelle ---
# In models.py wird z.B. `class User(Base): ...` definiert.
# Über Base.metadata.create_all(engine) (siehe main.py) werden daraus
# beim App-Start automatisch die echten Tabellen in der Datenbank erzeugt.
Base = declarative_base()


def get_db():
    """
    FastAPI Dependency, die eine Datenbank-Session pro Request bereitstellt.

    Das Muster ist ein sogenannter "Generator mit Cleanup":
    - `yield db` gibt die Session an die Route weiter, die sie braucht.
    - Sobald der Request fertig bearbeitet ist (egal ob Erfolg oder Fehler),
      läuft der Code NACH yield weiter und schließt die Session sauber.

    Verwendung in einer Route:

        @router.get("/items")
        def get_items(db: Session = Depends(get_db)):
            return db.query(Item).all()

    FastAPI kümmert sich automatisch darum, get_db() aufzurufen,
    die Session reinzureichen und am Ende wieder zu schließen.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
