# Local deploy

## Requirements

- Node.js 20+
- npm
- Docker Desktop

## Fresh setup

```bash
cp .env.example .env
npm install
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

The app runs at `http://localhost:3000`.
Docker PostgreSQL is exposed on `localhost:55432` to avoid conflicts with locally installed PostgreSQL on `5432`.
`dev` and `build` scripts use webpack because Turbopack currently panics on this Windows path with Cyrillic characters.

## Seed admin

- Email: `admin@garpium.ru`
- Password: `admin123456`

Override with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

## Manual check

- Open `/`.
- Submit the lead form.
- Sign in at `/admin/login`.
- Check the lead in `/admin/leads`.
- Change status and verify no error occurs.
