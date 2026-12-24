# Supabase — RAZY Portfolio

Database, Auth and Row Level Security for the portfolio. The web app
(`apps/web`) is the only client that talks to Supabase with privileged keys;
the Android app and browsers only ever use the public API (`/api/v1/*`) or,
where used directly, the anon key under RLS.

> **Current status (2026-12-24):** the Supabase project **"RAzy"**
> (ref `lsecnputuuvfljgqjaur`, region `ap-south-1`) exists, but the
> Management API token is currently invalid (HTTP 401), so this schema is
> **ready to apply, not yet applied**. Apply it after reconnecting Supabase.
> Until then the web app serves bundled fallback content.

## Files

| File | Purpose |
| --- | --- |
| `migrations/202612240001_init_schema.sql` | Tables, indexes, `updated_at` triggers |
| `migrations/202612240002_rls_policies.sql` | RLS enablement + all policies + `is_admin()` |
| `seed.sql` | Real content: 28 projects, 51 skills, experience, education, services, public settings |
| `config.toml` | Minimal Supabase CLI config |

## Apply — option A: SQL Editor (simplest)

1. Open the Supabase dashboard → project **RAzy** → **SQL Editor**.
2. Paste and run `migrations/202612240001_init_schema.sql`.
3. Paste and run `migrations/202612240002_rls_policies.sql`.
4. Paste and run `seed.sql`.
5. Verify: **Table Editor** shows 11 tables; `projects` has 28 rows,
   `skills` has 51 rows.

All three files are idempotent-ish (safe to re-run): `IF NOT EXISTS`,
drop-then-create policies/triggers, and `ON CONFLICT` upserts in the seed.

## Apply — option B: Supabase CLI

```bash
npm install -g supabase        # or: brew install supabase/tap/supabase
supabase link --project-ref lsecnputuuvfljgqjaur
supabase db push               # applies supabase/migrations/*.sql in order
# seed separately (db push does not run seed.sql against a remote project):
psql "$DATABASE_URL" -f supabase/seed.sql
```

`DATABASE_URL` is the connection string from Dashboard → Settings →
Database. Never commit it.

## Create the first admin

Admin access is controlled by the `admin_roles` table, checked by
`public.is_admin()`. There is deliberately **no** client-side way to grant
admin — do it once from the dashboard:

1. Dashboard → **Authentication → Users → Add user** — create the owner's
   account (email + strong password). Confirm the email if prompted.
2. SQL Editor, replacing the email:

```sql
insert into public.profiles (id, email, display_name, role)
select id, email, 'Rishi Singh', 'admin'
from auth.users
where email = 'officialrishiistudios@gmail.com'
on conflict (id) do update set role = 'admin';

insert into public.admin_roles (user_id, role)
select id, 'super_admin'
from auth.users
where email = 'officialrishiistudios@gmail.com'
on conflict (user_id, role) do nothing;
```

3. Sign in at `/login` on the website; `/admin` should now load.

To add another admin later, repeat step 2 with their email and role
(`super_admin` | `admin` | `editor`).

## Environment variables

Set these in `apps/web/.env.local` locally and in Vercel project settings
(see root `.env.example` for the full list):

| Variable | Where it may live | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser-safe | `https://lsecnputuuvfljgqjaur.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe | Anon key; RLS limits it to public reads |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | Bypasses RLS. Never in Android, never `NEXT_PUBLIC_*`, never committed |

Get the keys from Dashboard → Settings → API.

## RLS summary

| Table | anon / authenticated | admin (`is_admin()`) | service role (server) |
| --- | --- | --- | --- |
| `projects` | SELECT published | full | full |
| `blog_posts` | SELECT published & due | full | full |
| `skills`, `experience`, `education` | SELECT | full | full |
| `services` | SELECT active | full | full |
| `settings` | SELECT `key like 'public.%'` | full | full |
| `profiles` | own row SELECT/UPDATE (role locked) | SELECT all | full |
| `admin_roles` | — | SELECT | full (grants done via SQL) |
| `contact_messages` | — (no public INSERT, see below) | SELECT/UPDATE/DELETE | INSERT (from `/api/v1/contact`) |
| `activity_logs` | — | SELECT | INSERT |

**Why no public INSERT on `contact_messages`:** the contact form posts to
`/api/v1/contact`, where the server validates input, rate-limits, checks a
honeypot and stores a hashed IP before inserting with the service role. An
anon INSERT policy would let anyone write straight to the table through
PostgREST, bypassing all of that.

## Backups

- **Dashboard backups:** Supabase takes automatic daily backups on paid
  plans (retention depends on plan); restore from Dashboard → Database →
  Backups. Check the current plan's retention — do not assume it.
- **Manual dump before risky changes:**

```bash
pg_dump "$DATABASE_URL" --format=custom --file=razy-backup-$(date +%F).dump
# restore into a fresh project:
pg_restore --dbname="$DATABASE_URL" --clean --if-exists razy-backup-YYYY-MM-DD.dump
```

- Keep dumps out of git (they contain contact messages). `.gitignore`
  already excludes `*.dump`.

## Notes

- Never store secrets in `settings` — `public.*` keys are world-readable.
- `contact_messages.ip_hash` stores a salted hash, never a raw IP.
- Schema changes go in new timestamped files under `migrations/`; never edit
  an applied migration.
