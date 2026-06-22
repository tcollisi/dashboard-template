/**
 * pages/Dashboard.tsx
 * =====================
 *
 * Hauptseite nach dem Login. Zeigt den Authelia-User und ein
 * WebSocket-Demo-Beispiel. Login-Formular und Register entfallen.
 */

import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useWebSocket } from "../hooks/useWebSocket";

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const { lastMessage, isConnected, sendMessage } = useWebSocket("/ws");

  const [echoLog, setEchoLog] = useState<string[]>([]);
  const [draft, setDraft] = useState("");

  function handleSend() {
    if (!draft.trim()) return;
    sendMessage({ text: draft });
    setDraft("");
  }

  if (lastMessage && typeof lastMessage === "object" && "data" in lastMessage) {
    const text = (lastMessage as { data: string }).data;
    if (echoLog[echoLog.length - 1] !== text) {
      setEchoLog((prev) => [...prev, text].slice(-5));
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <p className="text-sm text-slate-400">
            {currentUser?.name || currentUser?.username}
            {currentUser?.email && (
              <span className="ml-2 text-slate-500">· {currentUser.email}</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {currentUser?.groups && currentUser.groups.length > 0 && (
            <div className="flex gap-1">
              {currentUser.groups.map((g) => (
                <span
                  key={g}
                  className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-400"
                >
                  {g}
                </span>
              ))}
            </div>
          )}
          <button
            onClick={logout}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            Abmelden
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 p-6">
        {/* Authelia-Info-Karte */}
        <section className="rounded-xl bg-slate-900 p-6 ring-1 ring-slate-800">
          <h2 className="mb-3 font-medium">Authelia-Session</h2>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-slate-400">Benutzername</dt>
            <dd>{currentUser?.username}</dd>
            <dt className="text-slate-400">Name</dt>
            <dd>{currentUser?.name}</dd>
            <dt className="text-slate-400">E-Mail</dt>
            <dd>{currentUser?.email || "–"}</dd>
            <dt className="text-slate-400">Gruppen</dt>
            <dd>{currentUser?.groups.join(", ") || "–"}</dd>
          </dl>
        </section>

        {/* WebSocket-Demo */}
        <section className="rounded-xl bg-slate-900 p-6 ring-1 ring-slate-800">
          <div className="mb-4 flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${isConnected ? "bg-emerald-400" : "bg-red-400"}`}
            />
            <h2 className="font-medium">
              WebSocket: {isConnected ? "Verbunden" : "Nicht verbunden"}
            </h2>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Test-Nachricht..."
              className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            />
            <button
              onClick={handleSend}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium transition hover:bg-indigo-500"
            >
              Senden
            </button>
          </div>

          {echoLog.length > 0 && (
            <ul className="mt-4 space-y-1 text-sm text-slate-400">
              {echoLog.map((entry, i) => (
                <li key={i} className="rounded bg-slate-800 px-3 py-1.5">
                  Echo: {entry}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-slate-500">
          Hier kommen deine Dashboard-Inhalte hin.
        </section>
      </main>
    </div>
  );
}
