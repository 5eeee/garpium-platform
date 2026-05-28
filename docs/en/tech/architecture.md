# Architecture

## Stack

- Next.js 16 App Router.
- React Server Components by default.
- Client Components only for interactive UI: drawer, modal, forms, accordion.
- PostgreSQL + Prisma.
- Auth.js Credentials provider for `/admin`.

## Layers

- `src/app/(marketing)` — public website.
- `src/app/admin` — CMS/CRM shell.
- `src/app/api` — Route Handlers.
- `src/components/ui` — UI kit.
- `src/components/marketing` — public sections and forms.
- `src/components/admin` — admin UI.
- `src/lib` — Prisma, Auth, rate-limit, validators, site data.
- `prisma` — schema and seed.

## Next.js 16 note

In Next.js 16, Middleware is now called Proxy. Admin protection is implemented in `src/proxy.ts`.

## Lead flow

```mermaid
flowchart LR
  Form[LeadForm] --> Api[POST api leads]
  Api --> Valid[Zod validation]
  Valid --> Spam[RateLimit + Honeypot]
  Spam --> DB[(PostgreSQL Lead)]
  DB --> Audit[AuditLog lead.created]
  Admin[Admin leads] --> DB
```
