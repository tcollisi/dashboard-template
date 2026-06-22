"""
routers/auth.py
================

Mit Authelia als vorgelagertem Auth-System entfällt der eigene
Login/Register-Endpoint vollständig.

- Login  → Authelia-Portal (z.B. https://auth.collisi.com)
- Logout → Authelia-Logout-Endpoint

Diese Datei bleibt leer (nur der Kommentar) damit der Import in main.py
nicht geändert werden muss. Der Router wird in main.py einfach nicht
mehr eingebunden.

Authelia-Logout-URL:
    Für einen "Abmelden"-Button im Frontend:
    https://auth.collisi.com/logout
    (oder deine konfigurierte Authelia-Domain)
"""
