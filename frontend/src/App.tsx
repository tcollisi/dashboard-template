/**
 * App.tsx
 * ========
 *
 * Wurzel der React-Anwendung. Definiert das Routing (welche URL zeigt
 * welche Seite) und bindet den AuthProvider ein, damit alle Seiten auf
 * den Login-Status zugreifen können.
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    // BrowserRouter aktiviert das clientseitige Routing (URL wechselt ohne
    // Seiten-Reload). AuthProvider umschließt alle Routes, damit jede
    // Seite per useAuth() auf den eingeloggten User zugreifen kann.
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Öffentliche Routen - für jeden erreichbar */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Geschützte Route - nur für eingeloggte User */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Startseite leitet zum Dashboard weiter (ProtectedRoute
              leitet ggf. weiter zu /login falls nicht eingeloggt) */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
