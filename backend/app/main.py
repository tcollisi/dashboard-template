"""
main.py
=======

Der Einstiegspunkt der Backend-Anwendung. Hier wird die FastAPI-App erstellt,
konfiguriert (CORS, Startup-Verhalten) und alle Router eingebunden.

Starten der Anwendung (lokal, ohne Docker):
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

`--reload` sorgt dafür, dass der Server bei Codeänderungen automatisch
neu startet - praktisch während der Entwicklung, sollte in Produktion
aber NICHT verwendet werden (Performance-Overhead).

Nach dem Start erreichbar unter:
- http://localhost:8000/          -> Health-Check
- http://localhost:8000/docs      -> Automatische, interaktive API-Doku (Swagger UI)
- http://localhost:8000/redoc     -> Alternative API-Doku-Ansicht
"""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import auth, users, ws

# --- Logging-Grundkonfiguration ---
# Ohne diese Zeile würden viele Log-Ausgaben (z.B. von uvicorn oder eigenen
# logger.info(...)-Aufrufen) je nach Umgebung gar nicht sichtbar sein.
logging.basicConfig(
    level=logging.DEBUG if settings.debug else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


# --- Datenbank-Tabellen erstellen ---
# Erstellt beim Start alle Tabellen, die in models.py definiert sind,
# FALLS sie noch nicht existieren (bestehende Tabellen werden nicht verändert).
#
# Hinweis für später: Für echte Produktiv-Projekte mit sich änderndem
# Datenbankschema (neue Spalten etc.) lohnt sich früher oder später ein
# Migrations-Tool wie "Alembic" statt create_all(). Für den Start/Prototyping
# reicht dieser einfache Ansatz aber völlig aus.
Base.metadata.create_all(bind=engine)


# --- FastAPI App erstellen ---
app = FastAPI(
    title=settings.app_name,
    description="Rumpf-System für eigene Dashboard-Projekte: FastAPI + React/TS + JWT + WebSocket.",
    version="0.1.0",
)


# --- CORS-Middleware ---
# CORS (Cross-Origin Resource Sharing) ist ein Browser-Sicherheitsmechanismus,
# der standardmäßig verhindert, dass eine Webseite von Domain A Anfragen an
# eine API auf Domain B schickt. Da unser React-Frontend (z.B. auf Port 5173
# im Dev-Modus) und das Backend (Port 8000) als unterschiedliche "Origins"
# gelten, müssen wir dem Backend explizit erlauben, Anfragen vom Frontend
# zu akzeptieren.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],  # Erlaubt GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],  # Erlaubt alle Header, u.a. unseren Authorization-Header
)


# --- Router einbinden ---
# Jeder Router bringt seinen eigenen Pfad-Präfix mit (siehe jeweilige Datei).
# So bleibt main.py übersichtlich, auch wenn später viele weitere Router
# (z.B. für eigene Dashboard-Daten) hinzukommen.
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(ws.router)


@app.get("/", tags=["Health"])
def health_check() -> dict:
    """
    Einfacher Health-Check-Endpunkt.

    Nützlich, um schnell zu prüfen, ob der Server überhaupt läuft (z.B. von
    Monitoring-Tools, Docker Healthchecks, oder einfach manuell im Browser).
    Gibt absichtlich KEINE sensiblen Informationen preis.
    """
    return {"status": "ok", "app": settings.app_name}


@app.on_event("startup")
async def on_startup() -> None:
    """
    Wird einmalig beim Start der Anwendung ausgeführt.

    Praktischer Ort für z.B.:
    - Verbindungstests zu externen Diensten
    - Initiale Daten anlegen (Seed-Daten)
    - Hintergrund-Tasks starten

    Aktuell loggen wir nur, dass die App bereit ist - als Ausgangspunkt
    für eigene Erweiterungen.
    """
    logger.info("%s gestartet. Debug-Modus: %s", settings.app_name, settings.debug)
