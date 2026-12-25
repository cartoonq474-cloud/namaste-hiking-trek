# ENVIRONMENT VARIABLES SPECIFICATION

All environment variables are validated at startup via Zod in [apps/api/src/config/env.ts](../apps/api/src/config/env.ts). Missing or insecure production configuration causes an immediate fail-fast exit.

> **Security Rule:** Never commit `.env` files or production secrets to Git. Never expose `DATABASE_URL`, `SESSION_SECRET`, `CLOUDINARY_API_SECRET`, or `SMTP_PASS` to any frontend bundle.

---

## Backend API (`apps/api`)

| Variable | Required | Default (Dev) | Production Requirement | Description |
|---|---|---|---|---|
| `NODE_ENV` | Yes | `development` | `production` or `staging` | Runtime environment |
| `PORT` | No | `4000` | Provider-assigned | HTTP listen port |
| `APP_VERSION` | No | `0.1.0` | Release tag/SHA | Reported in `/health` and logs |
| `TRUST_PROXY` | No | `false` | `true` (behind reverse proxy) | Enables accurate client IP for rate limiting & `Secure` cookies |
| `PUBLIC_ORIGIN` | Yes | `http://localhost:5500` | `https://www.<domain>` | Public website origin |
| `ADMIN_ORIGIN` | Yes | `http://localhost:5173` | `https://admin.<domain>` | Admin dashboard origin (used for CORS + CSRF Origin checks) |
| `API_ORIGIN` | Yes | `http://localhost:4000` | `https://api.<domain>` | API public base URL (used in OpenAPI server metadata) |
| `CORS_ALLOWED_ORIGINS` | Yes | `http://localhost:5500,http://localhost:5173` | Explicit comma-separated HTTPS origins | Strict CORS allowlist (wildcard `*` rejected in production) |
| `SESSION_SECRET` | Yes | Dev placeholder | 64+ char random secret | HMAC signing key for CSRF tokens and session cryptography |
| `COOKIE_NAME` | No | `nht_sid` | `__Secure-nht_sid` | HttpOnly session cookie name |
| `COOKIE_DOMAIN` | No | *(empty)* | `.<domain>` (only on shared parent domain) | Cookie domain scope |
| `COOKIE_SAME_SITE` | No | `lax` | `lax` (shared parent domain) or `none` | Cookie SameSite attribute |
| `SESSION_IDLE_TTL_HOURS` | No | `8` | `8` | Sliding inactivity session timeout |
| `SESSION_MAX_TTL_DAYS` | No | `7` | `7` | Absolute session lifetime |
| `DATABASE_URL` | Yes (E02+) | Local Postgres URL | Supabase Transaction Pooler URL (`:6543/postgres?pgbouncer=true&sslmode=require`) | Prisma runtime PostgreSQL connection string |
| `DIRECT_URL` | Yes (E02+) | Same as local Postgres URL | Supabase Session/Direct URL (`:5432/postgres?sslmode=require`) | Direct connection used by `prisma migrate deploy` |
| `CLOUDINARY_CLOUD_NAME` | Yes (E10+) | *(empty)* | Cloudinary cloud name | Media library cloud identifier |
| `CLOUDINARY_API_KEY` | Yes (E10+) | *(empty)* | Cloudinary API key | Used for signed uploads & server SDK |
| `CLOUDINARY_API_SECRET` | Yes (E10+) | *(empty)* | Secret (backend only) | Used to sign uploads and destroy assets |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Optional | *(empty)* | Production SMTP/API credentials | Password reset & inquiry notification delivery |
| `MAIL_FROM` | No | `info@namastehikingtrek.com` | Verified sender address | Outgoing sender address |
| `ENABLE_API_DOCS` | No | `true` | `false` (or internal only) | Controls `/api/v1/docs` and `/api/v1/openapi.json` |
