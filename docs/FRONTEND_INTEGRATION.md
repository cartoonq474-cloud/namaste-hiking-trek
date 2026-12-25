# PUBLIC FRONTEND INTEGRATION GUIDE (E15)

The public website remains **100% pure HTML, CSS, and JavaScript** — zero framework migration, preserving all existing layouts, CSS classes (`index.css`), interactive visualizers (`altitude-visualizer.js`, `weather-visualizer.js`), and SEO URLs.

---

## 1. Reusable API Client (`js/api-client.js`)

Exposes `window.NhtApi` with 8-second `AbortController` timeouts and standardized error handling:
- `NhtApi.getTreks(params)` / `NhtApi.getTrekBySlug(slug)`
- `NhtApi.getTours(params)` / `NhtApi.getTourBySlug(slug)`
- `NhtApi.getDestinations(params)` / `NhtApi.getDestinationBySlug(slug)`
- `NhtApi.getBlogs(params)` / `NhtApi.getBlogBySlug(slug)`
- `NhtApi.getPageBySlug(slug)` / `NhtApi.getFaqs(params)` / `NhtApi.getTestimonials(params)`
- `NhtApi.submitInquiry(payload)` (`POST /api/v1/inquiries`)
- `NhtApi.submitBookingRequest(payload)` (`POST /api/v1/booking-requests`)

API base URL resolution order: `window.NHT_API_BASE_URL` -> `<meta name="nht-api-base">` -> `http://localhost:4000` (on localhost) -> `https://api.namastehikingtrek.com`.

---

## 2. Form Integration (`js/form-delivery.js`)

All 11 website forms (Contact, Inquiry Modal, Package Lead Form, Custom Trip, Newsletter, Careers) now submit directly to PostgreSQL via `POST /api/v1/inquiries` (or `POST /api/v1/booking-requests` when `data-form-type="booking"`), replacing the legacy exposed Web3Forms key while preserving the WhatsApp + `mailto:` zero-lead-loss fallback if the network is offline.

---

## 3. Consistent Blog Template & Build-Time SEO Pre-Rendering

- **Dynamic fallback template:** [blog/index.html](../blog/index.html) + [js/blog-loader.js](../js/blog-loader.js) renders any published blog post at `/blog/?slug=<slug>` with loading and unavailable states.
- **Crawler-ready static pre-renderer:** [scripts/prerender-seo.mjs](../scripts/prerender-seo.mjs) fetches published articles from `/api/v1/blogs` at build time and outputs complete static HTML pages at `/blog/<slug>/index.html` with `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph tags, and JSON-LD `Article` structured data.
