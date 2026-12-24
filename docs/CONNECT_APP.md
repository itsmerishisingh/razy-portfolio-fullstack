# RAZY Connect — backend

> **Live route (2026-12-24):** login/create/OTP/chat are active on the
> portfolio site itself — the API contract below is served by Next.js
> route handlers at `/api/v1/connect/*` (apps/web/src/server/connect)
> using the existing Supabase project (service-role, server-only).
> OTP email: when `SMTP_HOST/SMTP_USER/SMTP_PASS` env is set on Vercel,
> a real 6-digit code is emailed via SMTP to any recipient (Gmail route
> chosen 2026-12-24: `smtp.gmail.com:587` + Gmail App Password as
> `SMTP_PASS`; free Gmail allows roughly 500 recipients/day). Without
> SMTP env it falls back to Supabase Auth email (secure sign-in link;
> free built-in email only delivers to project team members). Resend
> cannot send from razy.dpdns.org — it rejects free public domains.
> The standalone Express service in `apps/api` remains deploy-ready for
> Railway/Render (railway.json + apps/api/Dockerfile); set
> NEXT_PUBLIC_CONNECT_API_URL to switch the frontend to it.

RAZY Connect is the account layer inside the RAZY portfolio: visitors tap
**Build / Contact**, land in Connect, create an account (email + password,
verified by a 6-digit OTP), pick a role (**Developer** or **Client**) and a
username, then discover people (Home feed / Search), follow, save, and chat
1:1. Badges are derived: `admin` (DB flag, never self-assignable),
`developer`, or `client`.

> The standalone `apps/api` service below still needs its env vars
> (DATABASE_URL, JWT_SECRET, email transport) on Railway/Render; until
> then it reports honest 503s. Nothing is faked.

## Stack

Node ≥ 20 · Express · TypeScript (strict) · `pg` (parameterized SQL only) ·
`bcryptjs` (pure JS) · `jsonwebtoken` (7-day JWT) · `zod` validation ·
`helmet` · `cors` · `express-rate-limit`. Email via Resend API (fetch) or
SMTP (`nodemailer`). Tests: `vitest` + `supertest` against an in-memory
repository — no database needed to run them.

Layout: `apps/api/src/{index,app,config,db,routes,controllers,services,
middleware,validation,email,utils,repositories}`. Services depend on the
`ConnectRepository` interface; production uses `PgRepository`, tests use
`MemoryRepository`.

## API contract

Base path `/api/v1`. Every response uses the envelope
`{ ok, data, error }` — success: `{ ok: true, data: {...}, error: null }`;
failure: `{ ok: false, data: null, error: { code, message, ... } }`.
Auth is `Authorization: Bearer <JWT>` where noted. Full schema:
`docs/openapi.yaml` (Connect paths).

| Method & path | Auth | Notes |
| --- | --- | --- |
| `GET /health` (+ `/api/v1/health`) | – | `{status, service, dbConfigured, emailConfigured}` |
| `POST /auth/check-email` `{email}` | – | `{exists, emailVerified}` |
| `POST /auth/create` `{name,email,password}` | – | `201 {status:'otp_sent',email}`; existing → `409 account_exists` + `error.redirect:'login'`; no mail transport → `503 email_not_configured`, no account created |
| `POST /auth/login` `{email,password}` | – | missing → `404 account_not_found` + `redirect:'create'`; wrong password `401`; unverified → fresh OTP sent + `403 email_not_verified`; success `{token,user}` |
| `POST /auth/verify-otp` `{email,code}` | – | `{token,user}`; errors `otp_invalid` / `otp_expired` / `otp_used` / `otp_locked` (400) |
| `POST /auth/resend-otp` `{email,purpose:'verify'\|'reset'}` | – | cooldown 60s → `429 otp_cooldown` + `error.retryAfterSeconds` |
| `POST /auth/forgot` `{email}` | – | missing → `404` + `redirect:'create'`; else reset OTP sent |
| `POST /auth/reset-password` `{email,code,newPassword}` | – | `{status:'password_reset'}` |
| `GET /auth/me` | JWT | `{user}` |
| `POST /auth/onboarding` `{role,username,displayName,bio?}` | JWT | `201 {profile}`; `role:'admin'` → `400 role_not_allowed`; taken username → `409 username_taken` + `error.suggestions` (verified available) |
| `GET /users/username-available?u=` | – | `{username,available,suggestions[]}` |
| `GET /users/search?q=&role=` | optional | `{users:[profileCard]}` |
| `GET /feed?role=` | optional | `{users:[profileCard]}`, real DB rows only, excludes self |
| `GET /users/:username` | optional | `{profile}` or 404 |
| `POST /follows/:userId` · `DELETE /follows/:userId` · `GET /following` | JWT | self-follow → 400 |
| `POST /saves {targetUserId}` · `DELETE /saves/:targetUserId` · `GET /saved` | JWT | self-save → 400 |
| `POST /conversations {userId}` | JWT | reuses the existing pair; `{conversation:{id,otherUser,lastMessage,updatedAt}}`; self-chat → 400 |
| `GET /conversations` | JWT | `{conversations:[...]}` newest first |
| `GET /conversations/:id/messages` | JWT | participant only, else 403 |
| `POST /conversations/:id/messages {body}` | JWT | `201 {message}` |

`user`: `{id,name,email,emailVerified,onboardingComplete,profile|null}`.
`profileCard`/`profile`:
`{userId,username,displayName,role,badge,bio,avatarUrl,followersCount,
followingCount,isFollowing?,isSaved?}` (`isFollowing`/`isSaved` only when a
viewer token is present).

Username rules: 3–24 chars, letters/numbers/dot/underscore, must start with
a letter or number, trailing dot allowed (`rishi.` is valid), stored
lowercase, unique case-insensitively. Suggestions for `rishi`:
`Rishi1, rishi., rishi0, rishi_1, getrishi, …` — each checked available
before being returned.

## Security rules

- Passwords: bcrypt (cost 10). Never logged, never returned.
- OTP: 6 digits, stored only as SHA-256 hash (scoped to user + purpose),
  **10-minute expiry, one-time use, 60-second resend cooldown, max 5 wrong
  attempts** then locked. Issuing a new code supersedes older unused codes.
  The email templates state these exact rules.
- JWT: 7-day expiry, `JWT_SECRET` from env. **Production refuses to start
  without it**; development uses a clearly-warned insecure fallback.
- OTP printed to console **only** when `NODE_ENV=development` **and**
  `EMAIL_DEV_CONSOLE=true`.
- CORS from `CORS_ORIGINS` (default: the Vercel portfolio URL,
  `https://www.razy.dpdns.org`, `http://localhost:3000`). Helmet on.
  Auth endpoints rate-limited per IP (60/15 min; OTP endpoints 20/15 min).
- All input zod-validated; validation errors (400) are returned even when
  the DB is unconfigured. SQL is fully parameterized.
- Connect tables have RLS enabled with **no public policies** — only the
  backend's database connection can touch them (password/OTP hashes live
  there). See `supabase/migrations/202612240003_connect_app.sql`.

## Environment variables

See `apps/api/.env.example`. Summary:

| Var | Purpose |
| --- | --- |
| `DATABASE_URL` | Supabase Postgres connection string (pooler URI for hosted deploys) |
| `JWT_SECRET` | Long random secret; required in production |
| `RESEND_API_KEY` | Preferred email transport |
| `SMTP_HOST/PORT/USER/PASS` | SMTP email transport — Gmail route: `smtp.gmail.com`, `587`, Gmail address, Gmail App Password (apps/api: used if no Resend key; apps/web: preferred when set) |
| `EMAIL_FROM` | Sender, e.g. `RAZY Connect <your-gmail@gmail.com>` for Gmail SMTP (must match the Gmail account) |
| `EMAIL_DEV_CONSOLE` | `true` + development only: print OTP mail to console |
| `CORS_ORIGINS` | Comma-separated allowed browser origins |
| `APP_URL` | Public portfolio URL used in emails |
| `PORT` | Listen port (Render/Railway inject it) |
| `NODE_ENV` | `production` on deploy |

## Go-live checklist (needs Rishi's accounts)

1. **Supabase**: reconnect / open the project, apply migrations
   `202612240001`, `202612240002`, then `202612240003_connect_app.sql`
   (SQL editor or CLI). Copy the database connection string.
2. **Email (Gmail SMTP route)**: enable 2-Step Verification on the Gmail
   account, create a Gmail App Password, and set `SMTP_HOST=smtp.gmail.com`,
   `SMTP_PORT=587`, `SMTP_USER=<gmail>`, `SMTP_PASS=<app password>`,
   `EMAIL_FROM=RAZY Connect <<gmail>>` in Vercel (live site) and Railway
   (apps/api). Free Gmail sending limit is roughly 500 recipients/day.
   (Resend needs an owned domain; razy.dpdns.org is rejected as a free
   public domain.)
3. **Deploy the API** — Render (Blueprint `render.yaml`, service
   `razy-connect-api`, root `apps/api`) **or** Railway (`railway.json` +
   `apps/api/Dockerfile`). Set `DATABASE_URL`, `RESEND_API_KEY`,
   `EMAIL_FROM`, `CORS_ORIGINS`, `APP_URL`; `JWT_SECRET` is generated by
   Render (set it manually on Railway: `openssl rand -hex 32`).
4. **Verify**: `GET https://<api-host>/health` must show
   `dbConfigured: true, emailConfigured: true`. Then run the real flow:
   create account → OTP arrives by email → verify → onboarding → chat.
5. **Frontend**: point the portfolio's Connect UI at the API host
   (`NEXT_PUBLIC_CONNECT_API_URL` or equivalent in `apps/web`).
6. **Admin badge**: set `is_admin = true` on Rishi's `app_users` row in
   Supabase after he creates his account. There is no self-serve admin.

## Local development

```bash
cd apps/api
cp .env.example .env        # fill DATABASE_URL etc., or leave blank to see honest 503s
npm install
npm run dev                 # tsx watch, http://localhost:4000/health
npm test                    # vitest (in-memory repo, no DB needed)
npm run typecheck
npm run build && npm start
```

Root shortcuts: `npm run dev:api`, `npm run build:api`, `npm run start:api`,
`npm run test:api`.

## Chat: polling now, realtime next

Messages are plain REST and polling-friendly: the client re-fetches
`GET /conversations` and `GET /conversations/:id/messages` on an interval
(e.g. every 3–5s while a chat is open). **Next step** when traffic needs
it: Supabase Realtime or a WebSocket layer on the same tables — the schema
(participants + messages with `created_at`) already supports it, and the
REST contract stays as the fallback. Do not claim realtime until it exists.
