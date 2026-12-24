# Architecture

RAZY Portfolio is a monorepo with one backend surface (`/api/v1`) serving two
clients — a Next.js website and an Android app — backed by Supabase
(Postgres + Auth + Row Level Security).

```mermaid
flowchart LR
    subgraph Clients
        WEB["Web browser<br/>(Next.js pages, SSR/SSG)"]
        AND["Android app<br/>(Kotlin + Jetpack Compose)"]
        ADMIN["Admin user<br/>(/admin dashboard)"]
    end

    subgraph Vercel["apps/web on Vercel"]
        PAGES["App Router pages<br/>(public site + legal + admin UI)"]
        API["/api/v1 route handlers<br/>(validation, rate limiting,<br/>auth checks, envelope)"]
    end

    subgraph Supabase["Supabase (ap-south-1)"]
        PG[("Postgres<br/>projects, skills, blog,<br/>messages, settings…")]
        AUTH["Auth<br/>(admin sign-in)"]
        RLS["Row Level Security<br/>public read / admin write"]
    end

    WEB --> PAGES
    ADMIN --> PAGES
    PAGES --> API
    AND -->|"HTTPS JSON"| API
    API -->|"service role (server only)"| PG
    API --> AUTH
    PG --- RLS
```

## Module map

| Path | Responsibility |
| --- | --- |
| `apps/web` | Next.js App Router (TypeScript): public pages, legal pages, admin UI, and the `/api/v1` backend route handlers |
| Android client (future) | Will consume `/api/v1` over HTTPS; not included in this delivery |
| `supabase/` | Schema migrations, RLS policies, seed data (see `supabase/README.md`) |
| `docs/` | Architecture, API, database, deployment, security, testing docs |
| `loadtest/` | k6 + zero-dependency Node load tests (100 concurrent users) |
| `scripts/` | Route smoke test (`smoke-routes.mjs`) |
| `.github/workflows/` | CI for web (lint/typecheck/test/build) and Android (assemble APK/AAB) |

## Data flow

1. **Public reads** — pages render server-side; API reads
   (`GET /api/v1/projects`, `/skills`, `/profile`, `/blog`, `/faq`) query
   Supabase with the anon key under RLS, so only published content is ever
   returned.
2. **Contact form** — `POST /api/v1/contact` validates input, applies rate
   limiting and a honeypot check, hashes the client IP, then inserts via the
   **service role** (server-only). There is no public INSERT policy on
   `contact_messages` — see `supabase/README.md`.
3. **Admin** — sign-in via Supabase Auth; admin route handlers verify the
   session **and** an `admin_roles` row before reading messages or mutating
   content. Mutations are recorded in `activity_logs`.
4. **Android** — reads the same public API; no Supabase keys ship in the app.

## Fallback content behaviour

If Supabase is unreachable or not yet configured (e.g. before the schema is
applied), the web app serves **bundled fallback content** — the same real
projects/skills/services data as `supabase/seed.sql`, compiled into the app.
Public pages therefore never render empty because of a database outage, and
`/api/v1/health` reports which source is active. Writes (contact, admin)
do **not** fall back — they fail cleanly with a 503-style envelope error
rather than pretending to succeed.

Trade-off: fallback content can drift from the database. It is a safety net,
not a second CMS — update `seed.sql` and the bundled data together when
content changes materially.

## Splitting the backend out later

The API is already a clean seam: versioned (`/api/v1`), JSON-envelope
responses, no page-only coupling. To extract it into a standalone service
(e.g. a separate Node/Fastify or Go service):

1. Move the route-handler logic behind the same paths and envelope schema
   (`docs/openapi.yaml` is the contract; Android needs no changes).
2. Point `NEXT_PUBLIC_API_BASE_URL` (web) and the Android base URL at the
   new host; keep `/api/v1` on Vercel as a proxy during cut-over.
3. Move `SUPABASE_SERVICE_ROLE_KEY` and rate limiting with the service;
   RLS policies stay unchanged because they live in Postgres.

Do this only when there is a real reason (independent scaling, non-Next
clients at volume) — today one deployment is simpler and cheaper.

## Trade-offs (honest)

- **Next.js route handlers as backend:** one deploy, shared types, zero
  extra infra. Cost: serverless cold starts and per-instance in-memory rate
  limiting (see `docs/SECURITY.md`).
- **Supabase over self-hosted Postgres:** managed Auth + RLS + backups.
  Cost: vendor coupling for Auth; the schema itself is plain Postgres and
  portable via `pg_dump`.
- **Fallback content:** site survives DB outages. Cost: possible drift
  (mitigated above).
- **Android via public API only:** no keys in the APK, one contract.
  Cost: no realtime/offline writes; acceptable for a portfolio.
