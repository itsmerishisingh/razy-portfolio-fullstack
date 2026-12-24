# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- RAZY Connect: `/app` community app shell (bottom navigation, auth with
  email OTP, Developer/Client onboarding + username suggestions, badges,
  follows/saves, chat) and separate Express backend `apps/api` with
  Render/Railway deploy configs, Connect DB migration and email templates.
  Backend deployment pending owner credentials (see `docs/CONNECT_APP.md`).

### Pending

- Apply Supabase schema/RLS/seed to project "RAzy" (blocked on reconnecting
  Supabase — Management API token invalid, HTTP 401, as of 2026-12-24).
- Record a real 100-concurrent-user load test in `docs/LOAD_TEST_REPORT.md`.
- Android release signing + Play Console submission (owner steps in
  `docs/DEPLOYMENT.md`).

## [1.0.0] - 2026-12-24

### Added

- Monorepo structure: `apps/web` (Next.js), `apps/android` (Kotlin/Compose),
  `supabase/`, `docs/`, `loadtest/`, `scripts/`.
- Supabase schema migration: profiles, admin_roles, projects, skills,
  experience, education, services, blog_posts, contact_messages, settings,
  activity_logs — with indexes and `updated_at` triggers.
- Row Level Security migration: public read of published content, admin full
  access via `is_admin()`, service-role-only contact inserts.
- Seed data with real content: 28 projects, 51 skills, experience, education,
  services (₹5,999 / ₹12,999 / ₹25,000+), public settings.
- Documentation: architecture, API reference + OpenAPI 3.0.3 spec, database
  ERD/RLS matrix, deployment (Vercel/Supabase/Android signing), security
  policy, testing guide, load-test report template.
- Load tests for 100 concurrent users: k6 script and zero-dependency Node
  script (p95 < 800 ms, errors < 1% thresholds).
- Route smoke script covering all pages, legal pages and key API routes.
- GitHub Actions web CI (Node 20/22: install, lint, typecheck, test, build).
- Root files: README, MIT LICENSE, `.gitignore`, `.env.example`,
  CONTRIBUTING, SECURITY.
