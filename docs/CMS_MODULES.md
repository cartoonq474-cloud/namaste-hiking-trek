# CMS MODULES BREAKDOWN (E00 Proposal)

The Admin Dashboard (`apps/admin`) is a dedicated, independent web application hosted at `https://admin.<YOURDOMAIN>.com`.

> **Recommended Frontend Stack for `apps/admin` (Requires Approval):** React 19 + TypeScript + Vite + Tailwind CSS + TanStack Query + React Router + TipTap (structured rich-text editor). This keeps `apps/frontend` 100% pure HTML/CSS/JS while giving staff a fast, type-safe, accessible CMS.

---

## Module Breakdown

| # | Module | Milestone | Core Features |
|---|---|---|---|
| **1** | **Auth & Session Shell** | E03 / E04 | Login, Logout, Forgot/Reset Password, Session Expiry Handling, Active Sessions View, Role-Aware Sidebar Navigation |
| **2** | **Dashboard** | E04 | Live DB KPIs (Published/Draft Packages, Published Blogs, Destinations, New/Pending Inquiries, Pending Bookings) + Recent Activity Log Feed |
| **3** | **Trekking Packages** | E05 | List/Search/Filter, Full Editor (Core Info, Decimal Pricing, Altitude/Weather Keys, Multi-Day Itinerary Builder, Highlights, Inclusions, Exclusions, Region & Destinations Picker, Cloudinary Gallery, SEO Panel, Draft/Published/Scheduled/Archived Workflow) |
| **4** | **Tour Packages** | E06 | Category Support (Cultural, Heritage, Wildlife, Nature, Helicopter, Jeep, Day Tour, Custom), Full Itinerary & Highlights/Inclusions/Exclusions Builder, Gallery, SEO, Publishing Workflow |
| **5** | **Destinations & Regions** | E07 | Manage 11 Regions + Destinations, Hero Media, Altitude/Season Metadata, Many-to-Many Package Linking, Publish/Archive |
| **6** | **Blog Management** | E08 | TipTap Structured Rich-Text Editor, Featured Image + Gallery, Author, Categories & Tags CRUD, Related Posts Picker, Slug Protection, Scheduled Publishing, SEO/OG Metadata |
| **7** | **Static Page Management** | E09 | Structured Section & Predefined Content Block Editor for Homepage, About Us, Contact Us, Our Team, FAQ, Privacy Policy, Terms & Conditions (no raw HTML injection) |
| **8** | **Cloudinary Media Library** | E10 | Drag-and-Drop Signed Upload, Asset Grid & Search, Folder Filter, Alt Text/Title Editing, Responsive Preview URLs, Image Replacement, Reference-Checked Safe Deletion |
| **9** | **Inquiry Management (CRM)** | E11 | Unified Inbox (Contact, Package, Tour, Custom Trip, Newsletter, Career), Status Pipeline (`New -> Contacted -> In Progress -> Quoted -> Confirmed -> Closed / Spam`), Staff Assignment, Internal Notes Timeline, One-Click Convert to Booking Request |
| **10** | **Booking Requests** | E12 | Booking Request Queue (No Payment Processing), Linked Inquiry & Package, Travel Dates, Group Size, Decimal Quoted Price, Status Tracking (`Pending -> Reviewing -> Quoted -> Confirmed / Cancelled`) |
| **11** | **Testimonials & FAQs** | E13 | Customer Reviews (Rating, Country, Linked Package, Featured Toggle, Sort Order, Publish Status) + Global & Package-Specific FAQs |
| **12** | **SEO, Redirects & Settings** | E14 | Meta Title/Description/Canonical/Robots/OG/JSON-LD Editor, 301/302 Redirect Manager, Sitemap Inclusion Toggle, Site Settings (Contact, Social, WhatsApp), Navigation Menu Builder, Users/Roles/Activity Logs |
