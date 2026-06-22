/**
 * components/ProtectedRoute.tsx
 * ================================
 *
 * Mit Authelia als Guard ist ProtectedRoute deutlich einfacher:
 * - Wir müssen nicht mehr selbst prüfen "ist jemand eingeloggt?" und
 *   zur Login-Seite umleiten - das macht Authelia.
 * - Diese Komponente zeigt nur einen Ladeindikator während der erste
 *   /users/me-Aufruf läuft (verhindert kurzes Aufblitzen von leeren Seiten).
 *
 * In seltenen Fällen (z.B. Backend nicht erreichbar) wird eine Fehlermeldung
 * angezeigt statt die Seite stumm leer zu lassen.
 */

import type { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { currentUser, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-400">
        Lädt...
      </div>
    );
  }

  if (!currentUser) {
    // Sollte im Normalbetrieb (hinter Caddy+Authelia) nicht passieren,
    // da Authelia unauthentifizierte Anfragen abfängt. Als Fallback für
    // die lokale Entwicklung ohne Proxy.
    return (
      <div className="flex h-screen items-center justify-center text-slate-400">
        <div className="text-center">
          <p className="text-lg font-medium text-white">Nicht authentifiziert</p>
          <p className="mt-2 text-sm">
            Im Produktionsbetrieb leitet Authelia automatisch zum Login weiter.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Lokal: Backend direkt mit Remote-User-Header testen.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
