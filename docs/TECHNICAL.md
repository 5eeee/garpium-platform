# Техническая документация — GARPIUM Platform

> Репозиторий: [github.com/5eeee/garpium-platform](https://github.com/5eeee/garpium-platform)  
> **Прод:** https://garpium.com/  
> Автор: Владимир Кутомкин

## 1. Назначение

Корпоративная платформа веб-студии **GARPIUM**: маркетинговый сайт, приём лидов, CRM, админ-панель, личный кабинет клиента, блог, кейсы, услуги, документы.

## 2. Стек

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Prisma 7 · PostgreSQL · Auth.js (NextAuth v5) · Zod · React Hook Form

## 3. Структура

```
src/app/
├── (marketing)/     # /, /services, /cases, /blog, /contacts
├── admin/           # /admin/login, /admin/*
├── cabinet/         # /cabinet/login, /cabinet
├── corp/            # /corp
└── api/
    ├── auth/[...nextauth]/
    └── leads/
prisma/schema.prisma
docker-compose.yml
scripts/deploy-prod.mjs
```

## 4. Переменные окружения

| Переменная | Описание |
|------------|----------|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Секрет Auth.js |
| `AUTH_URL`, `NEXT_PUBLIC_BASE_URL` | URL приложения |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Seed-админ |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Уведомления о лидах |
| `RESEND_API_KEY` | Email (опционально) |

## 5. Модели Prisma

`User`, `Lead`, `Article`, `Service`, `CaseStudy`, `Client`, `Project`, `ProjectEvent`, `Document`, `CalculatorConfig`, `AuditLog`, `SiteSettings`, `Review`, `NotificationSetting`

Enums: `UserRole`, `LeadStatus`, `ArticleKind`, `PublishStatus`, `ProjectStage`

## 6. API

| Метод | Путь | Описание |
|-------|------|----------|
| * | `/api/auth/[...nextauth]` | Auth.js (login, session) |
| POST | `/api/leads` | Создание лида (rate limit 5/час) |

Остальная логика — **Server Actions** в `src/app/admin/*/actions.ts`, `cabinet/actions.ts`.

## 7. Локальный запуск

```bash
cp .env.example .env
docker compose up -d          # Postgres :55432
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Seed admin: `admin@garpium.ru` / `admin123456`

## 8. Production

```bash
npm run build
npm run deploy:prod           # SSH deploy на VPS /opt/garpium
# или docker compose -f docker-compose.prod.yml up -d
```

## 9. Скрипты npm

| Скрипт | Назначение |
|--------|------------|
| `dev`, `dev:phone` | Dev-сервер |
| `build`, `start` | Production |
| `db:generate`, `db:migrate`, `db:seed`, `db:studio` | Prisma |
| `deploy:prod` | Деплой на VPS |
| `setup:dns` | DNS Reg.ru |
| `hero:video` | Конвертация hero-видео (ffmpeg) |
