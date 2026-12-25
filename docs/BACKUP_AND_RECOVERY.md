# BACKUP, RECOVERY & ROLLBACK RUNBOOK (E17)

## 1. PostgreSQL Backup Strategy

- **Automated Daily Snapshots:** Enabled on the managed PostgreSQL provider with minimum 30-day retention and Point-in-Time Recovery (PITR) via continuous WAL archiving.
- **Pre-Migration Manual Snapshot (Mandatory):** Before running `npx prisma migrate deploy` on staging or production, take an explicit snapshot or logical backup:
  ```bash
  pg_dump --format=custom --no-owner --no-acl "$PRODUCTION_DATABASE_URL" > "nht_backup_$(date +%Y%m%d_%H%M%S).dump"
  ```
- **Credential Isolation:** Production `DATABASE_URL` must NEVER be stored on developer laptops or used for local development.

---

## 2. Recovery & Restore Verification Drill

Perform quarterly restore drills into an isolated staging database:
```bash
pg_restore --clean --if-exists --no-owner --no-acl --dbname="$STAGING_DATABASE_URL" nht_backup_YYYYMMDD.dump
```
Verify:
1. Row counts on `trekking_packages`, `tour_packages`, `inquiries`, `booking_requests`, `users`, `media_assets`.
2. `GET /health/ready` returns `200 OK`.
3. Admin login and public `/api/v1/treks` succeed.

---

## 3. Cloudinary Media Recovery

- Enable Cloudinary auto-backup (S3 / GCS bucket) for the `nht/` namespace.
- `DELETE /api/v1/admin/media/:id` enforces reference-checked soft deletion in PostgreSQL so referenced live images cannot be accidentally destroyed.

---

## 4. Deployment Rollback Procedures

| Component | Rollback Action | RTO Target |
|---|---|---|
| **Public Frontend (Vercel)** | Promote previous deployment in Vercel Dashboard -> Instant Rollback | < 1 min |
| **Admin Dashboard (Vercel)** | Promote previous deployment in Vercel Dashboard -> Instant Rollback | < 1 min |
| **Backend API (Render/Managed Node)** | Redeploy previous immutable Docker image / release SHA | < 3 min |
| **PostgreSQL Schema** | Use backward-compatible expand-and-contract migrations; restore from pre-migration snapshot only if data corruption occurred | < 15 min |
