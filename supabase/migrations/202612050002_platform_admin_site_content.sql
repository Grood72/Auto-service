-- Central platform admin and per-tenant website content.
create table if not exists public.platform_admins(
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create or replace function public.is_platform_admin()
returns boolean language sql stable security definer
set search_path=public,pg_temp
as $$ select exists(select 1 from public.platform_admins where user_id=auth.uid()) $$;
revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to authenticated;
alter table public.platform_admins enable row level security;
create policy "platform admin reads own grant" on public.platform_admins
for select to authenticated using(user_id=auth.uid());

create table if not exists public.tenant_site_content(
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  draft_content jsonb not null,
  published_content jsonb,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
alter table public.tenant_site_content enable row level security;
create policy "public reads published tenant content" on public.tenant_site_content
for select to anon,authenticated using(published_content is not null);
create policy "platform admin reads all site drafts" on public.tenant_site_content
for select to authenticated using(public.is_platform_admin());
create policy "platform admin creates site content" on public.tenant_site_content
for insert to authenticated with check(public.is_platform_admin());
create policy "platform admin updates site content" on public.tenant_site_content
for update to authenticated using(public.is_platform_admin()) with check(public.is_platform_admin());
grant select on public.tenant_site_content to anon,authenticated;
grant insert,update,delete on public.tenant_site_content to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('tenant-site-assets','tenant-site-assets',true,10485760,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do nothing;
create policy "public reads tenant site assets" on storage.objects
for select to anon,authenticated using(bucket_id='tenant-site-assets');
create policy "platform admin uploads tenant assets" on storage.objects
for insert to authenticated with check(bucket_id='tenant-site-assets' and public.is_platform_admin());
create policy "platform admin updates tenant assets" on storage.objects
for update to authenticated using(bucket_id='tenant-site-assets' and public.is_platform_admin())
with check(bucket_id='tenant-site-assets' and public.is_platform_admin());
create policy "platform admin deletes tenant assets" on storage.objects
for delete to authenticated using(bucket_id='tenant-site-assets' and public.is_platform_admin());
