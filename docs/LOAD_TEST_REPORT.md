# Load Test Report

Real measured results — local production build only. These are **not**
production/Vercel numbers; the load generator and server shared one VM
(1.5 vCPU), so absolute latencies are pessimistic versus a real deployment.

## Test setup

| Item | Value |
| --- | --- |
| Date / time | 24 December 2026, ~18:31 IST |
| Target (`BASE_URL`) | `http://localhost:3107` (local `next start` production build) |
| Environment | Local VM, Next.js 15.5 production build, no Supabase env (bundled fallback content) |
| Tool | Node `loadtest/node-loadtest.mjs` (zero-dependency; k6 not installed on this machine — equivalent script in `loadtest/loadtest.js`) |
| Concurrency (virtual users) | 100 |
| Total requests | 2,000 per run, 2 runs |
| Routes exercised | `/`, `/projects`, `/api/v1/health`, `/api/v1/projects`, `POST /api/v1/contact` (invalid payload) |
| Content source during run | fallback (bundled real data) |

## Results

| Metric | Run 1 | Run 2 | Threshold | Pass? |
| --- | --- | --- | --- | --- |
| Total requests | 2,000 | 2,000 | — | — |
| Successful | 2,000 | 2,000 | — | — |
| Failed | 0 | 0 | — | — |
| Error rate | 0% | 0% | < 1% | ✅ |
| Throughput | 369.38 req/s (5.41s) | 443.28 req/s (4.51s) | — | — |
| Avg latency | 263.9 ms | 220.2 ms | — | — |
| p50 latency | 227.6 ms | 191.7 ms | — | — |
| p95 latency | 579 ms | 470.6 ms | < 800 ms | ✅ |
| p99 latency | 807.9 ms | 511.1 ms | — | — |
| Max latency | 1,035.3 ms | 1,417.6 ms | — | — |

### Per-route breakdown

Run 1: `GET /api/v1/health` 404/404 (200), `GET /api/v1/projects` 385/385 (200),
`GET /` 406/406 (200), `GET /projects` 404/404 (200),
`POST /api/v1/contact` 401/401 expected responses (400×5 then 429×396 —
rate limiter engaged at 5 requests/10 min/IP, as designed).

Run 2: `GET /api/v1/health` 394/394 (200), `GET /api/v1/projects` 401/401 (200),
`GET /` 403/403 (200), `GET /projects` 407/407 (200),
`POST /api/v1/contact` 395/395 (429 — still inside the rate-limit window).

Raw JSON: `loadtest/results-run1.json`, `loadtest/results-run2.json`
(generated locally; gitignored).

## Interpretation

- p95 stayed under the 800 ms threshold in both runs at 100 concurrent
  users; zero 5xx, zero timeouts, 0% error rate.
- The contact endpoint's 429s are the rate limiter working, not failures.
- The load generator shared the same 1.5 vCPU VM as the server, so these
  latencies include generator contention; a deployed instance on Vercel
  should be re-tested separately before quoting production figures.
- Follow-ups: re-run against the Vercel deployment after Supabase is
  connected (DB-backed reads), consider a shared rate-limit store for
  multi-instance deployments.

## How to reproduce

```bash
cd apps/web && npm run build && PORT=3107 npm run start &
node loadtest/node-loadtest.mjs --base-url http://localhost:3107 --concurrency 100 --requests 2000
# or, where k6 is installed:
k6 run -e BASE_URL=http://localhost:3107 loadtest/loadtest.js
```
