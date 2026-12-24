-- ============================================================================
-- RAZY Portfolio Full-Stack — Row Level Security
-- Migration: 202612240002_rls_policies.sql
-- Apply AFTER 202612240001_init_schema.sql.
--
-- Model:
--   * anon / authenticated  → read-only access to PUBLISHED public content.
--   * admin (admin_roles)   → full access via public.is_admin().
--   * service_role          → bypasses RLS (Supabase default); used ONLY by
--                             the Next.js server for contact-message inserts,
--                             activity logs and admin mutations. The service
--                             role key must never reach a browser or the
--                             Android app.
--
-- contact_messages has NO public INSERT policy on purpose: the public contact
-- form posts to /api/v1/contact, where the server validates input, applies
-- rate limiting / honeypot checks and hashes the IP before inserting with the
-- service role. A direct anon INSERT policy would bypass all of that and let
-- anyone spam the table straight through PostgREST.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Helper: is the current auth user an admin/editor?
-- SECURITY DEFINER so it can read admin_roles regardless of that table's RLS;
-- search_path pinned to avoid hijacking. STABLE for planner caching per query.
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles ar
    where ar.user_id = auth.uid()
      and ar.role in ('super_admin', 'admin', 'editor')
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Enable RLS everywhere
-- ----------------------------------------------------------------------------
alter table public.profiles         enable row level security;
alter table public.admin_roles      enable row level security;
alter table public.projects         enable row level security;
alter table public.skills           enable row level security;
alter table public.experience       enable row level security;
alter table public.education        enable row level security;
alter table public.services         enable row level security;
alter table public.blog_posts       enable row level security;
alter table public.contact_messages enable row level security;
alter table public.settings         enable row level security;
alter table public.activity_logs    enable row level security;

-- ============================================================================
-- Public read policies (anon + authenticated)
-- ============================================================================

drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read"
  on public.projects for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "blog_posts_public_read" on public.blog_posts;
create policy "blog_posts_public_read"
  on public.blog_posts for select
  to anon, authenticated
  using (status = 'published' and published_at is not null and published_at <= now());

drop policy if exists "skills_public_read" on public.skills;
create policy "skills_public_read"
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists "experience_public_read" on public.experience;
create policy "experience_public_read"
  on public.experience for select
  to anon, authenticated
  using (true);

drop policy if exists "education_public_read" on public.education;
create policy "education_public_read"
  on public.education for select
  to anon, authenticated
  using (true);

drop policy if exists "services_public_read" on public.services;
create policy "services_public_read"
  on public.services for select
  to anon, authenticated
  using (is_active = true);

-- Only settings explicitly namespaced as public are world-readable.
drop policy if exists "settings_public_read" on public.settings;
create policy "settings_public_read"
  on public.settings for select
  to anon, authenticated
  using (key like 'public.%');

-- ============================================================================
-- profiles — own row read/update; admin reads all
-- (INSERT happens via service role / auth trigger, not from the client.)
-- ============================================================================

drop policy if exists "profiles_read_own" on public.profiles;
create policy "profiles_read_own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

-- ============================================================================
-- admin_roles — readable by admins only; writes via service role / SQL editor.
-- (No client-side grant/revoke path by design.)
-- ============================================================================

drop policy if exists "admin_roles_admin_read" on public.admin_roles;
create policy "admin_roles_admin_read"
  on public.admin_roles for select
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- Admin full-access policies (content tables)
-- ============================================================================

drop policy if exists "projects_admin_all" on public.projects;
create policy "projects_admin_all"
  on public.projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "skills_admin_all" on public.skills;
create policy "skills_admin_all"
  on public.skills for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "experience_admin_all" on public.experience;
create policy "experience_admin_all"
  on public.experience for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "education_admin_all" on public.education;
create policy "education_admin_all"
  on public.education for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "services_admin_all" on public.services;
create policy "services_admin_all"
  on public.services for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "blog_posts_admin_all" on public.blog_posts;
create policy "blog_posts_admin_all"
  on public.blog_posts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "settings_admin_all" on public.settings;
create policy "settings_admin_all"
  on public.settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- contact_messages — admin read/update/delete; NO public insert (see header).
-- Inserts come from the server with the service role, which bypasses RLS.
-- ============================================================================

drop policy if exists "contact_messages_admin_read" on public.contact_messages;
create policy "contact_messages_admin_read"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());

drop policy if exists "contact_messages_admin_update" on public.contact_messages;
create policy "contact_messages_admin_update"
  on public.contact_messages for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "contact_messages_admin_delete" on public.contact_messages;
create policy "contact_messages_admin_delete"
  on public.contact_messages for delete
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- activity_logs — admin SELECT only. Inserts via service role (server).
-- No update/delete policies: audit rows are append-only from clients.
-- ============================================================================

drop policy if exists "activity_logs_admin_read" on public.activity_logs;
create policy "activity_logs_admin_read"
  on public.activity_logs for select
  to authenticated
  using (public.is_admin());
