# Services wheel orbit backup

Single-orbit implementation saved before dual-orbit refactor (2026-05-27).

To restore the previous wheel:

1. Copy `services-mobile-wheel.backup-single-orbit.tsx` over `services-mobile-wheel.tsx`
2. Redeploy with `npm run deploy:prod`

The backup matches the version where scroll arc and numbers shared one visible orbit radius (455px).
