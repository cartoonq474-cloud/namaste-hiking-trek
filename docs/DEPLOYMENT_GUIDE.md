# DEPLOYMENT ARCHITECTURE (E00 Proposal)

---

## 1. Hosting & Service Topology

| Service | Host | Domain (Logical) | Notes |
|---|---|---|---|
| **Public Website** (`apps/frontend`) | **Vercel** (Static + Pre-rendered HTML) | `https://www.YOURDOMAIN.com` (or apex `https://YOURDOMAIN.com`) | Pure HTML/CSS/JS + build-time SEO pre-rendering; `vercel.json` 301 redirects |
| **Admin Dashboard** (`apps/admin`) | **Vercel** (SPA) | `https://admin.YOURDOMAIN.com` | Independent Vercel project; `X-Robots-Tag: noindex, nofollow` header |
| **Backend API** (`apps/api`) | **Managed Node.js Host** (e.g., Render / Railway / Fly.io) | `https://api.YOURDOMAIN.com` | Persistent Express TypeScript server; health checks `/health` & `/health/ready` |
| **Database** | **Supabase Managed PostgreSQL** | TLS Pooler (`:6543`) + Direct (`:5432`) | Automated daily backups, PITR, TLS required; backend connects via Prisma only (never expose DB or Supabase keys to browser) |
| **Media CDN** | **Cloudinary** | `https://res.cloudinary.com/<cloud_name>/...` | Signed uploads via API, `f_auto,q_auto` responsive delivery |

---

## 2. Environments (Strict Isolation)

| Environment | Public URL | Admin URL | API URL | Database |
|---|---|---|---|---|
| **Development** | `http://localhost:5500` | `http://localhost:5173` | `http://localhost:4000` | Local PostgreSQL (Docker) |
| **Staging** | `https://staging.YOURDOMAIN.com` | `https://admin-staging.YOURDOMAIN.com` | `https://api-staging.YOURDOMAIN.com` | Dedicated Staging Postgres (`noindex` enforced) |
| **Production** | `https://www.YOURDOMAIN.com` | `https://admin.YOURDOMAIN.com` | `https://api.YOURDOMAIN.com` | Dedicated Production Postgres (never used locally) |

---

## 3. DNS & SSL Configuration

| Record Type | Host | Target | Purpose |
|---|---|---|---|
| `A` / `ALIAS` | `@` | Vercel apex IP / ALIAS | Apex domain (redirects to `www` or serves canonical site) |
| `CNAME` | `www` | `cname.vercel-dns.com` | Public website on Vercel |
| `CNAME` | `admin` | `cname.vercel-dns.com` | Admin CMS on Vercel |
| `CNAME` | `api` | `<managed-node-host-target>` | Express Backend API |

- **HTTPS Everywhere:** Automatic TLS certificates via Vercel (Let's Encrypt) and the managed Node.js provider; HSTS enabled in production.

---

## 4. SEO Pre-Rendering Strategy (Pure HTML Compatibility)

Because the public site remains pure HTML/CSS/JS without React/Next.js:
1. A Node.js pre-render script (`scripts/build-static-seo.mjs`) runs during Vercel build time.
2. It fetches published treks, tours, destinations, blogs, pages, and redirects from `GET https://api.YOURDOMAIN.com/api/v1/...`.
3. It renders complete HTML pages (using the existing `partials/` templates and `index.css`), injects dynamic `<title>`, `<meta description>`, canonical, OG tags, JSON-LD, and regenerates `sitemap.xml` and `vercel.json` redirects.
4. When an editor publishes/updates content in the CMS, the backend optionally calls a **Vercel Deploy Hook** (debounced) to rebuild static pages within ~30–60 seconds.
5. Client-side JS (`apps/frontend/js/api-client.js`) handles dynamic interactions (inquiry submission, booking requests, live search/filtering, and optional fresh price checks) with graceful loading/error states.

---

## 5. Database Migrations, Backups & Rollback Policy

- **Migrations:** Run `npx prisma migrate deploy` explicitly in a controlled release step — never `prisma db push` or destructive auto-migrations in production.
- **Backups:** Automated daily snapshots + WAL / Point-in-Time Recovery (minimum 14–30 day retention) plus pre-migration manual snapshots before schema changes.
- **Rollback:**
  - Frontend & Admin: Instant 1-click rollback to previous Vercel deployment.
  - API: Revert container/release on managed Node.js host.
  - Database: Expand-and-contract (backward-compatible) migrations so API rollbacks do not break the live schema.
