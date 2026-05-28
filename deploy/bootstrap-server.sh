#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/opt/garpium"
DOMAIN="garpium.com"
EMAIL="admin@garpium.com"

export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y ca-certificates curl gnupg nginx certbot python3-certbot-nginx

if ! command -v docker >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  chmod a+r /etc/apt/keyrings/docker.gpg
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
    $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
fi

systemctl enable docker nginx
systemctl start docker nginx

mkdir -p "$APP_DIR"
cd "$APP_DIR"

if [ ! -f docker-compose.prod.yml ]; then
  echo "Project files missing in $APP_DIR"
  exit 1
fi

docker compose -f docker-compose.prod.yml down || true
docker volume rm garpium_garpium_pg_data 2>/dev/null || true
docker compose -f docker-compose.prod.yml up -d --build

install -m 644 deploy/nginx/garpium.conf /etc/nginx/sites-available/garpium
ln -sf /etc/nginx/sites-available/garpium /etc/nginx/sites-enabled/garpium
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

if certbot certificates 2>/dev/null | grep -q "$DOMAIN"; then
  certbot renew --quiet || true
else
  certbot --nginx \
    -d "$DOMAIN" \
    -d "www.$DOMAIN" \
    --non-interactive \
    --agree-tos \
    -m "$EMAIL" \
    --redirect || echo "Certbot skipped: configure DNS A records first"
fi

docker compose -f docker-compose.prod.yml ps
