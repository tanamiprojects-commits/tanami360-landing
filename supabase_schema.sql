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

-- ============================================================
-- Tanami360 Monetization, Tranzila & 6 Crypto Vaults Sync Check
-- Safe & Idempotent (Zero duplicates)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.tanami_os_state (
  user_id uuid PRIMARY KEY,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tanami_os_state_updated_at
  ON public.tanami_os_state (updated_at DESC);