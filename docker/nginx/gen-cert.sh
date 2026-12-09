#!/bin/sh
# Membuat sertifikat self-signed sekali saja, disimpan di volume nginx_certs.
set -e
DIR=/etc/nginx/certs
if [ ! -f "$DIR/server.crt" ]; then
    mkdir -p "$DIR"
    openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
        -keyout "$DIR/server.key" -out "$DIR/server.crt" \
        -subj "/C=ID/O=Kelompok 1 TMJ 3A/CN=localhost" \
        -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
    chmod 600 "$DIR/server.key"
    echo "Sertifikat self-signed dibuat di $DIR"
fi
