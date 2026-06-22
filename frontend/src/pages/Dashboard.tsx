/**
 * pages/Dashboard.tsx
 * =====================
 *
 * Die Hauptseite nach dem Login. Dient als Ausgangspunkt für eigene
 * Dashboard-Inhalte (Charts, Tabellen, Live-Daten, etc.).
 *
 * Enthält ein Beispiel für die Nutzung des useWebSocket-Hooks, damit
 * direkt sichtbar ist, wie man Live-Updates vom Backend empfängt.
 */

import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import { useWebSocket } from "../hooks/useWebSocket";

export default function Dashboard() {
  const { currentUser, logout } = useAuth();

  // Verbindet sich mit dem WebSocket-Endpunkt /ws aus dem Backend
  // (siehe backend/app/routers/ws.py). `isConnected` zeigt den
  // Live-Verbindungsstatus an, `lastMessage` enthält die zuletzt
  // empfangene Nachricht vom Server.
  const { lastMessage, isConnected, sendMessage } = useWebSocket("/ws");

  // Sammelt alle empfangenen Test-Nachrichten in einer Liste, um sie
  // anzuzeigen - rein zu Demonstrationszwecken für dieses Rumpf-Projekt.
  const [echoLog, setEchoLog] = useState<string[]>([]);
  const [draft, setDraft] = useState("");

  function handleSendTestMessage() {
    if (!draft.trim()) return;
    // Der Beispiel-Endpoint im Backend (routers/ws.py) "echoed" jede
    // gesendete Nachricht zurück - das demonstriert, dass die Verbindung
    // in BEIDE Richtungen funktioniert.
    sendMessage({ text: draft });
    setDraft("");
  }

  // Sobald eine neue Nachricht ankommt, zur Anzeige-Liste hinzufügen.
  // (In einer echten App würdest du hier stattdessen z.B. Dashboard-Daten
  // aktualisieren, statt nur ein Log zu führen.)
  if (lastMessage && typeof lastMessage === "object" && "data" in lastMessage) {
    const text = (lastMessage as { data: string }).data;
    if (echoLog[echoLog.length - 1] !== text) {
      setEchoLog((prev) => [...prev, text].slice(-5)); // Nur die letzten 5 behalten
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* --- Kopfzeile --- */}
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <p className="text-sm text-slate-400">
            Angemeldet als {currentUser?.full_name || currentUser?.email}
          </p>
        </div>
        <button
          onClick={logout}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
        >
          Abmelden
        </button>
      </header>

      {/* --- Hauptinhalt --- */}
      <main className="mx-auto max-w-3xl space-y-6 p-6">
        {/* Beispiel-Karte: WebSocket-Verbindungsstatus */}
        <section className="rounded-xl bg-slate-900 p-6 ring-1 ring-slate-800">
          <div className="mb-4 flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isConnected ? "bg-emerald-400" : "bg-red-400"
              }`}
              aria-hidden="true"
            />
            <h2 className="font-medium">
              WebSocket: {isConnected ? "Verbunden" : "Nicht verbunden"}
            </h2>
          </div>
          <p className="mb-4 text-sm text-slate-400">
            Dies ist ein Demo-Beispiel für Echtzeit-Kommunikation. Schick eine
            Nachricht - das Backend sendet sie umgehend zurück (siehe{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5">
              backend/app/routers/ws.py
            </code>
            ).
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendTestMessage()}
              placeholder="Test-Nachricht eingeben..."
              className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            />
            <button
              onClick={handleSendTestMessage}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium transition hover:bg-indigo-500"
            >
              Senden
            </button>
          </div>

          {echoLog.length > 0 && (
            <ul className="mt-4 space-y-1 text-sm text-slate-400">
              {echoLog.map((entry, index) => (
                <li key={index} className="rounded bg-slate-800 px-3 py-1.5">
                  Echo vom Server: {entry}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Platzhalter-Karte: Ausgangspunkt für eigene Dashboard-Inhalte */}
        <section className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-slate-500">
          Hier kommen deine eigenen Dashboard-Inhalte hin (Charts, Tabellen,
          Kennzahlen, ...).
        </section>
      </main>
    </div>
  );
}
