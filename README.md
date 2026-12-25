# Namaste Hiking Trek — Production Backend & Custom CMS

Decoupled, production-grade architecture combining the existing pure HTML/CSS/JavaScript public website with an Express + TypeScript + PostgreSQL + Prisma REST API and a standalone React + TypeScript Admin CMS.

## Architecture Overview

- **Public Website (root `/`):** Pure HTML, CSS, JavaScript deployed to **Vercel** (`vercel.json` HTTP 301 redirects + security headers). Consumes `/api/v1/*` via `js/api-client.js` & `js/form-delivery.js`, plus build-time SEO pre-rendering (`scripts/prerender-seo.mjs`).
- **Admin CMS (`apps/admin`):** Standalone React + TypeScript + Vite SPA deployed to **Vercel** (`admin.<domain>`, `X-Robots-Tag: noindex, nofollow`). Uses secure HttpOnly server-side session cookies + in-memory CSRF tokens (zero `localStorage` auth tokens).
- **Backend API (`apps/api`):** Express + TypeScript + Prisma + PostgreSQL + Zod + OpenAPI/Swagger deployed to **Managed Node.js** (`api.<domain>`, `apps/api/Dockerfile`, `render.yaml`).
- **Media CDN:** **Cloudinary** via backend-signed uploads (`CLOUDINARY_API_SECRET` strictly server-side).

## Local Development Quickstart

```bash
# 1. Start local PostgreSQL 16
docker compose up -d

# 2. Install workspace dependencies
npm install

# 3. Configure backend env
cp apps/api/.env.example apps/api/.env

# 4. Run Prisma migrations and seed RBAC roles, permissions, regions & initial Super Admin
npm --workspace @nht/api run prisma:migrate:deploy
npm --workspace @nht/api run prisma:seed

# 5. (Optional) Import all 39 existing treks & 7 tours from data/*.json
node scripts/import-treks.mjs
node scripts/import-tours.mjs

# 6. Start Backend API (port 4000) and Admin Dashboard (port 5173)
npm run dev:api
npm run dev:admin
```

## Verification & Testing Commands

```bash
npm run typecheck:api
npm run build:api
npm run test:api       # 16 suites, 51 automated tests (Vitest + Supertest)
npm run build:admin    # Strict TypeScript + Vite production bundle
```

## Documentation Index

- [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) — E00 Repository Audit + CSV Inventories
- [docs/BACKEND_ARCHITECTURE.md](./docs/BACKEND_ARCHITECTURE.md)
- [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) & [docs/DATABASE_ER_DIAGRAM.md](./docs/DATABASE_ER_DIAGRAM.md)
- [docs/API_SPECIFICATION.md](./docs/API_SPECIFICATION.md)
- [docs/AUTHENTICATION.md](./docs/AUTHENTICATION.md) & [docs/AUTHORIZATION.md](./docs/AUTHORIZATION.md)
- [docs/CMS_MODULES.md](./docs/CMS_MODULES.md)
- [docs/CONTENT_MIGRATION.md](./docs/CONTENT_MIGRATION.md)
- [docs/FRONTEND_INTEGRATION.md](./docs/FRONTEND_INTEGRATION.md)
- [docs/MEDIA_MANAGEMENT.md](./docs/MEDIA_MANAGEMENT.md)
- [docs/SEO_IMPLEMENTATION.md](./docs/SEO_IMPLEMENTATION.md)
- [docs/SECURITY.md](./docs/SECURITY.md)
- [docs/ENVIRONMENT_VARIABLES.md](./docs/ENVIRONMENT_VARIABLES.md)
- [docs/TESTING_STRATEGY.md](./docs/TESTING_STRATEGY.md)
- [docs/DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md)
- [docs/BACKUP_AND_RECOVERY.md](./docs/BACKUP_AND_RECOVERY.md)
- [docs/PROJECT_STATUS.md](./docs/PROJECT_STATUS.md) & [docs/CHANGELOG.md](./docs/CHANGELOG.md)
