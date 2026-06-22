/**
 * main.tsx
 * =========
 *
 * Absoluter Einstiegspunkt der React-App. Hängt die React-Anwendung
 * an das <div id="root"> in index.html.
 *
 * StrictMode aktiviert zusätzliche Laufzeit-Warnungen in der Entwicklung
 * (z.B. erkennt unbeabsichtigte Seiteneffekte) - hat keinen Einfluss
 * auf den Produktions-Build.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
