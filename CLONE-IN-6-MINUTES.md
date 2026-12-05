# Clone a tenant in six minutes

1. `pnpm tenant:new -- my-studio`
2. Edit `tenants/my-studio/business.json` (name, slug, timezone, accent, hours, services, resources).
3. Add optimized photos in the tenant folder and point `heroImage`/`gallery` to their public asset paths.
4. `pnpm tenant:validate -- my-studio`
5. `pnpm tenant:verify -- my-studio`
6. Keep mode=`preview` until Supabase tenant provisioning, owner membership, PWA metadata and smoke tests pass. Then set mode=`live` and run the real publish pipeline (not yet implemented in this scaffold).
