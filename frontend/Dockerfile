# frontend/Dockerfile
#
# Kein Build-Step mehr - nur statische Dateien in nginx kopieren.
# Die App läuft komplett im Browser via CDN-Imports.

FROM nginx:alpine

# Statische Dateien ins nginx-Webroot kopieren
COPY index.html /usr/share/nginx/html/
COPY src/       /usr/share/nginx/html/src/

# nginx-Konfiguration für SPA und Proxy zum Backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
