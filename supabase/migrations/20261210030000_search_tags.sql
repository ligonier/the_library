-- Short search phrases per episode, from the Iconik field "Episode Search Tags". They power the Topics page.
alter table public.episodes add column if not exists search_tags text[] not null default '{}';
create index if not exists episodes_search_tags_idx on public.episodes using gin (search_tags);
