"""
auth.py
=======

Mit Authelia als vorgelagertem Reverse-Proxy übernimmt Authelia die gesamte
Authentifizierung. Der eigentliche Auth-Code (JWT, Passwort-Hashing etc.)
entfällt vollständig.

Diese Datei bleibt als Platzhalter erhalten, damit die Import-Struktur
konsistent bleibt, falls später doch etwas ergänzt werden soll.

Wie funktioniert Authelia als Reverse-Proxy-Guard?
----------------------------------------------------
1. Der Browser ruft z.B. https://dashboard.collisi.com auf.
2. Caddy empfängt die Anfrage und leitet sie zur Authelia-Prüfung.
3. Authelia prüft die Session-Cookie des Nutzers:
   - Nicht eingeloggt → Redirect auf das Authelia-Login-Portal
   - Eingeloggt → Authelia setzt HTTP-Header und leitet weiter:
       Remote-User: thomas
       Remote-Name: Thomas Collisi
       Remote-Groups: admins,users
       Remote-Email: thomas@collisi.com
4. Caddy leitet die Anfrage (mit diesen Headern) an unser Backend/Frontend.
5. Das Backend liest den Remote-User-Header aus (siehe deps.py).

Sicherheitshinweis zu den Headern:
------------------------------------
WICHTIG: Diese Header müssen vom Reverse-Proxy gesetzt werden und dürfen
NIEMALS vom Client direkt gesetzt werden können. Caddy (via Authelia-
forward_auth-Direktive) setzt sie automatisch und überschreibt dabei
jeden gleichnamigen Header, den ein Angreifer im Request mitschickt.
Das Backend DARF diese Header nur vertrauen, wenn der Zugang ausschließlich
über den Reverse-Proxy läuft (direkter Zugang zum Backend-Port von außen
muss geblockt sein - in Docker automatisch der Fall, da expose statt ports).
"""

# Keine Imports nötig - Authelia übernimmt die gesamte Auth.
