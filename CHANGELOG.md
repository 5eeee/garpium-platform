# Changelog

## 1.0.0-mvp

- Added calculator release: database-backed `CalculatorConfig`, public calculator, admin calculator editor, and lead `calcSnapshot`.
- Added basic CMS for site settings, services, cases, reviews, blog/news articles.
- Added blog/news public pages with SEO fields and schema.org JSON-LD.
- Added CRM clients, projects, project progress, project events, documents, and client cabinet.
- Added notification settings and email/Telegram notification stubs.
- Added legal pages, 401/429 branded pages, messenger CTA links, admin audit page.
- Added public marketing pages: home, services, service detail, cases, case detail, contacts.
- Added lead form with client/server validation, honeypot, and IP rate limit.
- Added `POST /api/leads`.
- Added admin shell with Auth.js credentials login.
- Added `/admin/leads` CRM list, filters, status update, manager comment.
- Added `AuditLog` for lead creation and lead status changes.
- Added sitemap, robots, branded 404 and global 500 pages.
- Added RU/EN documentation.

## 0.1.0

- Initialized Next.js 16 project with TypeScript, Tailwind v4, ESLint.
- Added PostgreSQL Docker Compose.
- Added Prisma schema and seed.
- Added design tokens and UI kit primitives.
