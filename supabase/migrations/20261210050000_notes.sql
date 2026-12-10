-- A signed-in user's private notes on an episode, each pinned to a time in the video. Only the author can see or change them.
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  episode_id uuid not null references public.episodes on delete cascade,
  at_ms int not null check (at_ms >= 0),
  body text not null check (length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists notes_user_episode_idx on public.notes (user_id, episode_id, at_ms);

alter table public.notes enable row level security;
drop policy if exists "own notes" on public.notes;
create policy "own notes" on public.notes for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
