# Security checklist

## MVP

- Серверная валидация форм через Zod.
- Клиентская валидация через react-hook-form + Zod resolver.
- Honeypot `website` для форм.
- In-memory rate limit:
  - `/api/leads`: 5 запросов / 1 час / IP.
  - login: 5 попыток / 15 минут / IP.
- Пароли seed-пользователей хранятся как bcrypt hash.
- `/admin/*` закрыт через `src/proxy.ts`.
- Роли:
  - `ADMIN`, `MANAGER` могут управлять лидами.
  - `EDITOR` может входить в admin shell, но в MVP не управляет лидами.
  - `CLIENT` не имеет admin-доступа.

## Следующие релизы

- Persistent rate limit storage.
- CSRF review для всех кастомных admin actions.
- Sanitization rich-text контента.
- AuditLog для всех действий CMS.
- Sentry или аналог для централизованных ошибок.
