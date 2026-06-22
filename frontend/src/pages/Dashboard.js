// pages/Dashboard.js
//
// Hauptseite: zeigt den eingeloggten User und ein WebSocket-Demo.

import { useAuth } from '../context/auth.js';
import { useWebSocket } from '../hooks/useWebSocket.js';

const { createElement: h, useState } = React;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { lastMessage, connected, send } = useWebSocket('/ws');

  const [log,   setLog]   = useState([]);
  const [draft, setDraft] = useState('');

  // Neue WebSocket-Nachricht ins Log aufnehmen
  if (lastMessage?.data && log[log.length - 1] !== lastMessage.data) {
    setLog(prev => [...prev, lastMessage.data].slice(-5));
  }

  function handleSend() {
    if (!draft.trim()) return;
    send({ text: draft });
    setDraft('');
  }

  return h('div', { className: 'min-h-screen bg-slate-950 text-white' },

    // Header
    h('header', { className: 'flex items-center justify-between border-b border-slate-800 px-6 py-4' },
      h('div', null,
        h('h1', { className: 'text-lg font-semibold' }, 'Dashboard'),
        h('p', { className: 'text-sm text-slate-400' },
          user?.name || user?.username,
          user?.email && h('span', { className: 'ml-2 text-slate-500' }, `· ${user.email}`)
        )
      ),
      h('div', { className: 'flex items-center gap-3' },
        // Gruppen-Badges
        user?.groups?.length > 0 && h('div', { className: 'flex gap-1' },
          ...user.groups.map(g =>
            h('span', { key: g, className: 'rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-400' }, g)
          )
        ),
        h('button', {
          onClick: logout,
          className: 'rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 transition'
        }, 'Abmelden')
      )
    ),

    // Main
    h('main', { className: 'mx-auto max-w-3xl space-y-6 p-6' },

      // User-Info
      h('section', { className: 'rounded-xl bg-slate-900 p-6 ring-1 ring-slate-800' },
        h('h2', { className: 'mb-3 font-medium' }, 'Authelia-Session'),
        h('dl', { className: 'grid grid-cols-2 gap-2 text-sm' },
          h('dt', { className: 'text-slate-400' }, 'Benutzername'), h('dd', null, user?.username),
          h('dt', { className: 'text-slate-400' }, 'Name'),         h('dd', null, user?.name),
          h('dt', { className: 'text-slate-400' }, 'E-Mail'),        h('dd', null, user?.email || '–'),
          h('dt', { className: 'text-slate-400' }, 'Gruppen'),       h('dd', null, user?.groups?.join(', ') || '–')
        )
      ),

      // WebSocket-Demo
      h('section', { className: 'rounded-xl bg-slate-900 p-6 ring-1 ring-slate-800' },
        h('div', { className: 'mb-4 flex items-center gap-2' },
          h('span', { className: `h-2.5 w-2.5 rounded-full ${connected ? 'bg-emerald-400' : 'bg-red-400'}` }),
          h('h2', { className: 'font-medium' }, `WebSocket: ${connected ? 'Verbunden' : 'Getrennt'}`)
        ),
        h('div', { className: 'flex gap-2' },
          h('input', {
            type: 'text',
            value: draft,
            onInput: e => setDraft(e.target.value),
            onKeyDown: e => e.key === 'Enter' && handleSend(),
            placeholder: 'Test-Nachricht...',
            className: 'flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm placeholder-slate-500 outline-none focus:border-indigo-500'
          }),
          h('button', {
            onClick: handleSend,
            className: 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500 transition'
          }, 'Senden')
        ),
        log.length > 0 && h('ul', { className: 'mt-4 space-y-1 text-sm text-slate-400' },
          ...log.map((entry, i) =>
            h('li', { key: i, className: 'rounded bg-slate-800 px-3 py-1.5' }, `Echo: ${entry}`)
          )
        )
      ),

      // Platzhalter
      h('section', {
        className: 'rounded-xl border border-dashed border-slate-700 p-6 text-center text-slate-500'
      }, 'Hier kommen deine Dashboard-Inhalte hin.')
    )
  );
}
