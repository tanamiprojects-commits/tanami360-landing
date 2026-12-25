-- Run once in Supabase SQL Editor (https://supabase.com)
create table if not exists public.tanami_os_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.tanami_os_state enable row level security;

create policy "Owner full access only"
  on public.tanami_os_state
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);