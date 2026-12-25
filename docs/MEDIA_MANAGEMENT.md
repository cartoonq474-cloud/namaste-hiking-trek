# MEDIA MANAGEMENT ARCHITECTURE (E10)

## 1. Signed Upload Workflow (Zero Secret Exposure)

`CLOUDINARY_API_SECRET` lives exclusively in backend environment variables (`apps/api`).

1. Admin UI requests a short-lived upload signature from `POST /api/v1/admin/media/sign-upload` (`media:upload` permission, CSRF-protected).
2. Backend validates the target folder (`nht/*`) and returns `{ cloudName, apiKey, timestamp, folder, signature, uploadUrl }` — never `apiSecret`.
3. Admin UI uploads directly to Cloudinary over HTTPS.
4. Admin UI calls `POST /api/v1/admin/media/confirm` with Cloudinary's response metadata; backend validates format (`jpg`, `jpeg`, `png`, `webp`, `avif`) and size (`<= 10 MB`), stores `cloudinary_public_id` and metadata in PostgreSQL `media_assets`, and logs an audit event.

---

## 2. Responsive Image Transformations

Every media response includes automatic responsive variants via `buildResponsiveCloudinaryUrl`:
- `thumb`: `f_auto,q_auto,w_320,c_limit`
- `card`: `f_auto,q_auto,w_800,c_limit`
- `hero`: `f_auto,q_auto,w_1600,c_limit`

---

## 3. Safe Reference-Checked Deletion

Before deleting any asset via `DELETE /api/v1/admin/media/:id`:
1. Backend counts active foreign-key references across treks, tours, galleries, blogs, destinations, regions, testimonials, and SEO OG images.
2. If any reference exists, deletion is blocked with `409 MEDIA_IN_USE`.
3. If unreferenced, the backend signs a server-side `image/destroy` request to Cloudinary, soft-deletes the row in `media_assets`, and writes an `activity_logs` record.
