/**
 * pages/Login.tsx
 * =================
 *
 * Login-Formular. Bei Erfolg wird der User zum Dashboard weitergeleitet.
 */

import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Lokaler Formular-State. Für ein kleines Formular wie dieses reicht
  // useState völlig aus - eine externe Formular-Bibliothek wäre hier
  // unnötige Komplexität. Bei größeren/komplexeren Formularen (viele
  // Felder, komplexe Validierung) lohnt sich z.B. "react-hook-form".
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Verhindert das Standard-Browser-Verhalten (Seite neu laden bei
    // Formular-Submit) - wir wollen die Anfrage stattdessen per JavaScript
    // im Hintergrund schicken (siehe AuthContext.login()).
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login({ email, password });
      // Nach erfolgreichem Login zum Dashboard weiterleiten.
      navigate("/dashboard");
    } catch (err) {
      // Versuchen, die spezifische Fehlermeldung vom Backend anzuzeigen
      // (z.B. "E-Mail oder Passwort ist falsch."), falls vorhanden.
      // Sonst eine generische Fallback-Meldung.
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setError(err.response.data.detail as string);
      } else {
        setError("Anmeldung fehlgeschlagen. Bitte versuche es erneut.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-sm rounded-xl bg-slate-900 p-8 shadow-xl ring-1 ring-slate-800">
        <h1 className="mb-1 text-2xl font-semibold text-white">Anmelden</h1>
        <p className="mb-6 text-sm text-slate-400">
          Willkommen zurück. Bitte melde dich an.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm text-slate-300">
              E-Mail
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              placeholder="name@beispiel.de"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm text-slate-300">
              Passwort
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-950 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Wird angemeldet..." : "Anmelden"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Noch kein Konto?{" "}
          <Link to="/register" className="text-indigo-400 hover:underline">
            Registrieren
          </Link>
        </p>
      </div>
    </div>
  );
}
