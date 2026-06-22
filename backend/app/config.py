"""
config.py
=========

Zentrale Konfiguration der Anwendung.

Warum eine eigene config.py?
-----------------------------
Statt überall im Code Umgebungsvariablen mit os.getenv() abzufragen,
bündeln wir alle Einstellungen an EINER Stelle. Das hat mehrere Vorteile:

1. Übersicht: Man sieht auf einen Blick, welche Settings die App überhaupt hat.
2. Typsicherheit: Pydantic validiert automatisch, ob z.B. ein Port wirklich
   eine Zahl ist, oder wirft sonst beim Start einen klaren Fehler.
3. Defaults: Jede Einstellung hat einen sinnvollen Standardwert, damit die
   App auch ohne .env-Datei lokal startet (z.B. für schnelles Testen).
4. Single Source of Truth: Andere Module importieren einfach `settings`
   und greifen typsicher auf z.B. `settings.secret_key` zu.

Pydantic's BaseSettings liest automatisch:
- Umgebungsvariablen (z.B. von Docker gesetzt)
- eine .env-Datei im Projektverzeichnis (falls vorhanden)
- und überschreibt damit die unten definierten Default-Werte
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Definiert alle konfigurierbaren Werte der Anwendung.

    Jedes Attribut hier entspricht einer Umgebungsvariable mit demselben
    Namen (Groß-/Kleinschreibung wird von Pydantic automatisch ignoriert,
    d.h. SECRET_KEY in der .env füllt secret_key hier).
    """

    # --- Allgemeine App-Einstellungen ---
    app_name: str = "Dashboard Template"
    debug: bool = False

    # --- Datenbank ---
    # SQLite-Datei liegt standardmäßig im Projektverzeichnis.
    # Für Produktion könnte man hier z.B. eine Postgres-URL eintragen:
    # "postgresql://user:pass@host:5432/dbname"
    database_url: str = "sqlite:///./dashboard.db"

    # --- JWT / Authentifizierung ---
    # WICHTIG: secret_key MUSS in Produktion über eine Umgebungsvariable
    # gesetzt werden! Der Default hier ist NUR für lokale Entwicklung,
    # da jeder, der den Quellcode kennt, sonst gültige Tokens fälschen könnte.
    secret_key: str = "CHANGE-ME-IN-PRODUCTION-this-is-not-secure"
    algorithm: str = "HS256"  # Signaturverfahren für die JWT-Tokens
    access_token_expire_minutes: int = 60 * 24  # Token-Gültigkeit: 24 Stunden

    # --- CORS (Cross-Origin Resource Sharing) ---
    # Erlaubt dem Frontend (z.B. http://localhost:5173 im Dev-Modus),
    # Anfragen an dieses Backend zu schicken. In Produktion sollte hier
    # die echte Domain stehen statt "*".
    cors_origins: str = "http://localhost:5173,http://localhost:8000"

    # Pydantic-Konfiguration: Woher sollen Settings gelesen werden?
    model_config = SettingsConfigDict(
        env_file=".env",          # Liest zusätzlich eine .env-Datei ein
        env_file_encoding="utf-8",
        case_sensitive=False,     # SECRET_KEY und secret_key sind gleich
    )

    @property
    def cors_origins_list(self) -> list[str]:
        """
        Wandelt den kommagetrennten String aus der .env in eine Liste um.
        Beispiel: "a,b,c" -> ["a", "b", "c"]

        Wir nutzen einen String statt direkt einer Liste als Env-Var-Typ,
        weil Umgebungsvariablen in Docker/.env-Dateien immer Strings sind
        und Listen dort umständlich zu definieren wären.
        """
        return [origin.strip() for origin in self.cors_origins.split(",")]


# Eine einzige, global geteilte Instanz der Settings.
# Andere Module machen einfach: `from app.config import settings`
settings = Settings()
