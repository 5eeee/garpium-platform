# GARPIUM

> **Полная техническая документация:** [docs/TECHNICAL.md](docs/TECHNICAL.md) · **GitHub:** [github.com/5eeee/garpium-platform](https://github.com/5eeee/garpium-platform)

Corporate web platform for GARPIUM studio

## Stack

- Next.js 16 App Router + React + TypeScript
- Tailwind CSS v4
- PostgreSQL + Prisma
- Auth.js

## Local setup

```bash
cp .env.example .env
npm install
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## Seed admin

- URL: `http://localhost:3000/admin/login`
- Email: `admin@garpium.ru`
- Password: `admin123456`

## Seed client

- URL: `http://localhost:3000/cabinet/login`
- Email: `client@garpium.ru`
- Password: `client123456`

Override with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

## Scripts

- `npm run dev` — start local dev server with webpack (Turbopack currently panics on this Windows path with Cyrillic characters).
- `npm run build` — generate Prisma client and build Next.js with webpack.
- `npm run lint` — run ESLint.
- `npm run db:migrate` — apply Prisma migrations in dev.
- `npm run db:seed` — seed admin, services, cases, site settings.
- `npm run db:studio` — open Prisma Studio.

## Documentation

- RU docs: `docs/ru/README.md`
- EN docs: `docs/en/README.md`
- Implementation plan: `docs/ru/spec/implementation-plan.md`

Update docs and `CHANGELOG.md` on every meaningful project change.
