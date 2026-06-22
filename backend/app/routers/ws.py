"""
routers/ws.py
==============

WebSocket-Endpunkt für Echtzeit-Updates im Dashboard.

Verfügbare Route:
- WS /ws -> Offene Verbindung für Live-Updates vom Server zum Client

Wie testet man das manuell?
-------------------------------
Im Browser (z.B. über die DevTools-Konsole auf der laufenden App) oder
mit einem Tool wie `websocat`:

    websocat ws://localhost:8000/ws

Danach kann man im Backend-Code an beliebiger Stelle Folgendes aufrufen,
um eine Nachricht an alle verbundenen Clients zu pushen:

    from app.websocket_manager import manager
    await manager.broadcast({"event": "beispiel", "data": "Hallo Dashboard!"})
"""

import logging

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.websocket_manager import manager

logger = logging.getLogger(__name__)

router = APIRouter(tags=["WebSocket"])


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket) -> None:
    """
    Haupt-WebSocket-Endpunkt für Echtzeit-Kommunikation mit dem Frontend.

    Ablauf:
    1. Verbindung wird angenommen und im ConnectionManager registriert.
    2. Wir warten in einer Endlosschleife auf Nachrichten VOM Client
       (z.B. Ping-Nachrichten, um die Verbindung "am Leben" zu halten,
       oder Befehle vom Frontend).
    3. Bricht die Verbindung ab (Client schließt Tab, Netzwerkfehler, ...),
       fängt `WebSocketDisconnect` das ab und wir räumen sauber auf.

    Hinweis: Dieser Beispiel-Endpoint "echoed" eingehende Nachrichten nur
    zurück, um die Verbindung testbar zu machen. In einer echten Anwendung
    würdest du hier auf eingehende Client-Befehle reagieren (z.B. "Abonniere
    Updates für Dashboard X") und an anderer Stelle im Code (z.B. nach einer
    Datenbankänderung in einer anderen Route) `manager.broadcast(...)`
    aufrufen, um alle Clients zu informieren.
    """
    await manager.connect(websocket)
    try:
        while True:
            # Wartet (blockierend, aber async-non-blocking für andere
            # Requests) auf die nächste Nachricht vom Client.
            data = await websocket.receive_text()

            # Beispiel-Verhalten: Nachricht an den sendenden Client zurückspiegeln.
            # Ersetze dies durch deine eigene Logik (z.B. Client-Befehle parsen).
            await manager.send_personal_message(
                {"event": "echo", "data": data}, websocket
            )
    except WebSocketDisconnect:
        # Dies ist der NORMALE Weg, wie eine WebSocket-Verbindung endet
        # (Client schließt die Seite/den Tab). Kein Fehler, sondern erwartetes Verhalten.
        manager.disconnect(websocket)
    except Exception:
        # Unerwarteter Fehler (z.B. Netzwerkproblem). Wir loggen ihn, damit
        # er bei der Fehlersuche sichtbar ist, und räumen die Verbindung
        # trotzdem sauber auf, damit sie nicht als "aktiv" hängen bleibt.
        logger.exception("Unerwarteter Fehler in der WebSocket-Verbindung")
        manager.disconnect(websocket)
