# Acceptance status — booking milestone

## Added in this milestone
- [x] React 19 / TypeScript strict / Vite entry point and Vercel SPA rewrite.
- [x] Tenant-aware client and owner routes: `/s/:slug/` and `/s/:slug/owner/`.
- [x] Tenant configuration files for GRAPHITE Detailing and Urban Garage.
- [x] Mobile-first client screens: home, services, date/time selection, customer and vehicle details, confirmation.
- [x] Explicit preview mode with browser-local demo bookings and a visible warning.
- [x] Supabase client bootstrap using only public URL + anon key.
- [x] Initial SQL schema for tenants, services, resources, memberships, bookings and resource occupancy.
- [x] PostgreSQL exclusion constraint to prevent overlapping active resource reservations.
- [x] Public slot lookup and atomic booking RPC with resource row locks, tenant/service lookup, price snapshot and hashed access token.
- [x] Basic owner email/password login and tenant-filtered booking list via RLS.
- [x] Setup notes for Supabase and Vercel environment variables.

## Still required before production
- [ ] Apply migration to a real Supabase project and verify SQL in PostgreSQL.
- [ ] Add owner user to `tenant_members`, verify RLS and test cross-tenant access denial.
- [ ] Add secure guest booking lookup/cancellation/rescheduling by access token; current UI only displays the token.
- [ ] Improve idempotency replay so a retried request can recover the same guest access capability without exposing token hashes.
- [ ] Add business-hours exceptions, days off, multi-day allocation and configurable resource schedules.
- [ ] Owner actions: mark arrived/completed/paid/refunded, manually create/move/cancel bookings, edit services/prices and studio settings.
- [ ] Full SQL concurrency, RLS, idempotency and Playwright end-to-end tests.
- [ ] AI assistant server-side tool loop, scopes, budgets and safe fallback.
- [ ] Tenant-scoped PWA manifests/service workers, Web Push outbox and ICS.
- [ ] Install Astryx components from the official package, verify its current API and apply the design system to the final component set.
- [ ] Run dependency install, production build and automated tests; deploy and verify with real Supabase credentials.

The live database is not connected by this commit. GRAPHITE Detailing remains in `preview`; preview bookings stay in the current browser and are not shared across devices. Do not treat this milestone as production-ready.
