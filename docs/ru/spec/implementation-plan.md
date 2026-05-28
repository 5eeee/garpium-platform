# План GARPIUM: Этап 0 + MVP

## Текущее состояние

Проект переведён со статического прототипа на Next.js 16 App Router. Старые `index.html` и `styles.css` заменены на полноценную структуру приложения.

## Целевой результат первой итерации

| Критерий | Проверка |
| --- | --- |
| Локальный запуск | `docker compose up -d` + `npm run dev` по README |
| Дизайн-система | Tailwind v4 tokens + UI-kit |
| Публичный сайт | `/`, `/services`, `/services/[slug]`, `/cases`, `/cases/[slug]`, `/contacts` |
| Лиды | Форма на сайте -> `POST /api/leads` -> PostgreSQL |
| Админка | `/admin` под Auth.js; `/admin/leads` — список, фильтр, смена статуса |
| SEO | `sitemap.ts`, `robots.ts`, metadata/OG |
| Ошибки | Брендированные 404/500, 403 для admin |
| Документация | `docs/ru`, `docs/en`, `CHANGELOG.md`, README |

## Архитектура

```mermaid
flowchart TB
  subgraph public [Public Marketing]
    Pages[App Router Pages]
    UI[UI Kit + Sections]
    Pages --> UI
  end

  subgraph api [Server Layer]
    Routes[Route Handlers]
    Valid[Zod Validation]
    Spam[RateLimit + Honeypot]
    Routes --> Valid
    Valid --> Spam
  end

  subgraph data [Data]
    Prisma[Prisma ORM]
    PG[(PostgreSQL)]
    Prisma --> PG
  end

  subgraph admin [Admin CMS Shell]
    Auth[Auth.js]
    AdminUI[Admin Layout]
    Auth --> AdminUI
  end

  Pages --> Routes
  AdminUI --> Prisma
  Routes --> Prisma
```

## Scope MVP

- Этап 0: Next.js, TypeScript, Tailwind tokens, UI-kit, PostgreSQL, Prisma, Auth.js, docs.
- MVP: маркетинг-страницы, услуги, кейсы, контакты, форма лида, антиспам, admin leads CRM, базовый SEO.

## Вне Scope MVP

- Релиз 1.1: калькулятор и `CalculatorConfig`.
- Релиз 1.2: CMS CRUD кейсов, отзывов, FAQ, медиа.
- Релиз 2.0: блог и rich-text.
- Релиз 4.0+: клиентский кабинет.

## Acceptance Criteria

- Все публичные URL открываются без 500.
- Форма создаёт запись в `Lead` и показывает success.
- Honeypot и rate limit отсекают спам.
- Admin login/logout работает.
- Смена статуса лида пишет `AuditLog`.
- README запускает проект с нуля.
