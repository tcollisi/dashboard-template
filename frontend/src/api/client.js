// api/client.js
//
// Zentraler HTTP-Client für alle API-Anfragen ans Backend.
// Dünner Wrapper um fetch() mit:
//   - Basis-URL /api (wird von nginx zum Backend weitergeleitet)
//   - JSON-Parsing der Antwort
//   - Fehler als Exception wenn HTTP-Status >= 400
//
// Kein Token-Management nötig - Authelia setzt Session-Cookie,
// den der Browser automatisch mitschickt (credentials: 'include').

const BASE = '/api';

async function request(method, path, body) {
  const options = {
    method,
    credentials: 'include', // Authelia-Session-Cookie mitsenden
    headers: { 'Content-Type': 'application/json' },
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(BASE + path, options);

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  get:  (path)        => request('GET',    path),
  post: (path, body)  => request('POST',   path, body),
  put:  (path, body)  => request('PUT',    path, body),
  del:  (path)        => request('DELETE', path),
};
