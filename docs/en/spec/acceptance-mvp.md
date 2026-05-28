# Acceptance MVP

## Functionality

- `/`, `/services`, `/services/[slug]`, `/cases`, `/cases/[slug]`, `/contacts` open without 500 errors.
- Lead form creates `Lead` in PostgreSQL.
- Successful submit shows a success message.
- Honeypot rejects the bot-only `website` field.
- Rate limit restricts repeated submissions.
- `/admin/login` authenticates the seeded admin.
- `/admin/leads` shows leads and filters by status/search query.
- Status changes write `AuditLog`.

## Responsive

Check 375, 390, 768, 1024, 1280, 1440px:

- No horizontal scroll.
- Header switches to a mobile drawer.
- Hero visual does not break the layout.
- Cards collapse into one column on mobile.

## Security

- Passwords are stored as bcrypt hashes.
- `/admin/*` is protected via `src/proxy.ts`.
- `EDITOR` cannot manage leads in MVP.
- Server validation does not trust the client.

## Documentation

- README documents local setup.
- `docs/ru/tech/data-model.md` matches `prisma/schema.prisma`.
- New APIs are reflected in `docs/ru/tech/api-contract.md`.
