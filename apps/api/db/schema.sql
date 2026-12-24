-- Mirror of supabase/migrations/202612240003_connect_app.sql for apps/api reference.
-- The migration file is the source of truth; keep the two in sync.

-- ============================================================================
-- RAZY Connect — app accounts, profiles, OTP, follows, saves, chat
-- Migration: 202612240003_connect_app.sql
-- Target: Supabase Postgres (project "RAzy", region ap-south-1)
-- Apply AFTER 202612240001_init_schema.sql and 202612240002_rls_policies.sql.
-- Idempotent-ish: safe to re-run (IF NOT EXISTS everywhere practical).
--
-- These tables belong to the RAZY Connect backend (apps/api), which connects
-- with the service/database connection and enforces auth itself (bcrypt +
-- JWT + OTP). They are NOT exposed to browsers or the anon key: RLS is
-- enabled on every table with NO public policies, so anon/authenticated
-- roles can read and write nothing here. Only the backend connection
-- (which bypasses RLS) can access them.
-- ============================================================================

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ----------------------------------------------------------------------------
-- app_users — RAZY Connect accounts (email + password, OTP-verified)
-- ----------------------------------------------------------------------------
create table if not exists public.app_users (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  email             citext not null unique,
  password_hash     text not null,
  email_verified_at timestamptz,
  is_admin          boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- app_profiles — public Connect profile, one per user, created at onboarding
-- Username: 3–24 chars, letters/numbers/dot/underscore, stored lowercase,
-- case-insensitively unique via citext. Role is developer or client only;
-- admin is the is_admin flag on app_users, never self-assignable.
-- ----------------------------------------------------------------------------
create table if not exists public.app_profiles (
  user_id      uuid primary key references public.app_users (id) on delete cascade,
  username     citext not null unique,
  display_name text not null,
  role         text not null check (role in ('developer', 'client')),
  bio          text,
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint app_profiles_username_format
    check (username::text ~ '^[a-z0-9][a-z0-9._]{2,23}$')
);

-- ----------------------------------------------------------------------------
-- otp_codes — 6-digit one-time codes, SHA-256 hashed at rest.
-- 10-minute expiry, one-time (used_at), max 5 attempts, 60s resend cooldown
-- (enforced in apps/api/src/services/otpService.ts).
-- ----------------------------------------------------------------------------
create table if not exists public.otp_codes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.app_users (id) on delete cascade,
  purpose    text not null check (purpose in ('verify', 'reset')),
  code_hash  text not null,
  expires_at timestamptz not null,
  used_at    timestamptz,
  attempts   integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists otp_codes_user_purpose_created_idx
  on public.otp_codes (user_id, purpose, created_at desc);

-- ----------------------------------------------------------------------------
-- follows / saves
-- ----------------------------------------------------------------------------
create table if not exists public.follows (
  follower_id  uuid not null references public.app_users (id) on delete cascade,
  following_id uuid not null references public.app_users (id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint follows_no_self check (follower_id <> following_id)
);

create index if not exists follows_following_idx on public.follows (following_id);

create table if not exists public.saves (
  user_id        uuid not null references public.app_users (id) on delete cascade,
  target_user_id uuid not null references public.app_users (id) on delete cascade,
  created_at     timestamptz not null default now(),
  primary key (user_id, target_user_id),
  constraint saves_no_self check (user_id <> target_user_id)
);

create index if not exists saves_target_idx on public.saves (target_user_id);

-- ----------------------------------------------------------------------------
-- conversations / participants / messages (1:1 chat, polling-friendly REST)
-- ----------------------------------------------------------------------------
create table if not exists public.conversations (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_participants (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id         uuid not null references public.app_users (id) on delete cascade,
  created_at      timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create index if not exists conversation_participants_user_idx
  on public.conversation_participants (user_id);

create table if not exists public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id       uuid not null references public.app_users (id) on delete cascade,
  body            text not null check (char_length(body) between 1 and 2000),
  created_at      timestamptz not null default now()
);

create index if not exists messages_conversation_created_idx
  on public.messages (conversation_id, created_at desc);

-- ----------------------------------------------------------------------------
-- updated_at triggers (set_updated_at() is defined in migration 0001;
-- re-declared here so this file also works standalone)
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists app_users_set_updated_at on public.app_users;
create trigger app_users_set_updated_at
  before update on public.app_users
  for each row execute function public.set_updated_at();

drop trigger if exists app_profiles_set_updated_at on public.app_profiles;
create trigger app_profiles_set_updated_at
  before update on public.app_profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security: enabled on every Connect table, with NO policies.
-- anon and authenticated roles therefore get zero access. The RAZY Connect
-- backend connects with the database/service connection (bypasses RLS) and
-- is the only reader/writer. Do not add public policies here — password
-- hashes and OTP hashes live in these tables.
-- ----------------------------------------------------------------------------
alter table public.app_users enable row level security;
alter table public.app_profiles enable row level security;
alter table public.otp_codes enable row level security;
alter table public.follows enable row level security;
alter table public.saves enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
