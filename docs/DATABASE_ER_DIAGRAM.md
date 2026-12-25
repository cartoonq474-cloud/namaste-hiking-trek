# DATABASE ER DIAGRAM (E00 Proposal)

The Namaste Hiking Trek relational schema is divided into four clear domain diagrams for readability. All primary keys are `UUID` and all monetary fields use `DECIMAL(12,2)`.

---

## 1. Authentication, RBAC & Audit

```mermaid
erDiagram
    users ||--o{ user_roles : has
    roles ||--o{ user_roles : assigned_to
    roles ||--o{ role_permissions : grants
    permissions ||--o{ role_permissions : granted_by
    users ||--o{ sessions : owns
    users ||--o{ activity_logs : performs

    users {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        boolean is_active
        int failed_login_attempts
        timestamp locked_until
        timestamp deleted_at
    }
    roles {
        uuid id PK
        string name
        string slug UK
        boolean is_system
    }
    permissions {
        uuid id PK
        string code UK
        string module
        string action
    }
    sessions {
        uuid id PK
        uuid user_id FK
        string session_token_hash UK
        string csrf_secret
        timestamp expires_at
        timestamp revoked_at
    }
    activity_logs {
        uuid id PK
        uuid actor_id FK
        string action
        string entity_type
        uuid entity_id
        jsonb metadata_json
        timestamp created_at
    }
```

---

## 2. Geography, Trekking Packages & Tour Packages

```mermaid
erDiagram
    regions ||--o{ destinations : contains
    regions ||--o{ trekking_packages : groups
    regions ||--o{ tour_packages : groups

    destinations ||--o{ package_destinations : linked_in
    trekking_packages ||--o{ package_destinations : visits
    tour_packages ||--o{ package_destinations : visits

    trekking_packages ||--o{ trekking_itineraries : has_days
    trekking_packages ||--o{ trekking_highlights : has
    trekking_packages ||--o{ trekking_inclusions : includes
    trekking_packages ||--o{ trekking_exclusions : excludes
    trekking_packages ||--o{ trekking_gallery_images : displays

    tour_packages ||--o{ tour_itineraries : has_days
    tour_packages ||--o{ tour_highlights : has
    tour_packages ||--o{ tour_inclusions : includes
    tour_packages ||--o{ tour_exclusions : excludes
    tour_packages ||--o{ tour_gallery_images : displays

    media_assets ||--o{ trekking_packages : featured_in
    media_assets ||--o{ tour_packages : featured_in
    media_assets ||--o{ trekking_gallery_images : asset
    media_assets ||--o{ tour_gallery_images : asset

    trekking_packages {
        uuid id PK
        uuid region_id FK
        string title
        string slug UK
        int duration_days
        decimal price_amount
        string currency
        string difficulty
        int max_altitude_m
        string status
        timestamp published_at
    }
    tour_packages {
        uuid id PK
        uuid region_id FK
        string category
        string title
        string slug UK
        int duration_days
        decimal price_amount
        string currency
        string status
        timestamp published_at
    }
    regions {
        uuid id PK
        string name
        string slug UK
        string status
    }
    destinations {
        uuid id PK
        uuid region_id FK
        string name
        string slug UK
        string status
    }
```

---

## 3. Blog, Static Pages, FAQs, Testimonials & Media

```mermaid
erDiagram
    users ||--o{ blog_posts : authors
    blog_categories ||--o{ blog_posts : categorizes
    blog_posts ||--o{ blog_post_tags : tagged_with
    blog_tags ||--o{ blog_post_tags : applied_to
    blog_posts ||--o{ blog_post_gallery : gallery
    media_assets ||--o{ blog_posts : featured_in
    media_assets ||--o{ blog_post_gallery : asset

    pages ||--o{ page_sections : composed_of
    trekking_packages ||--o{ faqs : has_faqs
    tour_packages ||--o{ faqs : has_faqs
    trekking_packages ||--o{ testimonials : reviewed_in
    tour_packages ||--o{ testimonials : reviewed_in

    blog_posts {
        uuid id PK
        uuid author_id FK
        uuid category_id FK
        string title
        string slug UK
        text excerpt
        jsonb content_json
        string status
        timestamp published_at
        timestamp scheduled_at
    }
    pages {
        uuid id PK
        string title
        string slug UK
        string template_key
        string status
    }
    page_sections {
        uuid id PK
        uuid page_id FK
        string section_key
        string block_type
        jsonb content_json
        int sort_order
    }
    media_assets {
        uuid id PK
        string cloudinary_public_id UK
        string secure_url
        string alt_text
        int bytes
        int width
        int height
    }
```

---

## 4. Inquiries, Booking Requests & Website Settings / SEO

```mermaid
erDiagram
    inquiries ||--o{ inquiry_notes : has_notes
    inquiries ||--o{ inquiry_assignments : assignment_history
    inquiries ||--o{ booking_requests : converts_to
    users ||--o{ inquiries : assigned_to
    users ||--o{ inquiry_notes : writes
    trekking_packages ||--o{ inquiries : referenced_by
    tour_packages ||--o{ inquiries : referenced_by
    trekking_packages ||--o{ booking_requests : booked_for
    tour_packages ||--o{ booking_requests : booked_for

    navigation_menus ||--o{ navigation_items : contains
    navigation_items ||--o{ navigation_items : parent_of

    inquiries {
        uuid id PK
        string reference_code UK
        string customer_name
        string email
        string phone
        string country
        string source
        string status
        uuid assigned_to_id FK
        timestamp created_at
    }
    booking_requests {
        uuid id PK
        string reference_code UK
        uuid inquiry_id FK
        uuid trekking_package_id FK
        uuid tour_package_id FK
        date preferred_start_date
        int traveler_count
        decimal quoted_price_amount
        string status
    }
    seo_metadata {
        uuid id PK
        string entity_type
        uuid entity_id
        string meta_title
        string meta_description
        string canonical_url
        jsonb structured_data_json
    }
    redirects {
        uuid id PK
        string source_path UK
        string destination_path
        string redirect_type
        boolean is_active
    }
    site_settings {
        uuid id PK
        string key UK
        jsonb value_json
        boolean is_public
    }
```
