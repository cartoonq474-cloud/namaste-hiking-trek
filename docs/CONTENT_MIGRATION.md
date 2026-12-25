# CONTENT & MEDIA MIGRATION PLAN (E00 Proposal)

---

## 1. Guiding Principles

1. **Zero URL Loss:** Every active URL in `sitemap.xml` (92 URLs) and all 39 `/treks/<slug>/` + 7 `/tour/<slug>/` slugs are preserved verbatim.
2. **Idempotent Scripts:** All migration scripts use Prisma `upsert` keyed by `slug` or `cloudinary_public_id`, so they can be re-run safely without duplicating rows.
3. **Gradual Frontend Cutover:** Existing static HTML files remain untouched and functional until E15 integration and verification pass.

---

## 2. Phased Migration Execution

### Phase A — Seed Core RBAC, Regions & Taxonomy (E02 / E03)
- Seed 5 system roles (`super_admin`, `administrator`, `editor`, `content_manager`, `inquiry_manager`) and granular module permissions.
- Seed 11 trekking regions (Everest, Annapurna, Manaslu, Langtang, Mustang, Dolpo, Kanchenjunga, Makalu, Rolwaling, Ganesh Himal, Dhaulagiri / Far West) with exact existing slugs (e.g., `everest-region-treks`).
- Seed initial blog categories (`Route Comparisons`, `Gear & Packing`, `High Altitude Safety`, `Culture & Food`, `Travel Tips`).

### Phase B — Media Asset Migration to Cloudinary (E10)
- Run `scripts/migrate-media-to-cloudinary.mjs`:
  - Uploads all **referenced** images from `images/`, `Trek Images/`, and `team images/` (skipping the 66 unreferenced orphan images unless explicitly requested).
  - Normalizes folder names in Cloudinary (`nht/treks/<slug>/`, `nht/tours/<slug>/`, `nht/team/`, `nht/brand/`, `nht/blog/`) — eliminating spaces in paths.
  - Records `cloudinary_public_id`, `secure_url`, dimensions, bytes, and extracted `alt` text in PostgreSQL `media_assets`.
  - Outputs a deterministic `media-migration-map.json` mapping old relative paths (`../../images/...`) -> `media_asset_id` + Cloudinary URL.

### Phase C — Trekking & Tour Packages Import (E05 / E06)
- Run `scripts/import-treks.mjs` reading all **39 files** in `data/treks/*.json`:
  - Maps `slug`, `hero.title`, `durationDays`, `tripFacts`, `pricing` (parsed to `DECIMAL(12,2)`), `itinerary`, `highlights`, `inclusions`, `exclusions`, `altitudeKey`, `weatherKey`, gallery images (via `media-migration-map.json`), `FAQPage` JSON-LD -> `faqs` table, and `seo` -> `seo_metadata`.
  - Sets `status = PUBLISHED`.
- Run `scripts/import-tours.mjs` reading all **7 files** in `data/tours/*.json`:
  - Maps category (`WILDLIFE`, `CULTURAL`, `HERITAGE`, `NATURE`, `HELICOPTER`, `CUSTOM`), itinerary, highlights, gallery, and `seo_metadata`.
  - Flags `chitwan-national-park-safari` missing `ogImage` / placeholder trek photos for CMS editor replacement.

### Phase D — Static Pages, Testimonials, Redirects & Blog Seed (E08 / E09 / E13 / E14)
- Import structured sections for Homepage, About Us, Contact Us, Team, FAQ, Privacy Policy, and Terms & Conditions into `pages` + `page_sections`.
- Import existing reviews from `reviews.html` into `testimonials`.
- Import all **61 existing HTML redirect stubs** + the **9 duplicate `.html` -> `/` canonical pairs** + **3 sitemap orphan aliases** (`/about-us`, `/csr`, `/why-us`) into the `redirects` table and generate `vercel.json` HTTP 301 rules.
- Seed the 4 placeholder blog topics from `blogs.html` as `DRAFT` articles in `blog_posts` ready for content completion in the CMS (no existing blog URLs to break).

### Phase E — SEO Pre-Rendering & Gradual Frontend Integration (E15)
- Extend the existing `partials/` + Node build pattern into `scripts/build-static-seo.mjs`:
  - Fetches published packages, tours, destinations, blogs, pages, and SEO metadata from `/api/v1`.
  - Generates complete, crawler-ready static HTML pages (including `<title>`, `<meta description>`, `<link rel="canonical">`, Open Graph, and JSON-LD `@graph`) plus `sitemap.xml`.
  - Keeps existing CSS classes, layouts, `altitude-visualizer.js`, and `weather-visualizer.js` intact.
  - Replaces Web3Forms in `js/form-delivery.js` with `POST /api/v1/inquiries` and `POST /api/v1/booking-requests` (retaining WhatsApp/mailto fallback if network fails).
- **Cutover Gate (E17):** Only when ready for production launch, remove `noindex` meta tags and update `robots.txt` to allow Googlebot + reference `Sitemap: https://<domain>/sitemap.xml`.
