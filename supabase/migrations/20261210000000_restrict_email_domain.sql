-- The app checks the domain too, but the publishable key can call the Auth API directly,
-- so the database is the real gate: only @ligonier.org addresses can become users.
create or replace function public.enforce_ligonier_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or lower(new.email) not like '%@ligonier.org' then
    raise exception 'Sign-in is limited to @ligonier.org email addresses';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_ligonier_email on auth.users;
create trigger enforce_ligonier_email
  before insert or update of email on auth.users
  for each row execute function public.enforce_ligonier_email();
