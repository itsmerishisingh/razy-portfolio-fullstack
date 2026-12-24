# Testing

## Web — unit & API tests

From `apps/web`:

```bash
npm ci            # install exact lockfile versions
npm run lint      # ESLint (if configured)
npm run typecheck # tsc --noEmit (if configured)
npm test          # unit + API route tests
npm run build     # production build must pass
```

API tests exercise the `/api/v1` route handlers directly: envelope shape,
validation failures (400), auth failures (401/403), not-found (404), and
rate limiting (429). Tests must not require real Supabase credentials —
fallback content / mocks cover the database paths.

## Route smoke test (e2e-lite)

Against a running server (production build or deployment):

```bash
cd apps/web && npm run build && npm start   # terminal 1
node scripts/smoke-routes.mjs --base-url http://localhost:3000
```

Checks every public page (including all legal pages), `/login`, `/admin`,
key API routes, and that an unknown route returns 404. Prints a PASS/FAIL
table; exit code 1 on any failure. Run it after every deployment
(see `docs/DEPLOYMENT.md` checklist).

## Load test (100 concurrent users)

```bash
node loadtest/node-loadtest.mjs --base-url http://localhost:3000 \
  --concurrency 100 --duration 60
# or, with k6:
k6 run -e BASE_URL=http://localhost:3000 loadtest/loadtest.js
```

Thresholds: p95 < 800 ms, errors < 1%. Details and honest limits:
`loadtest/README.md`. Record real runs in `docs/LOAD_TEST_REPORT.md`.
Always load-test a production build or deployment, never `next dev`.

## Android

```bash
cd apps/android
./gradlew testDebugUnitTest   # unit tests
./gradlew assembleDebug       # debug APK builds
```

CI runs these on pushes touching `apps/android/**` and uploads the APK (and
signed AAB when release secrets exist) as artifacts.

## What CI runs

| Workflow | Trigger | Steps |
| --- | --- | --- |
| `.github/workflows/web-ci.yml` | push/PR: `apps/web/**` | Node 20 + 22 matrix: `npm ci`, lint/typecheck/test/build (scripts run with `--if-present` where optional) |
| Android workflow | push/PR: `apps/android/**` | unit tests + assemble; release AAB when signing secrets present |

## Manual checks before release

- Contact form end-to-end (submit → appears in `/admin` → status change).
- Admin login with a non-admin account is refused (403 / no dashboard).
- Legal pages render; footer links resolve.
- Android app loads projects from the production API and degrades gracefully
  offline.
