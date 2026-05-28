# API contract

## Public API

### POST `/api/leads`

Создать лид из формы.

Request:

```json
{
  "source": "form",
  "name": "Иван",
  "phone": "+79000000000",
  "email": "ivan@example.com",
  "telegram": "@ivan",
  "description": "Нужен корпоративный сайт",
  "consent": true,
  "website": "",
  "utm": {
    "utm_source": "direct"
  }
}
```

Responses:

- `201 { "id": "<uuid>" }`
- `400 { "error": "...", "fields": { ... } }`
- `429 { "error": "Слишком много запросов. Попробуйте позже." }`

## Admin actions

### `updateLeadStatusAction(leadId, formData)`

Server Action для `/admin/leads`.

Input:

- `status`: `LeadStatus`
- `managerComment`: string

Side effects:

- обновляет `Lead`
- создаёт `AuditLog` с before/after
- revalidate `/admin/leads`

### CMS/Admin server actions

- `updateCalculatorConfigAction` — редактирование цен, коэффициентов и доп. функций калькулятора.
- `updateSiteSettingsAction` — hero, контакты, FAQ, stats, меню.
- `upsertServiceAction`, `upsertCaseAction`, `upsertReviewAction` — базовый CRUD контента.
- `upsertArticleAction` — блог/новости + SEO-поля.
- `updateProjectProgressAction` — этап и процент готовности проекта + `ProjectEvent`.
- `updateNotificationSettingsAction` — каналы и шаблоны уведомлений.

## Public pages added after MVP

- `/blog`, `/blog/[slug]`
- `/news`, `/news/[slug]`
- `/privacy`, `/terms`, `/consent`, `/cookies`
- `/cabinet`, `/cabinet/login`
