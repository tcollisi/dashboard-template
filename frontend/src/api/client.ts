/**
 * api/client.ts
 * ==============
 *
 * Zentraler HTTP-Client für ALLE Anfragen ans Backend. Statt in jeder
 * Komponente einzeln `fetch()` mit vollständiger URL und manuell gesetztem
 * Authorization-Header aufzurufen, importieren wir überall einfach dieses
 * vorkonfigurierte `apiClient`-Objekt.
 *
 * Warum Axios statt dem eingebauten `fetch()`?
 * ------------------------------------------------
 * Axios bietet praktische Features "out of the box", die man mit fetch()
 * selbst nachbauen müsste:
 * - "Interceptors": Code, der automatisch vor JEDER Anfrage / nach JEDER
 *   Antwort läuft (wir nutzen das unten für den Auth-Header und 401-Handling).
 * - Automatisches JSON-Parsing der Antwort (kein response.json() mehr nötig).
 * - Bessere Fehlerbehandlung (Fehler-Responses landen automatisch im catch-Block).
 */

import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

// Basis-URL für alle Anfragen. "/api" wird von Vite's Dev-Proxy (siehe
// vite.config.ts) zum Backend weitergeleitet. In Produktion (Docker) läuft
// das Frontend hinter demselben Reverse-Proxy wie das Backend, daher
// funktioniert der relative Pfad "/api" dort genauso.
const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Request-Interceptor: Läuft VOR jeder ausgehenden Anfrage.
 *
 * Hängt automatisch den JWT-Token (falls vorhanden) als Authorization-Header
 * an. Das erspart uns, in jeder einzelnen API-Aufruf-Funktion manuell den
 * Header zu setzen - es passiert hier EINMAL, zentral.
 */
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Response-Interceptor: Läuft NACH jeder Antwort (oder bei Fehlern).
 *
 * Reagiert global auf 401 Unauthorized (z.B. weil das Token abgelaufen ist):
 * Statt dass JEDE Komponente einzeln prüfen muss "war die Antwort ein 401?",
 * räumen wir hier zentral auf und schicken den Nutzer zur Login-Seite.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token ist ungültig/abgelaufen -> lokal gespeicherten Token entfernen
      // und zur Login-Seite weiterleiten. Wir nutzen hier bewusst einen
      // einfachen "harten" Redirect statt React Router's Navigate, da
      // Interceptors außerhalb des React-Komponentenbaums laufen.
      localStorage.removeItem("access_token");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    // Den Fehler weiterreichen, damit die aufrufende Komponente (z.B. für
    // eine Fehlermeldung im Formular) trotzdem darauf reagieren kann.
    return Promise.reject(error);
  },
);

export default apiClient;
