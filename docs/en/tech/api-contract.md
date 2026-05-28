# API contract

## Public API

### POST `/api/leads`

Create a lead from the public form.

Request:

```json
{
  "source": "form",
  "name": "Ivan",
  "phone": "+79000000000",
  "email": "ivan@example.com",
  "telegram": "@ivan",
  "description": "Need a corporate website",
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
- `429 { "error": "Too many requests..." }`

## Admin actions

### `updateLeadStatusAction(leadId, formData)`

Server Action for `/admin/leads`.

Input:

- `status`: `LeadStatus`
- `managerComment`: string

Side effects:

- updates `Lead`
- creates `AuditLog` with before/after
- revalidates `/admin/leads`
