-- Each browser appends immutable actions and reads only its owner's log.
create table public.lifequest_events (
  sequence_id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null,
  payload jsonb not null,
  unique (owner_id, event_id),
  check (jsonb_typeof(payload) = 'object' and payload ? 'id'
    and payload ->> 'id' = event_id::text)
);

create index lifequest_owner_sequence
  on public.lifequest_events (owner_id, sequence_id);

alter table public.lifequest_events enable row level security;
revoke all on public.lifequest_events from public, anon, authenticated;
grant select, insert on public.lifequest_events to authenticated;

create policy "Read your own LifeQuest history" on public.lifequest_events
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Record your own LifeQuest events" on public.lifequest_events
  for insert to authenticated with check ((select auth.uid()) = owner_id);
