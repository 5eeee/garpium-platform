<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:deploy-rules -->
# Production deploy

After any meaningful code or content change, deploy to production:

```bash
npm run deploy:prod
```

Credentials: copy `deploy/.deploy.example` → `deploy/.deploy.local` (gitignored). Server env stays in `deploy/.env.production` on the VPS only.
<!-- END:deploy-rules -->
