// src/app.js
//
// Wurzel der App. Kein Router nötig - die App hat nur eine Seite (Dashboard).
// Wer nicht eingeloggt ist, wird von Authelia vorher umgeleitet.

import { AuthProvider } from './context/auth.js';
import { ProtectedRoute } from './components/ProtectedRoute.js';
import Dashboard from './pages/Dashboard.js';

const { createElement: h } = React;

export default function App() {
  return h(AuthProvider, null,
    h(ProtectedRoute, null,
      h(Dashboard)
    )
  );
}
