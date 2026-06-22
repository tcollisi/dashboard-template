// hooks/useWebSocket.js
//
// React Hook für eine WebSocket-Verbindung zum Backend.
// Verbindet sich automatisch neu nach Verbindungsabbruch.

const { useState, useEffect, useRef, useCallback } = React;

const RECONNECT_DELAY = 3000;

export function useWebSocket(path) {
  const [lastMessage, setLastMessage] = useState(null);
  const [connected, setConnected]     = useState(false);
  const socketRef  = useRef(null);
  const timerRef   = useRef(null);

  const connect = useCallback(() => {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${location.host}${path}`);

    ws.onopen    = () => setConnected(true);
    ws.onmessage = (e) => {
      try { setLastMessage(JSON.parse(e.data)); }
      catch { setLastMessage(e.data); }
    };
    ws.onclose   = () => {
      setConnected(false);
      timerRef.current = setTimeout(connect, RECONNECT_DELAY);
    };
    ws.onerror   = () => ws.close();

    socketRef.current = ws;
  }, [path]);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(timerRef.current);
      if (socketRef.current) {
        socketRef.current.onclose = null;
        socketRef.current.close();
      }
    };
  }, [connect]);

  function send(data) {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(data));
    }
  }

  return { lastMessage, connected, send };
}
