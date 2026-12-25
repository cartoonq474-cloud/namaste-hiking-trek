# TESTING STRATEGY (E16)

**Test Runner:** Vitest 3 + Supertest (`apps/api/vitest.config.ts`)  
**Type Safety:** Strict TypeScript (`tsc --noEmit`) across `apps/api` and `apps/admin`  
**Frontend Syntax:** Node ESM/JS syntax checks (`node --check`) on public scripts and migration tools

---

## Automated Test Coverage Matrix

| Test Suite | Milestone | Coverage |
|---|---|---|
| `tests/app.test.ts` | E01 | Health & readiness probes, Helmet headers, CORS allowlist, OpenAPI spec, 404/invalid JSON handling, Zod validation middleware, production env guardrails |
| `tests/utils.test.ts` | E01 | Pagination offsets/bounds, whitelisted sort parsing, URL-safe slug generation & validation |
| `tests/prisma-schema.test.ts` | E02 | All 42 Prisma models, UUID PKs, `Decimal`-only money (zero `Float`), unique slugs, soft deletes, versioned SQL migration, RBAC least-privilege matrix |
| `tests/auth-rbac.test.ts` | E03 | Argon2id hashing, HttpOnly cookie issuance, atomic session rotation, lockout & deactivation, CSRF enforcement, logout revocation, multi-role RBAC & escalation blocking |
| `tests/dashboard.test.ts` | E04 | Live DB KPI aggregation counts, unauthenticated 401, paginated audit logs |
| `tests/packages.test.ts` | E05 | Public draft isolation, slug conflict 409, decimal validation 400, Editor vs Content Manager publish RBAC, soft delete |
| `tests/tours.test.ts` | E06 | Category filtering, draft exclusion, `TourCategory` validation |
| `tests/destinations.test.ts` | E07 | Published-only geography, many-to-many package linking, duplicate slug rejection |
| `tests/blogs.test.ts` | E08 | Server-side XSS sanitization (`<script>`, `on*`, `javascript:`), slug uniqueness |
| `tests/pages.test.ts` | E09 | Predefined block allowlist, raw HTML / script rejection, public page delivery |
| `tests/media.test.ts` | E10 | Cloudinary SHA-1 signing, `f_auto,q_auto` transforms, format & 10 MB validation, reference-checked `409 MEDIA_IN_USE` safe delete |
| `tests/inquiries.test.ts` | E11 | Public `INQ-` creation, honeypot anti-spam drop, customer PII RBAC protection, CRM status & internal notes |
| `tests/bookings.test.ts` | E12 | Public `BKG-` creation, decimal-safe quoted price updates, status workflow |
| `tests/faqs-testimonials.test.ts` | E13 | Public published delivery, 1–5 star rating validation |
| `tests/seo-settings.test.ts` | E14 | Public `site-config` isolation, self-redirect loop prevention |
| `tests/security-hardening.test.ts` | E16 | Unauthenticated 401 across all 18 `/api/v1/admin/*` endpoints, cross-origin rejection, 429 rate limiting, static secret-hygiene & zero-`localStorage`-token scan |

## Commands

```bash
npm run typecheck:api
npm run build:api
npm run test:api
npm run build:admin
```
