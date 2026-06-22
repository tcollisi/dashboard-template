"""
websocket_manager.py
=====================

Verwaltet alle aktiven WebSocket-Verbindungen und ermöglicht es, Nachrichten
an alle (oder ausgewählte) verbundene Clients zu "broadcasten" (senden).

Was ist WebSocket und wofür brauche ich das in einem Dashboard?
--------------------------------------------------------------------
Normale HTTP-Requests funktionieren nach dem Prinzip "Client fragt, Server
antwortet" - der Server kann NICHT von sich aus aktiv werden. Für ein
Dashboard, das z.B. Live-Daten anzeigen soll (Sensorwerte, Status-Updates,
neue Ereignisse), wäre es ineffizient, wenn das Frontend ständig nachfragen
müsste ("Polling": alle 2 Sekunden fragen "gibt's was Neues?").

WebSocket öffnet stattdessen eine dauerhafte, bidirektionale Verbindung:
Der Server kann jederzeit Daten an den Client PUSHEN, sobald etwas passiert.
Das ist die Technik, mit der z.B. Bambuddy Live-Druckerstatus überträgt.

Funktionsweise dieses Connection Managers:
----------------------------------------------
1. Verbindet sich ein Client per WebSocket, wird er in `active_connections`
   registriert (siehe routers/ws.py).
2. Möchte das Backend irgendwo im Code (z.B. nach einer Datenänderung)
   alle verbundenen Clients informieren, ruft es `manager.broadcast(...)` auf.
3. Trennt ein Client die Verbindung, wird er wieder entfernt.
"""

import json
import logging

from fastapi import WebSocket

logger = logging.getLogger(__name__)


class ConnectionManager:
    """
    Hält eine Liste aller aktuell verbundenen WebSocket-Clients im Speicher
    und bietet Methoden an, um Nachrichten an sie zu verteilen.

    Hinweis zur Skalierung: Dieser einfache In-Memory-Ansatz funktioniert
    hervorragend für eine einzelne Server-Instanz (typisch für selbst-
    gehostete Dashboards). Würde man die App auf mehrere Server-Instanzen
    verteilen (Load Balancing), bräuchte man stattdessen einen geteilten
    Message-Broker wie Redis Pub/Sub, damit alle Instanzen voneinander wissen.
    """

    def __init__(self) -> None:
        # Liste aller aktuell offenen WebSocket-Verbindungen.
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket) -> None:
        """
        Nimmt eine neue WebSocket-Verbindung an und registriert sie.

        `await websocket.accept()` ist der "Handshake", der die HTTP-Verbindung
        offiziell zu einer WebSocket-Verbindung upgraded. Ohne diesen Aufruf
        bleibt die Verbindung im "Pending"-Zustand und funktioniert nicht.
        """
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info("WebSocket verbunden. Aktive Verbindungen: %d", len(self.active_connections))

    def disconnect(self, websocket: WebSocket) -> None:
        """
        Entfernt eine Verbindung aus der Liste, z.B. wenn der Client die
        Seite schließt oder die Verbindung abbricht.
        """
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        logger.info("WebSocket getrennt. Aktive Verbindungen: %d", len(self.active_connections))

    async def send_personal_message(self, message: dict, websocket: WebSocket) -> None:
        """Schickt eine Nachricht an genau EINEN bestimmten Client."""
        await websocket.send_text(json.dumps(message))

    async def broadcast(self, message: dict) -> None:
        """
        Schickt eine Nachricht an ALLE aktuell verbundenen Clients.

        Beispiel-Verwendung an anderer Stelle im Code:
            await manager.broadcast({"event": "data_updated", "value": 42})

        Wir iterieren über eine KOPIE der Liste (list(...)), weil sich die
        Original-Liste während des Sendens verändern könnte (z.B. wenn eine
        Verbindung währenddessen abbricht und sich selbst entfernt) - das
        würde sonst zu einem Laufzeitfehler "Liste während Iteration verändert" führen.
        """
        disconnected: list[WebSocket] = []

        for connection in list(self.active_connections):
            try:
                await connection.send_text(json.dumps(message))
            except Exception:
                # Verbindung ist vermutlich bereits tot (z.B. Browser-Tab
                # wurde geschlossen, ohne dass wir es schon gemerkt haben).
                # Wir merken sie uns zum späteren Entfernen, statt die
                # gesamte Broadcast-Schleife abzubrechen.
                disconnected.append(connection)

        # Tote Verbindungen nachträglich aufräumen.
        for connection in disconnected:
            self.disconnect(connection)


# Eine einzige, geteilte Instanz für die gesamte App.
# Wird in routers/ws.py importiert, um Verbindungen zu verwalten,
# und kann von ÜBERALL sonst im Code importiert werden, um Updates
# an alle verbundenen Dashboard-Clients zu pushen.
manager = ConnectionManager()
