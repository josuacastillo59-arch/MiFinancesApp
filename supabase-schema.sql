create table if not exists public.user_state (
  id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

drop policy if exists "Users can read own Thrift Help state" on public.user_state;
drop policy if exists "Users can insert own Thrift Help state" on public.user_state;
drop policy if exists "Users can update own Thrift Help state" on public.user_state;
drop policy if exists "Users can delete own Thrift Help state" on public.user_state;

create policy "Users can read own Thrift Help state"
  on public.user_state for select
  using ((select auth.uid()) = id);

create policy "Users can insert own Thrift Help state"
  on public.user_state for insert
  with check ((select auth.uid()) = id);

create policy "Users can update own Thrift Help state"
  on public.user_state for update
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users can delete own Thrift Help state"
  on public.user_state for delete
  using ((select auth.uid()) = id);

grant select, insert, update, delete on public.user_state to authenticated;
