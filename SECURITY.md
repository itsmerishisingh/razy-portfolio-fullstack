# Security Policy

## Reporting a vulnerability

Email **officialrishiistudios@gmail.com** with details and steps to
reproduce. Please do not open a public issue for security problems, and give
a reasonable window to fix before disclosing publicly. There is no bug
bounty; reports are acknowledged with thanks.

## Supported versions

Only the latest deployed version of the website/API and the latest Android
release receive security fixes.

## How security is approached here

No system is 100% secure, and this project does not claim to be. The
controls below reduce risk; they do not eliminate it.

### OWASP alignment

- **Broken access control** — Row Level Security on every Supabase table;
  admin routes verify session + `admin_roles` server-side; public reads only
  ever return published content.
- **Injection** — parameterised queries via the Supabase client; no string-
  built SQL from user input; strict input validation (lengths, formats,
  enums) on every write endpoint.
- **XSS** — React escapes output by default; no `dangerouslySetInnerHTML`
  on user content; blog/content rendered through sanitised pipelines.
- **CSRF** — state-changing API calls require a bearer token (not ambient
  cookies) or, for the public contact form, are rate-limited and
  honeypot-checked; SameSite cookies for auth sessions.
- **Security misconfiguration** — security headers (below), no directory
  listing, error responses use a generic envelope without stack traces or
  internal details.
- **Vulnerable components** — `npm audit` in CI/maintenance, Dependabot
  recommended on the repository, lockfiles committed.
- **Identification/auth failures** — Supabase Auth (hashed passwords, JWT
  sessions); admin is an explicit allow-list table, not a flag users can set
  (profile role changes are blocked by RLS).
- **Logging/monitoring** — admin mutations recorded in `activity_logs`;
  contact IPs stored only as salted hashes.

### Security headers

Set by the web app for all routes, including: `Content-Security-Policy`,
`X-Content-Type-Options: nosniff`, `X-Frame-Options` / CSP
`frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`, and
`Strict-Transport-Security` on HTTPS deployments.

### Database / RLS

- RLS enabled on **all** tables; anon key can only read published public
  content and `public.*` settings.
- `contact_messages` has **no public INSERT policy** — writes go through
  `/api/v1/contact` (validation, rate limiting, honeypot, IP hashing) using
  the service role.
- The **service role key is server-only**: never `NEXT_PUBLIC_*`, never in
  the Android app, never committed.

### Rate limiting

In-memory, per server instance: contact 5/10 min/IP, public GETs and admin
120/min/IP, returning 429 + `Retry-After`. Honest limitation: on serverless
platforms each instance counts separately, so the effective global limit is
higher and resets on cold start. It blunts casual abuse; it is not a DDoS
defence. Move to a shared store (e.g. Upstash/Redis) if abuse becomes real.

### Secrets handling

- All secrets via environment variables / GitHub secrets; `.env*` git-ignored
  except `.env.example` (placeholders only).
- Android keystores (`*.jks`, `*.keystore`) git-ignored; passwords in a
  password manager, CI receives them as encrypted secrets.
- If a secret leaks: rotate it first (Supabase keys, salt, keystore is the
  exception — protect it, it cannot be rotated for Play), then investigate.

### Dependency audit

```bash
cd apps/web && npm audit --audit-level=high
```

Fix or explicitly accept findings; do not merge known-critical
vulnerabilities in production dependencies.
