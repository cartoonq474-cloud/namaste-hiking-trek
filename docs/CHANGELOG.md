# CHANGELOG

All notable changes to the Namaste Hiking Trek Backend & Custom CMS project are documented here.

## [E17] - 2026-12-13
### Added
- Public website Vercel configuration (`vercel.json`) with HTTP 301 permanent redirects for legacy `/trek/*` & alias routes and production security headers.
- Multi-stage production `apps/api/Dockerfile` (non-root `node` user, `/health` Docker healthcheck, zero auto-destructive migrations) and `render.yaml` blueprint for Managed Node.js + Managed PostgreSQL 16.
- Added `docs/BACKUP_AND_RECOVERY.md` and root `README.md`.
- Completed all 18 milestones (E00–E17) and all 18 required documentation artifacts.

## [E16] - 2026-12-13
### Added
- Dedicated security hardening test suite (`apps/api/tests/security-hardening.test.ts`) verifying 401 enforcement across all 18 `/api/v1/admin/*` endpoints, cross-origin rejection, 429 rate limiting, and automated static secret/localStorage-token hygiene scanning across `apps/admin/src` and `js/`.
- Added `docs/TESTING_STRATEGY.md`.

## [E15] - 2026-12-13
### Added
- Pure-JS reusable public REST API client (`js/api-client.js`) exposing `window.NhtApi` with timeout & graceful error handling.
- Upgraded `js/form-delivery.js` to submit directly to `POST /api/v1/inquiries` and `POST /api/v1/booking-requests`, removing the hardcoded Web3Forms key while keeping the WhatsApp + `mailto:` fallback.
- Consistent pure-HTML blog article template (`blog/index.html` + `js/blog-loader.js`) and build-time SEO pre-renderer (`scripts/prerender-seo.mjs`).
- Added `docs/FRONTEND_INTEGRATION.md`.

## [E14] - 2026-12-13
### Added
- Public site-config endpoint (`GET /api/v1/site-config`) serving public settings, visible navigation menus, and active redirects.
- Protected Admin SEO (`/api/v1/admin/seo`, `/redirects` with loop protection) and Site Settings (`/api/v1/admin/settings`) endpoints with RBAC and audit logging.
- Admin CMS SEO & Redirects (`apps/admin/src/pages/SeoPage.tsx`) and Site Settings (`apps/admin/src/pages/SettingsPage.tsx`) wired into `App.tsx` — all CMS modules are now live with zero placeholders remaining.
- Added `docs/SEO_IMPLEMENTATION.md` and automated Vitest + Supertest suite (`apps/api/tests/seo-settings.test.ts`).

## [E13] - 2026-12-13
### Added
- Public FAQs (`GET /api/v1/faqs`) and Testimonials (`GET /api/v1/testimonials`) endpoints returning published content with category/package/featured filtering and ordering.
- Protected Admin FAQs (`/api/v1/admin/faqs`) and Testimonials (`/api/v1/admin/testimonials`) CRUD endpoints enforcing `faqs:manage` and `testimonials:manage` RBAC, 1–5 star rating validation, soft deletion, and audit logging.
- Admin CMS Testimonials & FAQs tabbed UI (`apps/admin/src/pages/TestimonialsFaqsPage.tsx`) wired into `App.tsx`.
- Automated Vitest + Supertest suite (`apps/api/tests/faqs-testimonials.test.ts`).

## [E12] - 2026-12-13
### Added
- Public Booking Requests endpoint (`POST /api/v1/booking-requests`) with rate limiting, honeypot anti-spam drop, package slug resolution, and `BKG-` reference codes (booking request tracking only, no payment processing).
- Protected Admin Bookings API (`/api/v1/admin/bookings`) enforcing `bookings:*` RBAC, decimal-safe `quotedPriceAmount` updates, inquiry/package linking, status tracking, soft deletion, and audit logging.
- Admin CMS Booking Requests UI (`apps/admin/src/pages/BookingsPage.tsx`) wired into `App.tsx`.
- Automated Vitest + Supertest suite (`apps/api/tests/bookings.test.ts`).

## [E11] - 2026-12-13
### Added
- Rate-limited public inquiry submission endpoint (`POST /api/v1/inquiries`) with Zod validation, honeypot anti-spam drop, SHA-256 IP hashing, package slug resolution, and `INQ-` reference codes.
- Protected Admin Inquiry CRM API (`/api/v1/admin/inquiries`) enforcing `inquiries:*` RBAC (blocking unauthorized roles from customer PII), status pipeline (`NEW`/`CONTACTED`/`IN_PROGRESS`/`QUOTED`/`CONFIRMED`/`CLOSED`/`SPAM`), transactional staff assignment history, internal notes, soft-delete, and audit logging.
- Admin CMS Inquiries CRM UI (`apps/admin/src/pages/InquiriesPage.tsx`) wired into `App.tsx`.
- Automated Vitest + Supertest suite (`apps/api/tests/inquiries.test.ts`).

## [E10] - 2026-12-13
### Added
- Cloudinary signed-upload helper, responsive `f_auto,q_auto` URL builder, and server-side destroy helper (`apps/api/src/config/cloudinary.ts`) keeping `CLOUDINARY_API_SECRET` strictly server-side.
- Protected Admin Media Library API (`/api/v1/admin/media`): listing with responsive variants & usage counts, `/sign-upload`, `/confirm` with format & 10 MB validation, metadata/image replacement `PATCH /:id`, and reference-checked `DELETE /:id` blocking deletion with `409 MEDIA_IN_USE` when still referenced.
- Admin CMS Media Library UI (`apps/admin/src/pages/MediaPage.tsx`) wired into `App.tsx`.
- Added `docs/MEDIA_MANAGEMENT.md` and automated Vitest + Supertest suite (`apps/api/tests/media.test.ts`).

## [E09] - 2026-12-13
### Added
- Structured Static Page Management API (`GET /api/v1/pages/:slug` and `/api/v1/admin/pages`) enforcing predefined content block types (`hero_banner`, `text_block`, `feature_grid`, `team_list`, `cta_banner`, `legal_clauses`, `contact_info`) and blocking raw `<script>` / `javascript:` injection.
- Admin CMS Static Pages UI (`apps/admin/src/pages/PagesPage.tsx`) wired into `App.tsx`.
- Automated Vitest + Supertest suite (`apps/api/tests/pages.test.ts`).

## [E08] - 2026-12-13
### Added
- Server-side rich-HTML XSS sanitizer and reading-time estimator (`apps/api/src/utils/sanitize.ts`).
- Public Blog API (`GET /api/v1/blogs`, `GET /api/v1/blogs/:slug`) returning published/due-scheduled articles with author, category, tags, gallery, related posts, and SEO metadata.
- Protected Admin Blog API (`/api/v1/admin/blogs`, `/categories`, `/tags`) with transactional creation, slug uniqueness, scheduled publishing, RBAC publish guards (`blogs:publish`), soft deletion, and audit logging.
- Admin CMS Blog Articles UI (`apps/admin/src/pages/BlogsPage.tsx`) wired into `App.tsx`.
- Automated Vitest + Supertest suite (`apps/api/tests/blogs.test.ts`).

## [E07] - 2026-12-13
### Added
- Public Destinations & Regions API (`GET /api/v1/destinations`, `GET /api/v1/destinations/:slug` resolving both destination pages and regional hub slugs with linked published packages).
- Protected Admin Destinations & Regions API (`/api/v1/admin/destinations`, `/api/v1/admin/regions`) supporting transactional many-to-many package linking (`package_destinations`), slug uniqueness, publish/archive workflow, soft deletion, and audit logs.
- Admin CMS Destinations & Regions UI (`apps/admin/src/pages/DestinationsPage.tsx`) wired into `App.tsx`.
- Automated Vitest + Supertest suite (`apps/api/tests/destinations.test.ts`).

## [E06] - 2026-12-13
### Added
- Public Tour Packages API (`GET /api/v1/tours`, `GET /api/v1/tours/:slug`) with `TourCategory` filtering (`CULTURAL`, `HERITAGE`, `WILDLIFE`, `NATURE`, `HELICOPTER`, `JEEP`, `DAY_TOUR`, `CUSTOM`) and strict published-only filtering.
- Protected Admin Tour Packages API (`/api/v1/admin/tours`) with transactional CRUD, decimal-safe pricing, slug uniqueness, RBAC publish checks (`tours:publish`), soft deletion, and audit logging.
- Admin CMS Tour Packages UI (`apps/admin/src/pages/ToursPage.tsx`) wired into `App.tsx`.
- Idempotent 7-tour JSON import script (`scripts/import-tours.mjs`) preserving all existing `/tour/<slug>/` routes.
- Automated Vitest + Supertest suite (`apps/api/tests/tours.test.ts`) — 30/30 API tests passing.

## [E05] - 2026-12-13
### Added
- Public Trekking Packages API (`GET /api/v1/treks`, `GET /api/v1/treks/:slug`, `GET /api/v1/packages`, `GET /api/v1/packages/:slug`) returning published/due-scheduled content only with region/difficulty/duration/price filtering, pagination, and sorting.
- Protected Admin Trekking Packages API (`/api/v1/admin/packages`) with transactional CRUD (itineraries, highlights, inclusions, exclusions, gallery, destinations, SEO metadata), decimal-safe pricing validation, slug uniqueness enforcement, `DRAFT`/`PUBLISHED`/`SCHEDULED`/`ARCHIVED` workflow with `packages:publish` RBAC checks, soft deletion, and audit logging.
- Admin CMS Trekking Packages UI (`apps/admin/src/pages/PackagesPage.tsx`) with search, status filtering, draft creation form, publish/unpublish workflow, and soft-delete.
- Idempotent 39-trek JSON import script (`scripts/import-treks.mjs`) preserving all existing production slugs.
- Automated Vitest + Supertest suite (`apps/api/tests/packages.test.ts`) — 28/28 API tests passing; `apps/admin` TypeScript & Vite build passing.

## [E04] - 2026-12-13
### Added
- Live database dashboard stats endpoint `GET /api/v1/admin/dashboard/stats` (`apps/api/src/modules/dashboard/dashboard.routes.ts`) returning real PostgreSQL counts for published/draft packages, blogs, destinations/regions, new/pending inquiries, pending bookings, and recent administrative activity.
- Paginated audit log endpoint `GET /api/v1/admin/activity-logs` (`apps/api/src/modules/activity-logs/activity-logs.routes.ts`) protected by `activity_logs:read`.
- Standalone Vercel-ready Admin CMS application in `apps/admin` (React 19 + TypeScript + Vite):
  - Cookie + in-memory CSRF API client (`src/lib/api.ts`) with zero `localStorage` tokens.
  - Session hydration & permission-aware `AuthContext` (`src/context/AuthContext.tsx`).
  - RBAC-filtered sidebar shell (`src/components/Layout.tsx`), Login view (`src/pages/LoginPage.tsx`), live Dashboard KPIs & Activity feed (`src/pages/DashboardPage.tsx`), Staff Users view (`src/pages/UsersPage.tsx`), Activity Logs view (`src/pages/ActivityLogsPage.tsx`), and `vercel.json` with `X-Robots-Tag: noindex, nofollow`.
- Automated Vitest + Supertest suite (`apps/api/tests/dashboard.test.ts`) — 25/25 API tests passing; `apps/admin` TypeScript & Vite production build passing.

## [E03] - 2026-12-13
### Added
- Cryptographic, session, CSRF, and audit utilities (`apps/api/src/utils/crypto.ts`, `apps/api/src/utils/audit.ts`): Argon2id hashing, SHA-256 hashed opaque session tokens, timing-safe HMAC CSRF tokens, and append-only activity logging.
- Authentication, CSRF/Origin validation, and RBAC middleware (`apps/api/src/middleware/auth.ts`, `csrf.ts`, `rbac.ts`).
- Admin authentication module (`/api/v1/admin/auth`): login with brute-force lockout & session rotation, logout, `/me`, active session listing/revocation, and anti-enumeration forgot/reset password flow revoking all active sessions.
- Admin staff & role management modules (`/api/v1/admin/users`, `/api/v1/admin/roles`) with service-layer privilege escalation protection and automatic session revocation on deactivation or role change.
- End-to-end Vitest + Supertest security suite (`apps/api/tests/auth-rbac.test.ts`) — 22/22 total API tests passing.
- Added `docs/AUTHENTICATION.md` and `docs/AUTHORIZATION.md`.

## [E02] - 2026-12-13
### Added
- Complete normalized PostgreSQL Prisma schema (`apps/api/prisma/schema.prisma`) with 40+ tables, 8 enums, UUID primary keys, `DECIMAL(12,2)` monetary columns (zero floats), unique slugs, composite indexes, soft deletes (`deleted_at`), and foreign key referential integrity.
- Versioned initial SQL migration (`apps/api/prisma/migrations/20261213000000_init/migration.sql`) and `migration_lock.toml`.
- Local PostgreSQL 16 Docker Compose setup (`docker-compose.yml`).
- Prisma Client singleton + DB health check (`apps/api/src/config/prisma.ts`) wired into `/health/ready` and graceful server shutdown (`apps/api/src/server.ts`).
- Authoritative RBAC role & permission matrix (`apps/api/src/config/rbac-definitions.ts`) and idempotent seed script (`apps/api/prisma/seed.ts`) seeding 5 roles, 42 permissions, 11 Nepal trekking regions, 5 blog categories, default site settings, and initial Super Admin account.
- Automated schema, decimal-safety, migration, and RBAC least-privilege tests (`apps/api/tests/prisma-schema.test.ts`) — 17/17 total API tests passing.

## [E01] - 2026-12-13
### Added
- Root npm workspaces `package.json` (`apps/api`) and hardened `.gitignore` protecting `.env`, `node_modules/`, `dist/`, and `coverage/`.
- Production Express + TypeScript backend foundation in `apps/api`:
  - Zod-validated environment configuration (`src/config/env.ts`) with fail-fast production guards (weak `SESSION_SECRET` and wildcard CORS rejection).
  - Structured Pino logging (`src/config/logger.ts`) with automatic cookie/password/token/secret redaction.
  - Strict CORS allowlist (`src/config/cors.ts`), Helmet security headers, `X-Request-Id` correlation middleware, tiered rate limiters (`src/middleware/rateLimit.ts`), Zod request validation middleware (`src/middleware/validate.ts`), and centralized error handling (`src/middleware/errorHandler.ts`).
  - Standardized response helpers, typed `AppError` hierarchy, pagination/sorting parser, and URL-safe slug utilities.
  - Health & readiness endpoints (`GET /health`, `GET /health/ready`) and OpenAPI 3.1 + Swagger UI (`/api/v1/openapi.json`, `/api/v1/docs`).
  - Automated Vitest + Supertest suite (`tests/app.test.ts`, `tests/utils.test.ts`) — 11/11 tests passing.
- Added `docs/ENVIRONMENT_VARIABLES.md` and `apps/api/.env.example`.

## [E00] - 2026-12-13
### Added
- Completed read-only audit of the existing static repository (177 HTML files, 39 trek JSONs, 7 tour JSONs, 528 images, 11 forms, 92 sitemap URLs, 61 redirect stubs).
- Generated `PROJECT_AUDIT.md`, `FRONTEND_ROUTE_INVENTORY.csv`, `CONTENT_INVENTORY.csv`, `IMAGE_INVENTORY.csv`, and `SEO_INVENTORY.csv`.
- Authored E00 architecture, database schema, ER diagram, REST API specification, security architecture, CMS module breakdown, content migration plan, and deployment architecture in `docs/`.
- Created `docs/PROJECT_STATUS.md` and `docs/CHANGELOG.md`.

### Unchanged
- Zero existing public website files were modified or deleted during E00.
