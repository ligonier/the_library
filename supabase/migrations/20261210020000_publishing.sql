-- Admins choose which Iconik series are visible in the app (/admin). Series start hidden.
alter table public.series
  add column if not exists published boolean not null default false,
  add column if not exists sync_status text check (sync_status in ('syncing', 'ok', 'error')),
  add column if not exists sync_error text;

-- Keep what is already live (CAL14) visible.
update public.series set published = true, sync_status = 'ok' where sync_status is null;

-- Signed-in users see only published series and their episodes; the admin page reads everything with the secret key.
drop policy if exists "signed-in read" on public.series;
drop policy if exists "signed-in read" on public.episodes;
drop policy if exists "signed-in read" on public.transcript_segments;
create policy "signed-in read published" on public.series for select to authenticated using (published);
create policy "signed-in read published" on public.episodes for select to authenticated
  using (exists (select 1 from public.series s where s.id = series_id and s.published));
create policy "signed-in read published" on public.transcript_segments for select to authenticated
  using (exists (select 1 from public.episodes e join public.series s on s.id = e.series_id where e.id = episode_id and s.published));

-- Admin role lives in app_metadata, which users cannot change themselves.
update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'
  where email = 'justin@besteman.io';
