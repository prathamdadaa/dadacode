-- =============================================================================
-- DadaCode database schema (Supabase / PostgreSQL)
-- Run the whole file once in: Supabase Dashboard -> SQL Editor -> New query.
-- It is safe to re-run.
--
-- Security model
--   * Browser (anon/authenticated roles) can only READ its own rows and UPDATE
--     its own username/avatar. Nothing else is writable from the browser.
--   * Submissions and solved problems are written ONLY by the server
--     (/api/execute) using the service_role key AFTER the code was judged
--     against the hidden test cases. service_role bypasses RLS by design.
--   * solved_count is maintained by a trigger; users cannot change it.
-- =============================================================================

-- ---------- Lock down defaults ------------------------------------------------
-- Supabase grants broad privileges on new public objects to anon/authenticated.
-- Remove that so every new table starts closed. Grant explicitly below.
alter default privileges in schema public revoke all on tables    from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

-- ---------- Sequential, human-readable IDs (DC-1001, DC-1002, ...) ------------
create sequence if not exists public.dadacode_id_seq
  start with 1001 increment by 1 minvalue 1001 no cycle;

-- ---------- Tables -----------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  dc_id         text not null unique
                  default ('DC-' || nextval('public.dadacode_id_seq')::text),
  username      text not null unique,
  avatar_url    text,
  solved_count  integer not null default 0 check (solved_count >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,20}$')
);

create table if not exists public.submissions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  problem_slug  text not null
                  check (problem_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(problem_slug) <= 80),
  language      text not null
                  check (language in ('cpp', 'python', 'java', 'javascript', 'go', 'rust')),
  code          text not null check (char_length(code) between 1 and 65536),
  status        text not null
                  check (status in ('accepted', 'wrong_answer', 'runtime_error',
                                    'compile_error', 'time_limit_exceeded')),
  passed_count  integer not null check (passed_count >= 0),
  total_count   integer not null check (total_count > 0),
  created_at    timestamptz not null default now(),
  constraint submissions_passed_lte_total check (passed_count <= total_count)
);

create index if not exists submissions_user_created_idx
  on public.submissions (user_id, created_at desc);
create index if not exists submissions_user_problem_idx
  on public.submissions (user_id, problem_slug);

create table if not exists public.solved_problems (
  user_id       uuid not null references public.profiles (id) on delete cascade,
  problem_slug  text not null
                  check (problem_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(problem_slug) <= 80),
  solved_at     timestamptz not null default now(),
  primary key (user_id, problem_slug)
);

-- ---------- Trigger functions -------------------------------------------------

-- 1) Keep updated_at fresh.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 2) Belt-and-braces: even if a grant is ever widened by mistake, API roles
--    still cannot alter identity or progress columns.
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id           is distinct from old.id
       or new.dc_id        is distinct from old.dc_id
       or new.solved_count is distinct from old.solved_count
       or new.created_at   is distinct from old.created_at then
      raise exception 'Protected profile columns cannot be modified';
    end if;
  end if;
  return new;
end;
$$;

-- 3) Increment solved_count exactly once per newly solved problem.
create or replace function public.bump_solved_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
     set solved_count = solved_count + 1
   where id = new.user_id;
  return new;
end;
$$;

-- 4) On signup: create the profile with a permanent UUID (= auth user id),
--    the next DC-XXXX id (column default) and a unique username.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_name text;
  candidate text;
begin
  base_name := regexp_replace(
    lower(coalesce(
      nullif(new.raw_user_meta_data ->> 'username', ''),
      nullif(new.raw_user_meta_data ->> 'user_name', ''),
      nullif(new.raw_user_meta_data ->> 'preferred_username', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'user'
    )),
    '[^a-z0-9_]', '', 'g'
  );

  if char_length(base_name) < 3 then
    base_name := rpad(base_name, 3, '0');
  end if;
  base_name := left(base_name, 14);

  candidate := left(base_name, 20);
  while exists (select 1 from public.profiles where username = candidate) loop
    -- 14 chars + 6 digits = 20 chars max
    candidate := base_name || ((floor(random() * 900000) + 100000)::int)::text;
  end loop;

  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    candidate,
    new.raw_user_meta_data ->> 'avatar_url'
  );

  return new;
end;
$$;

-- ---------- Triggers ----------------------------------------------------------
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists profiles_protect_columns on public.profiles;
create trigger profiles_protect_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

drop trigger if exists solved_problems_bump_count on public.solved_problems;
create trigger solved_problems_bump_count
  after insert on public.solved_problems
  for each row execute function public.bump_solved_count();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger functions must never be callable as RPC endpoints.
revoke execute on function public.handle_new_user()       from public, anon, authenticated;
revoke execute on function public.bump_solved_count()     from public, anon, authenticated;
revoke execute on function public.set_updated_at()        from public, anon, authenticated;
revoke execute on function public.protect_profile_columns() from public, anon, authenticated;

-- ---------- Privileges (column-level where it matters) --------------------------
revoke all on public.profiles, public.submissions, public.solved_problems
  from anon, authenticated;
revoke all on sequence public.dadacode_id_seq from anon, authenticated;

grant select on public.profiles        to authenticated;
grant update (username, avatar_url) on public.profiles to authenticated;
grant select on public.submissions     to authenticated;
grant select on public.solved_problems to authenticated;
-- No INSERT / DELETE grants for browser roles on any table. service_role keeps
-- full access (and bypasses RLS) for the server-side judge in /api/execute.

-- ---------- Row-Level Security ------------------------------------------------
alter table public.profiles        enable row level security;
alter table public.submissions     enable row level security;
alter table public.solved_problems enable row level security;

-- profiles: read and edit only your own row.
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- submissions: read only your own. No insert/update/delete policy exists, so
-- the browser cannot create, forge or edit submissions at all.
drop policy if exists submissions_select_own on public.submissions;
create policy submissions_select_own on public.submissions
  for select to authenticated
  using (user_id = (select auth.uid()));

-- solved_problems: read only your own. Written by the server only.
drop policy if exists solved_problems_select_own on public.solved_problems;
create policy solved_problems_select_own on public.solved_problems
  for select to authenticated
  using (user_id = (select auth.uid()));

-- ---------- Backfill (only matters if users existed before this script) ---------
-- insert into public.profiles (id, username)
-- select id, 'user' || substr(replace(id::text, '-', ''), 1, 8) from auth.users
-- on conflict (id) do nothing;

-- ---------- Quick checks (run manually after signing up a test user) -----------
-- select id, dc_id, username, solved_count from public.profiles;
-- As a logged-in user in the browser console, both of these must FAIL:
--   supabase.from('profiles').update({ solved_count: 999 }).eq('id', myId)
--   supabase.from('submissions').insert({ ... })
