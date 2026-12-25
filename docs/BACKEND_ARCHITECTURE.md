# BACKEND ARCHITECTURE (E00 Proposal)

**Runtime:** Node.js 20 LTS  
**Framework:** Express.js (TypeScript)  
**Database & ORM:** PostgreSQL + Prisma  
**Validation:** Zod  
**API Docs:** OpenAPI 3.1 + Swagger UI  
**Testing:** Vitest + Supertest  

---

## 1. Decoupled System Architecture

```mermaid
flowchart LR
    Visitor["Public Visitor / Search Crawler"] -->|HTTPS| PublicFE["Public Frontend\n(Vercel — Pure HTML/CSS/JS\n+ Pre-rendered SEO HTML)"]
    Staff["CMS Staff / Admin"] -->|HTTPS| AdminFE["Admin Dashboard\n(Vercel — Separate SPA)"]

    PublicFE -->|GET /api/v1/*\nPOST /api/v1/inquiries\nPOST /api/v1/booking-requests| API["Express TypeScript API\n(Managed Node.js Host)"]
    AdminFE -->|HTTPS + HttpOnly Cookie\n+ CSRF Header\n/api/v1/admin/*| API

    API -->|Prisma ORM (TLS / Private Net)| DB[("Managed PostgreSQL")]
    API -->|Signed Upload / Server SDK| Cloudinary["Cloudinary Media CDN"]
    API -->|Transactional Email| Mailer["Email Provider (Resend/SMTP)"]
    API -->|Deploy Hook on Publish| PublicFE
```

### Core Architectural Boundaries
- **Public Frontend (`apps/frontend`):** Pure HTML, CSS, JavaScript. Never touches PostgreSQL or Cloudinary secrets. Consumes only public `/api/v1/*` endpoints and serves pre-rendered SEO HTML.
- **Admin Dashboard (`apps/admin`):** Independent application deployed to `admin.<domain>`. Communicates exclusively with `/api/v1/admin/*` using server-side HttpOnly session cookies and CSRF tokens.
- **Backend API (`apps/api`):** Single source of truth for authentication, RBAC authorization, Zod validation, business rules, publication state machine, Cloudinary signing/cleanup, inquiry/booking workflows, and audit logging.

---

## 2. Monorepo Layout Strategy

Adapted to preserve the existing live static site without breaking GitHub Pages during development:

```text
namaste-hiking-trek/
├── apps/
│   ├── frontend/          # Pure HTML/CSS/JS public website (migrated cleanly or synced at E15)
│   ├── admin/             # Custom CMS Admin Dashboard (independent Vercel project)
│   └── api/               # Express + TypeScript + Prisma REST API (independent Node.js service)
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts
│       ├── src/
│       │   ├── config/        # env.ts (Zod-validated), logger.ts, cloudinary.ts, cors.ts, swagger.ts
│       │   ├── middleware/    # auth.middleware.ts, rbac.middleware.ts, csrf.middleware.ts,
│       │   │                  # validate.middleware.ts, rateLimit.middleware.ts, errorHandler.ts
│       │   ├── modules/       # Feature-sliced modules (auth, packages, tours, destinations,
│       │   │                  # blogs, pages, media, inquiries, bookings, testimonials, faqs,
│       │   │                  # users, roles, settings, seo, activity-logs, dashboard)
│       │   │   └── <module>/
│       │   │       ├── <module>.routes.ts
│       │   │       ├── <module>.controller.ts
│       │   │       ├── <module>.service.ts
│       │   │       ├── <module>.repository.ts
│       │   │       └── <module>.validator.ts
│       │   ├── utils/         # pagination.ts, slug.ts, sanitize.ts, httpError.ts, audit.ts
│       │   ├── routes/        # index.ts (mounts /api/v1 public & /api/v1/admin)
│       │   ├── app.ts
│       │   └── server.ts
│       ├── tests/
│       └── package.json
├── docs/                  # Architecture, DB, API, Security, Migration & Deployment docs
├── scripts/               # Layout sync, content migration, SEO pre-renderer
├── package.json           # Workspace scripts (npm/pnpm workspaces)
└── README.md
```

---

## 3. Layered Request Lifecycle

1. **Ingress Security Middleware:** `helmet()`, strict CORS allowlist, request ID injection, structured Pino HTTP logging (redacting cookies, passwords, and tokens), JSON body size limits (`1mb` default).
2. **Rate Limiting:** Tiered limits (strict on `/admin/auth/login` and password reset, moderate on public `POST /inquiries` and `POST /booking-requests`, generous on public `GET`).
3. **Authentication & Session Hydration (Admin routes):** Reads HttpOnly session cookie, hashes token, looks up active non-expired/non-revoked session in PostgreSQL, loads user + roles + permissions.
4. **CSRF Protection (Admin mutating routes):** Verifies `Origin` header against allowlist AND validates `X-CSRF-Token` against session `csrf_secret`.
5. **RBAC Guard:** Route-level `requirePermission('packages:publish')` + service-layer ownership/state checks.
6. **Zod Validation:** Validates `req.params`, `req.query`, and `req.body`; rejects unknown fields and coerces pagination/filter params cleanly.
7. **Controller -> Service -> Repository:**
   - **Controller:** Translates HTTP <-> DTOs; zero business logic.
   - **Service:** Enforces business rules, publication workflow (`DRAFT` -> `PUBLISHED` / `SCHEDULED` -> `ARCHIVED`), transactions, Cloudinary orchestration, and audit logging.
   - **Repository:** Encapsulates Prisma queries, soft-delete filtering (`deleted_at: null`), and standardized pagination.
8. **Centralized Error Handler:** Maps `ZodError`, Prisma unique/FK errors (`P2002`, `P2025`), and domain `AppError` classes to consistent JSON responses without leaking stack traces in production.

---

## 4. Standard Response Envelopes

### Success (Single Resource)
```json
{
  "success": true,
  "data": { "id": "...", "slug": "everest-base-camp-trek" }
}
```

### Success (Paginated List)
```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 39,
    "totalPages": 2
  }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request payload",
    "details": [{ "path": "email", "message": "Invalid email address" }]
  }
}
```

---

## 5. Health Checks & Scheduled Publishing

- `GET /health` — Liveness probe (process uptime, version).
- `GET /health/ready` — Readiness probe (verifies PostgreSQL connectivity via `SELECT 1`).
- **Scheduled Publishing:** Public queries filter `status = 'PUBLISHED' OR (status = 'SCHEDULED' AND scheduled_at <= NOW())`, paired with a lightweight periodic job/cron to transition due `SCHEDULED` items to `PUBLISHED` and trigger a frontend pre-render rebuild hook.
