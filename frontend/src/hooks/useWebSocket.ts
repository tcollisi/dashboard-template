/**
 * hooks/useWebSocket.ts
 * =======================
 *
 * React Hook, der eine WebSocket-Verbindung zum Backend aufbaut und verwaltet.
 * Kapselt die gesamte Verbindungs-Logik (Verbinden, Nachrichten empfangen,
 * automatisches Wiederverbinden bei Abbruch), damit Komponenten sie einfach
 * per Funktionsaufruf nutzen können, ohne sich um Verbindungsdetails zu kümmern.
 *
 * Verwendung in einer Komponente (siehe pages/Dashboard.tsx für ein Beispiel):
 *
 *     const { lastMessage, isConnected } = useWebSocket("/ws");
 *
 *     useEffect(() => {
 *       if (lastMessage) {
 *         console.log("Neue Nachricht vom Server:", lastMessage);
 *       }
 *     }, [lastMessage]);
 *
 * Warum automatisches Reconnect?
 * ----------------------------------
 * WebSocket-Verbindungen können aus vielen Gründen abbrechen (Server-Neustart,
 * kurzer Netzwerk-Hänger, Laptop geht in Standby). Für ein Dashboard, das
 * Live-Daten anzeigen soll, wäre es schlecht, wenn der Nutzer die Seite manuell
 * neu laden müsste, sobald das passiert. Deshalb versucht dieser Hook nach
 * einem Sekunden-Delay automatisch, sich erneut zu verbinden.
 */

import { useEffect, useRef, useState, useCallback } from "react";

interface UseWebSocketResult {
  /** Die zuletzt empfangene Nachricht (als geparstes JSON-Objekt), oder null falls noch keine empfangen wurde. */
  lastMessage: unknown;
  /** Ob die WebSocket-Verbindung aktuell aufgebaut ist. */
  isConnected: boolean;
  /** Schickt eine Nachricht an den Server (wird automatisch zu JSON serialisiert). */
  sendMessage: (data: unknown) => void;
}

// Wartezeit, bevor nach einem Verbindungsabbruch ein neuer Verbindungsversuch
// gestartet wird. Als Konstante definiert statt "magische Zahl" im Code,
// damit der Wert leicht zentral anpassbar ist.
const RECONNECT_DELAY_MS = 3000;

/**
 * @param path Der Pfad des WebSocket-Endpunkts, z.B. "/ws".
 *             Wird relativ zur aktuellen Seite aufgelöst (siehe buildWebSocketUrl
 *             unten), damit der Code sowohl im Dev-Modus (via Vite-Proxy) als
 *             auch in Produktion (hinter einem Reverse-Proxy) funktioniert.
 */
export function useWebSocket(path: string): UseWebSocketResult {
  const [lastMessage, setLastMessage] = useState<unknown>(null);
  const [isConnected, setIsConnected] = useState(false);

  // `useRef` statt `useState` für die Socket-Instanz, weil wir NICHT wollen,
  // dass eine Änderung dieses Werts ein Re-Rendering der Komponente auslöst -
  // wir brauchen nur eine stabile Referenz, die über Re-Renders hinweg erhalten bleibt.
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Baut die vollständige WebSocket-URL aus dem aktuellen Browser-Standort.
   *
   * Wandelt "http://localhost:5173" -> "ws://localhost:5173" bzw.
   * "https://meine-domain.de" -> "wss://meine-domain.de" um (wss = WebSocket
   * über TLS, das verschlüsselte Pendant zu https).
   */
  function buildWebSocketUrl(wsPath: string): string {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${protocol}//${window.location.host}${wsPath}`;
  }

  /**
   * Baut die Verbindung auf. Als `useCallback` definiert, damit dieselbe
   * Funktionsreferenz über Re-Renders hinweg stabil bleibt und im
   * useEffect unten korrekt als Dependency genutzt werden kann.
   */
  const connect = useCallback(() => {
    const socket = new WebSocket(buildWebSocketUrl(path));

    socket.onopen = () => {
      setIsConnected(true);
    };

    socket.onmessage = (event: MessageEvent<string>) => {
      try {
        // Unser Backend schickt JSON-Strings (siehe websocket_manager.py).
        const parsed = JSON.parse(event.data);
        setLastMessage(parsed);
      } catch {
        // Falls doch mal kein gültiges JSON ankommt, nicht abstürzen,
        // sondern die Rohdaten als Fallback durchreichen.
        setLastMessage(event.data);
      }
    };

    socket.onclose = () => {
      setIsConnected(false);
      // Automatischer Wiederverbindungsversuch nach kurzer Wartezeit.
      reconnectTimeoutRef.current = setTimeout(connect, RECONNECT_DELAY_MS);
    };

    socket.onerror = () => {
      // Bei einem Fehler schließt der Browser die Verbindung automatisch
      // selbst, was wiederum `onclose` auslöst (und damit den Reconnect-
      // Mechanismus oben). Wir müssen hier also nichts Zusätzliches tun.
      socket.close();
    };

    socketRef.current = socket;
  }, [path]);

  useEffect(() => {
    connect();

    // Cleanup-Funktion: Läuft, wenn die Komponente, die diesen Hook nutzt,
    // aus dem DOM entfernt wird (z.B. Nutzer navigiert weg). Wichtig, um
    // KEINE Verbindung offen zu lassen oder einen Reconnect-Timer "im
    // Hintergrund weiterlaufen" zu lassen, nachdem die Komponente weg ist
    // (das würde sonst zu einem Memory Leak führen).
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      // onclose-Handler entfernen, BEVOR wir schließen, damit der
      // Reconnect-Mechanismus nicht versehentlich nach dem absichtlichen
      // Schließen erneut eine Verbindung aufbaut.
      if (socketRef.current) {
        socketRef.current.onclose = null;
        socketRef.current.close();
      }
    };
  }, [connect]);

  /** Schickt Daten an den Server, sofern die Verbindung aktuell offen ist. */
  function sendMessage(data: unknown): void {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(data));
    }
  }

  return { lastMessage, isConnected, sendMessage };
}
