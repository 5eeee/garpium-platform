# Data model

Source of truth: `prisma/schema.prisma`. In Prisma 7, database connection is configured in `prisma.config.ts`, and runtime client uses `@prisma/adapter-pg`.

## Enums

- `UserRole`: `ADMIN`, `MANAGER`, `EDITOR`, `CLIENT`.
- `LeadStatus`: `NEW`, `IN_PROGRESS`, `WAITING_REPLY`, `DONE`, `ARCHIVED`.

## Models

### User

Admins and future clients. MVP uses a seeded admin with `passwordHash` and `ADMIN` role.

### Lead

Public form submission with source, contact fields, description, status, manager comment, UTM data, and a reserved `calcSnapshot` field for release 1.1.

### Service

Seeded services for `/services` and `/services/[slug]`.

### CaseStudy

Seeded cases for `/cases` and `/cases/[slug]`.

### SiteSettings

Singleton `default`: hero copy, contacts, stats, FAQ, menu links.

### AuditLog

Action log for lead creation and lead status updates.
