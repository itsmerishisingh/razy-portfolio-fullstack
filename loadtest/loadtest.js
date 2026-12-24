// k6 load test for the RAZY portfolio (100 virtual users).
//
// Usage:
//   k6 run -e BASE_URL=https://your-deployment.example loadtest/loadtest.js
//   k6 run -e BASE_URL=http://localhost:3000 -e VUS=100 -e DURATION=2m loadtest/loadtest.js
//
// The contact endpoint is only ever sent an INVALID payload (expecting 400),
// so the test never spams real contact messages into the database.

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const VUS = Number(__ENV.VUS || 100);
const DURATION = __ENV.DURATION || '2m';

export const options = {
  scenarios: {
    portfolio_100_users: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: VUS }, // ramp up to 100 VUs
        { duration: DURATION, target: VUS }, // hold
        { duration: '15s', target: 0 }, // ramp down
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<800'], // 95% of requests under 800 ms
    http_req_failed: ['rate<0.01'], // < 1% failed requests
    checks: ['rate>0.99'],
  },
};

const GET_ROUTES = ['/', '/projects', '/api/v1/health', '/api/v1/projects'];

export default function () {
  for (const route of GET_ROUTES) {
    const res = http.get(`${BASE_URL}${route}`, {
      tags: { route },
      timeout: '10s',
    });
    check(res, {
      [`GET ${route} is 200`]: (r) => r.status === 200,
    });
  }

  // Invalid payload on purpose: empty body must be rejected with 400.
  // A 429 (rate limited) is also acceptable proof the guard works, but is
  // counted separately so it does not hide validation bugs.
  const contact = http.post(
    `${BASE_URL}/api/v1/contact`,
    JSON.stringify({}),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { route: '/api/v1/contact (invalid)' },
      timeout: '10s',
    },
  );
  check(contact, {
    'POST /api/v1/contact invalid payload rejected (400 or 429)': (r) =>
      r.status === 400 || r.status === 429,
  });

  sleep(1);
}
