# Security (summary)

Full policy: [`../SECURITY.md`](../SECURITY.md) — reporting contact,
supported versions, OWASP alignment, headers, RLS model, rate-limit limits,
secrets handling and dependency auditing.

Key points:

- Report vulnerabilities privately to **officialrishiistudios@gmail.com**.
- RLS on every table; public reads = published content only; contact writes
  only via the validated, rate-limited `/api/v1/contact` (service role).
- Service role key is server-only — never in browsers, Android, or git.
- Rate limiting is in-memory per instance (blunts abuse; not a DDoS defence).
- Nothing here is claimed to be 100% secure.
