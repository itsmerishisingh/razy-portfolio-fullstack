#!/usr/bin/env node
/**
 * Zero-dependency route smoke test.
 * Fetches every public page + API route and reports a status table.
 *
 * Usage:
 *   node scripts/smoke-routes.mjs --base-url http://localhost:3000
 *   BASE_URL=https://your-deployment.example node scripts/smoke-routes.mjs
 *
 * Exit code 0 = all routes behaved as expected, 1 = at least one failure.
 * Redirects are followed; /admin and /login may legitimately redirect
 * (e.g. to a sign-in page), so any final 200 after redirects passes.
 */

const argIdx = process.argv.indexOf('--base-url');
const BASE_URL = String(
  (argIdx !== -1 && process.argv[argIdx + 1]) || process.env.BASE_URL || 'http://localhost:3000',
).replace(/\/$/, '');

const ROUTES = [
  '/',
  '/about',
  '/portfolio',
  '/projects',
  '/projects/jac-result-update',
  '/skills',
  '/services',
  '/experience',
  '/education',
  '/achievements',
  '/certifications',
  '/resume',
  '/contact',
  '/blog',
  '/faq',
  '/login',
  '/admin',
  '/privacy',
  '/terms',
  '/cookies',
  '/disclaimer',
  '/copyright',
  '/acceptable-use',
  '/data-deletion',
  '/open-source-licenses',
  '/third-party-licenses',
  '/software-license',
  '/accessibility',
  '/api/v1/health',
  '/api/v1/projects',
  '/api/v1/skills',
  '/api/v1/profile',
  '/api/v1/blog',
  '/api/v1/openapi.json',
];

// Route that must NOT exist — verifies the custom 404 page/status.
const NOT_FOUND_ROUTE = '/this-route-does-not-exist';

async function check(path, expected) {
  const start = performance.now();
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
      headers: { 'User-Agent': 'razy-smoke-routes/1.0' },
    });
    await res.arrayBuffer();
    const ms = Math.round(performance.now() - start);
    return { path, status: res.status, ms, ok: res.status === expected, expected };
  } catch (err) {
    const ms = Math.round(performance.now() - start);
    return { path, status: `ERR (${err.cause?.code || err.name})`, ms, ok: false, expected };
  }
}

console.log(`Smoke-testing ${ROUTES.length + 1} routes on ${BASE_URL}\n`);

const results = [];
for (const route of ROUTES) results.push(await check(route, 200));
results.push(await check(NOT_FOUND_ROUTE, 404));

const width = Math.max(...results.map((r) => r.path.length));
for (const r of results) {
  const mark = r.ok ? 'PASS' : 'FAIL';
  console.log(
    `${mark}  ${r.path.padEnd(width)}  ${String(r.status).padEnd(14)} ${String(r.ms).padStart(5)}ms` +
      (r.ok ? '' : `  (expected ${r.expected})`),
  );
}

const failures = results.filter((r) => !r.ok);
console.log(`\n${results.length - failures.length}/${results.length} routes OK`);
if (failures.length > 0) {
  console.log(`Failing: ${failures.map((f) => f.path).join(', ')}`);
  process.exit(1);
}
process.exit(0);
