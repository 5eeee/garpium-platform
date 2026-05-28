# Security checklist

## MVP

- Server-side form validation with Zod.
- Client-side validation with react-hook-form + Zod resolver.
- Honeypot `website` field.
- In-memory rate limit:
  - `/api/leads`: 5 requests / 1 hour / IP.
  - login: 5 attempts / 15 minutes / IP.
- Passwords are stored as bcrypt hashes.
- `/admin/*` is protected by `src/proxy.ts`.
- Roles:
  - `ADMIN`, `MANAGER` can manage leads.
  - `EDITOR` can enter the admin shell but cannot manage leads in MVP.
  - `CLIENT` has no admin access.

## Later releases

- Persistent rate-limit storage.
- CSRF review for custom admin actions.
- Rich-text sanitization.
- AuditLog for all CMS actions.
- Sentry or equivalent for centralized errors.
