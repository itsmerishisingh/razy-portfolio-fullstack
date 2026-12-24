# Database

Supabase Postgres (project "RAzy", region `ap-south-1`). Schema lives in
`supabase/migrations/`; apply order and admin bootstrap are in
`supabase/README.md`.

## Entity-relationship diagram

```mermaid
erDiagram
    auth_users ||--o| profiles : "has profile"
    auth_users ||--o{ admin_roles : "granted"
    profiles ||--o{ blog_posts : "authors"
    auth_users ||--o{ activity_logs : "acts"
    auth_users ||--o{ settings : "updates"

    profiles {
        uuid id PK "FK auth.users"
        text email
        text display_name
        text role "admin|editor|viewer"
        timestamptz created_at
        timestamptz updated_at
    }
    admin_roles {
        uuid id PK
        uuid user_id FK
        text role "super_admin|admin|editor"
        uuid granted_by FK
        timestamptz created_at
    }
    projects {
        uuid id PK
        text slug UK
        text title
        text category
        text description
        text live_url
        text repo_url
        text image_url
        text_array tags
        boolean featured
        int sort_order
        text status "published|draft|archived"
    }
    skills {
        uuid id PK
        text category
        text name
        int sort_order
    }
    experience {
        uuid id PK
        text title
        text organization
        text location
        date start_date
        date end_date
        boolean is_current
        text description
        int sort_order
    }
    education {
        uuid id PK
        text institution
        text qualification
        text field
        int start_year
        int end_year
        text description
        int sort_order
    }
    services {
        uuid id PK
        text slug UK
        text title
        text description
        text price_label
        int sort_order
        boolean is_active
    }
    blog_posts {
        uuid id PK
        text slug UK
        text title
        text excerpt
        text content
        text cover_url
        text status "published|draft"
        timestamptz published_at
        uuid author_id FK
    }
    contact_messages {
        uuid id PK
        text name
        text email
        text subject
        text message
        text status "new|read|replied|archived"
        text ip_hash "salted hash, never raw IP"
        text user_agent
    }
    settings {
        text key PK "public.* = world-readable"
        jsonb value
        timestamptz updated_at
        uuid updated_by FK
    }
    activity_logs {
        uuid id PK
        uuid actor_id FK
        text action
        text entity
        text entity_id
        jsonb metadata
        timestamptz created_at
    }
```

`projects`, `skills`, `experience`, `education`, `services` and
`contact_messages` are standalone content tables (no FKs between them) —
normalised where relationships exist (auth/profiles/roles/blog/activity),
flat where they don't.

## Tables

| Table | Purpose | Seeded rows |
| --- | --- | --- |
| `profiles` | One row per Auth user | 0 (created at admin bootstrap) |
| `admin_roles` | Authoritative admin grants, checked by `is_admin()` | 0 (granted via SQL) |
| `projects` | Portfolio entries | 28 |
| `skills` | Skills grouped by category | 51 |
| `experience` | Work history | 1 |
| `education` | Education history | 2 |
| `services` | Offerings with factual price labels | 3 |
| `blog_posts` | Blog (none published yet — no fake posts) | 0 |
| `contact_messages` | Contact-form submissions (server-inserted) | 0 |
| `settings` | Key/value; `public.*` world-readable | 8 |
| `activity_logs` | Admin audit trail (append-only) | 0 |

## Indexes

| Index | Columns | Why |
| --- | --- | --- |
| `idx_projects_status_featured_sort` | `projects(status, featured DESC, sort_order)` | Public listing order |
| `idx_projects_slug` (unique) | `projects(slug)` | Detail page / API lookup |
| `idx_blog_posts_status_published` | `blog_posts(status, published_at DESC)` | Blog listing |
| `idx_contact_messages_status_created` | `contact_messages(status, created_at DESC)` | Admin inbox |
| `idx_activity_logs_created` | `activity_logs(created_at DESC)` | Audit review |
| `idx_skills_category_sort` | `skills(category, sort_order)` | Grouped skills |
| `idx_admin_roles_user` | `admin_roles(user_id)` | `is_admin()` check |
| `idx_experience_sort`, `idx_education_sort`, `idx_services_active_sort` | sort columns | Ordered listings |

Unique constraints: `projects.slug`, `services.slug`, `blog_posts.slug`,
`skills(category, name)`, `admin_roles(user_id, role)`, `settings.key`.

All mutable tables have an `updated_at` column maintained by the
`set_updated_at()` trigger.

## RLS matrix

RLS is enabled on **every** table. The service role (server only) bypasses
RLS; everyone else is constrained as follows:

| Table | anon / authenticated | admin (`is_admin()`) |
| --- | --- | --- |
| `projects` | SELECT where `status='published'` | ALL |
| `blog_posts` | SELECT published & `published_at <= now()` | ALL |
| `skills` / `experience` / `education` | SELECT | ALL |
| `services` | SELECT where `is_active` | ALL |
| `settings` | SELECT where `key like 'public.%'` | ALL |
| `profiles` | SELECT/UPDATE own row (role change blocked) | SELECT all |
| `admin_roles` | — | SELECT |
| `contact_messages` | — (no public INSERT by design) | SELECT/UPDATE/DELETE |
| `activity_logs` | — | SELECT |

`public.is_admin()` is `SECURITY DEFINER` with a pinned `search_path`,
checking `admin_roles` for `auth.uid()`. Full rationale:
`supabase/migrations/202612240002_rls_policies.sql` and `supabase/README.md`.
