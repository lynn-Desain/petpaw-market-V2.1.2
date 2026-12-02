-- Petpaw production state store for Vercel + Supabase.
-- Run this once in Supabase Dashboard > SQL Editor.
create table if not exists public.petpaw_state (
  id integer primary key check (id = 1),
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- Server-side backup snapshots. Used when S3 backup credentials are not set.
create table if not exists public.petpaw_backups (
  name text primary key,
  state jsonb not null,
  created_at timestamptz not null default now()
);

-- Keep both tables private. Petpaw uses a service-role/secret key server-side.
alter table public.petpaw_state enable row level security;
alter table public.petpaw_backups enable row level security;
