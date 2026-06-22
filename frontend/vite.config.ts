/**
 * vite.config.ts
 * ===============
 *
 * Konfiguration des Vite-Build-Tools (entwickelt das Frontend, baut es für
 * Produktion und stellt im Dev-Modus einen schnellen Hot-Reload-Server bereit).
 *
 * Wichtige Teile dieser Konfiguration:
 *
 * 1. `tailwindcss()` Plugin:
 *    Tailwind CSS v4 bindet sich direkt als Vite-Plugin ein (anders als in
 *    v3, wo man eine separate tailwind.config.js + postcss.config.js brauchte).
 *    Das Plugin verarbeitet automatisch alle Tailwind-Klassen in unseren
 *    Komponenten und generiert daraus das finale CSS.
 *
 * 2. `server.proxy`:
 *    Im Entwicklungs-Modus läuft das Frontend auf Port 5173 (Vite) und das
 *    Backend auf Port 8000 (uvicorn) - zwei unterschiedliche "Origins" aus
 *    Sicht des Browsers. Der Proxy leitet alle Anfragen, die mit "/api"
 *    beginnen, transparent an das Backend weiter. Das hat zwei Vorteile:
 *      - Wir müssen im Frontend-Code keine vollständige URL wie
 *        "http://localhost:8000/api/..." schreiben, sondern einfach "/api/...".
 *      - Es vermeidet CORS-Komplikationen während der Entwicklung, weil der
 *        Browser denkt, er spricht nur mit EINEM Server (Vite).
 *    In Produktion (Docker-Setup) übernimmt das ein eigener Reverse-Proxy
 *    bzw. wird das Frontend als statische Dateien direkt vom Backend
 *    mitausgeliefert - siehe docker-compose.yml.
 */

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Alle Frontend-Anfragen an /api/* werden zum FastAPI-Backend weitergeleitet.
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        // Entfernt das "/api"-Präfix, bevor die Anfrage ans Backend geht,
        // da unsere FastAPI-Routen z.B. "/auth/login" heißen, nicht "/api/auth/login".
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      // WebSocket-Verbindungen müssen separat konfiguriert werden (ws: true),
      // da sie technisch anders funktionieren als normale HTTP-Requests.
      "/ws": {
        target: "ws://localhost:8000",
        ws: true,
      },
    },
  },
});
