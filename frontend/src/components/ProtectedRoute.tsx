/**
 * components/ProtectedRoute.tsx
 * ================================
 *
 * Wrapper-Komponente, die eine Seite nur anzeigt, wenn ein User eingeloggt
 * ist. Ist niemand eingeloggt, wird automatisch zur Login-Seite umgeleitet.
 *
 * Verwendung in App.tsx:
 *
 *     <Route
 *       path="/dashboard"
 *       element={
 *         <ProtectedRoute>
 *           <Dashboard />
 *         </ProtectedRoute>
 *       }
 *     />
 *
 * Warum eine eigene Wrapper-Komponente statt die Prüfung in JEDER
 * geschützten Seite einzeln zu wiederholen?
 * -------------------------------------------------------------------
 * DRY-Prinzip (Don't Repeat Yourself): Die Logik "ist jemand eingeloggt,
 * sonst umleiten" gehört an EINE zentrale Stelle. Neue geschützte Seiten
 * müssen diese Komponente nur "umschließen", statt selbst Auth-Checks
 * zu implementieren.
 */

import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { currentUser, isLoading } = useAuth();

  if (isLoading) {
    // Während wir noch prüfen, ob ein gespeichertes Token gültig ist,
    // zeigen wir kurz einen Ladezustand statt voreilig zur Login-Seite
    // umzuleiten (sonst würde man bei jedem Seiten-Reload kurz auf die
    // Login-Seite "blitzen", selbst wenn man eigentlich eingeloggt ist).
    return (
      <div className="flex h-screen items-center justify-center text-slate-400">
        Lädt...
      </div>
    );
  }

  if (!currentUser) {
    // `replace` verhindert, dass die geschützte Seite in der Browser-
    // Historie landet - sonst könnte man per "Zurück"-Button wieder auf
    // eine Seite gelangen, die man eigentlich nicht sehen darf.
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
