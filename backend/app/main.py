"""
main.py
=======

Einstiegspunkt der FastAPI-Anwendung.

Mit Authelia als Auth-Layer vereinfacht sich main.py deutlich:
- Kein Auth-Router mehr (Login/Register entfällt)
- CORS ist weniger kritisch (Authelia und App laufen auf derselben Domain),
  bleibt aber für die lokale Entwicklung konfigurierbar.

Starten (lokal, ohne Docker):
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

Nach dem Start erreichbar unter:
- http://localhost:8000/       → Health-Check
- http://localhost:8000/docs   → Swagger UI (Authelia-Header manuell setzen!)
"""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import users, ws

logging.basicConfig(
    level=logging.DEBUG if settings.debug else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# Datenbank-Tabellen beim Start erstellen (falls noch nicht vorhanden).
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.app_name,
    description=(
        "Dashboard-Template mit Authelia-Authentifizierung. "
        "Login/Logout erfolgt über Authelia, nicht über diese API."
    ),
    version="0.2.0",
)

# CORS: Im Produktionsbetrieb hinter Caddy läuft alles auf derselben Domain,
# CORS ist daher nicht nötig. Für lokale Entwicklung (Frontend auf Port 5173,
# Backend auf Port 8000) bleibt CORS konfigurierbar.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Router einbinden. Auth-Router entfällt (Authelia übernimmt Login/Logout).
app.include_router(users.router)
app.include_router(ws.router)


@app.get("/", tags=["Health"])
def health_check() -> dict:
    """Health-Check: Prüft ob der Server läuft."""
    return {"status": "ok", "app": settings.app_name}


@app.on_event("startup")
async def on_startup() -> None:
    logger.info("%s gestartet (Authelia-Modus). Debug: %s", settings.app_name, settings.debug)
