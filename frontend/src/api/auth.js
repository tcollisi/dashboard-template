// api/auth.js
//
// API-Funktionen rund um den eingeloggten User.
// Login/Register gibt es nicht - das macht Authelia.

import { api } from './client.js';

// Lädt den aktuell eingeloggten User vom Backend.
// Das Backend liest die Authelia-Header aus und gibt sie zurück.
export async function getCurrentUser() {
  return api.get('/users/me');
}

// Leitet zum Authelia-Logout. Browser öffnet danach das Login-Portal.
export function logout(autheliaUrl = 'https://auth.collisi.com') {
  window.location.href = `${autheliaUrl}/logout`;
}
