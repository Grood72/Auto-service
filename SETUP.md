# Setup

1. Install Node.js 22+ and pnpm.
2. `pnpm install`
3. `cp .env.example .env.local`; add only the public Supabase URL and anon key to VITE_ variables.
4. `pnpm exec astryx init`; inspect generated instructions.
5. `pnpm exec astryx component Button`; use the exact installed-version API.
6. `pnpm dev`.

## Supabase
Create a Supabase project. Review and apply `supabase/migrations` using the Supabase CLI. Set Edge Function secrets: `SUPABASE_SERVICE_ROLE_KEY`, `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, VAPID keys. Do not place service-role or model keys in frontend env vars.

## Cloudflare Pages
Build command: `pnpm build`; output: `dist`. Add SPA fallback routing for deep tenant URLs. Configure PWA manifests and tenant-specific worker scopes before enabling install prompts in production.
