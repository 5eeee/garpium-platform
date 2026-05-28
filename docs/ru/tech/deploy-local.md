# Local deploy

## Требования

- Node.js 20+
- npm
- Docker Desktop

## Запуск с нуля

```bash
cp .env.example .env
npm install
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

Приложение откроется на `http://localhost:3000`.
PostgreSQL из Docker опубликован на `localhost:55432`, чтобы не конфликтовать с локально установленным PostgreSQL на `5432`.
Скрипты `dev` и `build` используют webpack: в текущем пути Windows с кириллицей Turbopack падает с internal panic.

## Seed admin

- Email: `admin@garpium.ru`
- Password: `admin123456`

Можно переопределить через `SEED_ADMIN_EMAIL` и `SEED_ADMIN_PASSWORD`.

## Проверка

- Открыть `/`.
- Отправить форму заявки.
- Войти в `/admin/login`.
- Проверить заявку в `/admin/leads`.
- Сменить статус и убедиться, что действие прошло без ошибки.
