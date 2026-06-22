/**
 * api/types.ts
 * =============
 *
 * TypeScript-Typdefinitionen, die den Pydantic-Schemas im Backend
 * (backend/app/schemas.py) entsprechen.
 *
 * Warum pflegen wir diese Typen "von Hand" parallel zum Backend?
 * -------------------------------------------------------------------
 * Bei einem größeren Projekt würde man das ggf. automatisch generieren
 * (z.B. mit "openapi-typescript" aus der automatischen /openapi.json
 * Dokumentation von FastAPI). Für dieses Rumpf-Projekt halten wir es
 * bewusst einfach und pflegen die Typen manuell - bei wenigen Modellen
 * ist das übersichtlich und vermeidet zusätzliche Build-Tooling-Komplexität.
 *
 * WICHTIG beim Erweitern: Wenn du in schemas.py ein Feld hinzufügst/änderst,
 * denk daran, es hier ebenfalls anzupassen, damit Frontend und Backend
 * synchron bleiben.
 */

/** Entspricht schemas.UserOut im Backend. */
export interface User {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  created_at: string; // ISO-Datumsstring, z.B. "2025-01-15T10:30:00"
}

/** Entspricht schemas.Token im Backend - die Antwort nach erfolgreichem Login. */
export interface TokenResponse {
  access_token: string;
  token_type: string;
}

/** Daten, die beim Login-Formular gesammelt und ans Backend geschickt werden. */
export interface LoginPayload {
  email: string;
  password: string;
}

/** Daten, die beim Registrierungs-Formular gesammelt werden. */
export interface RegisterPayload {
  email: string;
  password: string;
  full_name?: string;
}
