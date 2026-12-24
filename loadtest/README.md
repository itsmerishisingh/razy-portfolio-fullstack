# Load testing

Two equivalent tools, both simulating **100 concurrent users** against the
key routes (`/`, `/projects`, `/api/v1/health`, `/api/v1/projects`, and
`POST /api/v1/contact` with an *invalid* payload expecting HTTP 400 — the
test never creates real contact messages).

Thresholds: **p95 latency < 800 ms** and **error rate < 1%**.

## Option A — Node (zero dependencies)

Requires Node ≥ 18 (global `fetch`).

```bash
# 100 concurrent workers for 60 seconds against local dev/prod build
node loadtest/node-loadtest.mjs --base-url http://localhost:3000

# Against a deployment, longer run, custom output file
node loadtest/node-loadtest.mjs \
  --base-url https://your-deployment.example \
  --concurrency 100 --duration 120 \
  --out loadtest/results-prod.json

# Fixed request count instead of duration
node loadtest/node-loadtest.mjs --base-url http://localhost:3000 \
  --concurrency 100 --requests 2000
```

Prints total / success / failed, avg / p50 / p95 / p99 / max latency, RPS
and error %, plus a per-route status breakdown, and writes the same data as
JSON (`loadtest/results.json` by default; result files are git-ignored).
Exit code is non-zero when thresholds fail, so it can gate CI.

## Option B — k6

Requires [k6](https://k6.io/docs/get-started/installation/).

```bash
k6 run -e BASE_URL=http://localhost:3000 loadtest/loadtest.js
k6 run -e BASE_URL=https://your-deployment.example -e VUS=100 -e DURATION=2m loadtest/loadtest.js
```

Ramps 0 → 100 VUs over 30 s, holds, then ramps down. Thresholds are enforced
via k6 `thresholds` (p95 < 800 ms, failed < 1%, checks > 99%).

## Notes & honest limits

- Run against a **production build** (`npm run build && npm start`) or a real
  deployment — `next dev` numbers are meaningless.
- A laptop/CI runner generating 100 concurrent clients can itself become the
  bottleneck; treat results as a smoke-level capacity check, not a benchmark.
- Rate limiting on `/api/v1/contact` may return 429 during the run; that is
  counted as a pass for that route (the guard working), and is visible in
  the per-route status breakdown.
- Record real runs in `docs/LOAD_TEST_REPORT.md`.
