begin;

create table public.flows (
  id           uuid         primary key default gen_random_uuid(),
  workspace_id uuid         not null references public.workspaces (id) on delete cascade,
  name         varchar(150) not null,
  description  text,
  graph_json   jsonb        not null,
  is_published boolean      not null default false,
  created_by   uuid         references auth.users (id) on delete set null,
  created_at   timestamptz  not null default now(),
  updated_at   timestamptz  not null default now(),
  unique (workspace_id, id)
);

create trigger set_updated_at before update on public.flows
  for each row execute function private.set_updated_at();

alter table public.flows enable row level security;

revoke all on public.flows from anon, authenticated;
grant select on public.flows to authenticated;
grant select, insert, update, delete on public.flows to service_role;

create policy "members read their flows" on public.flows
  for select to authenticated
  using (workspace_id in (select private.my_workspace_ids()));

commit;
