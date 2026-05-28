# Production deploy

## Server

- Provider: REG.RU Cloud VPS
- IP: `92.242.61.6`
- Domain: `garpium.com`
- App path: `/opt/garpium`

## Stack on server

- Docker Compose: `docker-compose.prod.yml`
- PostgreSQL 16 in container
- Next.js app in container on `127.0.0.1:3000`
- nginx on host as reverse proxy

## First deploy

```bash
# on local machine
tar -czf /tmp/garpium-deploy.tar.gz --exclude=node_modules --exclude=.next --exclude=.git .
scp /tmp/garpium-deploy.tar.gz root@92.242.61.6:/tmp/

# on server
mkdir -p /opt/garpium
tar -xzf /tmp/garpium-deploy.tar.gz -C /opt/garpium
cp deploy/.env.production.example deploy/.env.production
# fill secrets in deploy/.env.production
bash /opt/garpium/deploy/bootstrap-server.sh
```

## DNS in REG.RU

| Type | Host | Value |
|---|---|---|
| A | `@` | `92.242.61.6` |
| A | `www` | `92.242.61.6` |
| A | `admin` | `92.242.61.6` |
| A | `client` | `92.242.61.6` |
| A | `corp` | `92.242.61.6` |

Подробнее: `docs/ru/tech/subdomains.md`.

After DNS propagation:

```bash
certbot --nginx -d garpium.com -d www.garpium.com -d admin.garpium.com -d client.garpium.com -d corp.garpium.com --non-interactive --agree-tos -m admin@garpium.com --redirect
```

## Update deploy

```bash
cd /opt/garpium
docker compose -f docker-compose.prod.yml up -d --build
```

## Useful commands

```bash
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f app
docker compose -f docker-compose.prod.yml logs -f postgres
systemctl status nginx
```

## Security notes

- Change root password after first login.
- Prefer SSH keys over password auth.
- Keep secrets only in `deploy/.env.production` on the server.
- Set `RUN_SEED=false` after the first successful deploy.
