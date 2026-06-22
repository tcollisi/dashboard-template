// components/ProtectedRoute.js
//
// Zeigt einen Ladeindikator während der erste /users/me-Call läuft.
// Im Produktionsbetrieb (hinter Caddy+Authelia) wird niemand diese
// Seite ohne Session erreichen - Authelia leitet vorher um.

import { useAuth } from '../context/auth.js';

const { createElement: h } = React;

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return h('div', { className: 'flex h-screen items-center justify-center text-slate-400' },
      'Lädt...'
    );
  }

  if (!user) {
    return h('div', { className: 'flex h-screen items-center justify-center' },
      h('div', { className: 'text-center' },
        h('p', { className: 'text-white font-medium' }, 'Nicht authentifiziert'),
        h('p', { className: 'text-slate-400 text-sm mt-2' },
          'Im Produktionsbetrieb leitet Authelia automatisch weiter.'
        )
      )
    );
  }

  return children;
}
