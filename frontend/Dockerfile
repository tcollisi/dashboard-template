# frontend/Dockerfile
# ====================
#
# Zweistufiger Build (Multi-Stage):
# 1. "builder"-Stage: Node.js-Umgebung, installiert Dependencies und baut
#    die React-App zu statischen Dateien (HTML/CSS/JS).
# 2. "production"-Stage: schlanker nginx-Server, der nur die fertigen
#    statischen Dateien ausliefert - ohne Node.js, ohne npm, ohne Quellcode.
#    Ergebnis: sehr kleines, sicheres Produktions-Image.

# --- Stage 1: Build ---
FROM node:20-slim AS builder

WORKDIR /app

# Zuerst nur package.json und package-lock.json kopieren, damit npm ci
# gecached wird solange sich die Dependencies nicht ändern.
COPY package.json package-lock.json* ./
RUN npm ci

# Dann den Quellcode und bauen.
COPY . .
RUN npm run build
# Ergebnis liegt in /app/dist

# --- Stage 2: Produktion ---
FROM nginx:alpine

# Fertige statische Dateien aus der Builder-Stage in nginx's Webroot kopieren.
COPY --from=builder /app/dist /usr/share/nginx/html

# Eigene nginx-Konfiguration, die React-Router-Routing unterstützt
# (siehe nginx.conf - alle Routen auf index.html zurückfallen lassen).
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
