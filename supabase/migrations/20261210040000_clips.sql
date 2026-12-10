-- Short clips of an episode, from Iconik SUBCLIP assets (in/out points on the episode's video).
create table if not exists public.clips (
  id uuid primary key default gen_random_uuid(),
  episode_id uuid not null references public.episodes on delete cascade,
  iconik_asset_id uuid not null unique,
  title text not null,
  start_ms int not null,
  end_ms int not null,
  synced_at timestamptz not null default now()
);
create index if not exists clips_episode_idx on public.clips (episode_id, start_ms);

alter table public.clips enable row level security;
drop policy if exists "signed-in read published" on public.clips;
create policy "signed-in read published" on public.clips for select to authenticated
  using (exists (select 1 from public.episodes e join public.series s on s.id = e.series_id where e.id = episode_id and s.published));
