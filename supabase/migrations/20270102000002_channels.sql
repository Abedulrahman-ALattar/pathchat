begin;

create table public.channels (
  id                    uuid         primary key default gen_random_uuid(),
  workspace_id          uuid         not null references public.workspaces (id) on delete cascade,
  channel_type          varchar(30)  not null
                        check (channel_type in ('whatsapp', 'telegram', 'instagram', 'tiktok')),
  display_name          varchar(120) not null,
  external_account_id   varchar(255) not null,
  -- The API encrypts the tokens before saving; the database never sees them in clear text.
  credentials_encrypted jsonb        not null,
  status                varchar(20)  not null default 'active'
                        check (status in ('active', 'disconnected', 'error')),
  created_at            timestamptz  not null default now(),
  updated_at            timestamptz  not null default now(),
  unique (channel_type, external_account_id),
  -- Lets other tables require that a channel belongs to the same workspace.
  unique (workspace_id, id)
);

create trigger set_updated_at before update on public.channels
  for each row execute function private.set_updated_at();

alter table public.channels enable row level security;

revoke all on public.channels from anon, authenticated;
-- Column list on purpose: credentials_encrypted is never readable from the browser.
grant select (
  id, workspace_id, channel_type, display_name, external_account_id, status, created_at, updated_at
) on public.channels to authenticated;
grant select, insert, update, delete on public.channels to service_role;

create policy "members read their channels" on public.channels
  for select to authenticated
  using (workspace_id in (select private.my_workspace_ids()));

commit;
