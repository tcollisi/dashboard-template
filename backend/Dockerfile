# backend/Dockerfile
# ===================
#
# Baut das Docker-Image für das FastAPI-Backend.
#
# Multi-Stage würde hier den Image-Size verkleinern, ist aber für ein
# Python-Backend weniger kritisch als bei Node.js. Einfacher Aufbau
# reicht für den Start völlig aus.

# Basis-Image: schlankes Python 3.12 auf Debian Slim.
# "slim" = ohne viele vorinstallierte System-Tools, spart ~200 MB.
FROM python:3.12-slim

# Verhindert, dass Python .pyc-Dateien schreibt (spart etwas I/O im Container)
# und stellt sicher, dass Python-Output sofort im Docker-Log erscheint statt
# gepuffert zu werden (wichtig für Live-Logging).
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Dependencies ZUERST kopieren und installieren, BEVOR der eigentliche Code
# kopiert wird. Docker cached jeden Layer - ändert sich nur der Code (nicht
# die requirements.txt), muss pip install beim nächsten Build NICHT erneut
# laufen. Das spart bei häufigen Code-Änderungen viel Build-Zeit.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Erst jetzt den eigentlichen Anwendungscode kopieren.
COPY . .

EXPOSE 8000

# Startet den uvicorn-Server. `--host 0.0.0.0` macht den Port innerhalb
# des Docker-Netzwerks erreichbar (nicht nur localhost im Container).
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
