# REST API SPECIFICATION (E00 Proposal)

**Base URL:** `https://api.<YOURDOMAIN>.com/api/v1`  
**Format:** JSON (`application/json`), multipart (`multipart/form-data`) for server-side media upload  
**Documentation:** Interactive Swagger UI at `/api/v1/docs` (disabled or auth-protected in production if preferred) and raw spec at `/api/v1/openapi.json`.

---

## 1. Common Query Conventions

- **Pagination:** `?page=1&limit=20` (default `limit=20`, max `limit=100`)
- **Search:** `?q=<search_term>` (case-insensitive search across title/slug/excerpt)
- **Sorting:** `?sort=created_at:desc` or `?sort=price_amount:asc` (whitelisted per resource)
- **Filtering:** Resource-specific query params (e.g., `region`, `difficulty`, `category`, `featured=true`, `status`)

---

## 2. Public Read Endpoints (Published Content Only)

> Strict Rule: Public endpoints MUST NEVER return `DRAFT`, `ARCHIVED`, future `SCHEDULED`, or soft-deleted records.

| Method | Endpoint | Description | Key Query Params |
|---|---|---|---|
| `GET` | `/api/v1/packages` | Combined list of published trekking & tour packages | `type` (`trek`/`tour`), `region`, `featured`, `q`, `page`, `limit`, `sort` |
| `GET` | `/api/v1/packages/:slug` | Single published package by slug (trek or tour) with itineraries, highlights, inclusions, exclusions, gallery, FAQs, SEO | — |
| `GET` | `/api/v1/treks` | Published trekking packages | `region`, `difficulty`, `minDays`, `maxDays`, `maxPrice`, `featured`, `q`, `page`, `limit`, `sort` |
| `GET` | `/api/v1/treks/:slug` | Single published trekking package by slug | — |
| `GET` | `/api/v1/tours` | Published tour packages | `category`, `region`, `featured`, `q`, `page`, `limit`, `sort` |
| `GET` | `/api/v1/tours/:slug` | Single published tour package by slug | — |
| `GET` | `/api/v1/destinations` | Published destinations and regions | `region`, `featured`, `page`, `limit` |
| `GET` | `/api/v1/destinations/:slug` | Single published destination/region hub with linked published packages | — |
| `GET` | `/api/v1/blogs` | Published blog articles | `category`, `tag`, `featured`, `q`, `page`, `limit`, `sort` |
| `GET` | `/api/v1/blogs/:slug` | Single published blog article by slug (with author, tags, gallery, related posts, SEO) | — |
| `GET` | `/api/v1/pages/:slug` | Published static page + structured visible sections + SEO | — |
| `GET` | `/api/v1/faqs` | Published FAQs | `category`, `packageSlug`, `featured` |
| `GET` | `/api/v1/testimonials` | Published testimonials | `packageSlug`, `featured`, `page`, `limit` |
| `GET` | `/api/v1/site-config` | Public site settings, active navigation menus, and active SEO redirects map (for pre-renderer) | — |

---

## 3. Public Submission Endpoints (Rate-Limited + Zod-Validated)

| Method | Endpoint | Description | Security Controls |
|---|---|---|---|
| `POST` | `/api/v1/inquiries` | Submit contact, package, tour, custom trip, newsletter, or career inquiry | Strict rate limit, Zod schema, honeypot field check, HTML stripping, IP hash logging |
| `POST` | `/api/v1/booking-requests` | Submit package/tour booking request (no payment processing) | Strict rate limit, Zod schema, package existence check, auto-creates linked inquiry or standalone booking request |

---

## 4. Protected Administrative Endpoints (`/api/v1/admin/*`)

All endpoints below require a valid server-side session cookie (except login/password-reset) and RBAC permission checks. All `POST`, `PUT`, `PATCH`, `DELETE` routes additionally require CSRF token validation.

### 4.1 Auth & Sessions (`/api/v1/admin/auth`)
- `POST /login` — Authenticate with email + password, rotate session, set HttpOnly cookie, return user profile + permissions + CSRF token
- `POST /logout` — Revoke current session and clear cookie
- `GET /me` — Current authenticated user, roles, permissions, and fresh CSRF token
- `POST /forgot-password` — Generate time-limited reset token (generic response to prevent user enumeration)
- `POST /reset-password` — Validate token, update password hash, revoke all active sessions
- `GET /sessions` — List active sessions for current user
- `DELETE /sessions/:id` — Revoke a specific session

### 4.2 Dashboard (`/api/v1/admin/dashboard`)
- `GET /stats` — Real-time DB counts (published/draft packages, published blogs, destinations, new/pending inquiries, pending booking requests, recent activity logs)

### 4.3 Content & Catalog CRUD
Each resource supports `GET /` (paginated, filterable including drafts), `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` (soft delete), and `PATCH /:id/status` (publication workflow):
- `/api/v1/admin/packages` (Trekking Packages + nested itineraries, highlights, inclusions, exclusions, gallery, destinations, SEO)
- `/api/v1/admin/tours` (Tour Packages + nested itineraries, highlights, inclusions, exclusions, gallery, destinations, SEO)
- `/api/v1/admin/destinations` & `/api/v1/admin/regions`
- `/api/v1/admin/blogs` (+ `/categories`, `/tags`)
- `/api/v1/admin/pages` (+ structured `/:id/sections` management)
- `/api/v1/admin/testimonials`
- `/api/v1/admin/faqs`

### 4.4 Media Library (`/api/v1/admin/media`)
- `GET /` — List media assets with folder/search/type filters and usage count
- `POST /sign-upload` — Generate short-lived Cloudinary signed upload parameters (never exposes API secret)
- `POST /upload` — Direct validated server-side upload to Cloudinary -> saves `media_assets` record
- `POST /confirm` — Persist asset metadata after signed upload
- `PATCH /:id` — Update title, alt text, caption, or replace image
- `DELETE /:id` — Reference check; blocks if in use unless reassigned, then destroys on Cloudinary and marks deleted

### 4.5 Inquiries & Booking Requests
- `/api/v1/admin/inquiries` — List/filter/search, view detail, `PATCH /:id/status`, `PATCH /:id/assign`, `POST /:id/notes`, `POST /:id/convert-to-booking`
- `/api/v1/admin/bookings` — List/filter/search booking requests, view detail, `PATCH /:id` (status, quoted price, dates, assignment)

### 4.6 Users, Roles, Settings, SEO & Audit
- `/api/v1/admin/users` — Staff CRUD, activate/deactivate, assign roles, force-revoke sessions
- `/api/v1/admin/roles` — List roles and permission matrices, update non-system role permissions
- `/api/v1/admin/settings` — Site settings & navigation menus management
- `/api/v1/admin/seo` — Global SEO audit, entity SEO updates, redirect rules CRUD (`/redirects`), sitemap preview
- `/api/v1/admin/activity-logs` — Read-only filterable audit log stream (actor, action, entity, date range)
