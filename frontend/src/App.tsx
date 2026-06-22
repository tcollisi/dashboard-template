/**
 * App.tsx
 * ========
 *
 * Mit Authelia entfallen Login- und Register-Seiten komplett.
 * Die App hat nur noch eine Route: das Dashboard.
 * Wer nicht eingeloggt ist, wird von Authelia (vor dem React-Code)
 * automatisch zum Login-Portal umgeleitet.
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          {/* Alle anderen Pfade → Startseite */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
