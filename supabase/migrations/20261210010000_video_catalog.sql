-- Video catalog synced from Iconik (scripts/sync-iconik.mjs). Iconik stays the source of truth;
-- these tables are a read copy for the app. Video plays from Brightcove by reference id.
create table if not exists public.series (
  id uuid primary key default gen_random_uuid(),
  iconik_collection_id uuid not null unique,
  collection_name text not null,
  series_title text,
  description text,
  synced_at timestamptz not null default now()
);

create table if not exists public.episodes (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.series on delete cascade,
  iconik_asset_id uuid not null unique,
  episode_title text not null,
  episode_number int,
  product_code text,
  speaker text,
  release_date date,
  summary text,
  topics text[] not null default '{}',
  duration_ms int,
  brightcove_reference_id text,
  synced_at timestamptz not null default now()
);
create index if not exists episodes_series_idx on public.episodes (series_id, episode_number);
create index if not exists episodes_topics_idx on public.episodes using gin (topics);

create table if not exists public.transcript_segments (
  id bigint generated always as identity primary key,
  episode_id uuid not null references public.episodes on delete cascade,
  start_ms int not null,
  end_ms int not null,
  text text not null
);
create index if not exists transcript_segments_episode_idx on public.transcript_segments (episode_id, start_ms);

-- Any signed-in user may read (sign-up is already limited to the allowlist); only the sync, using the secret key, writes.
alter table public.series enable row level security;
alter table public.episodes enable row level security;
alter table public.transcript_segments enable row level security;
create policy "signed-in read" on public.series for select to authenticated using (true);
create policy "signed-in read" on public.episodes for select to authenticated using (true);
create policy "signed-in read" on public.transcript_segments for select to authenticated using (true);
