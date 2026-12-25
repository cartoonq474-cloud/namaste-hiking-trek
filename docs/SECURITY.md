# SECURITY ARCHITECTURE (E00 Proposal)

---

## 1. Authentication & Server-Side Sessions

- **Password Hashing:** `argon2id` (memoryCost 65536 KiB, timeCost 3, parallelism 1) via `argon2` — never plaintext or fast hashes.
- **Session Storage:** Opaque cryptographically random 32-byte session token (`crypto.randomBytes(32).toString('hex')`). Only the **SHA-256 hash** (`session_token_hash`) is stored in PostgreSQL `sessions`.
- **Session Rotation:** A brand-new session token and CSRF secret are generated on every login; any prior cookie is invalidated to prevent session fixation.
- **Expiration & Revocation:**
  - Sliding idle timeout: 8 hours; absolute max lifetime: 7 days.
  - Password reset, account deactivation, or role downgrade immediately revokes all active sessions for that user.
- **Brute-Force Protection:**
  - IP + email login rate limiter (e.g., 5 failed attempts per 15 minutes).
  - Account temporary lockout (`locked_until`) after 10 consecutive failures.
  - Constant-time password verification / generic `"Invalid email or password"` error messages to prevent user enumeration.
- **Zero Tokens in `localStorage`:** No JWTs or session identifiers are ever stored in `localStorage` or `sessionStorage`.

---

## 2. Cross-Subdomain Cookie & CORS Strategy

Topology:
- Public site: `https://www.<domain>` (or `https://<domain>`)
- Admin dashboard: `https://admin.<domain>`
- Backend API: `https://api.<domain>`

### Cookie Configuration (Production HTTPS)
```text
Name:     __Secure-nht_sid
HttpOnly: true
Secure:   true
SameSite: Lax (when admin.<domain> and api.<domain> share the same eTLD+1 registrable domain)
          OR None (ONLY if staging uses separate domains such as *.vercel.app + *.onrender.com, paired with strict Origin + CSRF checks)
Path:     /api/v1/admin
Domain:   .<domain> (ONLY when verified on shared parent domain; omitted for host-only when using separate staging domains)
```

### CORS Allowlist
- Explicit allowlist from validated env var `CORS_ALLOWED_ORIGINS` (never `*` with `credentials: true`).
- Public endpoints allow `GET` / `POST` from public website origin(s).
- Admin endpoints allow credentials (`Access-Control-Allow-Credentials: true`) strictly from `ADMIN_ORIGIN`.

### CSRF Protection
- Double-layer defense on all mutating admin requests (`POST`, `PUT`, `PATCH`, `DELETE`):
  1. **Origin / Referer Validation:** Reject requests whose `Origin` does not match `ADMIN_ORIGIN`.
  2. **Per-Session CSRF Token:** `GET /api/v1/admin/auth/me` and `POST /login` return a session-bound HMAC CSRF token; the admin app sends it in `X-CSRF-Token`, verified with `crypto.timingSafeEqual`.

---

## 3. Role-Based Access Control (RBAC) Matrix

Permissions are enforced at **both** the Express route middleware (`requirePermission(...)`) and the service layer. Frontend role checks are UI-only and never trusted.

| Module / Capability | Super Admin | Administrator | Editor | Content Manager | Inquiry Manager |
|---|:---:|:---:|:---:|:---:|:---:|
| Dashboard Stats | Full | Full | Content | Content | Inquiries/Bookings |
| Trekking & Tour Packages | CRUD + Publish + Delete | CRUD + Publish + Delete | Create/Edit/Draft | CRUD + Publish | Read |
| Destinations & Regions | CRUD + Publish + Delete | CRUD + Publish + Delete | Create/Edit/Draft | CRUD + Publish | Read |
| Blog Posts | CRUD + Publish + Delete | CRUD + Publish + Delete | CRUD + Publish | CRUD + Publish | Read |
| Static Pages, FAQs, Testimonials | CRUD + Publish | CRUD + Publish | Edit Drafts | CRUD + Publish | Read |
| Media Library (Cloudinary) | Upload/Edit/Delete | Upload/Edit/Delete | Upload/Edit | Upload/Edit/Delete | Read |
| Inquiries & Notes | Full + Delete | Full + Assign | No Access | Read | Full + Assign + Notes |
| Booking Requests | Full + Delete | Full + Update | No Access | Read | Full + Update |
| SEO & Redirects | Full | Full | Edit Meta | Full | No Access |
| Site Settings & Menus | Full | Full | No Access | Menus Only | No Access |
| Users & Roles | Full (incl. Super Admin) | Manage non-Super Admins | No Access | No Access | No Access |
| Activity Logs | Full Read | Full Read | Own Actions | Own Actions | Inquiry Actions |

---

## 4. Application & Data Hardening

- **HTTP Headers:** `helmet()` with strict `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, HSTS in production.
- **SQL Injection Prevention:** Parameterized queries exclusively via Prisma ORM; zero raw string-interpolated SQL.
- **XSS Prevention:**
  - Static page sections use structured JSON blocks (no arbitrary raw HTML).
  - Rich-text blog HTML output is sanitized server-side with an allowlist sanitizer (`sanitize-html`) before storage and delivery.
- **File Upload Restrictions:** Server-side MIME + magic-byte validation (`image/jpeg`, `image/png`, `image/webp`, `image/avif`, `image/svg+xml` restricted), max 10 MB size cap, signed Cloudinary upload parameters with restricted folder/format presets.
- **Audit Logging:** Immutable `activity_logs` recording actor, action, entity type/ID, changed fields summary (redacting secrets/PII where needed), IP, and timestamp.
- **Secrets Hygiene:** Environment variables validated at startup via Zod (`src/config/env.ts`); fail-fast if missing. `.env` gitignored; never committed.
