# AUTHORIZATION & RBAC ARCHITECTURE (E03)

## 1. Enforcement Layers

Authorization is enforced at **two independent backend layers**:
1. **Route Middleware Layer:** `requirePermission(...codes)` and `requireAnyPermission(...codes)` in [rbac.ts](../apps/api/src/middleware/rbac.ts).
2. **Service Layer:** Contextual business guards — for example, preventing an `administrator` from creating, editing, or deactivating a `super_admin` user, preventing self-deactivation, and locking `super_admin` role permissions from modification.

Frontend role checks in the Admin UI are strictly for hiding inaccessible controls and are never trusted for security.

---

## 2. Seeded System Roles (`rbac-definitions.ts`)

1. **`super_admin`** — Full access to all 42 permissions, including `roles:manage` and managing Super Admin accounts.
2. **`administrator`** — All operational permissions except `roles:manage` and modifying Super Admin accounts.
3. **`content_manager`** — Full CRUD + publish on packages, tours, destinations, blogs, pages, FAQs, testimonials, media, and SEO; read-only access to inquiries/bookings/settings.
4. **`editor`** — Create/edit drafts on packages, tours, destinations, and pages; create/edit/publish blogs; upload/edit media; zero access to customer inquiries or staff management.
5. **`inquiry_manager`** — Full access to inquiries (read/update/assign/notes) and booking requests (read/update); read-only catalog visibility.

---

## 3. Session Revocation on Privilege Changes

When an administrator updates a staff member's roles or deactivates their account (`PATCH /api/v1/admin/users/:id`), all active sessions for that user are immediately revoked inside the same database transaction so downgraded privileges take effect instantaneously.
