/**
 * pages/Register.tsx
 * ====================
 *
 * Registrierungs-Formular für neue Benutzer. Nach erfolgreicher
 * Registrierung wird der User direkt eingeloggt und zum Dashboard geleitet,
 * statt ihn ein zweites Mal Email/Passwort eintippen zu lassen.
 */

import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import * as authApi from "../api/auth";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      // Schritt 1: User in der Datenbank anlegen.
      await authApi.register({ email, password, full_name: fullName || undefined });

      // Schritt 2: Komfort-Feature - direkt im Anschluss einloggen, statt
      // den Nutzer zur Login-Seite zu schicken und Email/Passwort erneut
      // eingeben zu lassen. Nutzt dieselbe login()-Funktion wie die
      // Login-Seite, da der Ablauf (Token holen, User laden) identisch ist.
      await login({ email, password });

      navigate("/dashboard");
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setError(err.response.data.detail as string);
      } else {
        setError("Registrierung fehlgeschlagen. Bitte versuche es erneut.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-sm rounded-xl bg-slate-900 p-8 shadow-xl ring-1 ring-slate-800">
        <h1 className="mb-1 text-2xl font-semibold text-white">Konto erstellen</h1>
        <p className="mb-6 text-sm text-slate-400">
          Lege ein neues Konto an, um loszulegen.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fullName" className="mb-1 block text-sm text-slate-300">
              Name (optional)
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              placeholder="Max Mustermann"
            />
          </div>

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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              placeholder="Mindestens 8 Zeichen"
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
            {isSubmitting ? "Wird erstellt..." : "Konto erstellen"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Schon ein Konto?{" "}
          <Link to="/login" className="text-indigo-400 hover:underline">
            Anmelden
          </Link>
        </p>
      </div>
    </div>
  );
}
