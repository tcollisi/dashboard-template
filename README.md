# dashboard-template

Rumpf-System für eigene Dashboard-Projekte.

**Stack:** FastAPI · SQLAlchemy · SQLite · JWT-Auth · WebSocket · React · TypeScript · Tailwind CSS v4 · Vite · Docker

---

## Projektstruktur

```
dashboard-template/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI App, Router-Registrierung, CORS
│   │   ├── config.py            # Settings via Pydantic (Umgebungsvariablen)
│   │   ├── database.py          # SQLAlchemy Engine & Session
│   │   ├── models.py            # ORM-Modelle (Datenbanktabellen)
│   │   ├── schemas.py           # Pydantic Schemas (Request/Response)
│   │   ├── auth.py              # JWT erstellen/validieren, Passwort-Hashing
│   │   ├── deps.py              # FastAPI Dependencies (DB-Session, Auth)
│   │   ├── websocket_manager.py # WebSocket Connection Manager
│   │   └── routers/
│   │       ├── auth.py          # POST /auth/register, POST /auth/login
│   │       ├── users.py         # GET /users/me
│   │       └── ws.py            # WS /ws
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts        # Axios-Client mit JWT-Header & 401-Handling
│   │   │   ├── auth.ts          # Login/Register/getCurrentUser Funktionen
│   │   │   └── types.ts         # TypeScript-Typen (spiegeln Backend-Schemas)
│   │   ├── context/
│   │   │   └── AuthContext.tsx  # Globaler Auth-State (currentUser, login, logout)
│   │   ├── hooks/
│   │   │   └── useWebSocket.ts  # WebSocket Hook mit Auto-Reconnect
│   │   ├── components/
│   │   │   └── ProtectedRoute.tsx
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── Dashboard.tsx    # Beispiel-Dashboard mit WebSocket-Demo
│   │   ├── App.tsx              # Routing
│   │   └── main.tsx
│   ├── vite.config.ts           # Vite + Tailwind-Plugin + Dev-Proxy
│   ├── nginx.conf               # nginx für Produktions-Container
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── .gitignore
```

---

## Lokale Entwicklung (ohne Docker)

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp ../.env.example .env       # Anpassen nach Bedarf
uvicorn app.main:app --reload
```

API läuft auf http://localhost:8000  
Swagger UI: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend läuft auf http://localhost:5173  
(Anfragen an `/api` und `/ws` werden automatisch per Proxy ans Backend weitergeleitet)

---

## Produktion (Docker)

```bash
cp .env.example .env
# SECRET_KEY in .env setzen!
docker compose up --build
```

Anwendung läuft auf http://localhost  
API-Docs: http://localhost/api/docs

---

## Eigene Erweiterungen

### Neue Datenbanktabelle

1. Modell in `backend/app/models.py` hinzufügen (von `Base` erben)
2. Schema in `backend/app/schemas.py` ergänzen
3. Neuen Router in `backend/app/routers/` erstellen
4. Router in `backend/app/main.py` einbinden

### Neue Frontend-Seite

1. Seite in `frontend/src/pages/` erstellen
2. Route in `frontend/src/App.tsx` eintragen  
   (mit `<ProtectedRoute>` umschließen falls Login nötig)
3. API-Funktionen in `frontend/src/api/` ergänzen

### WebSocket-Updates pushen

Von beliebiger Stelle im Backend:

```python
from app.websocket_manager import manager

await manager.broadcast({"event": "data_updated", "payload": {...}})
```

Im Frontend reagiert `useWebSocket("/ws")` automatisch darauf via `lastMessage`.
