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
- **Android app** — planned as a client of the same `/api/v1` API; not
  included in this delivery (see Status).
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
├── supabase/
│   ├── migrations/           # schema + RLS policies (apply in order)
│   ├── seed.sql              # real content seed (idempotent)
│   └── README.md             # apply steps, first-admin bootstrap, backups
├── docs/                     # architecture, API/OpenAPI, database,
│                             # deployment, security, testing, load report
├── loadtest/                 # k6 + Node load tests (100 users)
├── scripts/
│   └── smoke-routes.mjs      # fetch every route, PASS/FAIL table
├── .github/workflows/        # web CI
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

Not included in this delivery. The `/api/v1` API is the contract a future
Android client will consume; signing/Play notes are in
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
- **Android app is not included in this delivery** — the API contract for a
  future client is documented in `docs/API.md`.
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
