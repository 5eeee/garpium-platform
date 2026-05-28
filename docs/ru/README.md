# GARPIUM Docs

GARPIUM — корпоративная веб-платформа студии разработки: маркетинг-сайт, лидогенерация, собственная CMS/CRM, а в следующих релизах — блог, кабинет клиента, проекты, документы и уведомления.

## Технологии

- Next.js 16 App Router, React, TypeScript
- Tailwind CSS v4
- PostgreSQL + Prisma
- Auth.js
- Resend и Telegram Bot API в будущих релизах уведомлений

## Навигация

- [План реализации](./spec/implementation-plan.md)
- [Product overview](./spec/product-overview.md)
- [Roadmap](./spec/roadmap.md)
- [Acceptance MVP](./spec/acceptance-mvp.md)
- [Architecture](./tech/architecture.md)
- [Data model](./tech/data-model.md)
- [API contract](./tech/api-contract.md)
- [Security](./tech/security.md)
- [Deploy local](./tech/deploy-local.md)
- [Deploy production](./tech/deploy-production.md)

## Правило обновления

При добавлении страницы, API, таблицы, env-переменной или модуля нужно обновлять релевантный документ и `CHANGELOG.md`.
