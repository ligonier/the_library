-- Clips a signed-in user makes from an episode: in and out points on its video. Private to their author, like notes.
create table if not exists public.user_clips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  episode_id uuid not null references public.episodes on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 200),
  start_ms int not null check (start_ms >= 0),
  end_ms int not null check (end_ms > start_ms),
  created_at timestamptz not null default now()
);
create index if not exists user_clips_user_episode_idx on public.user_clips (user_id, episode_id, start_ms);

alter table public.user_clips enable row level security;
drop policy if exists "own clips" on public.user_clips;
create policy "own clips" on public.user_clips for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
