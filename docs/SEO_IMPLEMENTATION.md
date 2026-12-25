# SEO IMPLEMENTATION GUIDE (E14)

## 1. Preserving Existing Production URLs

- All **39 `/treks/<slug>/`** and **7 `/tour/<slug>/`** slugs and all **92 URLs in `sitemap.xml`** are preserved verbatim in PostgreSQL.
- The **61 legacy HTML meta-refresh stubs** (e.g., `/trek/<slug>/` -> `/treks/<slug>/`) and **9 duplicate `.html` / `/` pairs** are managed in the `redirects` table and compiled into server-side **HTTP 301 redirects** in `vercel.json` at build time.
- Self-redirect loops (`sourcePath === destinationPath`) are rejected by Zod validation.

## 2. Structured Metadata & JSON-LD

Every routable entity (`TREKKING_PACKAGE`, `TOUR_PACKAGE`, `DESTINATION`, `REGION`, `BLOG_POST`, `PAGE`) has a 1-to-1 `seo_metadata` record storing:
- `meta_title`, `meta_description`, `canonical_url`, `robots_directive`
- `og_title`, `og_description`, `og_image_id`, `og_type`
- `structured_data_json` (`TouristTrip`, `Offer`, `TravelAgency`, `BreadcrumbList`, `FAQPage`, `Article`)
- `include_in_sitemap`, `sitemap_priority`

## 3. Search Engine Crawlability Strategy

Because the public website remains pure HTML/CSS/JavaScript:
- Important SEO pages are **pre-rendered at build time** into complete HTML files containing `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph tags, JSON-LD, and full semantic body content.
- `robots.txt` and `<meta name="robots">` remain `noindex` on staging/preview deployments, and switch to `index, follow` + `Allow: /` + `Sitemap:` only on the production cutover (E17).
