/**
 * api/client.ts
 * ==============
 *
 * Zentraler HTTP-Client für alle API-Anfragen ans Backend.
 *
 * Mit Authelia als Auth-Layer vereinfacht sich der Client deutlich:
 * - Kein JWT-Token-Management (kein localStorage, kein Authorization-Header)
 * - Kein 401-Interceptor mit Redirect (Authelia übernimmt das automatisch)
 *
 * Authelia setzt eine Session-Cookie, die der Browser bei jeder Anfrage
 * automatisch mitschickt. Läuft die Session ab, leitet Authelia den Browser
 * automatisch zum Login-Portal um - ohne dass wir das im Frontend behandeln
 * müssen.
 */

import axios from "axios";

const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
  // `withCredentials: true` sorgt dafür, dass der Browser die Authelia-
  // Session-Cookies auch bei API-Anfragen mitschickt (wichtig bei CORS).
  withCredentials: true,
});

export default apiClient;
