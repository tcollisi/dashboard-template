/**
 * api/auth.ts
 * ============
 *
 * API-Funktionen für Benutzer-Informationen.
 *
 * Mit Authelia entfällt login()/register()/logout() komplett aus unserem Code.
 * - Login  → Authelia-Portal (Browser-Redirect, kein API-Call)
 * - Logout → Authelia-Logout-URL direkt aufrufen
 *
 * Was wir noch brauchen: getCurrentUser(), um beim App-Start zu wissen,
 * wer eingeloggt ist (Name für die Navigationsleiste etc.).
 */

import apiClient from "./client";
import type { AutheliaUser } from "./types";

/**
 * Lädt die Profildaten des aktuell eingeloggten Users vom Backend.
 *
 * Das Backend liest die Authelia-Header aus und gibt die User-Daten zurück.
 * Wenn niemand eingeloggt ist (kein Authelia-Header), antwortet das Backend
 * mit 401 - was Authelia normalerweise verhindert, da es die Session prüft
 * bevor die Anfrage das Backend erreicht.
 */
export async function getCurrentUser(): Promise<AutheliaUser> {
  const response = await apiClient.get<AutheliaUser>("/users/me");
  return response.data;
}

/**
 * Leitet den Browser zum Authelia-Logout-Endpoint.
 *
 * Nach dem Logout leitet Authelia automatisch zum Login-Portal um.
 * Die URL muss zu deiner Authelia-Installation passen.
 */
export function logout(autheliaBaseUrl: string = "https://auth.collisi.com"): void {
  window.location.href = `${autheliaBaseUrl}/logout`;
}
