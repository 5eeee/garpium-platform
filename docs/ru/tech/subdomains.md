# Subdomains

## Карта доменов

| Домен | Назначение |
|---|---|
| `garpium.com` | Публичный маркетинговый сайт |
| `admin.garpium.com` | CMS/CRM команды GARPIUM, админка на `/` |
| `client.garpium.com` | Личный кабинет клиента |
| `corp.garpium.com` | CorpGarpium — внутренняя платформа (в разработке) |

## DNS (REG.RU)

| Type | Host | Value |
|---|---|---|
| A | `@` | `92.242.61.6` |
| A | `www` | `92.242.61.6` |
| A | `admin` | `92.242.61.6` |
| A | `client` | `92.242.61.6` |
| A | `corp` | `92.242.61.6` |

### Автоматически через API

1. В REG.RU: [Настройки API](https://www.reg.ru/user/account/#/settings/api/) — включить API и добавить свой IP в whitelist.
2. В `deploy/.deploy.local`:
   ```env
   REGRU_USERNAME=логин
   REGRU_PASSWORD=пароль-или-api-ключ
   ```
3. Запуск:
   ```bash
   npm run setup:dns
   ```

### Вручную в панели REG.RU

Домены → `garpium.com` → DNS-серверы и управление зоной → Добавить запись → тип **A**, поддомен `admin` / `client` / `corp`, значение `92.242.61.6`.

## SSL

```bash
certbot --nginx \
  -d garpium.com \
  -d www.garpium.com \
  -d admin.garpium.com \
  -d client.garpium.com \
  -d corp.garpium.com \
  --non-interactive --agree-tos -m admin@garpium.com --redirect
```

## Env на сервере

В `deploy/.env.production`:

```env
AUTH_COOKIE_DOMAIN=.garpium.com
NEXT_PUBLIC_BASE_URL=https://garpium.com
NEXT_PUBLIC_ADMIN_URL=https://admin.garpium.com
NEXT_PUBLIC_CLIENT_URL=https://client.garpium.com
NEXT_PUBLIC_CORP_URL=https://corp.garpium.com
```

`AUTH_COOKIE_DOMAIN` позволяет одной сессии Auth.js работать на всех поддоменах `*.garpium.com`.

## Локальная разработка

Без env-поддоменов:

- `http://localhost:3000` — marketing + `/admin` + `/cabinet`

С поддоменами через `hosts`:

```
127.0.0.1 admin.localhost
127.0.0.1 client.localhost
127.0.0.1 corp.localhost
```

И env:

```env
ADMIN_HOST=admin.localhost
CLIENT_HOST=client.localhost
CORP_HOST=corp.localhost
NEXT_PUBLIC_ADMIN_URL=http://admin.localhost:3000
NEXT_PUBLIC_CLIENT_URL=http://client.localhost:3000
NEXT_PUBLIC_CORP_URL=http://corp.localhost:3000
```

## Связь с основным сайтом

- В футере маркетинга ссылка «Личный кабинет» ведёт на `client.garpium.com`.
- С `/admin` и `/cabinet` на `garpium.com` — редирект на поддомены.
- Обновления проектов в админке реvalidate и `/cabinet` (внутренний путь).
