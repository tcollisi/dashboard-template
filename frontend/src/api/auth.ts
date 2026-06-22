/**
 * api/auth.ts
 * ============
 *
 * Bündelt alle API-Aufrufe, die mit Authentifizierung zu tun haben.
 * Komponenten (z.B. Login.tsx) importieren diese Funktionen, statt direkt
 * mit apiClient zu arbeiten - das hält die Komponenten schlank und macht
 * die API-Logik wiederverwendbar/testbar.
 */

import apiClient from "./client";
import type { LoginPayload, RegisterPayload, TokenResponse, User } from "./types";

/**
 * Loggt einen User ein und gibt das Token zurück.
 *
 * Wirft bei falschen Anmeldedaten einen Fehler (Axios wirft automatisch
 * bei HTTP-Statuscodes >= 400), den die aufrufende Komponente per
 * try/catch behandeln kann.
 */
export async function login(payload: LoginPayload): Promise<TokenResponse> {
  const response = await apiClient.post<TokenResponse>("/auth/login", payload);
  return response.data;
}

/** Registriert einen neuen User. Gibt die (öffentlichen) User-Daten zurück. */
export async function register(payload: RegisterPayload): Promise<User> {
  const response = await apiClient.post<User>("/auth/register", payload);
  return response.data;
}

/**
 * Lädt die Profildaten des aktuell eingeloggten Users.
 *
 * Wird z.B. beim App-Start aufgerufen, um zu prüfen, ob ein gespeichertes
 * Token noch gültig ist UND um die User-Daten für die UI zu bekommen
 * (siehe AuthContext.tsx).
 */
export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get<User>("/users/me");
  return response.data;
}
