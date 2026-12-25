# AUTHENTICATION ARCHITECTURE (E03)

## 1. Server-Side Session Design

Namaste Hiking Trek uses **opaque server-side sessions stored in PostgreSQL** (`sessions` table) — never JWTs in `localStorage`.

- **Token Generation:** 32-byte cryptographically random opaque token (`crypto.randomBytes(32).toString('hex')`).
- **Database Storage:** Only the SHA-256 hash (`session_token_hash`) is persisted in `sessions`, so a read-only database compromise cannot forge active session cookies.
- **Password Hashing:** `argon2id` (`memoryCost: 65536 KiB`, `timeCost: 3`, `parallelism: 1`).
- **Session Rotation:** Every successful login atomically revokes any pre-existing session cookie and issues a brand-new session + `csrf_secret` inside `prisma.$transaction`.
- **Expiration:**
  - Sliding idle timeout: `SESSION_IDLE_TTL_HOURS` (default 8h)
  - Absolute max TTL: `SESSION_MAX_TTL_DAYS` (default 7d)
- **Brute-Force Protection:**
  - Express rate limit on `/api/v1/admin/auth/login`, `/forgot-password`, and `/reset-password`.
  - Account lockout (`locked_until` for 15 minutes) after 10 consecutive failed password attempts.

---

## 2. Cross-Subdomain Cookie & CSRF Behavior

| Environment | Admin Origin | API Origin | Cookie Settings |
|---|---|---|---|
| **Production (shared parent domain)** | `https://admin.YOURDOMAIN.com` | `https://api.YOURDOMAIN.com` | `HttpOnly; Secure; SameSite=Lax; Path=/api/v1/admin; Domain=.YOURDOMAIN.com` |
| **Staging (separate domains, e.g., `*.vercel.app` + `*.onrender.com`)** | `https://admin-staging.vercel.app` | `https://nht-api-staging.onrender.com` | `HttpOnly; Secure; SameSite=None; Path=/api/v1/admin` (host-only, no `Domain`) |
| **Local Dev** | `http://localhost:5173` | `http://localhost:4000` | `HttpOnly; SameSite=Lax; Path=/api/v1/admin` (Vite dev proxy recommended) |

### CSRF Protection
All mutating admin endpoints (`POST`, `PUT`, `PATCH`, `DELETE`) require:
1. Valid `Origin` matching `ADMIN_ORIGIN` (when `Origin` header is present).
2. `X-CSRF-Token` header matching `HMAC-SHA256(SESSION_SECRET, session.id + ":" + session.csrfSecret)` verified via `crypto.timingSafeEqual`.

---

## 3. Auth Endpoints (`/api/v1/admin/auth`)

- `POST /login` — Authenticate, rotate session, set HttpOnly cookie, return `{ user, csrfToken }`.
- `GET /me` — Return active `{ user, csrfToken }`.
- `POST /logout` — Revoke current session and clear cookie (CSRF-protected).
- `GET /sessions` — List active sessions for the current user.
- `DELETE /sessions/:id` — Revoke a specific active session (CSRF-protected).
- `POST /forgot-password` — Issue 30-minute hashed reset token with generic response (anti-enumeration).
- `POST /reset-password` — Validate token, update Argon2id hash, and revoke **all** active sessions.
