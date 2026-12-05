# Setup: Vercel + Supabase

## Frontend
1. Vercel project → Settings → Environment Variables.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from Supabase Project Settings → API.
3. Redeploy after adding variables.
4. Never add a Supabase `service_role` key to any `VITE_*` variable.

## Database
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/migrations/202612050001_initial_booking.sql`.
3. Verify that tenants, services, resources, bookings and resource_occupancies tables exist.
4. Create an owner account in Supabase Auth.
5. In SQL Editor, add that user's UUID to `public.tenant_members` for the intended tenant. Example:
   ```sql
   insert into public.tenant_members(tenant_id,user_id,role)
   values ('10000000-0000-4000-8000-000000000001','YOUR_AUTH_USER_UUID','owner');
   ```
6. Only after reviewing RLS and testing booking creation, switch the tenant to live:
   ```sql
   update public.tenants set mode='live' where slug='graphite-detailing';
   ```

## Current mode
GRAPHITE Detailing is intentionally configured as `preview`. Without Supabase credentials the booking flow stores demo data only in the same browser. This lets you inspect the interface but is not a real shared booking system.

## Build
Vercel framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
