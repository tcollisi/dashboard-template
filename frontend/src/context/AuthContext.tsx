/**
 * context/AuthContext.tsx
 * =========================
 *
 * Verwaltet den globalen Authentifizierungs-Zustand der App: Wer ist gerade
 * eingeloggt (oder eben niemand), und stellt Funktionen zum Ein-/Ausloggen
 * für die gesamte App bereit.
 *
 * Warum React Context statt z.B. den Login-Status in jeder Komponente
 * einzeln zu verwalten?
 * -------------------------------------------------------------------
 * Viele unterschiedliche Komponenten müssen wissen, ob/wer eingeloggt ist
 * (Navigationsleiste zeigt den Namen an, geschützte Seiten müssen prüfen
 * ob überhaupt ein User da ist, etc.). Ohne Context müsste man den
 * Login-Status mühsam als Prop durch viele Komponenten-Ebenen "durchreichen"
 * ("Prop Drilling"). Context erlaubt es, diesen Zustand an EINER zentralen
 * Stelle zu halten und von JEDER Komponente direkt per `useAuth()` Hook
 * abzurufen, egal wie tief sie im Komponentenbaum verschachtelt ist.
 *
 * Funktionsweise:
 * 1. `<AuthProvider>` umschließt die gesamte App (siehe App.tsx) und hält
 *    den eigentlichen State (currentUser, isLoading).
 * 2. Beim ersten Laden der App prüfen wir, ob im LocalStorage bereits ein
 *    Token gespeichert ist, und versuchen, damit die User-Daten zu laden
 *    (= "ist der Nutzer noch eingeloggt, wenn er die Seite neu lädt?").
 * 3. Jede Komponente kann per `useAuth()` auf `currentUser`, `login()`,
 *    `logout()` etc. zugreifen.
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import * as authApi from "../api/auth";
import type { LoginPayload, User } from "../api/types";

/** Definiert, was der Context nach außen bereitstellt. */
interface AuthContextValue {
  /** Der aktuell eingeloggte User, oder null wenn niemand eingeloggt ist. */
  currentUser: User | null;
  /**
   * True, während die App beim Start prüft, ob ein gespeichertes Token
   * noch gültig ist. Wichtig, um z.B. kurz einen Ladeindikator zu zeigen
   * statt fälschlich sofort zur Login-Seite zu springen.
   */
  isLoading: boolean;
  /** Meldet den User mit Email+Passwort an. Wirft bei Fehler eine Exception. */
  login: (payload: LoginPayload) => Promise<void>;
  /** Meldet den aktuellen User ab (entfernt Token, setzt currentUser auf null). */
  logout: () => void;
}

// Der eigentliche React Context. `undefined` als Default macht es möglich,
// in useAuth() zu erkennen, ob der Hook versehentlich AUSSERHALB eines
// <AuthProvider> verwendet wurde (siehe Fehlerprüfung weiter unten).
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Beim ersten Rendern der App (leeres Dependency-Array = nur einmal
   * ausführen): Prüfen, ob bereits ein Token im LocalStorage liegt, und
   * falls ja, damit die User-Daten nachladen. So bleibt man nach einem
   * Browser-Reload eingeloggt, statt sich jedes Mal neu anmelden zu müssen.
   */
  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      // Kein Token vorhanden -> direkt fertig, niemand ist eingeloggt.
      setIsLoading(false);
      return;
    }

    // Token vorhanden, aber ist es noch GÜLTIG? Das wissen wir erst,
    // wenn wir es tatsächlich gegen das Backend testen.
    authApi
      .getCurrentUser()
      .then((user) => setCurrentUser(user))
      .catch(() => {
        // Token ist abgelaufen oder ungültig (Backend antwortet mit 401).
        // Der apiClient-Interceptor (siehe api/client.ts) leitet in diesem
        // Fall bereits automatisch zur Login-Seite weiter; hier räumen wir
        // zusätzlich den lokalen State auf.
        localStorage.removeItem("access_token");
        setCurrentUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  /**
   * Führt den Login durch: ruft die API auf, speichert das Token, lädt
   * die User-Daten nach und aktualisiert den globalen State.
   */
  async function login(payload: LoginPayload): Promise<void> {
    const tokenResponse = await authApi.login(payload);
    localStorage.setItem("access_token", tokenResponse.access_token);

    // Direkt nach dem Login die vollständigen User-Daten laden, damit
    // z.B. die Navigationsleiste sofort den Namen des Users anzeigen kann.
    const user = await authApi.getCurrentUser();
    setCurrentUser(user);
  }

  /** Meldet den User ab: Token entfernen, State zurücksetzen. */
  function logout(): void {
    localStorage.removeItem("access_token");
    setCurrentUser(null);
  }

  const value: AuthContextValue = {
    currentUser,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook, mit dem Komponenten auf den Auth-Context zugreifen.
 *
 * Beispiel-Verwendung in einer Komponente:
 *     const { currentUser, logout } = useAuth();
 *
 * Wirft absichtlich einen Fehler, wenn der Hook außerhalb eines
 * <AuthProvider> benutzt wird - das ist ein häufiger Anfängerfehler
 * (Komponente vergessen in den Provider einzubetten) und so bekommt man
 * sofort eine klare Fehlermeldung statt eines kryptischen "undefined"-Bugs.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth() muss innerhalb eines <AuthProvider> verwendet werden");
  }
  return context;
}
