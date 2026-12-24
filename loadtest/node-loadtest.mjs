#!/usr/bin/env node
/**
 * Zero-dependency load test (Node >= 18, global fetch).
 *
 * Simulates N concurrent workers repeatedly requesting the portfolio's key
 * routes. The contact endpoint only ever receives an INVALID payload
 * (expecting HTTP 400), so no real contact messages are created.
 *
 * Usage:
 *   node loadtest/node-loadtest.mjs --base-url http://localhost:3000
 *   node loadtest/node-loadtest.mjs --base-url https://example.com \
 *        --concurrency 100 --duration 60 --out loadtest/results.json
 *   node loadtest/node-loadtest.mjs --requests 500 --concurrency 50
 *
 * Options (flags override env):
 *   --base-url     BASE_URL      default http://localhost:3000
 *   --concurrency  CONCURRENCY   default 100
 *   --duration     DURATION      seconds to run (default 60; ignored if --requests set)
 *   --requests     REQUESTS      total requests to send, then stop
 *   --out          OUT           JSON results file (default loadtest/results.json)
 *   --timeout      TIMEOUT_MS    per-request timeout ms (default 10000)
 */

import { writeFileSync } from 'node:fs';

function arg(name, envName, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i !== -1 && process.argv[i + 1]) return process.argv[i + 1];
  return process.env[envName] || fallback;
}

const BASE_URL = String(arg('base-url', 'BASE_URL', 'http://localhost:3000')).replace(/\/$/, '');
const CONCURRENCY = Math.max(1, Number(arg('concurrency', 'CONCURRENCY', '100')));
const DURATION_S = Math.max(1, Number(arg('duration', 'DURATION', '60')));
const TOTAL_REQUESTS = Number(arg('requests', 'REQUESTS', '0')) || 0;
const OUT = String(arg('out', 'OUT', 'loadtest/results.json'));
const TIMEOUT_MS = Math.max(100, Number(arg('timeout', 'TIMEOUT_MS', '10000')));

const TASKS = [
  { method: 'GET', path: '/', expect: [200] },
  { method: 'GET', path: '/projects', expect: [200] },
  { method: 'GET', path: '/api/v1/health', expect: [200] },
  { method: 'GET', path: '/api/v1/projects', expect: [200] },
  // Invalid payload on purpose — must be rejected, never stored.
  { method: 'POST', path: '/api/v1/contact', body: {}, expect: [400, 429] },
];

let issued = 0;
let stopAt = Infinity;
const latencies = [];
const perRoute = new Map();
let success = 0;
let failed = 0;

function record(task, ms, ok, status) {
  latencies.push(ms);
  if (ok) success += 1;
  else failed += 1;
  const key = `${task.method} ${task.path}`;
  const r = perRoute.get(key) || { count: 0, success: 0, failed: 0, statuses: {} };
  r.count += 1;
  if (ok) r.success += 1;
  else r.failed += 1;
  r.statuses[status] = (r.statuses[status] || 0) + 1;
  perRoute.set(key, r);
}

async function runTask(task) {
  const start = performance.now();
  let status = 'network-error';
  let ok = false;
  try {
    const res = await fetch(`${BASE_URL}${task.path}`, {
      method: task.method,
      headers: task.body ? { 'Content-Type': 'application/json' } : undefined,
      body: task.body ? JSON.stringify(task.body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      redirect: 'manual',
    });
    status = res.status;
    ok = task.expect.includes(res.status);
    await res.arrayBuffer(); // drain body so the socket can be reused
  } catch {
    ok = false;
  }
  record(task, performance.now() - start, ok, status);
}

async function worker(id) {
  let i = id;
  for (;;) {
    if (TOTAL_REQUESTS > 0) {
      if (issued >= TOTAL_REQUESTS) return;
      issued += 1;
    } else if (performance.now() >= stopAt) {
      return;
    }
    await runTask(TASKS[i % TASKS.length]);
    i += 1;
  }
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

const startedAt = new Date().toISOString();
console.log(
  `Load test → ${BASE_URL} | concurrency=${CONCURRENCY} | ` +
    (TOTAL_REQUESTS > 0 ? `requests=${TOTAL_REQUESTS}` : `duration=${DURATION_S}s`),
);

const t0 = performance.now();
if (TOTAL_REQUESTS === 0) stopAt = t0 + DURATION_S * 1000;
await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));
const elapsedS = (performance.now() - t0) / 1000;

const sorted = [...latencies].sort((a, b) => a - b);
const total = success + failed;
const avg = total ? latencies.reduce((a, b) => a + b, 0) / total : 0;
const summary = {
  baseUrl: BASE_URL,
  startedAt,
  concurrency: CONCURRENCY,
  mode: TOTAL_REQUESTS > 0 ? `requests=${TOTAL_REQUESTS}` : `duration=${DURATION_S}s`,
  elapsedSeconds: Number(elapsedS.toFixed(2)),
  total,
  success,
  failed,
  errorRatePercent: total ? Number(((failed / total) * 100).toFixed(2)) : 0,
  requestsPerSecond: elapsedS ? Number((total / elapsedS).toFixed(2)) : 0,
  latencyMs: {
    avg: Number(avg.toFixed(1)),
    p50: Number(percentile(sorted, 50).toFixed(1)),
    p95: Number(percentile(sorted, 95).toFixed(1)),
    p99: Number(percentile(sorted, 99).toFixed(1)),
    max: Number((sorted[sorted.length - 1] || 0).toFixed(1)),
  },
  perRoute: Object.fromEntries(perRoute),
};

console.log('\n--- Results ---');
console.log(`Total:        ${summary.total}`);
console.log(`Success:      ${summary.success}`);
console.log(`Failed:       ${summary.failed} (${summary.errorRatePercent}% errors)`);
console.log(`Throughput:   ${summary.requestsPerSecond} req/s over ${summary.elapsedSeconds}s`);
console.log(
  `Latency (ms): avg=${summary.latencyMs.avg} p50=${summary.latencyMs.p50} ` +
    `p95=${summary.latencyMs.p95} p99=${summary.latencyMs.p99} max=${summary.latencyMs.max}`,
);
for (const [route, r] of Object.entries(summary.perRoute)) {
  console.log(`  ${route}: ${r.success}/${r.count} ok, statuses=${JSON.stringify(r.statuses)}`);
}

writeFileSync(OUT, JSON.stringify(summary, null, 2) + '\n');
console.log(`\nJSON results written to ${OUT}`);

const pass = summary.errorRatePercent < 1 && summary.latencyMs.p95 < 800;
console.log(pass ? 'PASS: p95 < 800ms and error rate < 1%' : 'FAIL: thresholds not met (p95 < 800ms, errors < 1%)');
process.exit(pass ? 0 : 1);
