# Architecture

## Stack

- Next.js 16 App Router.
- React Server Components по умолчанию.
- Client Components только для интерактивных UI: header drawer, modal, forms, accordion.
- PostgreSQL + Prisma.
- Auth.js Credentials provider для admin и client cabinet.

## Основные слои

- `src/app/(marketing)` — публичный сайт.
- `src/app/admin` — CMS/CRM shell.
- `src/app/cabinet` — личный кабинет клиента.
- `src/app/corp` — заготовка CorpGarpium (внутренняя платформа).
- `src/app/api` — Route Handlers.
- `src/components/ui` — UI-kit.
- `src/components/marketing` — публичные секции и формы.
- `src/components/admin` — admin UI.
- `src/lib` — Prisma, Auth, rate-limit, validators, site data.
- `src/lib/apps.ts` — определение зоны приложения по host и URL-хелперы.
- `prisma` — schema и seed.

## Мульти-поддоменная схема

Один Next.js инстанс обслуживает несколько логических приложений через `src/proxy.ts`:

| Host | Зона | Публичные URL | Внутренние маршруты |
|---|---|---|---|
| `garpium.com` | marketing | `/`, `/services`, `/blog` | без изменений |
| `admin.garpium.com` | admin | `/`, `/leads`, `/login` | rewrite → `/admin/*` |
| `client.garpium.com` | client | `/`, `/login` | rewrite → `/cabinet/*` |
| `corp.garpium.com` | corp | `/` | rewrite → `/corp` |

На основном домене `/admin/*` и `/cabinet/*` редиректят на соответствующие поддомены, если заданы `NEXT_PUBLIC_ADMIN_URL` и `NEXT_PUBLIC_CLIENT_URL`.

Локально без env-поддоменов всё продолжает работать по старым путям: `/admin`, `/cabinet`.

## CorpGarpium

`corp.garpium.com` — отдельная зона для будущей внутренней платформы команды (учёт задач, процессы, аналог YouGile). Сейчас это landing-заготовка; полноценный продукт планируется как отдельный модуль или репозиторий с общей БД/API.

## Next.js 16 note

В Next.js 16 Middleware переименован в Proxy. Host-based routing и защита admin/cabinet реализованы в `src/proxy.ts`.

## Data flow лида

```mermaid
flowchart LR
  Form[LeadForm] --> Api[POST api leads]
  Api --> Valid[Zod validation]
  Valid --> Spam[RateLimit + Honeypot]
  Spam --> DB[(PostgreSQL Lead)]
  DB --> Audit[AuditLog lead.created]
  Admin[Admin leads] --> DB
```
