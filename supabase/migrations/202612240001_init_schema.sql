-- ============================================================================
-- RAZY Portfolio Full-Stack — initial schema
-- Migration: 202612240001_init_schema.sql
-- Target: Supabase Postgres (project "RAzy", region ap-south-1)
-- Idempotent-ish: safe to re-run (IF NOT EXISTS everywhere practical).
-- Apply BEFORE 202612240002_rls_policies.sql, then seed.sql.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- updated_at trigger helper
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

-- ----------------------------------------------------------------------------
-- profiles — one row per Supabase Auth user (created by app / trigger later)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text,
  display_name text,
  role         text not null default 'viewer'
               check (role in ('admin', 'editor', 'viewer')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- admin_roles — authoritative source for admin access (see is_admin() in RLS
-- migration). A user may hold more than one role row.
-- ----------------------------------------------------------------------------
create table if not exists public.admin_roles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  role       text not null check (role in ('super_admin', 'admin', 'editor')),
  granted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- ----------------------------------------------------------------------------
-- projects — portfolio entries shown on web + Android
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  category    text,
  description text,
  live_url    text,
  repo_url    text,
  image_url   text,
  tags        text[] not null default '{}',
  featured    boolean not null default false,
  sort_order  integer not null default 0,
  status      text not null default 'published'
              check (status in ('published', 'draft', 'archived')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- skills
-- ----------------------------------------------------------------------------
create table if not exists public.skills (
  id         uuid primary key default gen_random_uuid(),
  category   text not null,
  name       text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category, name)
);

-- ----------------------------------------------------------------------------
-- experience
-- ----------------------------------------------------------------------------
create table if not exists public.experience (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  organization text,
  location     text,
  start_date   date,
  end_date     date,
  is_current   boolean not null default false,
  description  text,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

-- ----------------------------------------------------------------------------
-- education
-- ----------------------------------------------------------------------------
create table if not exists public.education (
  id            uuid primary key default gen_random_uuid(),
  institution   text,
  qualification text not null,
  field         text,
  start_year    integer,
  end_year      integer,
  description   text,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (end_year is null or start_year is null or end_year >= start_year)
);

-- ----------------------------------------------------------------------------
-- services — offerings with factual price labels
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  description text,
  price_label text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- blog_posts
-- ----------------------------------------------------------------------------
create table if not exists public.blog_posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null,
  excerpt      text,
  content      text,
  cover_url    text,
  status       text not null default 'draft'
               check (status in ('published', 'draft')),
  published_at timestamptz,
  author_id    uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- contact_messages — written ONLY by the server (service role) after
-- validation + rate limiting. No public INSERT policy (see RLS migration).
-- ip_hash stores a salted hash, never the raw IP.
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (char_length(email) between 3 and 254),
  subject    text check (subject is null or char_length(subject) <= 200),
  message    text not null check (char_length(message) between 1 and 5000),
  status     text not null default 'new'
             check (status in ('new', 'read', 'replied', 'archived')),
  ip_hash    text,
  user_agent text check (user_agent is null or char_length(user_agent) <= 512),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- settings — key/value. Keys prefixed 'public.' are world-readable via RLS;
-- everything else is admin/service-role only. Never store secrets here.
-- ----------------------------------------------------------------------------
create table if not exists public.settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- ----------------------------------------------------------------------------
-- activity_logs — audit trail; written by server (service role), read by admin
-- ----------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id         uuid primary key default gen_random_uuid(),
  actor_id   uuid references auth.users (id) on delete set null,
  action     text not null,
  entity     text,
  entity_id  text,
  metadata   jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_projects_status_featured_sort
  on public.projects (status, featured desc, sort_order asc);
create unique index if not exists idx_projects_slug
  on public.projects (slug);
create index if not exists idx_blog_posts_status_published
  on public.blog_posts (status, published_at desc);
create index if not exists idx_contact_messages_status_created
  on public.contact_messages (status, created_at desc);
create index if not exists idx_activity_logs_created
  on public.activity_logs (created_at desc);
create index if not exists idx_skills_category_sort
  on public.skills (category, sort_order asc);
create index if not exists idx_admin_roles_user
  on public.admin_roles (user_id);
create index if not exists idx_experience_sort
  on public.experience (sort_order asc);
create index if not exists idx_education_sort
  on public.education (sort_order asc);
create index if not exists idx_services_active_sort
  on public.services (is_active, sort_order asc);

-- ----------------------------------------------------------------------------
-- updated_at triggers (drop-if-exists keeps re-runs clean)
-- ----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'projects', 'skills', 'experience', 'education',
    'services', 'blog_posts', 'contact_messages', 'settings'
  ]
  loop
    execute format('drop trigger if exists trg_%s_updated_at on public.%I', t, t);
    execute format(
      'create trigger trg_%s_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t, t);
  end loop;
end;
$$;
