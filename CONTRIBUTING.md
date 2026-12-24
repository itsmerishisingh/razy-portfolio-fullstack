# Contributing

Thanks for your interest in the RAZY Portfolio codebase. This is primarily a
personal portfolio project, so please open an issue to discuss larger changes
before sending a pull request.

## Ground rules

- **No secrets, ever.** No API keys, tokens, passwords, keystores or filled-in
  `.env` files in commits, issues or PRs. Use `.env.example` placeholders.
- **Real content only.** Don't invent projects, testimonials, statistics or
  credentials in seed data, fallback content or docs.
- **Security issues** go privately to officialrishiistudios@gmail.com
  (see `SECURITY.md`), not public issues.

## Development setup

```bash
# Web
cd apps/web && npm ci && npm run dev

# Android
cd apps/android && ./gradlew assembleDebug
```

Database changes: add a new timestamped file in `supabase/migrations/`
(never edit an applied migration), update `supabase/seed.sql` if seed data
changes, and keep `docs/DATABASE.md` in sync.

API changes: update `docs/openapi.yaml` and `docs/API.md` in the same PR.
Breaking changes go under a new version prefix (`/api/v2`).

## Before opening a PR

```bash
cd apps/web
npm run lint --if-present
npm run typecheck --if-present
npm test
npm run build
```

Plus, for route/page changes, run the smoke script against a production
build:

```bash
node scripts/smoke-routes.mjs --base-url http://localhost:3000
```

## Style

- TypeScript strict; prefer small, focused modules over large files.
- Keep the response envelope (`{ success, data, error, meta }`) consistent.
- Match the existing formatting; don't reformat unrelated files.
- Commit messages: short imperative summary, e.g. `Add FAQ endpoint`.

## Reporting bugs

Include: what you did, what you expected, what happened, browser/device, and
the URL or endpoint. Screenshots help for UI issues.
