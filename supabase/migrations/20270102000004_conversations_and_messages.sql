begin;

create table public.conversations (
  id                   uuid         primary key default gen_random_uuid(),
  workspace_id         uuid         not null references public.workspaces (id) on delete cascade,
  channel_id           uuid         not null,
  active_flow_id       uuid,
  current_node_id      varchar(120),
  external_customer_id varchar(255) not null,
  customer_name        varchar(150),
  state                varchar(20)  not null default 'bot'
                       check (state in ('bot', 'waiting_human', 'human', 'closed')),
  handover_reason      varchar(255),
  assigned_user_id     uuid         references auth.users (id) on delete set null,
  last_message_at      timestamptz,
  closed_at            timestamptz,
  created_at           timestamptz  not null default now(),
  updated_at           timestamptz  not null default now(),
  unique (workspace_id, id),
  -- The channel and flow must belong to the same workspace as the conversation.
  -- There is no cascade on the channel: one with history cannot be deleted,
  -- only marked 'disconnected'.
  foreign key (workspace_id, channel_id)
    references public.channels (workspace_id, id),
  -- Deleting a flow keeps the conversation and clears only the flow id.
  foreign key (workspace_id, active_flow_id)
    references public.flows (workspace_id, id) on delete set null (active_flow_id)
);

create trigger set_updated_at before update on public.conversations
  for each row execute function private.set_updated_at();

-- A customer has at most one open conversation per channel. After it is closed,
-- their next message starts a new one.
create unique index conversations_one_open_per_customer_idx
  on public.conversations (channel_id, external_customer_id)
  where state <> 'closed';

-- Inbox order: newest activity first, conversations without messages at the end.
create index conversations_inbox_idx
  on public.conversations (workspace_id, last_message_at desc nulls last);
create index conversations_channel_idx on public.conversations (workspace_id, channel_id);
create index conversations_flow_idx on public.conversations (workspace_id, active_flow_id)
  where active_flow_id is not null;

create table public.messages (
  id                  uuid         primary key default gen_random_uuid(),
  workspace_id        uuid         not null references public.workspaces (id) on delete cascade,
  conversation_id     uuid         not null,
  sender_type         varchar(20)  not null check (sender_type in ('customer', 'bot', 'human')),
  sender_user_id      uuid         references auth.users (id) on delete set null,
  content             text         not null,
  metadata            jsonb,
  external_message_id varchar(255),
  created_at          timestamptz  not null default now(),
  -- Only a human reply has a user behind it.
  check (sender_user_id is null or sender_type = 'human'),
  foreign key (workspace_id, conversation_id)
    references public.conversations (workspace_id, id) on delete cascade
);

create index messages_transcript_idx on public.messages (conversation_id, created_at);
create index messages_workspace_idx on public.messages (workspace_id, conversation_id);

-- Providers resend webhooks; this rejects a second copy of the same message.
create unique index messages_external_id_idx
  on public.messages (conversation_id, external_message_id)
  where external_message_id is not null;

alter table public.conversations enable row level security;
alter table public.messages enable row level security;

revoke all on public.conversations, public.messages from anon, authenticated;
grant select on public.conversations, public.messages to authenticated;
grant select, insert, update, delete on public.conversations, public.messages to service_role;

create policy "members read their conversations" on public.conversations
  for select to authenticated
  using (workspace_id in (select private.my_workspace_ids()));

create policy "members read their messages" on public.messages
  for select to authenticated
  using (workspace_id in (select private.my_workspace_ids()));

commit;
