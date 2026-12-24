# API Reference

Base path: `/api/v1` on the web deployment (e.g. `http://localhost:3000`
in development). Machine-readable contract: [`openapi.yaml`](./openapi.yaml),
also served by the app at `GET /api/v1/openapi.json`.

## Response envelope

Every response — success or error — uses the same shape:

```json
{
  "ok": true,
  "data": { },
  "error": null
}
```

On failure `ok` is `false`, `data` is `null`, and `error` is a
human-readable message string.

## Endpoints

### Public (no auth)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/v1/health` | Status, version, active content source (`supabase` / `fallback`) |
| GET | `/api/v1/profile` | Owner profile: name, brand, role, location, contact email, socials |
| GET | `/api/v1/projects` | Published projects (all, ordered as seeded) |
| GET | `/api/v1/projects/{slug}` | One published project; 404 if missing/unpublished |
| GET | `/api/v1/skills` | Skills grouped by category |
| GET | `/api/v1/blog` | Published posts (empty until first article is published) |
| GET | `/api/v1/blog/{slug}` | One published post; 404 if missing/unpublished |
| GET | `/api/v1/faq` | FAQ entries |
| POST | `/api/v1/contact` | Submit a contact message (see below) |
| GET | `/api/v1/openapi.json` | This API's OpenAPI document as JSON |

### Admin (bearer token + `admin_roles` row)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/v1/admin/stats` | Dashboard counts (projects, messages) |
| GET | `/api/v1/admin/messages` | Contact messages, newest first (max 200) |
| PATCH | `/api/v1/admin/messages` | Set message status (JSON body `{id, status}`): `new` \| `read` \| `replied` \| `archived` |
| POST | `/api/v1/admin/projects` | Create a project (409 if slug exists) |

Admin requests send the Supabase Auth access token:

```http
Authorization: Bearer <supabase-access-token>
```

A valid token for a non-admin user returns **403**; a missing/invalid token
returns **401**.

## Contact submission

```bash
curl -X POST http://localhost:3000/api/v1/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"Asha","email":"asha@example.com","subject":"Website enquiry","message":"Hello!"}'
```

Rules: `name` 1–120 chars, `email` valid + ≤254 chars, `subject` ≤200
chars, `message` 1–5000 chars. The `website` field is a honeypot — leave it
out or empty; filled values are rejected. The server hashes the client IP
(never stores it raw) and inserts with the service role; there is no direct
database insert path for the public.

## Error codes

| HTTP | `error.code` | Meaning |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Invalid/missing fields (see `error.details`) |
| 401 | `UNAUTHORIZED` | Missing or invalid bearer token |
| 403 | `FORBIDDEN` | Authenticated but not an admin |
| 404 | `NOT_FOUND` | Resource does not exist (or is unpublished) |
| 409 | `CONFLICT` | Unique constraint, e.g. project slug already exists |
| 429 | `RATE_LIMITED` | Too many requests; honour `Retry-After` |
| 500 | `INTERNAL_ERROR` | Unexpected server error (details never leaked) |
| 503 | `SERVICE_UNAVAILABLE` | Write attempted while the database is unavailable |

## Rate limits

In-memory, per server instance (see `docs/SECURITY.md` for limits of this
approach):

| Scope | Limit |
| --- | --- |
| `POST /api/v1/contact` | 5 requests / 10 minutes / IP |
| Public GET endpoints | 120 requests / minute / IP |
| Admin endpoints | 120 requests / minute / IP |

Exceeding a limit returns 429 with a `Retry-After` header. Clients should
back off rather than retry immediately.

## Versioning

Breaking changes ship under a new prefix (`/api/v2`); `/api/v1` behaviour
stays stable for the Android app already in the wild.
