# GARPIUM Plan: Stage 0 + MVP

The project has been moved from a static prototype to a Next.js 16 App Router application.

## MVP result

- Local run via Docker PostgreSQL and `npm run dev`.
- Tailwind v4 design tokens and UI kit.
- Public pages: `/`, `/services`, `/services/[slug]`, `/cases`, `/cases/[slug]`, `/contacts`.
- Lead form to `POST /api/leads`.
- Admin shell with Auth.js.
- `/admin/leads` list, filters, status updates.
- Basic SEO, branded error pages, RU/EN documentation.

## Out of scope

- Release 1.1: calculator.
- Release 1.2: full content CMS.
- Release 2.0: blog and rich-text.
- Release 4.0+: client cabinet.
