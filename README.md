# RAZY Portfolio — Full-Stack Monorepo

Personal portfolio platform for **Rishi Singh** (brand **RAZY**, studio
RISHII STUDIOS, Ranchi, Jharkhand, India) — Full Stack Developer |
Product & Brand Designer. One codebase serving a Next.js website, a
versioned JSON API and an admin dashboard, backed by Supabase
(Postgres + Auth + Row Level Security).

<!-- CI badge: works once this repo is pushed to GitHub as
     itsmerishisingh/razy-portfolio-fullstack -->
[![Web CI](https://github.com/itsmerishisingh/razy-portfolio-fullstack/actions/workflows/web-ci.yml/badge.svg)](https://github.com/itsmerishisingh/razy-portfolio-fullstack/actions/workflows/web-ci.yml)

## Features

- **Website** — home, about, portfolio/projects with detail pages, skills,
  services, experience, education, achievements, certifications, resume,
  blog, FAQ, contact, and a full set of legal pages (privacy, terms,
  cookies, disclaimer, copyright, acceptable use, data deletion,
  open-source/third-party licenses, software license, accessibility).
- **API** — `/api/v1` JSON API with a consistent response envelope:
  health, profile, projects, skills, blog, FAQ, contact submission, and
  admin endpoints (stats, messages, project creation). Contract in
  [`docs/openapi.yaml`](docs/openapi.yaml) / [`docs/API.md`](docs/API.md).
- **Admin** — Supabase Auth sign-in, allow-list based admin roles, contact
  inbox with status workflow, project management, audit log.
- **RAZY Connect** (`/app`) — client/developer community app shell with
  native bottom navigation (Home, Search, Saved, Following, Chat, Profile),
  email + password accounts with email OTP verification, Developer/Client
  onboarding with username availability + suggestions, distinct
  Client/Developer/Admin badges, follows, saves and client↔developer chat.
  Backend is a separate Express service (`apps/api`) deployable on Render
  (`render.yaml`) or Railway (`railway.json` + Dockerfile); see
  [`docs/CONNECT_APP.md`](docs/CONNECT_APP.md). Login/chat activate only
  after the backend, database and email provider are configured — until
  then the app shows an honest setup state, never fake success.
- **Android app** — Kotlin + Jetpack Compose client of the same `/api/v1`
  API (`apps/android`): Home, Projects + details, Skills, Services, About,
  Contact, Settings. Offline-first: live API, then on-device cache, then
  bundled real content, with the source shown honestly on screen. Built by
  GitHub Actions (debug APK + unsigned release AAB); see Status for the
  signing caveat.
- **Database** — normalised Postgres schema (11 tables), RLS on every table,
  seeded with real content: 28 projects, 51 skills, experience, education,
  services. Public reads see published content only; contact messages are
  written server-side after validation + rate limiting.
- **Resilience** — if Supabase is unreachable, public pages/API serve bundled
  fallback content (same real data); writes fail cleanly instead of faking
  success.
- **Testing & load** — unit/API tests, a route smoke script covering every
  page, and 100-concurrent-user load tests (k6 + zero-dependency Node).

Services listed on the site, factually: single-page website ₹5,999, website
with admin panel ₹12,999, full-stack SaaS (A-to-Z) ₹25,000+ depending on
scope.

## Architecture

```mermaid
flowchart LR
    WEB["Browser"] --> PAGES["apps/web — Next.js pages"]
    PAGES --> API
    API -->|"service role, server only"| SB[("Supabase Postgres + Auth + RLS")]
```

Details, data flow, fallback behaviour and how to split the backend out
later: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
Database/ERD/RLS matrix: [`docs/DATABASE.md`](docs/DATABASE.md).

## Repository structure

```text
razy-portfolio-fullstack/
├── apps/
│   ├── web/                  # Next.js App Router (site + /api/v1 + admin)
│   └── android/              # Kotlin + Compose app (same /api/v1 API)
├── supabase/
│   ├── migrations/           # schema + RLS policies (apply in order)
│   ├── seed.sql              # real content seed (idempotent)
│   └── README.md             # apply steps, first-admin bootstrap, backups
├── docs/                     # architecture, API/OpenAPI, database,
│                             # deployment, security, testing, load report
├── loadtest/                 # k6 + Node load tests (100 users)
├── scripts/
│   └── smoke-routes.mjs      # fetch every route, PASS/FAIL table
├── .github/workflows/        # web CI + Android build
├── .env.example              # all env vars (placeholders only)
└── README.md
```

## Quick start

### Web

```bash
cd apps/web
cp ../../.env.example .env.local   # fill in values (see below)
npm ci
npm run dev                        # http://localhost:3000
```

The site runs without Supabase configured (fallback content); contact and
admin need the database.

### Environment variables

See [`.env.example`](.env.example) for the full annotated list. Essentials:

| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | e.g. `http://localhost:3000` locally |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://lsecnputuuvfljgqjaur.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe; RLS-protected |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only — never commit, never `NEXT_PUBLIC_`** |
| `ADMIN_EMAILS` | `officialrishiistudios@gmail.com` |

### Supabase

Apply migrations + seed and create the first admin by following
[`supabase/README.md`](supabase/README.md) (SQL Editor or Supabase CLI).

### Android

Source is in [`apps/android`](apps/android/README.md) (JDK 17, Android SDK
34, Gradle 8.9). The API origin is configured in one place
(`API_BASE_URL` in `apps/android/app/build.gradle.kts`, default
`https://www.razy.dpdns.org/`); no secrets ship in the app. CI
(`.github/workflows/android.yml`) runs unit tests and builds a debug APK
plus a release AAB on pushes touching `apps/android/**`. Release builds are
**unsigned** until the owner creates a keystore — signing/Play steps are in
[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## API summary

Base: `/api/v1`. Envelope: `{ ok, data, error }`.

| Area | Endpoints |
| --- | --- |
| Public | `GET health`, `profile`, `projects`, `projects/{slug}`, `skills`, `blog`, `blog/{slug}`, `faq`; `POST contact` |
| Admin (bearer + admin role) | `GET admin/stats`, `GET admin/messages`, `PATCH admin/messages/{id}`, `POST admin/projects` |

Full reference, error codes and rate limits: [`docs/API.md`](docs/API.md).

## Deployment summary

- **Vercel:** import repo, Root Directory `apps/web`, set env vars, deploy.
- **Supabase:** apply `supabase/migrations/*` then `seed.sql`; bootstrap admin.

Step-by-step (domains, rollback, verification): [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Testing

```bash
cd apps/web && npm test && npm run build
node scripts/smoke-routes.mjs --base-url http://localhost:3000
node loadtest/node-loadtest.mjs --base-url http://localhost:3000 --concurrency 100 --duration 60
```

See [`docs/TESTING.md`](docs/TESTING.md) and
[`docs/LOAD_TEST_REPORT.md`](docs/LOAD_TEST_REPORT.md).

## Honest status

- **Supabase schema is ready to apply, not yet applied** — the Management API
  token for project "RAzy" is currently invalid (401); reconnect, then apply
  per `supabase/README.md`. Until then the site serves fallback content and
  contact/admin writes are unavailable.
- **Android app source is included; first compile happens in CI** — the
  build machine used for this delivery has no JDK/Android SDK, so the app
  was statically verified only (XML/resources/Kotlin structure). The first
  GitHub Actions run of `.github/workflows/android.yml` is the first real
  build; no APK/AAB exists until that run produces one. Release AAB is
  unsigned until the owner creates a keystore (see `docs/DEPLOYMENT.md`).
- **RAZY Connect login/chat is live on the site** — served by Next.js route
  handlers (`/api/v1/connect/*`) on Vercel with Supabase (migration
  `202612240003` applied) and Supabase Auth email verification. The
  standalone `apps/api` service remains deploy-ready for Railway/Render.
  OTP email uses Gmail SMTP (real 6-digit code to any user) once
  `SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS/EMAIL_FROM` env is set in
  Vercel; until then it falls back to Supabase Auth email (team-only on
  the free tier). See `docs/CONNECT_APP.md`.
- **Load test report** is a template until a real 100-user run is recorded —
  no invented numbers.
- Rate limiting is in-memory per instance (see [`SECURITY.md`](SECURITY.md)
  for what that does and doesn't protect against). Nothing is claimed to be
  100% secure.

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Security reports:
[`SECURITY.md`](SECURITY.md). Changes: [`CHANGELOG.md`](CHANGELOG.md).

## License

[MIT](LICENSE) © 2026 Rishi Singh. Brand assets, name and content remain the
owner's; the license covers the code.

## Contact

Rishi Singh — RAZY (RISHII STUDIOS), Ranchi, Jharkhand, India ·
officialrishiistudios@gmail.com · https://razy.isroot.in
