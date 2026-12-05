# Acceptance status — initial clean-room scaffold

## Implemented in this drop
- [x] React 19 / TypeScript strict / Vite app scaffold.
- [x] Shared tenant-aware routes `/s/:slug/` and `/s/:slug/owner/`.
- [x] Two visibly different demo tenants sourced from `business.json`, not hard-coded in UI.
- [x] Client booking flow preview with local-only demo data and explicit warning.
- [x] Owner preview reading the local demo booking.
- [x] Astryx theme wrapper, reset/base CSS imports and explicit cascade layer order.
- [x] Initial tenant-scoped schema with composite tenant foreign keys and resource occupancy exclusion.
- [x] Basic Edge Function entrypoints and tenant pipeline commands.
- [x] Environment template and setup/clone docs.

## Not yet implemented / not verified
- [ ] SQL RPC `create_public_booking` and transactional move/cancel/block functions.
- [ ] Schedule calendars, working-hour exceptions, timezone edge cases, multi-day allocation.
- [ ] Booking access token hash issuance, retry-safe token retrieval and cancellation.
- [ ] Full RLS tests and least-privilege grants for every table/function.
- [ ] Supabase Auth owner flow and owner tenant membership tests.
- [ ] AI client/owner tool router, budget counters, fallback and model integration.
- [ ] VAPID push, cron/outbox lease worker, deduplication and ICS export.
- [ ] Tenant-specific generated manifests/icons and production service-worker isolation.
- [ ] Playwright end-to-end booking-to-owner flow and concurrency/integration SQL tests.
- [ ] Dependency lockfile, `pnpm install`, build, tests, Supabase deploy and Cloudflare Pages deploy.

No claim of production readiness or successful external integration is made. Credentials and external accounts were not available in this build session.
