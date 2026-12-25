# DATABASE SCHEMA SPECIFICATION (E00 Proposal)

**Database Engine:** PostgreSQL 16+  
**ORM:** Prisma  
**Primary Keys:** UUID (`@id @default(uuid())`) across all tables  
**Monetary Precision:** `DECIMAL(12, 2)` (`Decimal` in Prisma — never `Float`)  
**Timestamps:** `created_at` (`TIMESTAMPTZ`) and `updated_at` (`TIMESTAMPTZ`) on all tables; `deleted_at` (`TIMESTAMPTZ?`) for soft-deletable entities.

---

## 1. Core Enums

- `PublicationStatus`: `DRAFT`, `PUBLISHED`, `SCHEDULED`, `ARCHIVED`
- `DifficultyLevel`: `EASY`, `MODERATE`, `CHALLENGING`, `STRENUOUS`, `EXPEDITION`
- `TourCategory`: `CULTURAL`, `HERITAGE`, `WILDLIFE`, `NATURE`, `HELICOPTER`, `JEEP`, `DAY_TOUR`, `CUSTOM`
- `InquirySource`: `CONTACT_FORM`, `PACKAGE_INQUIRY`, `TOUR_INQUIRY`, `CUSTOM_TRIP`, `MODAL_INQUIRY`, `NEWSLETTER`, `CAREER_APPLICATION`, `OTHER`
- `InquiryStatus`: `NEW`, `CONTACTED`, `IN_PROGRESS`, `QUOTED`, `CONFIRMED`, `CLOSED`, `SPAM`
- `BookingRequestStatus`: `PENDING`, `REVIEWING`, `QUOTED`, `CONFIRMED`, `CANCELLED`
- `SeoEntityType`: `TREKKING_PACKAGE`, `TOUR_PACKAGE`, `DESTINATION`, `REGION`, `BLOG_POST`, `PAGE`
- `RedirectType`: `PERMANENT_301`, `TEMPORARY_302`

---

## 2. Entity Groups & Normalized Tables

### 2.1 Authentication & RBAC
| Table | Key Columns | Constraints & Indexes |
|---|---|---|
| `users` | `id`, `email`, `password_hash`, `full_name`, `avatar_url`, `is_active`, `failed_login_attempts`, `locked_until`, `last_login_at`, `password_reset_token_hash`, `password_reset_expires_at`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(email)`, `INDEX(is_active)` |
| `roles` | `id`, `name`, `slug`, `description`, `is_system`, `created_at`, `updated_at` | `UNIQUE(slug)` — 5 seeded roles: `super_admin`, `administrator`, `editor`, `content_manager`, `inquiry_manager` |
| `permissions` | `id`, `code`, `module`, `action`, `description`, `created_at` | `UNIQUE(code)` (e.g., `packages:create`, `inquiries:assign`) |
| `user_roles` | `user_id`, `role_id`, `assigned_at` | `PK(user_id, role_id)`, FK cascade |
| `role_permissions` | `role_id`, `permission_id` | `PK(role_id, permission_id)`, FK cascade |
| `sessions` | `id`, `session_token_hash`, `csrf_secret`, `user_id`, `ip_address`, `user_agent`, `expires_at`, `revoked_at`, `last_activity_at`, `created_at` | `UNIQUE(session_token_hash)`, `INDEX(user_id, expires_at)` |

### 2.2 Geography
| Table | Key Columns | Constraints & Indexes |
|---|---|---|
| `regions` | `id`, `name`, `slug`, `short_description`, `description`, `featured_image_id`, `status`, `published_at`, `display_order`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(slug)`, `INDEX(status, display_order)` |
| `destinations` | `id`, `region_id`, `name`, `slug`, `country`, `short_description`, `description`, `altitude_max_m`, `best_season`, `featured_image_id`, `status`, `published_at`, `scheduled_at`, `is_featured`, `display_order`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(slug)`, `FK(region_id -> regions.id)`, `INDEX(status, is_featured)` |
| `package_destinations` | `id`, `destination_id`, `trekking_package_id`, `tour_package_id`, `display_order` | `FK(destination_id)`, `FK(trekking_package_id)`, `FK(tour_package_id)`, CHECK exactly one package FK is non-null, unique composite indexes |

### 2.3 Trekking Packages
| Table | Key Columns | Constraints & Indexes |
|---|---|---|
| `trekking_packages` | `id`, `region_id`, `title`, `slug`, `short_description`, `full_description`, `duration_days`, `price_amount` (`DECIMAL(12,2)`), `currency` (default `'USD'`), `difficulty`, `max_altitude_m`, `best_season`, `group_size`, `accommodation`, `transportation`, `meals`, `start_point`, `end_point`, `altitude_key`, `weather_key`, `featured_image_id`, `is_featured`, `display_order`, `status`, `published_at`, `scheduled_at`, `created_by_id`, `updated_by_id`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(slug)`, `INDEX(status, is_featured)`, `INDEX(region_id, status)` |
| `trekking_itineraries` | `id`, `trekking_package_id`, `day_number`, `title`, `description`, `max_altitude_m`, `walking_hours`, `accommodation`, `meals`, `sort_order` | `FK(trekking_package_id)` CASCADE, `UNIQUE(trekking_package_id, day_number)` |
| `trekking_highlights` | `id`, `trekking_package_id`, `content`, `sort_order` | `FK(trekking_package_id)` CASCADE |
| `trekking_inclusions` | `id`, `trekking_package_id`, `content`, `sort_order` | `FK(trekking_package_id)` CASCADE |
| `trekking_exclusions` | `id`, `trekking_package_id`, `content`, `sort_order` | `FK(trekking_package_id)` CASCADE |
| `trekking_gallery_images` | `id`, `trekking_package_id`, `media_asset_id`, `caption`, `sort_order` | `FK(trekking_package_id)` CASCADE, `FK(media_asset_id)` RESTRICT |

### 2.4 Tour Packages
| Table | Key Columns | Constraints & Indexes |
|---|---|---|
| `tour_packages` | `id`, `region_id`, `category` (`TourCategory`), `title`, `slug`, `short_description`, `full_description`, `duration_days`, `duration_label`, `price_amount` (`DECIMAL(12,2)`), `currency`, `difficulty`, `max_altitude_m`, `best_season`, `group_size`, `accommodation`, `transportation`, `meals`, `featured_image_id`, `is_featured`, `display_order`, `status`, `published_at`, `scheduled_at`, `created_by_id`, `updated_by_id`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(slug)`, `INDEX(status, category, is_featured)` |
| `tour_itineraries` | `id`, `tour_package_id`, `day_number`, `title`, `description`, `accommodation`, `meals`, `sort_order` | `FK(tour_package_id)` CASCADE, `UNIQUE(tour_package_id, day_number)` |
| `tour_highlights` | `id`, `tour_package_id`, `content`, `sort_order` | `FK(tour_package_id)` CASCADE |
| `tour_inclusions` | `id`, `tour_package_id`, `content`, `sort_order` | `FK(tour_package_id)` CASCADE |
| `tour_exclusions` | `id`, `tour_package_id`, `content`, `sort_order` | `FK(tour_package_id)` CASCADE |
| `tour_gallery_images` | `id`, `tour_package_id`, `media_asset_id`, `caption`, `sort_order` | `FK(tour_package_id)` CASCADE, `FK(media_asset_id)` RESTRICT |

### 2.5 Blog Management
| Table | Key Columns | Constraints & Indexes |
|---|---|---|
| `blog_categories` | `id`, `name`, `slug`, `description`, `display_order`, `created_at`, `updated_at` | `UNIQUE(slug)` |
| `blog_tags` | `id`, `name`, `slug`, `created_at` | `UNIQUE(slug)` |
| `blog_posts` | `id`, `author_id`, `category_id`, `title`, `slug`, `excerpt`, `content_json` (`JSONB` structured rich-text blocks), `content_html_sanitized`, `featured_image_id`, `reading_time_min`, `status`, `published_at`, `scheduled_at`, `is_featured`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(slug)`, `INDEX(status, published_at DESC)`, `FK(author_id -> users.id)` |
| `blog_post_tags` | `blog_post_id`, `blog_tag_id` | `PK(blog_post_id, blog_tag_id)` |
| `blog_post_gallery` | `id`, `blog_post_id`, `media_asset_id`, `caption`, `sort_order` | `FK(blog_post_id)` CASCADE, `FK(media_asset_id)` RESTRICT |
| `blog_related_posts` | `blog_post_id`, `related_post_id`, `sort_order` | `PK(blog_post_id, related_post_id)` |

### 2.6 Static Content, FAQs & Testimonials
| Table | Key Columns | Constraints & Indexes |
|---|---|---|
| `pages` | `id`, `title`, `slug`, `template_key`, `status`, `published_at`, `updated_by_id`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(slug)` |
| `page_sections` | `id`, `page_id`, `section_key`, `block_type`, `heading`, `subheading`, `content_json` (`JSONB` validated per `block_type` via Zod), `sort_order`, `is_visible`, `created_at`, `updated_at` | `FK(page_id)` CASCADE, `UNIQUE(page_id, section_key)` |
| `faqs` | `id`, `question`, `answer`, `category`, `trekking_package_id`, `tour_package_id`, `is_featured`, `status`, `sort_order`, `created_at`, `updated_at`, `deleted_at` | `INDEX(status, category, sort_order)` |
| `testimonials` | `id`, `author_name`, `author_country`, `author_avatar_id`, `rating` (1–5), `title`, `content`, `trip_taken`, `trekking_package_id`, `tour_package_id`, `source_platform`, `is_featured`, `status`, `sort_order`, `reviewed_at`, `created_at`, `updated_at`, `deleted_at` | `INDEX(status, is_featured, sort_order)` |

### 2.7 Media Library (Cloudinary)
| Table | Key Columns | Constraints & Indexes |
|---|---|---|
| `media_assets` | `id`, `cloudinary_public_id`, `secure_url`, `resource_type`, `format`, `bytes`, `width`, `height`, `folder`, `title`, `alt_text`, `caption`, `uploaded_by_id`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(cloudinary_public_id)`, `INDEX(folder, deleted_at)` |

*Reference Safety Rule:* Before hard-deleting a `media_asset` (and destroying it on Cloudinary), the service layer checks all foreign key references (`featured_image_id`, gallery tables, `page_sections`, `seo_metadata`) and blocks deletion if still referenced.

### 2.8 Customer Management (Inquiries & Booking Requests)
| Table | Key Columns | Constraints & Indexes |
|---|---|---|
| `inquiries` | `id`, `reference_code`, `customer_name`, `email`, `phone`, `country`, `trekking_package_id`, `tour_package_id`, `package_name_snapshot`, `preferred_travel_date`, `traveler_count`, `message`, `source` (`InquirySource`), `source_page_url`, `status` (`InquiryStatus`), `assigned_to_id`, `ip_hash`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(reference_code)`, `INDEX(status, created_at DESC)`, `INDEX(assigned_to_id, status)` |
| `inquiry_notes` | `id`, `inquiry_id`, `author_id`, `note`, `is_internal`, `created_at`, `updated_at` | `FK(inquiry_id)` CASCADE, `INDEX(inquiry_id, created_at)` |
| `inquiry_assignments` | `id`, `inquiry_id`, `assigned_to_id`, `assigned_by_id`, `assigned_at`, `unassigned_at` | `FK(inquiry_id)` CASCADE, `INDEX(assigned_to_id)` |
| `booking_requests` | `id`, `reference_code`, `inquiry_id`, `trekking_package_id`, `tour_package_id`, `customer_name`, `email`, `phone`, `country`, `preferred_start_date`, `traveler_count`, `quoted_price_amount` (`DECIMAL(12,2)`), `currency`, `special_requests`, `status` (`BookingRequestStatus`), `assigned_to_id`, `created_at`, `updated_at`, `deleted_at` | `UNIQUE(reference_code)`, `INDEX(status, preferred_start_date)` |

### 2.9 Website Configuration, SEO & Audit
| Table | Key Columns | Constraints & Indexes |
|---|---|---|
| `navigation_menus` | `id`, `name`, `location_key` (e.g., `header_main`, `footer_popular`), `created_at`, `updated_at` | `UNIQUE(location_key)` |
| `navigation_items` | `id`, `menu_id`, `parent_id`, `label`, `url`, `badge_text`, `target`, `sort_order`, `is_visible` | `FK(menu_id)` CASCADE, `FK(parent_id -> navigation_items.id)` |
| `site_settings` | `id`, `key`, `value_json` (`JSONB`), `group`, `is_public`, `updated_by_id`, `updated_at` | `UNIQUE(key)`, `INDEX(group, is_public)` |
| `seo_metadata` | `id`, `entity_type` (`SeoEntityType`), `entity_id`, `meta_title`, `meta_description`, `canonical_url`, `robots_directive`, `og_title`, `og_description`, `og_image_id`, `og_type`, `structured_data_json` (`JSONB`), `include_in_sitemap`, `sitemap_priority` (`DECIMAL(2,1)`), `created_at`, `updated_at` | `UNIQUE(entity_type, entity_id)` |
| `redirects` | `id`, `source_path`, `destination_path`, `redirect_type` (`RedirectType`), `is_active`, `hit_count`, `created_by_id`, `created_at`, `updated_at` | `UNIQUE(source_path)`, `INDEX(is_active)` |
| `activity_logs` | `id`, `actor_id`, `action`, `entity_type`, `entity_id`, `summary`, `metadata_json` (`JSONB`), `ip_address`, `user_agent`, `created_at` | `INDEX(entity_type, entity_id)`, `INDEX(actor_id, created_at DESC)`, append-only (never soft-deleted) |

---

## 3. Transactional Integrity Rules

Multi-record writes MUST execute inside `prisma.$transaction(...)`:
- Creating/updating a Trekking or Tour Package with itineraries, highlights, inclusions, exclusions, gallery images, destinations, and `seo_metadata`.
- Assigning an inquiry (updating `inquiries.assigned_to_id`, inserting `inquiry_assignments`, and writing an `activity_logs` entry).
- Converting an inquiry into a `booking_request` and updating inquiry status.
- Rotating a session on login (revoking old session if present + creating new session + updating `users.last_login_at`).
- Deleting a `media_asset` (reference check + soft-delete or Cloudinary destroy + DB delete + audit log).
