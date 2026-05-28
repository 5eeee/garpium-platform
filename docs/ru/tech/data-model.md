# Data model

Источник истины: `prisma/schema.prisma`. Подключение к БД в Prisma 7 задаётся в `prisma.config.ts`, а runtime-клиент использует `@prisma/adapter-pg`.

## Enums

- `UserRole`: `ADMIN`, `MANAGER`, `EDITOR`, `CLIENT`.
- `LeadStatus`: `NEW`, `IN_PROGRESS`, `WAITING_REPLY`, `DONE`, `ARCHIVED`.

## Models

### User

Администраторы и будущие клиенты. В MVP используется seed admin с `passwordHash` и ролью `ADMIN`.

### Lead

Заявка с публичной формы:

- `source`
- `name`, `phone`, `email`, `telegram`
- `description`
- `status`
- `managerComment`
- `calcSnapshot` зарезервирован для релиза 1.1
- `utm`

### Service

Seed-услуги для `/services` и `/services/[slug]`.

### CaseStudy

Seed-кейсы для `/cases` и `/cases/[slug]`.

### SiteSettings

Singleton `default`: hero copy, контакты, stats, FAQ, menu links.

### AuditLog

Журнал действий: создание лида и смена статуса. В следующих релизах будет расширяться на все admin actions.

### CalculatorConfig

Активный конфиг калькулятора: базовые цены, коэффициенты, доп. функции, шаг округления и процент диапазона.

### Review

Отзывы для публичной главной и CMS.

### Article

Блог и новости: `kind`, `status`, title/excerpt/body, category, tags, SEO/OG/canonical, даты публикации.

### Client / Project / ProjectEvent / Document

CRM и ЛК: клиент связан с `User`, проекты имеют stage/progress, события фиксируют историю, документы привязаны к клиенту и проекту.

### NotificationSetting

Настройки каналов Email/Telegram и шаблоны уведомлений.
