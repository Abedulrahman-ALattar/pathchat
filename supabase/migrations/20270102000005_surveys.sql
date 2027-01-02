begin;

create table public.surveys (
  id              uuid        primary key default gen_random_uuid(),
  workspace_id    uuid        not null references public.workspaces (id) on delete cascade,
  -- One survey per conversation, and a conversation is one session.
  conversation_id uuid        not null unique,
  rating          smallint    not null check (rating between 1 and 5),
  feedback_text   text,
  submitted_at    timestamptz not null default now(),
  foreign key (workspace_id, conversation_id)
    references public.conversations (workspace_id, id) on delete cascade
);

create index surveys_workspace_idx on public.surveys (workspace_id, submitted_at desc);

alter table public.surveys enable row level security;

-- Customers have no login, so their ratings are saved by the API, not directly.
revoke all on public.surveys from anon, authenticated;
grant select on public.surveys to authenticated;
grant select, insert, update, delete on public.surveys to service_role;

create policy "members read their surveys" on public.surveys
  for select to authenticated
  using (workspace_id in (select private.my_workspace_ids()));

commit;
