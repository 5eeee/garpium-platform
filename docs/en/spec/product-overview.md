# Product overview

GARPIUM is a corporate web platform for a development studio. In the MVP it covers the marketing website, lead generation, and a basic CRM for leads; later releases expand it into CMS, blog, client cabinet, project management, documents, and notifications.

## Value

- Present studio expertise quickly and with a premium feel.
- Capture leads through forms and the future calculator.
- Manage inbound requests in `/admin/leads`.
- Store content and settings in the database rather than manual JSON files.

## Product principles

- Premium minimalism: graphite dark `#1E1E1E`, accent `#E2DE00`, generous spacing.
- Mobile-first: interfaces are checked from 375–414px first.
- Speed and accessibility: light SVG/WebP, `next/image`, semantic markup.
- Secure by default: validation, rate limit, honeypot, roles.
- Scalable data model: Prisma models are ready for CMS/CRM growth.

## MVP scope

- Home, services, cases, contacts.
- Lead form and `POST /api/leads`.
- Auth.js login for admin.
- `/admin/leads`: filters, statuses, manager comment.
- `AuditLog` for lead creation and updates.
