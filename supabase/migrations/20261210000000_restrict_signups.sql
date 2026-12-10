-- The app checks the allowlist too, but the publishable key can call the Auth API directly,
-- so the database is the real gate: only listed emails can become users.
create table if not exists public.allowed_emails (
  email text primary key check (email = lower(email))
);
-- No policies: the table is unreadable through the API; only the trigger (security definer) reads it.
alter table public.allowed_emails enable row level security;

insert into public.allowed_emails (email) values ('justin@besteman.io') on conflict do nothing;

create or replace function public.enforce_allowed_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or not exists (
    select 1 from public.allowed_emails where email = lower(new.email)
  ) then
    raise exception 'This email is not on the allowlist';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_allowed_email on auth.users;
create trigger enforce_allowed_email
  before insert or update of email on auth.users
  for each row execute function public.enforce_allowed_email();
