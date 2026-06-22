/**
 * api/types.ts
 * =============
 *
 * TypeScript-Typen passend zu den Backend-Schemas (backend/app/schemas.py).
 *
 * Mit Authelia entfallen Login/Register-Typen. Übrig bleibt AutheliaUser,
 * der die Daten aus den Authelia-Headern repräsentiert.
 */

/** Entspricht schemas.AutheliaUser im Backend. */
export interface AutheliaUser {
  username: string;
  name: string;
  email: string;
  groups: string[];
}
