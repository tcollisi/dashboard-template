/**
 * context/AuthContext.tsx
 * =========================
 *
 * Globaler Zustand: Wer ist laut Authelia eingeloggt?
 *
 * Mit Authelia vereinfacht sich der AuthContext erheblich:
 * - Kein login()/logout()-State-Management mehr
 * - Kein Token im localStorage
 * - Beim App-Start einmal /users/me aufrufen → User-Daten vom Backend holen
 * - Ist niemand eingeloggt, leitet Authelia (nicht wir) zum Login um
 *
 * Der Context stellt `currentUser` und `logout()` bereit.
 * logout() leitet zum Authelia-Logout-Endpoint weiter.
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { getCurrentUser, logout as autheliaLogout } from "../api/auth";
import type { AutheliaUser } from "../api/types";

interface AuthContextValue {
  /** Der eingeloggte User (aus Authelia-Headern), oder null während des Ladens. */
  currentUser: AutheliaUser | null;
  /** True während der initiale /users/me-Call läuft. */
  isLoading: boolean;
  /** Leitet zum Authelia-Logout weiter. */
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AutheliaUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Beim App-Start User-Daten vom Backend laden.
    // Das Backend liest die Authelia-Header aus und gibt sie zurück.
    // Schlägt der Call fehl (401), ist Authelia nicht vorgelagert
    // oder die Session abgelaufen - Authelia leitet dann automatisch
    // zum Login um, bevor dieser Call das Backend überhaupt erreicht.
    getCurrentUser()
      .then((user) => setCurrentUser(user))
      .catch(() => {
        // Im Produktionsbetrieb hinter Caddy+Authelia sollte das nicht
        // passieren. Lokal (ohne Proxy) kann man den Header manuell setzen
        // oder den Backend-Endpoint direkt aufrufen.
        setCurrentUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  function logout(): void {
    autheliaLogout();
  }

  return (
    <AuthContext.Provider value={{ currentUser, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth() muss innerhalb eines <AuthProvider> verwendet werden");
  }
  return context;
}
