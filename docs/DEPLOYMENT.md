# Deployment

Three pieces deploy independently: **Supabase** (database), **Vercel**
(website + API), **GitHub Actions** (Android build). No secrets are committed
anywhere — everything below uses environment variables / GitHub secrets.

## 1. Supabase

1. Project **"RAzy"** (ref `lsecnputuuvfljgqjaur`, region `ap-south-1`)
   already exists. *(As of 2026-12-24 the Management API token is invalid —
   HTTP 401 — so reconnect Supabase before applying.)*
2. Apply schema + RLS + seed: follow `supabase/README.md`
   (SQL Editor order, or `supabase link` + `supabase db push` + seed).
3. Create the first admin user + `admin_roles` row (`supabase/README.md`).
4. Copy keys from Dashboard → Settings → API for the Vercel env vars below.

The site works before this step (bundled fallback content), but contact
submissions and admin need the database.

## 2. Vercel (website + API)

1. Import the GitHub repository in Vercel.
2. **Root Directory:** `apps/web` (critical — this is a monorepo).
3. Framework preset: **Next.js** (auto-detected). Build command and output
   directory: defaults (`next build`). Install command: default (`npm install`
   / `npm ci` with the committed lockfile).
4. Node.js version: **20.x or 22.x** (Project Settings → General).
5. Environment variables (Production + Preview):

| Variable | Value / source | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production URL, e.g. `https://razy.isroot.in` | No |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://lsecnputuuvfljgqjaur.supabase.co` | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API | No (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Settings → API | **Yes — server only** |
| `ADMIN_EMAILS` | `officialrishiistudios@gmail.com` | No |

Never prefix the service-role key or salt with `NEXT_PUBLIC_` — that would
ship them to browsers.

6. Deploy, then verify:
   - `GET /api/v1/health` → `success: true`, content source as expected.
   - `node scripts/smoke-routes.mjs --base-url https://<deployment>` → all PASS.
   - Submit a test contact message; confirm it appears in `/admin`.

### Custom domain

1. Vercel → Project → Settings → Domains → add the domain.
2. At the DNS provider, add the records Vercel shows (usually an `A` record
   for the apex and/or `CNAME` for `www`). Follow Vercel's exact values —
   they vary.
3. Wait for verification + automatic HTTPS, set the primary domain, and
   update `NEXT_PUBLIC_SITE_URL` to match, then redeploy.
4. Add the production URL to Supabase Auth → URL Configuration
   (Site URL + redirect URLs) so admin sign-in redirects work.

### Rollback

- Vercel → Deployments → previous good deployment → **Promote to
  Production** (instant; no rebuild).
- Database: migrations are additive; for a bad data change restore from a
  backup (see `supabase/README.md` → Backups). Never edit an applied
  migration — add a corrective one.

## 3. Android (GitHub Actions)

The Android app source lives in `apps/android` (Kotlin + Jetpack Compose,
JDK 17, compile/target SDK 34, Gradle 8.9). It was authored and statically
verified on a machine without a JDK/Android SDK, so the **first real
compile is the first CI run** — treat a red first run as a build fix to
make, not a surprise.

`.github/workflows/android.yml` runs on pushes/PRs touching
`apps/android/**` (and manually via workflow_dispatch):

- Unit tests (`testDebugUnitTest`) with reports uploaded as an artifact.
- Debug APK artifact on every build (installable for testing).
- Release AAB artifact (`bundleRelease`), **unsigned** until the signing
  secrets below exist. Play Console rejects unsigned bundles.

The Gradle wrapper jar is not committed (binary file); CI installs Gradle
8.9 directly via `gradle/actions/setup-gradle`. Locally, open the project
in Android Studio or run `gradle wrapper` once to generate the wrapper.

The app points at the production API by default: `API_BASE_URL` in
`apps/android/app/build.gradle.kts` is `https://www.razy.dpdns.org/`
(override with `-PAPI_BASE_URL=...` for staging). No Supabase keys or other
secrets go in the app — it only calls the public `/api/v1` endpoints, and
shows bundled real content with an offline notice until the domain/API is
live.

### Release signing (owner steps)

Generate a keystore **once**, keep it private and backed up — losing it
means you can never update the Play Store listing under the same identity:

```bash
keytool -genkeypair -v \
  -keystore razy-release.jks \
  -alias razy \
  -keyalg RSA -keysize 2048 -validity 10000
```

`keytool` ships with the JDK. Choose strong passwords and store them in a
password manager. `*.jks` / `*.keystore` are git-ignored — never commit them.

Add these **GitHub repository secrets** (Settings → Secrets and variables →
Actions) so CI can sign release builds:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 razy-release.jks` output |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | `razy` |
| `ANDROID_KEY_PASSWORD` | Key password |

Google Play requires an **AAB** (Android App Bundle) for new apps — the CI
release job produces `bundleRelease` output for upload to Play Console.
Enrol in Play App Signing when prompted; the upload key above then signs
uploads while Google holds the final signing key.

## 4. CI summary

| Workflow | Trigger | Checks |
| --- | --- | --- |
| `.github/workflows/web-ci.yml` | push/PR touching `apps/web/**` | install, lint, typecheck, test, build (Node 20 + 22) |
| `.github/workflows/android.yml` | push/PR touching `apps/android/**`, manual | JDK 17, unit tests, debug APK + unsigned release AAB artifacts |

## 5. Post-deploy checklist

- [ ] `/api/v1/health` green; smoke script all PASS
- [ ] Contact form → message visible in `/admin`
- [ ] Admin login works on the production domain
- [ ] Legal pages reachable (privacy, terms, …)
- [ ] Android release build points at production API
- [ ] Load test recorded in `docs/LOAD_TEST_REPORT.md`

## Domain: razy.dpdns.org (configured 24 Dec 2026)

- Vercel project `razy-portfolio-fullstack` (team PLAYIX) has
  `www.razy.dpdns.org` as canonical and apex `razy.dpdns.org` redirecting
  308 → www. Env `NEXT_PUBLIC_SITE_URL=https://www.razy.dpdns.org` set for
  production/preview; code default is the same.
- Cloudflare DNS (zone razy.dpdns.org, DNS-only / not proxied, per Vercel
  guidance — Vercel terminates TLS): `A @ 76.76.21.21`,
  `CNAME www cname.vercel-dns.com`, plus the two `_vercel` TXT
  domain-verification records Vercel issued. The previous placeholder
  proxied `AAAA 100::` records were removed.
- Remaining before live: first production deployment (GitHub repo import
  with Root Directory `apps/web`, or CLI deploy), then Vercel domain
  verification + SSL issuance complete automatically once DNS resolves.
