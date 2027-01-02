-- Tenants and their members. Run the files in this folder in name order.
begin;

-- Helpers live outside `public`, so the Supabase API cannot call them directly.
create schema if not exists private;
grant usage on schema private to authenticated, service_role;

create function private.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.workspaces (
  id             uuid         primary key default gen_random_uuid(),
  name           varchar(120) not null,
  slug           varchar(140) not null unique,
  default_locale varchar(5)   not null default 'ar' check (default_locale in ('ar', 'en')),
  created_at     timestamptz  not null default now(),
  updated_at     timestamptz  not null default now()
);

create trigger set_updated_at before update on public.workspaces
  for each row execute function private.set_updated_at();

create table public.workspace_members (
  id           uuid        primary key default gen_random_uuid(),
  workspace_id uuid        not null references public.workspaces (id) on delete cascade,
  user_id      uuid        not null references auth.users (id) on delete cascade,
  role         varchar(20) not null check (role in ('owner', 'admin')),
  created_at   timestamptz not null default now(),
  unique (workspace_id, user_id)
);

-- Every security rule starts from "which workspaces is this user in?".
create index workspace_members_user_id_idx on public.workspace_members (user_id);

-- `security definer` reads the membership table without triggering its own rule,
-- which would otherwise recurse forever. The empty search_path stops look-alike
-- objects in other schemas from being picked up.
create function private.my_workspace_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select workspace_id from public.workspace_members where user_id = (select auth.uid());
$$;

revoke execute on function private.my_workspace_ids() from public;
grant execute on function private.my_workspace_ids() to authenticated, service_role;

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;

-- The browser may only read. All writes go through the Express API, which uses
-- the service role and therefore bypasses the rules below.
revoke all on public.workspaces, public.workspace_members from anon, authenticated;
grant select on public.workspaces, public.workspace_members to authenticated;
grant select, insert, update, delete on public.workspaces, public.workspace_members to service_role;

create policy "members read their workspaces" on public.workspaces
  for select to authenticated
  using (id in (select private.my_workspace_ids()));

create policy "members read their workspace members" on public.workspace_members
  for select to authenticated
  using (workspace_id in (select private.my_workspace_ids()));

commit;
