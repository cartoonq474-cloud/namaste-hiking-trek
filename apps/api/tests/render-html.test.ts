import fs from 'node:fs';
import path from 'node:path';
import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  trekkingPackage: { findFirst: vi.fn() },
  tourPackage: { findFirst: vi.fn() },
  blogPost: { findFirst: vi.fn() },
  page: { findFirst: vi.fn() },
  region: { findFirst: vi.fn() },
  faq: { findMany: vi.fn() },
  mediaAsset: { findUnique: vi.fn() },
  seoMetadata: { findUnique: vi.fn() },
  activityLog: { create: vi.fn() },
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';
import {
  CMS_GENERATED_MARKER,
  CMS_SYNCED_MARKER,
  syncEntityHtmlIfSafe,
} from '../src/modules/html-renderer/html-renderer.service';

describe('Admin Render HTML Endpoint (/api/v1/admin/render-html)', () => {
  const app = createApp();
  const fullToken = 'render-full-token-123';
  const fullCsrf = computeCsrfToken('sess-full', 'sec-full');
  const readOnlyToken = 'render-read-token-123';
  const readOnlyCsrf = computeCsrfToken('sess-ro', 'sec-ro');

  const trekId = '11111111-1111-4111-8111-111111111111';
  const tourId = '22222222-2222-4222-8222-222222222222';
  const blogId = '33333333-3333-4333-8333-333333333333';
  const pageId = '44444444-4444-4444-8444-444444444444';
  const regionId = '55555555-5555-4555-8555-555555555555';

  beforeEach(() => {
    vi.restoreAllMocks();

    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(fullToken)) {
        return {
          id: 'sess-full',
          csrfSecret: 'sec-full',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-full',
            email: 'manager@namastehikingtrek.com',
            fullName: 'Content Manager',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'content_manager',
                  rolePermissions: [
                    { permission: { code: 'packages:read' } },
                    { permission: { code: 'packages:update' } },
                    { permission: { code: 'tours:read' } },
                    { permission: { code: 'tours:update' } },
                    { permission: { code: 'blogs:read' } },
                    { permission: { code: 'blogs:update' } },
                    { permission: { code: 'pages:read' } },
                    { permission: { code: 'pages:update' } },
                    { permission: { code: 'destinations:read' } },
                    { permission: { code: 'destinations:update' } },
                  ],
                },
              },
            ],
          },
        };
      }
      if (where.sessionTokenHash === sha256Hex(readOnlyToken)) {
        return {
          id: 'sess-ro',
          csrfSecret: 'sec-ro',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-ro',
            email: 'reader@namastehikingtrek.com',
            fullName: 'Reader',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'viewer',
                  rolePermissions: [{ permission: { code: 'packages:read' } }],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.seoMetadata.findUnique.mockResolvedValue(null);
    mockPrisma.faq.findMany.mockResolvedValue([]);
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });

    mockPrisma.trekkingPackage.findFirst.mockResolvedValue({
      id: trekId,
      title: 'Langtang Valley Trek <Test>',
      slug: 'langtang-valley-trek',
      shortDescription: 'Scenic Himalayan valley trek north of Kathmandu.',
      fullDescription: 'First paragraph.\n\nSecond paragraph.',
      durationDays: 11,
      priceAmount: '890.00',
      currency: 'USD',
      difficulty: 'MODERATE',
      maxAltitudeM: 4984,
      bestSeason: 'Spring & Autumn',
      groupSize: '1-10',
      accommodation: 'Teahouses',
      transportation: 'Private Jeep',
      meals: 'B, L, D',
      startPoint: 'Syabrubesi',
      endPoint: 'Syabrubesi',
      altitudeKey: 'langtang',
      weatherKey: 'langtang',
      status: PublicationStatus.PUBLISHED,
      region: { id: 'reg-1', name: 'Langtang Region', slug: 'langtang-region-treks' },
      featuredImage: null,
      itineraries: [{ dayNumber: 1, title: 'Drive to Syabrubesi', description: 'Scenic mountain drive.' }],
      highlights: [{ content: 'Kyanjin Ri: Panoramic Langtang Lirung views' }],
      inclusions: [{ content: 'Licensed Sherpa guide' }],
      exclusions: [{ content: 'International airfare' }],
      galleryImages: [],
      packageDestinations: [],
      faqs: [{ question: 'Do I need permits?', answer: 'Yes, Langtang National Park permit.', category: 'permits', status: 'PUBLISHED' }],
      sectionsData: {
        hero: { regionPill: 'Langtang Region • Classic Valley Trek' },
        practicalDetails: {
          heading: 'Read before you book',
          topics: [{ id: 'permits', title: 'Permits', content: 'Bring <strong>passport</strong> photos.' }],
        },
      },
    });

    mockPrisma.tourPackage.findFirst.mockResolvedValue({
      id: tourId,
      title: 'Kathmandu Cultural Heritage Tour',
      slug: 'kathmandu-cultural-heritage-tour',
      category: 'CULTURAL',
      shortDescription: 'Explore 7 UNESCO monuments in Kathmandu Valley.',
      fullDescription: 'Guided heritage sightseeing across Kathmandu, Patan, and Bhaktapur.',
      durationDays: 4,
      durationLabel: '4 Days / 3 Nights',
      priceAmount: '399.00',
      currency: 'USD',
      difficulty: 'EASY',
      maxAltitudeM: 1420,
      bestSeason: 'Year-Round',
      groupSize: '1-12',
      accommodation: 'Boutique Hotel',
      transportation: 'Private AC Vehicle',
      meals: 'Breakfast',
      status: PublicationStatus.DRAFT,
      region: null,
      featuredImage: null,
      itineraries: [
        {
          dayNumber: 1,
          title: 'Arrival in Kathmandu',
          description: 'Airport transfer and welcome.',
          maxAltitudeM: 1400,
          walkingHours: 'Private transfer',
          accommodation: 'Boutique 3–4 Star Hotel',
          meals: 'Welcome Dinner',
        },
      ],
      highlights: [{ content: 'UNESCO Sites: Visit Pashupatinath and Boudhanath' }],
      inclusions: [{ content: 'Private AC vehicle' }],
      exclusions: [{ content: 'Monument entrance fees' }],
      galleryImages: [],
      sectionsData: {
        itinerary: {
          dayExtras: {
            '1': {
              overnight: 'Kathmandu',
              routeHighlight: 'Airport pickup & heritage briefing',
              photos: [{ src: 'images/shared-guest-photos/airport-group-welcome-02.jpg', alt: 'Kathmandu welcome' }],
            },
          },
        },
        bookingDates: {
          privateDatesEnabled: true,
          privateNote: 'Available daily as a private tour.',
          departures: [
            {
              startDate: '2027-02-14',
              endDate: '2027-02-17',
              status: 'GUARANTEED',
              spotsLeft: '8 spots left',
              price: '$399',
            },
          ],
        },
        packingList: {
          heading: 'Packing List for Kathmandu Cultural Heritage Tour',
          bottomNote: 'Store extra bags free of charge at our Kathmandu office.',
          categories: [
            {
              category: 'Documents & Essentials',
              items: ['Passport: 6+ months validity', 'Travel insurance copy'],
            },
          ],
        },
        practicalDetails: {
          heading: 'Read before you book: Kathmandu Cultural Heritage Tour',
          intro: 'Practical details on hotels, dining, and transport.',
          topics: [
            {
              id: 'hotels',
              title: 'Hotels & Comfort Standards',
              content: 'You stay in a boutique 3–4 star hotel in Kathmandu.\n\nPrivate bathrooms and Wi-Fi included.',
            },
          ],
        },
      },
    });

    mockPrisma.blogPost.findFirst.mockResolvedValue({
      id: blogId,
      title: 'Everest Packing Guide',
      slug: 'everest-packing-guide',
      excerpt: 'Essential gear checklist for high-altitude Everest treks.',
      contentHtmlSanitized: '<p>Pack layered merino wool.</p><script>alert(1)</script>',
      readingTimeMin: 6,
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-03-01T00:00:00Z'),
      createdAt: new Date('2026-03-01T00:00:00Z'),
      updatedAt: new Date('2026-03-02T00:00:00Z'),
      author: { id: 'u1', fullName: 'Pemba Sherpa', avatarUrl: null },
      category: { id: 'c1', name: 'Gear & Packing', slug: 'gear-and-packing' },
      featuredImage: null,
      postTags: [{ blogTag: { id: 't1', name: 'Everest', slug: 'everest' } }],
      galleryImages: [],
      relatedPosts: [],
    });

    mockPrisma.page.findFirst.mockResolvedValue({
      id: pageId,
      title: 'About Namaste Hiking Trek',
      slug: 'about-us',
      templateKey: 'standard',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Local Himalayan Experts',
          subheading: 'Guided safely from Kathmandu since 2012.',
          contentJson: { badge: 'Licensed Agency', ctaText: 'Contact Us', ctaUrl: '/contact.html' },
          sortOrder: 0,
          isVisible: true,
        },
        {
          sectionKey: 'values',
          blockType: 'feature_grid',
          heading: 'Why Travel With Us',
          subheading: null,
          contentJson: { items: [{ title: 'Safety First', description: 'Certified Sherpa leaders <script>bad()</script>' }] },
          sortOrder: 1,
          isVisible: true,
        },
        {
          sectionKey: 'faqs',
          blockType: 'faq_list',
          heading: 'Common Questions',
          subheading: null,
          contentJson: { items: [{ question: 'Are your guides licensed?', answer: 'Yes, 100% NATHM licensed.' }] },
          sortOrder: 2,
          isVisible: true,
        },
      ],
    });

    mockPrisma.region.findFirst.mockResolvedValue({
      id: regionId,
      name: 'Everest Region',
      slug: 'everest-region-treks',
      shortDescription: 'Explore the Everest Khumbu region.',
      status: PublicationStatus.PUBLISHED,
      featuredImage: null,
      destinations: [],
      trekkingPackages: [],
      tourPackages: [],
      sectionsData: {
        hero: {
          title: 'Everest Region Treks',
          description: 'Classic Khumbu journeys.',
          primaryCtaLabel: 'Explore Everest Treks ↓',
          primaryCtaHref: '#best-treks',
          secondaryCtaLabel: 'Plan Your Everest Trek',
        },
        bestTreks: {
          visible: true,
          heading: 'Best Treks in the Everest Region',
          subtitle: 'Guided by local Sherpa experts.',
          cards: [
            {
              title: 'Everest Base Camp Trek',
              url: 'treks/everest-base-camp-trek',
              imageSrc: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
              imageAlt: 'Everest Base Camp Trek',
              durationLabel: '16 Days',
              subregionLabel: 'Everest Region',
              ratingText: '5.0 · 142 reviews',
              priceLabel: 'Starting from',
              priceText: '$1,345',
              maxAltitude: '5,545 m',
              difficultyLabel: 'Moderate',
              tags: ['HIMALAYAN TREK', 'EVEREST REGION'],
              summary: 'Classic journey to EBC.',
              ctaLabel: 'Inquire Now',
              trustNote: '✓ Licensed Local Operator',
              itineraryLinkLabel: 'View Itinerary →',
            },
          ],
        },
        comparison: {
          visible: true,
          heading: 'Compare Everest Region Treks',
          columns: { trek: 'Trek Route', experience: 'Style', challenge: 'Grade', highlights: 'Key Sights' },
          rows: [
            {
              trekName: 'Everest Base Camp',
              icon: 'mountain',
              experience: 'Classic',
              challengeLevel: 2,
              challengeLabel: 'Moderate to challenging',
              highlights: 'EBC, Kala Patthar',
            },
          ],
        },
        faq: {
          visible: true,
          heading: 'Frequently Asked Questions',
          items: [{ question: 'What permits are required?', answer: 'Sagarmatha + Khumbu permits.' }],
          plannerTitle: 'Ready to Plan Your Everest Trek?',
          plannerDescription: 'Talk to our Khumbu team.',
          plannerCtaLabel: 'Talk to a Trek Specialist →',
        },
      },
    });
  });

  it('renders complete static HTML for a trekking package without unresolved tokens', async () => {
    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'trek', entityId: trekId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.relativePath).toBe('treks/langtang-valley-trek.html');
    expect(res.body.data.writtenToDisk).toBe(false);
    expect(res.body.data.html).toContain('<!DOCTYPE html>');
    expect(res.body.data.html).toContain('Langtang Valley Trek &lt;Test&gt;');
    expect(res.body.data.html).toContain('index, follow');
    expect(res.body.data.html).not.toMatch(/\{\{[A-Z0-9_]+\}\}/);
  });

  it('renders static HTML for a draft tour package with noindex robots tag', async () => {
    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'tour', entityId: tourId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('tour/kathmandu-cultural-heritage-tour.html');
    expect(res.body.data.html).toContain('noindex, nofollow');
    expect(res.body.data.html).toContain('Kathmandu Cultural Heritage Tour');
    expect(res.body.data.html).toContain('class="guides-bulk-toggle-btn"');
    expect(res.body.data.html).toContain('Kathmandu – <span data-altitude-m="1,400">1,400 m</span> / 4,593 ft – Private transfer');
    expect(res.body.data.html).toContain('class="itinerary-metrics-list"');
    expect(res.body.data.html).toContain('class="itinerary-meta-box"');
    expect(res.body.data.html).toContain('Meals: Welcome Dinner');
    expect(res.body.data.html).toContain('Overnight: Kathmandu (1,400 m)');
    expect(res.body.data.html).toContain('class="itinerary-description"');
    expect(res.body.data.html).toContain('class="itinerary-photos-grid"');
    expect(res.body.data.html).toContain('class="itinerary-photo-wrapper"');
    expect(res.body.data.html).not.toContain('itinerary-day-photos');
    expect(res.body.data.html).toContain('class="custom-trip-cta-left"');
    expect(res.body.data.html).toContain('class="custom-trip-cta-title"');
    expect(res.body.data.html).toContain('class="custom-trip-cta-subtitle"');
    expect(res.body.data.html).toContain('class="custom-trip-cta-right"');
    expect(res.body.data.html).toContain('class="cta-dotted-arc"');
    expect(res.body.data.html).toContain('class="btn-plan-trip-cyan open-inquiry-modal-btn"');
    expect(res.body.data.html).toContain('class="dates-mode-toggle"');
    expect(res.body.data.html).toContain('id="dates-group-view"');
    expect(res.body.data.html).toContain('id="dates-private-view"');
    expect(res.body.data.html).toContain('class="departure-date-badge"');
    expect(res.body.data.html).toContain('Feb 14 – Feb 17, 2027 (4 Days)');
    expect(res.body.data.html).toContain('id="dual-calendar-mount" class="dual-calendar-mount" data-duration="4"');
    expect(res.body.data.html).toContain('class="btn-book-now open-inquiry-btn"');
    expect(res.body.data.html).not.toContain('Departure Dates</div>');
    expect(res.body.data.html).toContain('class="gear-checklist-container"');
    expect(res.body.data.html).toContain('Printable PDF');
    expect(res.body.data.html).toContain('<span class="gear-checked-count">0</span> / <span class="gear-total-count">2</span>');
    expect(res.body.data.html).toContain('<strong>Passport:</strong> 6+ months validity');
    expect(res.body.data.html).toContain('Luggage &amp; Comfort Note:');
    expect(res.body.data.html).not.toContain('(Total items:');
    expect(res.body.data.html).toContain('class="details-progress-wrapper"');
    expect(res.body.data.html).toContain('0/1 read');
    expect(res.body.data.html).toContain('class="detail-accordion-content-inner"');
    expect(res.body.data.html).not.toContain('detail-accordion-inner');
    expect(res.body.data.html).toContain('class="review-tabs-container"');
    expect(res.body.data.html).toContain('class="review-tab-btn active" data-target="reviews-platform-pane"');
    expect(res.body.data.html).toContain('id="reviews-platform-pane" class="review-pane-content active"');
    expect(res.body.data.html).toContain('id="reviews-customer-pane" class="review-pane-content" style="display: none;"');
    expect(res.body.data.html).toContain('id="reviews-video-pane" class="review-pane-content" style="display: none;"');
    expect(res.body.data.html.indexOf('data-target="reviews-platform-pane"')).toBeLessThan(
      res.body.data.html.indexOf('data-target="reviews-customer-pane"')
    );
    expect(res.body.data.html.indexOf('data-target="reviews-customer-pane"')).toBeLessThan(
      res.body.data.html.indexOf('data-target="reviews-video-pane"')
    );
    expect(res.body.data.html).toContain('class="platform-sub-tabs"');
    expect(res.body.data.html).toContain('class="platform-summary-card"');
    expect(res.body.data.html).toContain('id="video-review-modal"');
    expect(res.body.data.html).toContain('aria-label="Call Us"');
    expect(res.body.data.html).toContain('href="tel:+9779849009919"');
    expect(res.body.data.html).toContain('aria-label="WhatsApp Us"');
    expect(res.body.data.html).toContain('width: 44px; height: 44px; border-radius: 50%; background: #25D366;');
    expect(res.body.data.html).not.toMatch(/\{\{[A-Z0-9_]+\}\}/);
  });

  it('renders sanitized editorial blog HTML with BlogPosting, TOC, and FAQPage JSON-LD', async () => {
    // 1. Legacy plain-HTML blog still renders cleanly inside the editorial template with XSS stripped
    const legacyRes = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'blog', entityId: blogId, writeToDisk: false });

    expect(legacyRes.status).toBe(200);
    expect(legacyRes.body.data.relativePath).toBe('blog/everest-packing-guide.html');
    expect(legacyRes.body.data.html).toContain('class="blog-post"');
    expect(legacyRes.body.data.html).toContain('css/blog-post.css');
    expect(legacyRes.body.data.html).toContain('js/blog-post.js');
    expect(legacyRes.body.data.html).toContain('<p>Pack layered merino wool.</p>');
    expect(legacyRes.body.data.html).not.toContain('<script>alert(1)</script>');
    expect(legacyRes.body.data.html).toContain('"@type": "BlogPosting"');
    expect(legacyRes.body.data.html).toContain('"@type": "BreadcrumbList"');

    // 2. Structured v2 editorial blog renders Key Takeaways, TOC, tables, verify box, author card, sidebar CTA, related guides & FAQPage schema
    mockPrisma.blogPost.findFirst.mockResolvedValueOnce({
      id: blogId,
      title: 'Everest vs Annapurna Guide',
      slug: 'everest-vs-annapurna-guide',
      excerpt: 'Side-by-side comparison of Nepal’s two iconic treks.',
      contentHtmlSanitized: '<p>Fallback</p>',
      contentJson: {
        schemaVersion: 2,
        editorMode: 'editorial',
        lead: 'Choose Everest Base Camp for Sherpa valleys or Annapurna Circuit for pass variety.',
        intro: ['Compare altitude profiles and daily effort before booking.'],
        coverImageUrl: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
        coverAlt: 'Trekkers beneath Himalayan snow peaks',
        updatedDate: '24 December 2026',
        isoDate: '2026-12-24',
        author: {
          name: 'Lal Gurung',
          shortName: 'Lal',
          role: 'Founder & Head of Trekking Operations',
          badge: 'NATHM Licensed Guide',
          credentials: ['20+ Years Experience', '100+ Everest Treks'],
          avatar: 'images/team/lal-gurung.avif',
          profileUrl: '../team/lal-gurung',
          bio: 'Seasoned Himalayan trekking founder.',
        },
        keyTakeaways: {
          enabled: true,
          title: 'Key Takeaways',
          items: ['<strong>EBC:</strong> 5 nights above 4,000 m.'],
        },
        sections: [
          {
            id: 'at-a-glance',
            title: 'At a glance comparison',
            tocTitle: 'At a glance',
            blocks: [
              {
                type: 'table',
                headers: ['Metric', 'EBC', 'Annapurna'],
                rows: [['Max point', '5,545 m', '5,416 m']],
              },
              {
                type: 'verify',
                variant: 'info',
                heading: 'Acclimatization Check',
                paragraphs: ['Ascend gradually.<script>evil()</script>'],
              },
            ],
          },
          {
            id: 'faq',
            title: 'Frequently asked questions',
            tocTitle: 'FAQs',
            blocks: [
              {
                type: 'faq',
                items: [
                  {
                    question: 'Can you see Everest from Annapurna?',
                    answerHtml: 'No, Everest lies far to the east.',
                    answerText: 'No, Everest lies far to the east.',
                  },
                ],
              },
            ],
          },
        ],
        sidebarCta: {
          enabled: true,
          badge: 'Ask a Local Guide',
          heading: 'Need Help Planning?',
          description: 'Talk to our Kathmandu guides.',
          bullets: ['Honest route advice'],
          buttonLabel: 'Get Free Advice →',
          buttonHref: '../contact',
          trustNote: 'Licensed team',
        },
        relatedGuides: [
          {
            category: 'Gear & Packing',
            title: 'Equipment Checklist',
            description: 'Essential trekking gear.',
            image: 'images/treks/everest-base-camp/everest-base-camp-mountain-trail-view-12.jpg',
            alt: 'Trail view',
            href: '../equipment-checklist',
          },
        ],
      },
      readingTimeMin: 12,
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-12-24T00:00:00Z'),
      createdAt: new Date('2026-12-24T00:00:00Z'),
      updatedAt: new Date('2026-12-24T00:00:00Z'),
      author: { id: 'u1', fullName: 'Lal Gurung', avatarUrl: null },
      category: { id: 'c1', name: 'Route Comparison', slug: 'route-comparison' },
      featuredImage: null,
      postTags: [],
      galleryImages: [],
      relatedPosts: [],
    });

    const editorialRes = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'blog', entityId: blogId, writeToDisk: false });

    expect(editorialRes.status).toBe(200);
    expect(editorialRes.body.data.html).not.toContain('class="bp-article-head"');
    expect(editorialRes.body.data.html).toContain('class="bp-article-body"');
    const bodyIdx = editorialRes.body.data.html.indexOf('class="bp-article-body"');
    const tldrIdx = editorialRes.body.data.html.indexOf('class="bp-tldr"');
    expect(tldrIdx).toBeGreaterThan(bodyIdx);
    expect(editorialRes.body.data.html).toContain('class="bp-tldr"');
    expect(editorialRes.body.data.html).toContain('class="bp-toc-link"');
    expect(editorialRes.body.data.html).toContain('class="bp-table"');
    expect(editorialRes.body.data.html).toContain('class="bp-verify"');
    expect(editorialRes.body.data.html).toContain('class="bp-author-card"');
    expect(editorialRes.body.data.html).toContain('NATHM Licensed Guide');
    expect(editorialRes.body.data.html).toContain('class="bp-audit-cta"');
    expect(editorialRes.body.data.html).toContain('class="bp-related-section"');
    expect(editorialRes.body.data.html).toContain('"@type": "FAQPage"');
    expect(editorialRes.body.data.html).toContain('Can you see Everest from Annapurna?');
    expect(editorialRes.body.data.html).not.toContain('<script>evil()</script>');

    // Rich-text mode with Intro + Cover + TL;DR directly inside Main Article Body
    mockPrisma.blogPost.findFirst.mockResolvedValueOnce({
      id: blogId,
      title: 'Everest vs Annapurna Rich Body',
      slug: 'everest-vs-annapurna-rich-body',
      excerpt: 'Short comparison summary.',
      contentHtmlSanitized: [
        '<figure class="bp-cover"><img src="https://www.namastehikingtrek.com/images/hero-himalayas.jpg" alt="Himalayan peaks" /></figure>',
        '<p>Opening intro paragraph inside main body.</p>',
        '<section class="bp-tldr" id="key-takeaways" aria-labelledby="key-takeaways-heading"><h2 class="bp-tldr-title" id="key-takeaways-heading">Key Takeaways</h2><ul class="bp-tldr-list"><li><strong>EBC:</strong> Classic Khumbu route.</li></ul></section>',
        '<h2>Route Comparison</h2><p>Detailed trail notes.</p>',
      ].join('\n'),
      contentJson: {
        schemaVersion: 2,
        editorMode: 'richtext',
        lead: 'Hero lead text.',
        intro: [],
        coverImageUrl: 'images/hero-himalayas.jpg',
        coverAlt: 'Himalayan peaks',
        keyTakeaways: { enabled: false, title: 'Key Takeaways', items: [] },
        sections: [],
      },
      readingTimeMin: 6,
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-12-24T00:00:00Z'),
      createdAt: new Date('2026-12-24T00:00:00Z'),
      updatedAt: new Date('2026-12-24T00:00:00Z'),
      author: { id: 'u1', fullName: 'Lal Gurung', avatarUrl: null },
      category: { id: 'c1', name: 'Route Comparison', slug: 'route-comparison' },
      featuredImage: null,
      postTags: [],
      galleryImages: [],
      relatedPosts: [],
    });

    const richBodyRes = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'blog', entityId: blogId, writeToDisk: false });

    expect(richBodyRes.status).toBe(200);
    const richHtmlOut: string = richBodyRes.body.data.html;
    expect(richHtmlOut).not.toContain('class="bp-article-head"');
    expect((richHtmlOut.match(/class="bp-cover"/g) || []).length).toBe(1);
    expect((richHtmlOut.match(/class="bp-tldr"/g) || []).length).toBe(1);
    expect(richHtmlOut).toContain('class="bp-tldr-check"');
    expect(richHtmlOut).toContain('Route Comparison');
    expect(richHtmlOut).not.toContain('href="#key-takeaways-heading"');
  });

  it('renders structured static page blocks safely with XSS escaping', async () => {
    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('about-us.html');
    expect(res.body.data.html).toContain('Local Himalayan Experts');
    expect(res.body.data.html).not.toContain('<script>bad()</script>');
    expect(res.body.data.html).not.toContain('bad()');
    expect(res.body.data.html).toContain('"@type": "FAQPage"');
    expect(res.body.data.html).toContain('js/faq-accordion.js');
  });

  it('renders homepage hero_banner (home_showcase) matching index.html hero layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-hero',
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Best Trekking Agency in Nepal: Authentic Himalayan Treks & Expeditions',
          subheading: 'Official licensed local agency in Nepal.',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            heroStyle: 'home_showcase',
            pillHighlight: 'Best Trekking Agency in Nepal:',
            headlineRest: 'Authentic Himalayan Treks & Expeditions',
            extraSubheading: 'Founded by veteran Himalayan mountaineers.',
            learnMoreLabel: 'Learn more',
            imageUrl: 'images/hero-clip1-frame0.webp',
            ctaLabel: 'Book Your Trek',
            ctaUrl: '/custom-plan',
            ctaOpensInquiryModal: true,
            reviewBadge: {
              visible: true,
              platformLabel: 'Reviews',
              ratingPrefix: 'Excellent',
              ratingScore: '5.0',
              ratingSuffix: 'out of 5',
              starCount: 5,
            },
            videoThumb: {
              visible: true,
              imageUrl: 'images/hero-clip1-frame0.webp',
              opensInquiryModal: true,
            },
            proofBar: {
              visible: true,
              text: 'Trusted by 1,200+ Trekkers • 100% Success',
              avatars: [{ url: 'images/team-1.jpg', alt: 'Trekker' }],
            },
            tickerItems: [
              { label: '100% High Altitude Safety Guarantee', tooltip: 'Daily oximeter check' },
              { label: 'Licensed Local Sherpa Guides', tooltip: 'IFMGA certified' },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('index.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="hero-container-light"');
    expect(htmlOut).toContain('class="google-review-badge-light"');
    expect(htmlOut).toContain('class="hero-pill-highlight"');
    expect(htmlOut).toContain('id="hero-extra-text"');
    expect(htmlOut).toContain('class="proof-cta-pill"');
    expect(htmlOut).toContain('class="hero-ticker-track"');
    expect(htmlOut).toContain('100% High Altitude Safety Guarantee');
    expect(htmlOut).toContain('js/hero-video.js');
    expect(htmlOut).toContain('js/hero-expand.js');
  });

  it('renders homepage regions showcase (home_regions_showcase) matching index.html #regions layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-regions',
          sectionKey: 'regions',
          blockType: 'feature_grid',
          heading: 'Explore Nepal by Trekking Region',
          subheading: 'Each region offers unique cultural landscapes, high-altitude mountain ranges, and sacred lakes.',
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_regions_showcase',
            row1Direction: 'left',
            row2Direction: 'right',
            bottomCtaLabel: 'Explore All 12 Trekking Regions →',
            bottomCtaUrl: 'trekking-regions-nepal',
            row1Cards: [
              {
                id: 'everest-khumbu',
                title: 'Everest (Khumbu) Region',
                subregion: 'Solukhumbu District, Nepal',
                badge: 'KHUMBU VALLEY',
                imageUrl: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
                tags: ['CLASSIC', 'HIGH ALTITUDE', 'SHERPA CULTURE'],
                maxAltitude: '5545 m',
                packageCount: '14 Packages',
                summary: 'Home to Mt. Everest and Sherpa heritage.',
                hoverHint: 'Explore Everest Region →',
                ctaLabel: 'Explore Region →',
                href: 'everest-region-treks',
              },
            ],
            row2Cards: [
              {
                id: 'upper-mustang',
                title: 'Upper Mustang Kingdom',
                subregion: 'Mustang District, Nepal',
                badge: 'FORBIDDEN KINGDOM',
                imageUrl: 'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
                tags: ['DESERT', 'PALACE'],
                maxAltitude: '3840 m',
                packageCount: '7 Packages',
                summary: 'Walled city of Lo Manthang.',
                hoverHint: 'Explore Mustang Region →',
                ctaLabel: 'Explore Region →',
                href: 'mustang-region-treks',
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="regions"');
    expect(htmlOut).toContain('class="dest-ticker-track-left"');
    expect(htmlOut).toContain('class="dest-ticker-track-right"');
    expect(htmlOut).toContain('class="dest-package-card"');
    expect(htmlOut).toContain('KHUMBU VALLEY');
    expect(htmlOut).toContain('FORBIDDEN KINGDOM');
    expect(htmlOut).toContain('class="dest-img-hover-overlay"');
    expect(htmlOut).toContain('5545 m');
    expect(htmlOut).toContain('Explore All 12 Trekking Regions →');
  });

  it('renders homepage peak climbing showcase (home_peak_climbing_showcase) matching index.html #peak-climbing layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-peaks',
          sectionKey: 'peak-climbing',
          blockType: 'feature_grid',
          heading: 'Nepal Peak Climbing & Himalayan Expeditions',
          subheading: 'Experience high-altitude mountaineering summits with licensed IFMGA Sherpa guides.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_peak_climbing_showcase',
            headingPrefix: 'Nepal',
            headingHighlight: 'Peak Climbing',
            headingSuffix: '& Himalayan Expeditions',
            showCarouselArrows: true,
            showCarouselDots: true,
            bottomCtaLabel: 'View All Peak Climbing Expeditions →',
            bottomCtaUrl: 'peak-climbing-nepal',
            cards: [
              {
                id: 'island-peak-climbing',
                title: 'Island Peak Climbing',
                subregion: 'Solukhumbu, Everest Region',
                duration: '20 Days',
                imageUrl: 'images/treks/everest-base-camp/everest-base-camp-island-peak-view-dingboche-32.jpg',
                ratingText: '5.0 · 58 reviews',
                starCount: 5,
                priceLabel: 'Starting from',
                priceValue: '$2,420',
                ctaLabel: 'Inquire Now',
                inquiryTitle: 'Island Peak Climbing',
                href: 'peak-climbing-nepal',
                itineraryLinkLabel: 'Explore Peak Climbing →',
                maxAltitude: '6189 m',
                difficulty: 'Challenging',
                tags: ['6,189m SUMMIT', 'EVEREST REGION', 'IFMGA GUIDE'],
                summary: 'Iconic trekking peak in Solukhumbu with full high camp support.',
                highlights: ['IFMGA Lead Sherpa Guide', 'Fixed Ropes & Gear Included'],
                trustNote: '✓ 100% Summit Success Rate',
              },
              {
                id: 'mera-peak-climbing',
                title: 'Mera Peak Climbing',
                subregion: 'Hinku Valley, Everest Region',
                duration: '18 Days',
                imageUrl: 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg',
                ratingText: '5.0 · 74 reviews',
                starCount: 5,
                priceLabel: 'Starting from',
                priceValue: '$2,280',
                ctaLabel: 'Inquire Now',
                inquiryTitle: 'Mera Peak Climbing',
                href: 'treks/mera-peak-climbing',
                itineraryLinkLabel: 'View Itinerary →',
                maxAltitude: '6476 m',
                difficulty: 'Strenuous',
                tags: ['6,476m SUMMIT', 'HIGHEST PEAK'],
                summary: 'Highest trekking peak in Nepal with 360-degree views.',
                highlights: ['Acclimatization Schedule'],
                trustNote: '✓ IFMGA Master Guide',
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="peak-climbing"');
    expect(htmlOut).toContain('class="peak-climbing-section section-padding"');
    expect(htmlOut).toContain('<span class="badge-emerald-highlight">Peak Climbing</span>');
    expect(htmlOut).toContain('id="peak-carousel-container"');
    expect(htmlOut).toContain('id="peak-prev-btn"');
    expect(htmlOut).toContain('id="peak-next-btn"');
    expect(htmlOut).toContain('class="trip-card peak-package-card"');
    expect(htmlOut).toContain('Island Peak Climbing');
    expect(htmlOut).toContain('6,189m SUMMIT');
    expect(htmlOut).toContain('IFMGA Lead Sherpa Guide');
    expect(htmlOut).toContain('$2,420');
    expect(htmlOut).toContain('class="peak-carousel-dots"');
    expect(htmlOut).toContain('View All Peak Climbing Expeditions →');
    expect(htmlOut).toContain('js/trip-card.js');
    expect(htmlOut).toContain('js/peak-climbing-carousel.js');
  });

  it('renders homepage activity-packages showcase (home_activity_packages) matching index.html layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-activity',
          sectionKey: 'activity-packages',
          blockType: 'feature_grid',
          heading: 'Nepal Trekking Packages & Himalayan Adventures',
          subheading: 'Choose from our curated Himalayan trekking, peak climbing, cultural tours, day hikes, and helicopter activities.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_activity_packages',
            headingLead: 'Nepal Trekking Packages &',
            headingHighlight: 'Himalayan Adventures',
            showProgressDots: true,
            categories: [
              {
                key: 'trekking',
                label: 'Himalayan Trekking',
                icon: 'mountain',
                packages: [
                  {
                    id: 'ebc-trek',
                    name: 'Everest Base Camp Trek',
                    region: 'Khumbu Region, Nepal',
                    duration: '16 Days',
                    price: '$1,345',
                    reviews: 142,
                    rating: '5.0',
                    altitude: '5545 m',
                    difficulty: 'challenging',
                    tags: ['CLASSIC', 'HIGH ALTITUDE', 'TEAHOUSE'],
                    summary: 'Trek to the foot of Mt. Everest through Sherpa villages.',
                    imageUrl: 'images/treks/everest-base-camp/everest-base-camp-trekkers-team-circle-02.jpg',
                    url: 'treks/everest-base-camp-trek',
                    badge: 'Licensed Local Operator',
                    ctaLabel: 'Inquire Now',
                    detailsLinkLabel: 'View Details →',
                  },
                ],
              },
              {
                key: 'climbing',
                label: 'Peak Climbing',
                icon: 'flag',
                packages: [],
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="activity-packages"');
    expect(htmlOut).toContain('class="activity-packages-section"');
    expect(htmlOut).toContain('class="highlight-emerald"');
    expect(htmlOut).toContain('class="act-category-sidebar"');
    expect(htmlOut).toContain('data-act-cat="trekking"');
    expect(htmlOut).toContain('data-act-cat="climbing"');
    expect(htmlOut).toContain('id="act-packages-grid"');
    expect(htmlOut).toContain('class="trip-card act-trip-card"');
    expect(htmlOut).toContain('class="trip-card-drawer"');
    expect(htmlOut).toContain('Everest Base Camp Trek');
    expect(htmlOut).toContain('$1,345');
    expect(htmlOut).toContain('5545 m');
    expect(htmlOut).toContain('class="act-progress-bar-wrapper"');
    expect(htmlOut).toMatch(/js\/activity-packages\.js\?v=\d+/);
  });

  it('renders homepage how-it-works showcase (home_how_it_works) matching index.html #how-it-works layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-hiw',
          sectionKey: 'how-it-works',
          blockType: 'timeline_steps',
          heading: 'How does Namaste Hiking Trek Work?',
          subheading: 'Booking your Himalayan adventure is seamless and transparent.',
          sortOrder: 6,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_how_it_works',
            eyebrow: '',
            titlePrefix: 'How does',
            titleHighlight: 'Namaste Hiking Trek',
            titleSuffix: 'Work?',
            ctaLabel: 'Learn More →',
            ctaUrl: 'custom-plan',
            backgroundImageUrl: 'images/himalayan-bg.jpg',
            videoPreview: {
              visible: true,
              imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80',
              imageAlt: 'How Booking Works Video Preview',
              tooltip: 'Watch How Booking Works',
              opensInquiryModal: true,
              actionUrl: '',
            },
            steps: [
              {
                id: 'step-1',
                badge: 'Step 01',
                marker: 'Step 01',
                icon: 'compass',
                title: 'Choose Your Trail',
                description: 'Browse by region, difficulty level, or altitude profile.',
              },
              {
                id: 'step-2',
                badge: 'Step 02',
                marker: 'Step 02',
                icon: 'sliders',
                title: 'Customize Package',
                description: 'Select group size, private guides, or upgraded accommodations.',
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="how-it-works"');
    expect(htmlOut).toContain('class="how-it-works-section"');
    expect(htmlOut).toContain('class="badge-emerald-highlight">Namaste Hiking Trek</span>');
    expect(htmlOut).toContain('class="how-works-link"');
    expect(htmlOut).toContain('class="how-works-video-wrapper open-inquiry-btn"');
    expect(htmlOut).toContain('class="how-works-cards-grid grid-5"');
    expect(htmlOut).toContain('class="how-step-card" data-step="1"');
    expect(htmlOut).toContain('Choose Your Trail');
    expect(htmlOut).toContain('Step 02');
    expect(htmlOut).toContain('class="how-works-bottom-bar"');
    expect(htmlOut).toContain('js/how-it-works-carousel.js?v=2');
  });

  it('renders homepage tour-packages carousel (home_tour_packages_showcase) matching index.html #tour-packages layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-tours',
          sectionKey: 'tour-packages',
          blockType: 'feature_grid',
          heading: 'Best Tour Packages in Nepal',
          subheading: 'Explore Nepal culture, temples, wildlife, and scenic landscapes.',
          sortOrder: 6,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_tour_packages_showcase',
            headingPrefix: 'Best',
            headingHighlight: 'Tour Packages',
            headingSuffix: 'in Nepal',
            showCarouselArrows: true,
            showPaginationDots: true,
            bottomCtaLabel: 'Explore All Nepal Tour Packages →',
            bottomCtaUrl: 'nepal-tour-packages',
            cards: [
              {
                id: 'kathmandu-valley-heritage-tour',
                title: 'Kathmandu Valley Heritage Tour',
                subregion: 'Kathmandu, Patan & Bhaktapur',
                duration: '5 Days',
                imageUrl: 'images/tours/kathmandu-cultural-heritage-tour/boudhanath-stupa-golden-hour.jpg',
                imageAlt: 'Kathmandu Valley Heritage Tour',
                ratingScore: 5,
                ratingText: '5.0 · 92 reviews',
                priceLabel: 'Starting from',
                priceValue: '$450',
                ctaLabel: 'Inquire Now',
                detailsTriggerLabel: 'Trip highlights & details',
                tags: ['UNESCO SITES', 'CULTURAL TOUR'],
                location: 'Kathmandu Valley',
                level: 'Easy',
                summary: 'Explore seven UNESCO World Heritage Sites.',
                highlights: ['7 UNESCO Heritage Sites', 'Expert Cultural Guide'],
                trustNote: '✓ Best Seller Tour',
                itineraryLinkLabel: 'View Tour Itinerary →',
                href: 'tour/kathmandu-cultural-heritage-tour',
              },
              {
                id: 'chitwan-jungle-safari',
                title: 'Chitwan Jungle Safari',
                subregion: 'Chitwan National Park, Terai',
                duration: '4 Days',
                imageUrl: 'images/hero-himalayas.jpg',
                imageAlt: 'Chitwan Jungle Safari',
                ratingScore: 5,
                ratingText: '5.0 · 68 reviews',
                priceLabel: 'Starting from',
                priceValue: '$350',
                ctaLabel: 'Inquire Now',
                detailsTriggerLabel: 'Trip highlights & details',
                tags: ['WILDLIFE SAFARI'],
                location: 'Chitwan, Terai',
                level: 'Easy',
                summary: 'Spot one-horned rhinoceros in Chitwan.',
                highlights: ['Jeep Safari', 'Tharu Cultural Show'],
                trustNote: '✓ Top Wildlife Experience',
                itineraryLinkLabel: 'View Tour Itinerary →',
                href: 'tour/chitwan-national-park-safari',
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="tour-packages"');
    expect(htmlOut).toContain('class="badge-emerald-highlight">Tour Packages</span>');
    expect(htmlOut).toContain('id="tour-prev-btn"');
    expect(htmlOut).toContain('id="tour-carousel-container"');
    expect(htmlOut).toContain('id="tour-next-btn"');
    expect(htmlOut).toContain('class="trip-card peak-package-card"');
    expect(htmlOut).toContain('Kathmandu Valley Heritage Tour');
    expect(htmlOut).toContain('UNESCO SITES');
    expect(htmlOut).toContain('7 UNESCO Heritage Sites');
    expect(htmlOut).toContain('✓ Best Seller Tour');
    expect(htmlOut).toContain('class="tour-carousel-dots"');
    expect(htmlOut).toContain('Explore All Nepal Tour Packages →');
    expect(htmlOut).toContain('js/trip-card.js');
    expect(htmlOut).toContain('js/tour-packages-carousel.js?v=2');
  });

  it('renders homepage trusted-partner showcase (home_trusted_partner) matching index.html #trusted-partner layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-tp',
          sectionKey: 'trusted-partner',
          blockType: 'feature_grid',
          heading: 'Your Trusted Partner for Himalayan Treks & Tours',
          subheading: null,
          sortOrder: 7,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_trusted_partner',
            imageUrl: 'images/treks/everest-base-camp/everest-base-camp-trekkers-team-circle-02.jpg',
            imageAlt: 'Namaste Hiking Trek group on the Everest Base Camp trail',
            imageFocalPosition: 'center 35%',
            showVideoPill: true,
            videoPillLabel: 'What our travelers say',
            videoPillTargetMode: 'reviews_video_tab',
            videoPillUrl: '#reviews-section',
            paragraphs: [
              '**Namaste Hiking Trek** is founded by **Lal Gurung** <script>xss()</script>.',
              'Every expedition upholds fair porter wages and transparent local pricing.',
            ],
            showReadMoreToggle: true,
            readMoreLabel: 'Read more',
            readLessLabel: 'Read less',
            aboutLinkLabel: 'Read more about us',
            aboutLinkUrl: 'about-us',
            badges: [
              {
                id: 'tripadvisor',
                icon: 'tripadvisor_award',
                awardYear: '2025',
                title: 'TripAdvisor Best of the Best',
                description: 'Winner in 2025 & 2024.',
              },
              {
                id: 'eco',
                icon: 'eco_leaf',
                title: 'Licensed & Eco-Responsible',
                description: 'Government-licensed by NTB, TAAN & NMA.',
              },
              {
                id: 'confidence',
                icon: 'confidence_shield',
                title: 'Book with Confidence',
                description: 'Flexible travel dates and 24/7 support.',
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="trusted-partner"');
    expect(htmlOut).toContain('class="trusted-partner-section"');
    expect(htmlOut).toContain('class="trusted-partner-card"');
    expect(htmlOut).toContain('id="trusted-partner-video-cta"');
    expect(htmlOut).toContain('What our travelers say');
    expect(htmlOut).toContain('<strong>Namaste Hiking Trek</strong>');
    expect(htmlOut).toContain('<strong>Lal Gurung</strong>');
    expect(htmlOut).not.toContain('<script>xss()</script>');
    expect(htmlOut).not.toContain('xss()');
    expect(htmlOut).toContain('id="trusted-partner-toggle"');
    expect(htmlOut).toContain('href="about-us"');
    expect(htmlOut).toContain('class="trusted-partner-badges"');
    expect(htmlOut).toContain('TripAdvisor Best of the Best');
    expect(htmlOut).toContain('>2025</text>');
    expect(htmlOut).toContain('Licensed &amp; Eco-Responsible');
    expect(htmlOut).toContain('Book with Confidence');
    expect(htmlOut).toContain('js/trusted-partner.js');
  });

  it('renders Homepage Social Responsibility & CSR gallery matching #social-responsibility layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 'sec-home-csr',
          sectionKey: 'social-responsibility',
          blockType: 'document_gallery',
          heading: 'Social Responsibility & Community',
          subheading:
            'Through the **Namaste Hiking Trek Outreach Fund**, we give back <script>alert(1)</script> across Himalayan communities.',
          isVisible: true,
          sortOrder: 10,
          contentJson: {
            layoutStyle: 'home_social_responsibility',
            impactPillars: [
              { id: 'p1', icon: 'heart', eyebrow: 'EMERGENCY RELIEF', title: 'Rasuwa & Nuwakot Floods' },
              { id: 'p2', icon: 'users', eyebrow: 'EDUCATION', title: 'Students in Chalish, Dhading' },
              { id: 'p3', icon: 'shield', eyebrow: 'COMMUNITY RELIEF', title: 'Earthquake & Ruby Valley' },
            ],
            galleryCards: [
              {
                id: 'c1',
                size: 'tall',
                badge: 'STUDENT SPONSORSHIP',
                title: 'Multi-Year Education Support',
                description: 'Sponsoring rural Himalayan students across academic years.',
                imageUrl: 'images/csr/csr-sponsored-students-pair.webp',
                focalPosition: 'center 15%',
              },
              {
                id: 'c2',
                size: 'wide',
                badge: 'WARMTH FOR LEARNING',
                title: 'Winter Jackets & Community Care',
                description: 'Providing insulated winter fleece jackets.',
                imageUrl: 'images/csr/csr-winter-jackets-team.webp',
                focalPosition: 'center 25%',
              },
            ],
            showCta: true,
            ctaLabel: 'Explore Our 10-Year CSR Record & Timeline',
            ctaUrl: 'csr',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="social-responsibility"');
    expect(htmlOut).toContain('class="trekking-gallery-section"');
    expect(htmlOut).toContain('class="csr-frame-container"');
    expect(htmlOut).toContain('<strong>Namaste Hiking Trek Outreach Fund</strong>');
    expect(htmlOut).not.toContain('<script>alert(1)</script>');
    expect(htmlOut).not.toContain('alert(1)');
    expect(htmlOut).toContain('class="csr-impact-row"');
    expect(htmlOut).toContain('Rasuwa &amp; Nuwakot Floods');
    expect(htmlOut).toContain('Students in Chalish, Dhading');
    expect(htmlOut).toContain('Earthquake &amp; Ruby Valley');
    expect(htmlOut).toContain('grid-template-columns: 1fr 1.6fr;');
    expect(htmlOut).toContain('class="gallery-card card-tall"');
    expect(htmlOut).toContain('class="gallery-card card-wide"');
    expect(htmlOut).toContain('images/csr/csr-sponsored-students-pair.webp');
    expect(htmlOut).toContain('background-position: center 15%');
    expect(htmlOut).toContain('class="btn btn-primary csr-cta-btn"');
    expect(htmlOut).toContain('href="csr"');
    expect(htmlOut).toContain('js/trek-gallery-scroll.js');
  });

  it('renders homepage trust-safety editorial split HTML (home_trust_safety) with photo stats, 8 pillars, and CTA bar', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'trust-safety',
          blockType: 'feature_grid',
          heading: 'Why Choose Namaste Hiking Trek?',
          subheading: 'Authentic local Sherpa expertise and uncompromised safety protocols.',
          isVisible: true,
          sortOrder: 0,
          contentJson: {
            layoutStyle: 'home_trust_safety',
            headingLine1: 'Why Choose',
            headingLine2Prefix: 'Namaste',
            headingHighlight: 'Hiking Trek?',
            photoCard: {
              imageUrl: 'images/namaste-kathmandu-office.jpg',
              imageAlt: 'Kathmandu Office',
              cornerHref: 'why-us',
              cornerAriaLabel: 'Discover why trekkers choose us',
              stats: [
                { value: '20+', label: 'Years of Himalayan guiding' },
                { value: '5.0 ★', label: 'TripAdvisor Best of the Best' },
              ],
            },
            points: [
              {
                id: 'local-experts',
                icon: 'users',
                title: 'Local Himalayan Experts',
                description: 'Dedicated local Sherpas and licensed guides.',
                linkLabel: 'Meet our local guides',
                actionType: 'link',
                linkUrl: 'team',
                inquiryTitle: 'Local Himalayan Experts',
              },
              {
                id: 'guaranteed-departures',
                icon: 'calendar-check',
                title: 'Guaranteed Departures',
                description: '100% guaranteed departure dates.',
                linkLabel: 'Check departure dates',
                actionType: 'inquiry',
                linkUrl: 'custom-plan',
                inquiryTitle: 'Guaranteed Departures',
              },
            ],
            ctaBar: {
              ctaLabel: 'Plan Your Himalayan Trek',
              actionType: 'inquiry',
              ctaUrl: 'custom-plan',
              inquiryTitle: 'Plan Your Himalayan Trek',
              note: 'Direct local pricing & 24/7 Kathmandu support.',
            },
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="trust-safety"');
    expect(htmlOut).toContain('class="why-namaste-redesign-section"');
    expect(htmlOut).toContain('class="why-namaste-photo-frame"');
    expect(htmlOut).toContain('images/namaste-kathmandu-office.jpg');
    expect(htmlOut).toContain('20+');
    expect(htmlOut).toContain('why-namaste-corner-btn');
    expect(htmlOut).toContain('<span class="why-namaste-highlight">Hiking Trek?</span>');
    expect(htmlOut).toContain('Local Himalayan Experts');
    expect(htmlOut).toContain('href="team"');
    expect(htmlOut).toContain('data-trek-title="Guaranteed Departures"');
    expect(htmlOut).toContain('class="why-namaste-cta-bar"');
    expect(htmlOut).toContain('Plan Your Himalayan Trek');
  });

  it('renders homepage reviews showcase (home_reviews_showcase) matching index.html #reviews-section layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-reviews',
          sectionKey: 'reviews-section',
          blockType: 'feature_grid',
          heading: 'Nepal Trekking Reviews & Traveler Stories',
          subheading: 'Rated 5.0/5 by 1,200+ international adventurers across Everest, Annapurna, and Manaslu.',
          sortOrder: 8,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_reviews_showcase',
            defaultTab: 'platform',
            platformTabLabel: 'Platform Reviews',
            customerTabLabel: 'Customer Reviews',
            videoTabLabel: 'Video Reviews',
            bottomCtaLabel: 'Explore all verified reviews',
            bottomCtaUrl: 'reviews',
            platforms: [
              {
                key: 'google',
                label: 'Google',
                iconUrl: 'images/recommended/google_icon_official.svg',
                cardLogoUrl: 'images/recommended/google_icon_official.svg',
                bannerTitle: 'Google reviews',
                bannerSubtitle: 'Rated 5.0/5 across 150+ verified Google reviews.',
                ctaLabel: 'Leave a Review',
                ctaUrl: 'reviews',
                ctaOpensInquiryModal: true,
                reviews: [
                  {
                    id: 'google-1',
                    title: 'Unmatched Himalayan support',
                    text: 'Namaste Hiking Trek made our Everest Base Camp trip stress-free.',
                    authorName: 'Marcus Chen',
                    authorInitials: 'MC',
                    metaText: 'Google • 2 weeks ago',
                    rating: 5,
                    verifiedLabel: 'Verified trekker',
                  },
                ],
              },
              {
                key: 'tripadvisor',
                label: 'Tripadvisor',
                iconUrl: 'images/recommended/tripadvisor_icon_official.svg',
                cardLogoUrl: 'images/recommended/tripadvisor_official.svg',
                bannerTitle: 'Tripadvisor reviews',
                bannerSubtitle: 'Rated 5.0/5 across 123+ verified reviews.',
                ctaLabel: 'Leave a Review',
                ctaUrl: 'reviews',
                ctaOpensInquiryModal: true,
                reviews: [
                  {
                    id: 'tripadvisor-1',
                    title: 'Bucket-list EBC trip of a lifetime',
                    text: 'Fourteen days of surreal Khumbu scenery.',
                    authorName: 'Julian T.',
                    authorInitials: 'JT',
                    metaText: 'Tripadvisor • Canada',
                    rating: 5,
                    verifiedLabel: 'Verified trekker',
                  },
                ],
              },
            ],
            customerReviews: [
              {
                id: 'cust-1',
                rating: '5.0',
                dateLabel: '4 September',
                title: 'Delivers on all promises!',
                text: 'Flawless logistics and Sherpa care.',
                authorName: 'Jack',
                authorRole: 'Illustrator (USA)',
                avatarUrl: '',
                theme: 'brown',
                verified: true,
              },
            ],
            videoReviews: [
              {
                id: 'vid-1',
                rating: '5.0',
                dateLabel: '14 March',
                trekkerName: 'Angelina',
                trekSubtitle: 'Everest Base Camp Trekker',
                thumbnailUrl: 'images/video-thumb-angelina.png',
                avatarUrl: '',
                videoUrl: '',
                verified: true,
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="reviews-section"');
    expect(htmlOut).toContain('class="review-section reviews-one-frame"');
    expect(htmlOut).toContain('class="segmented-tab-bar"');
    expect(htmlOut).toContain('class="platform-subtabs-bar"');
    expect(htmlOut).toContain('class="platform-summary-banner"');
    expect(htmlOut).toContain('class="nht-review-card"');
    expect(htmlOut).toContain('Unmatched Himalayan support');
    expect(htmlOut).toContain('Bucket-list EBC trip of a lifetime');
    expect(htmlOut).toContain('class="customer-card customer-card-brown"');
    expect(htmlOut).toContain('Delivers on all promises!');
    expect(htmlOut).toContain('class="video-card open-inquiry-btn"');
    expect(htmlOut).toContain('Angelina');
    expect(htmlOut).toContain('class="nht-reviews-all-cta"');
    expect(htmlOut).toContain('js/reviews-tabs.js');
  });

  it('renders homepage newsletter-cta banner (home_newsletter_cta) matching index.html #newsletter-cta layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-newsletter-cta',
          sectionKey: 'newsletter-cta',
          blockType: 'cta_banner',
          heading: 'Subscribe to Our Newsletter',
          subheading:
            'Keep up on our always evolving trekking routes, weather advisories, and guide tips. Enter your e-mail address and subscribe to our newsletter. You can cancel at any time.',
          sortOrder: 11,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_newsletter_cta',
            description:
              'Keep up on our always evolving trekking routes, weather advisories, and guide tips. Enter your e-mail address and subscribe to our newsletter. You can cancel at any time.',
            emailLabel: 'Email Address',
            emailPlaceholder: 'Enter e-mail address',
            emailAriaLabel: 'Email Address for Newsletter',
            buttonLabel: 'SUBSCRIBE',
            formId: 'newsletter-form',
            showLaptopGraphic: true,
            laptopImageUrl: 'images/treks/mardi-himal/mardi-himal-high-camp-sunrise-06.jpg',
            laptopImageAlt: 'Namaste Hiking Trek Newsletter Preview - High Camp Sunrise',
            showBrandBadge: true,
            brandLogoUrl: 'images/logo.png',
            brandLogoAlt: 'Namaste Hiking Trek Logo',
            showDecorRing: true,
            enableIsometricTilt: true,
            showMountainBackdrop: true,
            backgroundImageUrl: 'images/himalayan-bg.jpg',
            cardTheme: 'forest_emerald',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="newsletter-cta"');
    expect(htmlOut).toContain('class="newsletter-cta-section"');
    expect(htmlOut).toContain('class="newsletter-card"');
    expect(htmlOut).toContain('class="newsletter-title">Subscribe to Our Newsletter</h2>');
    expect(htmlOut).toContain('id="newsletter-form" class="newsletter-form-pill"');
    expect(htmlOut).toContain('placeholder="Enter e-mail address"');
    expect(htmlOut).toContain('class="newsletter-btn">SUBSCRIBE</button>');
    expect(htmlOut).toContain('class="laptop-container"');
    expect(htmlOut).toContain('images/treks/mardi-himal/mardi-himal-high-camp-sunrise-06.jpg');
    expect(htmlOut).toContain('class="laptop-brand-badge"');
    expect(htmlOut).toContain('images/logo.png');
    expect(htmlOut).toContain('class="decor-ring-large"');
  });

  it('renders homepage popular treks showcase (home_popular_treks_showcase) matching index.html #popular-treks layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-popular',
          sectionKey: 'popular-treks',
          blockType: 'feature_grid',
          heading: 'Explore Nepal Trekking Regions & Routes',
          subheading: 'Embark on a journey to far-flung mountain trails of the globe.',
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_popular_treks_showcase',
            finder: {
              visible: true,
              title: 'Find Your Perfect Nepal Trek',
              regionLabel: 'Select Region',
              durationLabel: 'Duration',
              difficultyLabel: 'Difficulty Level',
              seasonLabel: 'Season',
              searchButtonLabel: 'Search Treks',
            },
            regionTabs: [
              { key: 'all', label: 'All Treks' },
              { key: 'everest', label: 'Everest' },
              { key: 'annapurna', label: 'Annapurna' },
            ],
            bottomCtaLabel: 'Browse All 39 Nepal Trekking Packages →',
            bottomCtaUrl: 'nepal-trekking-packages',
            cards: [
              {
                id: 'ebc-trek',
                slug: 'everest-base-camp-trek',
                title: 'Everest Base Camp Trek',
                region: 'everest',
                subregion: 'Solukhumbu, Everest Region',
                durationDays: 16,
                difficulty: 'challenging',
                maxAltitudeM: 5545,
                basePriceUSD: 1345,
                ratingScore: '5.0',
                reviews: 142,
                bestSeason: ['spring', 'autumn'],
                imageUrl:
                  'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
                imageAlt: 'Everest Base Camp Trek Panoramic View',
                tags: ['CLASSIC', 'HIGH ALTITUDE', 'TEAHOUSE'],
                summary: 'Full teahouse trek to Everest Base Camp and Kala Patthar.',
                trustNote: 'Licensed Local Operator',
                itineraryLabel: 'View Itinerary →',
                ctaLabel: 'Inquire Now',
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="popular-treks"');
    expect(htmlOut).not.toContain('class="trek-finder-box"');
    expect(htmlOut).not.toContain('Find Your Perfect Nepal Trek');
    expect(htmlOut).toContain('class="dest-pill-nav"');
    expect(htmlOut).toContain('data-region="everest"');
    expect(htmlOut).toContain('id="treks-grid-container"');
    expect(htmlOut).toContain('Everest Base Camp Trek');
    expect(htmlOut).toContain('5,545 m');
    expect(htmlOut).toContain('$1,345');
    expect(htmlOut).toContain('HIGH ALTITUDE');
    expect(htmlOut).toContain('Browse All 39 Nepal Trekking Packages →');
    expect(htmlOut).toContain('js/trip-card.js');
    expect(htmlOut).toContain('js/trek-finder.js');
  });

  it('renders regional hub HTML matching /everest-region-treks structure and JSON-LD', async () => {
    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'region', entityId: regionId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('everest-region-treks.html');
    expect(res.body.data.html).toContain('data-region-slug="everest-region-treks"');
    expect(res.body.data.html).toContain('id="everest-hero"');
    expect(res.body.data.html).toContain('Everest Base Camp Trek');
    expect(res.body.data.html).toContain('Trek Route');
    expect(res.body.data.html).toContain('Ready to Plan Your Everest Trek?');
    expect(res.body.data.html).toContain('"@type": "CollectionPage"');
    expect(res.body.data.html).toContain('"@type": "FAQPage"');
    expect(res.body.data.html).toContain('js/region-cms-sync.js');
  });

  it('enforces RBAC read and writeToDisk permissions and writes safely when authorized', async () => {
    const deniedTour = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${readOnlyToken}`)
      .set('X-CSRF-Token', readOnlyCsrf)
      .send({ entityType: 'tour', entityId: tourId, writeToDisk: false });
    expect(deniedTour.status).toBe(403);

    const deniedDisk = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${readOnlyToken}`)
      .set('X-CSRF-Token', readOnlyCsrf)
      .send({ entityType: 'trek', entityId: trekId, writeToDisk: true });
    expect(deniedDisk.status).toBe(403);

    const mkdirSpy = vi.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined as any);
    const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation(() => undefined);

    const allowedDisk = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'blog', entityId: blogId, writeToDisk: true });

    expect(allowedDisk.status).toBe(200);
    expect(allowedDisk.body.data.writtenToDisk).toBe(true);
    expect(mkdirSpy).toHaveBeenCalled();
    expect(writeSpy).toHaveBeenCalledTimes(1);
    const writtenPath = String(writeSpy.mock.calls[0][0]);
    expect(writtenPath.replace(/\\/g, '/')).toContain(path.posix.join('blog', 'everest-packing-guide.html'));
    expect(mockPrisma.activityLog.create).toHaveBeenCalled();
  });

  it('renders homepage founder message split card (home_founder_message) matching index.html #founder-message layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-founder',
          sectionKey: 'founder-message',
          blockType: 'text_block',
          heading: 'Message from Our Founder',
          subheading: null,
          sortOrder: 11,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_founder_message',
            eyebrow: "Founder's Note",
            headingLead: 'Message from',
            headingHighlight: 'Our Founder',
            greeting: 'Namaste & Welcome to Our Mountain Family!',
            storyParagraph:
              'Travelers struggled with unreliable local operators, hidden extra costs, and unresponsive safety backup.',
            storyHighlights: [
              { text: 'unreliable local operators', tone: 'green' },
              { text: 'hidden extra costs', tone: 'yellow' },
              { text: 'unresponsive safety backup', tone: 'green' },
            ],
            promiseHeading: 'Our Lifelong Mountain Promise',
            promiseParagraph:
              "That's why we established Namaste Hiking Trek: an authentic, government-licensed Himalayan agency.",
            brandEmphasis: 'Namaste Hiking Trek',
            showPromiseCallout: true,
            promiseCallout:
              'Trek smart, trust 20+ years of authentic Himalayan experience, and put mountain safety first.',
            closingLine: "Let's walk these legendary trails together. See you in Kathmandu!",
            portrait: {
              imageUrl: 'images/team/lal-gurung-3.jpeg',
              imageAlt: 'Lal Gurung on a Himalayan summit ridge',
              objectPosition: '26% 22%',
              showBadge: true,
              badgeText: '20+ Years Guiding · 5.0 ★ Rated',
              name: 'Lal Gurung',
              role: 'Founder & Head of Trekking Operations',
              chips: ['Dhading Native', 'Mera Peak 6,476m', '400+ Treks Led'],
            },
            primaryCta: {
              label: 'View Full Profile',
              url: 'team/lal-gurung',
            },
            secondaryCta: {
              visible: true,
              label: 'Ask Lal a Question',
              opensInquiryModal: true,
              inquiryTitle: 'Ask Lal Gurung (Founder)',
              url: 'contact',
            },
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="founder-message"');
    expect(htmlOut).toContain('class="founder-message-section"');
    expect(htmlOut).toContain('class="founder-letter-card founder-split-frame"');
    expect(htmlOut).toContain('images/team/lal-gurung-3.jpeg');
    expect(htmlOut).toContain('object-position: 26% 22%');
    expect(htmlOut).toContain('20+ Years Guiding · 5.0 ★ Rated');
    expect(htmlOut).toContain('class="founder-portrait-name">Lal Gurung</div>');
    expect(htmlOut).toContain('class="founder-portrait-chip">Mera Peak 6,476m</span>');
    expect(htmlOut).toContain('Message from <span class="badge-emerald-highlight">Our Founder</span>');
    expect(htmlOut).toContain('<span class="pill-highlight-green">unreliable local operators</span>');
    expect(htmlOut).toContain('<span class="pill-highlight-yellow">hidden extra costs</span>');
    expect(htmlOut).toContain('<strong class="founder-brand-emphasis">Namaste Hiking Trek</strong>');
    expect(htmlOut).toContain('class="founder-letter-promise"');
    expect(htmlOut).toContain('href="team/lal-gurung" class="founder-btn-primary"');
    expect(htmlOut).toContain('data-trek-title="Ask Lal Gurung (Founder)"');
  });

  it('renders homepage team-specialists showcase (home_team_specialists) matching index.html #team-specialists layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 's-home-team',
          sectionKey: 'team-specialists',
          blockType: 'team_list',
          heading: 'Best Himalayan Expedition and Trekking Specialists',
          subheading:
            'Meet the authentic government-licensed mountain guides, expedition leaders, and field logistics professionals behind your Himalayan journey.',
          sortOrder: 12,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_team_specialists',
            headingLead: 'Best Himalayan Expedition and Trekking',
            headingHighlight: 'Specialists',
            headingSuffix: '',
            members: [
              {
                id: 'kamal-gurung',
                name: 'Kamal Gurung',
                role: 'Managing Director & Lead Guide',
                bio: '12+ years of field guidance, company administration, and guest consultation.',
                photoUrl: 'images/team/kamal-gurung.avif',
                photoPosition: 'center 25%',
                profileUrl: 'team/kamal-gurung',
                profileLinkTitle: 'View Full Profile',
                opensInquiryModal: true,
                guideInquiryName: 'Kamal Gurung',
              },
              {
                id: 'bhagawan-kumal',
                name: 'Bhagawan Kumal',
                role: 'Senior Guide & Team Leader',
                bio: 'Over 22 years of elite Himalayan guiding with 150+ EBC and 200+ ABC treks.',
                photoUrl: 'images/team/bhagawan-kumal.avif',
                photoPosition: 'center 15%',
                profileUrl: 'team/bhagawan-kumal',
                profileLinkTitle: 'View Full Profile',
                opensInquiryModal: true,
                guideInquiryName: 'Bhagawan Kumal',
              },
            ],
            directoryCta: {
              visible: true,
              label: 'Meet All 13 Mountain Team Leaders & Guides',
              url: 'team',
            },
            supportBanner: {
              visible: true,
              avatarUrl: 'images/team/lal-gurung.avif',
              avatarAlt: 'Lal Gurung - Founder & Head of Trekking Operations',
              avatarPosition: 'center 20%',
              showOnlineBadge: true,
              message: '24/7 available support from Kathmandu logistics desk',
              ctaLabel: 'Chat on WhatsApp',
              ctaUrl: 'https://wa.me/9779849009919',
              openInNewTab: true,
            },
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="team-specialists"');
    expect(htmlOut).toContain('class="team-specialists-section"');
    expect(htmlOut).toContain('class="team-title-main"');
    expect(htmlOut).toContain('<span class="highlight-emerald">Specialists</span>');
    expect(htmlOut).toContain('class="team-cards-grid"');
    expect(htmlOut).toContain('class="team-card open-inquiry-btn" data-guide-name="Kamal Gurung"');
    expect(htmlOut).toContain('background-position: center 25%');
    expect(htmlOut).toContain('class="team-green-pill"');
    expect(htmlOut).toContain('href="team/kamal-gurung" class="team-social-icon"');
    expect(htmlOut).toContain('Meet All 13 Mountain Team Leaders &amp; Guides');
    expect(htmlOut).toContain('class="team-support-pill-card"');
    expect(htmlOut).toContain('class="support-online-badge"');
    expect(htmlOut).toContain('24/7 available support from Kathmandu logistics desk');
    expect(htmlOut).toContain('href="https://wa.me/9779849009919"');
    expect(htmlOut).toContain('Chat on WhatsApp');
  });

  it('renders Homepage Categorized FAQ Showcase section with pill nav, framed accordions, and FAQPage JSON-LD', async () => {
    mockPrisma.page.findFirst.mockResolvedValue({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'faq',
          blockType: 'faq_list',
          heading: 'Frequently Asked Questions About Trekking in Nepal',
          subheading: "Still have something on your mind? Let's put that to rest!",
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_faq_showcase',
            headingLead: 'Frequently Asked Questions About',
            headingHighlight: 'Trekking in Nepal',
            headingSuffix: '',
            showIconBubble: true,
            singleOpenPerCategory: true,
            categories: [
              {
                key: 'safety',
                label: 'Safety & Permits',
                items: [
                  {
                    id: 'safety-1',
                    question: 'What are the Legal & Permit Considerations?',
                    answer: 'All international trekkers require TIMS and National Park permits.',
                    defaultOpen: false,
                  },
                  {
                    id: 'safety-2',
                    question: 'What are the Benefits of a Licensed Local Operator?',
                    answer: 'Direct fair wages, transparent local pricing, and 24/7 ground support.',
                    defaultOpen: true,
                  },
                ],
              },
              {
                key: 'choosing',
                label: 'Choosing a Trek',
                items: [
                  {
                    id: 'choosing-1',
                    question: 'When is the Best Season for Trekking in Nepal?',
                    answer: 'Autumn (Sep-Nov) and Spring (Mar-May) offer optimal views.',
                    defaultOpen: false,
                  },
                ],
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('<section id="faq" class="faq-section">');
    expect(htmlOut).toContain(
      '<h2 class="faq-title-main">Frequently Asked Questions About <span>Trekking in Nepal</span></h2>'
    );
    expect(htmlOut).toContain('class="faq-pill-nav"');
    expect(htmlOut).toContain('class="faq-category-btn active" data-faq-cat="safety"');
    expect(htmlOut).toContain('class="faq-category-btn" data-faq-cat="choosing"');
    expect(htmlOut).toContain('id="faq-cat-safety" class="faq-category-panel active"');
    expect(htmlOut).toContain('id="faq-cat-choosing" class="faq-category-panel"');
    expect(htmlOut).toContain('class="faq-accordion-item active"');
    expect(htmlOut).toContain('aria-expanded="true"');
    expect(htmlOut).toContain('class="faq-icon-bubble"');
    expect(htmlOut).toContain('"@type": "FAQPage"');
    expect(htmlOut).toContain('When is the Best Season for Trekking in Nepal?');
    expect(htmlOut).toContain('js/faq-accordion.js');
  });

  it('renders homepage adventure CTA banner (home_adventure_cta) matching index.html .cta-banner-section layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValue({
      id: pageId,
      title: 'Home',
      slug: 'home',
      templateKey: 'landing',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'are_you_ready_to_start_your_adventure',
          blockType: 'cta_banner',
          heading: 'Are You Ready to Start Your Adventure?',
          subheading:
            "Don't wait any longer. Start planning your dream Himalayan expedition today. Contact us to discuss your travel needs and let us handle all the details.",
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'home_adventure_cta',
            eyebrow: '',
            ctaLabel: 'Join a Moment',
            ctaActionType: 'inquiry_modal',
            ctaUrl: '/custom-plan',
            inquiryContext: 'Custom Himalayan Expedition',
            backgroundImageUrl: 'images/hero-himalayas.jpg',
            backgroundPosition: 'center center',
            overlayPreset: 'midnight',
            minHeightPx: 480,
            borderRadiusPx: 40,
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="cta-banner-section"');
    expect(htmlOut).toContain('class="cta-banner-card"');
    expect(htmlOut).toContain('class="cta-banner-content"');
    expect(htmlOut).toContain('<h2 class="cta-banner-title">Are You Ready to Start Your Adventure?</h2>');
    expect(htmlOut).toContain('class="cta-banner-desc"');
    expect(htmlOut).toContain('class="btn-cta-pill-green open-inquiry-btn"');
    expect(htmlOut).toContain('data-trek-title="Custom Himalayan Expedition"');
    expect(htmlOut).toContain('<span>Join a Moment</span>');
  });

  it('renders all 4 structured /blogs hub page sections (hero, featured guide, articles grid, newsletter CTA)', async () => {
    mockPrisma.page.findFirst.mockResolvedValue({
      id: pageId,
      title: 'Blog & Travel Guides',
      slug: 'blogs',
      templateKey: 'directory',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Himalayan Trekking Blog & Trail Guides',
          subheading: 'Field-tested route comparisons and seasonal insights.',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'blogs_hero_showcase',
            titlePrefix: 'Himalayan Trekking Blog &',
            titleHighlight: 'Trail Guides',
            description: 'Field-tested route comparisons and seasonal insights.',
            backgroundImageUrl: 'images/himalayan-bg.jpg',
            primaryCtaLabel: 'Read Everest vs. Annapurna',
            primaryCtaUrl: 'blog/everest-base-camp-vs-annapurna-circuit',
            secondaryCtaLabel: 'Browse All Guides',
            secondaryCtaUrl: '#latest-articles',
            showEmeraldGlow: true,
          },
        },
        {
          sectionKey: 'featured-guide',
          blockType: 'text_block',
          heading: 'Everest Base Camp vs. Annapurna Circuit',
          subheading: 'Side-by-side comparison guide.',
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'blogs_featured_guide',
            title: 'Everest Base Camp vs. Annapurna Circuit',
            excerpt: 'Side-by-side comparison guide.',
            authorName: 'Lal Gurung',
            updatedLabel: 'Updated Dec 24, 2026',
            imageUrl: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
            imageAlt: 'EBC vs Annapurna',
            ctaLabel: 'Read Full Guide →',
            ctaUrl: 'blog/everest-base-camp-vs-annapurna-circuit',
          },
        },
        {
          sectionKey: 'latest-articles',
          blockType: 'feature_grid',
          heading: 'Latest Travel Articles',
          subheading: null,
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'blogs_articles_grid',
            heading: 'Latest Travel Articles',
            columns: 3,
            enableCmsLiveSync: true,
            articles: [
              {
                id: 'a1',
                category: 'Gear & Packing',
                title: 'Ultimate Everest Packing Checklist for 2026',
                excerpt: 'Layering rules and down jackets.',
                imageUrl: 'images/treks/everest-base-camp/everest-base-camp-mountain-trail-view-12.jpg',
                imageAlt: 'Gear Packing List',
                linkLabel: 'Read Guide →',
                linkUrl: 'equipment-checklist',
              },
            ],
          },
        },
        {
          sectionKey: 'blog-newsletter',
          blockType: 'cta_banner',
          heading: 'Subscribe to Himalayan Travel Updates',
          subheading: 'Seasonal trail updates delivered monthly.',
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'blogs_newsletter_cta',
            heading: 'Subscribe to Himalayan Travel Updates',
            description: 'Seasonal trail updates delivered monthly.',
            inputPlaceholder: 'Enter your email address',
            fieldLabel: 'Email Address',
            buttonLabel: 'Subscribe',
            formId: 'blog-newsletter-form',
            theme: 'navy',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="blogs-hero"');
    expect(htmlOut).toContain('Himalayan Trekking Blog &amp;');
    expect(htmlOut).toContain('Trail Guides</span>');
    expect(htmlOut).toContain('class="blogs-hero-btn-primary"');
    expect(htmlOut).toContain('class="blogs-hero-btn-glass"');
    expect(htmlOut).toContain('id="featured-guide"');
    expect(htmlOut).toContain('By Lal Gurung · Updated Dec 24, 2026');
    expect(htmlOut).toContain('id="latest-articles"');
    expect(htmlOut).toContain('id="blogs-container"');
    expect(htmlOut).toContain('Ultimate Everest Packing Checklist for 2026');
    expect(htmlOut).toContain('id="blog-newsletter-form"');
    expect(htmlOut).toContain('Subscribe to Himalayan Travel Updates');
  });

  it('renders all 6 structured /legal-documents page sections with safe escaping and FAQPage schema', async () => {
    const pageId = '66666666-6666-4666-8666-666666666666';
    mockPrisma.page.findFirst.mockResolvedValue({
      id: pageId,
      title: 'Official Legal Documents & Accreditations',
      slug: 'legal-documents',
      templateKey: 'company',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Official Legal Documents & Accreditations',
          subheading: 'Complete statutory transparency <script>xss()</script>',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'legal_hero_showcase',
            showEyebrowPill: true,
            eyebrowPill: 'Government Authorized · Nepal',
            title: 'Official Legal Documents & Accreditations',
            description: 'Complete statutory transparency <script>xss()</script>',
            trustCards: [
              { value: 'DoT Licensed', label: 'Ministry of Tourism Operating License' },
              { value: 'NRB Authorized', label: 'Central Bank Foreign Exchange Permit' },
            ],
          },
        },
        {
          sectionKey: 'license-matrix',
          blockType: 'comparison_table',
          heading: 'Corporate Registration & License Matrix',
          subheading: 'Review our official institutional records.',
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'legal_license_matrix',
            heading: 'Corporate Registration & License Matrix',
            subheading: 'Review our official institutional records.',
            columns: [
              'Governing Body / Institution',
              'Official Document Name',
              'Issuing Authority & Ministry',
              'Registered Statutory Scope',
              'Status',
            ],
            matrixRows: [
              {
                icon: 'compass',
                tone: 'emerald',
                authorityTitle: 'Department of Tourism (DoT)',
                authoritySubtitle: 'Tourism Industry Division',
                documentName: 'Trekking Agency Operating License',
                documentSubtitle: 'Tourism License Certificate',
                issuingMinistry: 'Ministry of Culture, Tourism & Civil Aviation',
                statutoryScope: 'License No: 3556/083/84',
                statusIcon: 'shield_check',
                statusLabel: 'DoT Licensed #3556',
                statusTone: 'emerald',
              },
            ],
          },
        },
        {
          sectionKey: 'document-scans',
          blockType: 'document_gallery',
          heading: 'Explore Our Official Document Scans',
          subheading: 'Click on any certificate card below.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'legal_document_scans',
            heading: 'Explore Our Official Document Scans',
            subheading: 'Click on any certificate card below.',
            modalVerificationTitle: 'Independent Verification',
            modalVerificationText: 'Verify via our Kathmandu desk.',
            modalFullScanLabel: 'Open Full Scan Image ↗',
            modalWhatsappLabel: 'Chat on WhatsApp →',
            modalWhatsappUrl: 'https://wa.me/9779849009919',
            cards: [
              {
                thumbMode: 'scan',
                thumbBadge: 'DoT License · 3556/083/84',
                thumbBadgeTone: 'emerald',
                overlayLabel: 'Inspect High-Res Scan',
                imageUrl: 'images/legal-documents/tourism-operating-license-page-1.jpg',
                imageAlt: 'Department of Tourism License Scan',
                pdfUrl: '',
                authorityTag: 'Ministry of Tourism',
                cardTitle: 'Tourism Operating License',
                cardDescription: 'Government authorization for trekking operations.',
                points: ['License No: 3556/083/84 (Valid to July 2031).'],
                buttonLabel: 'Inspect Scan',
                modalTitle: 'Tourism Operating License (पर्यटन इजाजत पत्र)',
                modalAuthority: 'Bagamati Province Tourism Office',
                docNumber: 'License No: 3556/083/84',
                validityStatus: 'Valid to 09 July, 2031',
                modalDescription: 'Issued under the Provincial Tourism Act.',
              },
            ],
          },
        },
        {
          sectionKey: 'traveler-protection',
          blockType: 'feature_grid',
          heading: 'Why Legal Registration Protects Your Trek',
          subheading: 'Financial security and emergency rescue authority.',
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'legal_traveler_protection',
            heading: 'Why Legal Registration Protects Your Trek',
            subheading: 'Financial security and emergency rescue authority.',
            pillars: [
              {
                icon: 'credit_card',
                title: 'Central Bank Protected Payments',
                description: 'Regulated by Nepal Rastra Bank.',
              },
            ],
          },
        },
        {
          sectionKey: 'office-verification',
          blockType: 'contact_info',
          heading: 'Visit Our Kathmandu Headquarters',
          subheading: 'Open-door policy at our Kathmandu desk.',
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'legal_headquarters',
            heading: 'Visit Our Kathmandu Headquarters',
            subheading: 'Open-door policy at our Kathmandu desk.',
            premisesEyebrow: 'Physical Commercial Premises',
            companyName: 'Namaste Hiking Trek Pvt. Ltd.',
            officeDescription: 'Central Kathmandu registered office.',
            addressLabel: 'Address',
            address: 'Ekata Basti Marg, Kathmandu 44600 – Nepal',
            hoursLabel: 'Office Hours',
            officeHours: 'Sunday – Friday: 9:00 AM – 6:30 PM',
            phoneLabel: 'Direct / WhatsApp',
            phoneDisplay: '+977 984-9009919',
            whatsappUrl: 'https://wa.me/9779849009919',
            emailLabel: 'Email',
            email: 'info@namastehikingtrek.com',
            whatsappCtaLabel: 'Connect on WhatsApp',
            appointmentCtaLabel: 'Book Office Appointment',
            appointmentOpensInquiry: true,
            appointmentCtaUrl: '/contact',
            mapTitle: 'Namaste Hiking Trek Kathmandu Location',
            mapEmbedUrl: 'https://www.google.com/maps/embed?pb=test',
          },
        },
        {
          sectionKey: 'faq',
          blockType: 'faq_list',
          heading: 'Frequently Asked Questions About Legal Credentials',
          subheading: 'Direct answers on licensing and permits.',
          sortOrder: 5,
          isVisible: true,
          contentJson: {
            layoutStyle: 'legal_faq_showcase',
            heading: 'Frequently Asked Questions About Legal Credentials',
            subheading: 'Direct answers on licensing and permits.',
            items: [
              {
                question: 'How can I independently verify your licenses?',
                answer: 'Contact the Department of Tourism (DoT) or TAAN directory.',
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('legal-documents.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="legal-hero-section"');
    expect(htmlOut).toContain('class="legal-trust-strip"');
    expect(htmlOut).not.toContain('<script>xss()</script>');
    expect(htmlOut).not.toContain('xss()');
    expect(htmlOut).toContain('class="matrix-table-wrap"');
    expect(htmlOut).toContain('DoT Licensed #3556');
    expect(htmlOut).toContain('class="doc-cards-grid"');
    expect(htmlOut).toContain('id="doc-modal"');
    expect(htmlOut).toContain('class="protection-grid"');
    expect(htmlOut).toContain('Central Bank Protected Payments');
    expect(htmlOut).toContain('class="hq-grid"');
    expect(htmlOut).toContain('Ekata Basti Marg, Kathmandu 44600');
    expect(htmlOut).toContain('class="faq-frame-container"');
    expect(htmlOut).toContain('"@type": "FAQPage"');
    expect(htmlOut).toContain('js/faq-accordion.js');
  });

  it('renders all 5 structured /contact page sections with safe escaping and FAQPage schema', async () => {
    const pageId = '77777777-7777-4777-8777-777777777777';
    mockPrisma.page.findFirst.mockResolvedValue({
      id: pageId,
      title: 'Contact Us',
      slug: 'contact',
      templateKey: 'conversion',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Talk Directly With Our Kathmandu Team',
          subheading: 'No call centers <script>xss()</script>',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'contact_hero_showcase',
            heroStyle: 'contact_hero_showcase',
            titleLead: 'Talk Directly With Our',
            titleHighlight: 'Kathmandu Team',
            subtitle: 'No call centers <script>xss()</script>',
            backgroundImageUrl: 'images/himalayan-bg.jpg',
            primaryCtaLabel: 'Send a Direct Message',
            primaryCtaUrl: '#contact-form-section',
            secondaryCtaLabel: 'Chat on WhatsApp',
            secondaryCtaUrl: 'https://wa.me/9779849009919',
            secondaryCtaExternal: true,
          },
        },
        {
          sectionKey: 'contact-channels',
          blockType: 'feature_grid',
          heading: 'Direct Contact Channels',
          subheading: null,
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'contact_channels_strip',
            sectionLabel: 'Direct contact channels',
            channels: [
              {
                icon: 'whatsapp',
                iconTone: 'emerald',
                featured: true,
                badge: 'Fastest Reply',
                title: 'WhatsApp Chat',
                description: 'Direct ops desk support.',
                linkLabel: '+977 984-9009919 ↗',
                linkUrl: 'https://wa.me/9779849009919',
                external: true,
                copyValue: '',
                copyAriaLabel: '',
              },
              {
                icon: 'phone',
                iconTone: 'navy',
                featured: false,
                badge: '24/7 Line',
                title: 'Call / Emergency',
                description: 'Round-the-clock trek line.',
                linkLabel: '+977 984-9009919',
                linkUrl: 'tel:+9779849009919',
                external: false,
                copyValue: '+9779849009919',
                copyAriaLabel: 'Copy phone number',
              },
            ],
            mobileBarEnabled: true,
            mobileBarActions: [
              {
                icon: 'whatsapp',
                label: 'WhatsApp',
                url: 'https://wa.me/9779849009919',
                highlight: true,
                external: true,
              },
            ],
          },
        },
        {
          sectionKey: 'contact-form-section',
          blockType: 'contact_info',
          heading: 'Send Us a Message',
          subheading: 'Fill out the form below.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'contact_workspace_split',
            formHeading: 'Send Us a Message',
            formSubheading: 'Fill out the form below.',
            defaultCountryCode: '+977',
            showCountryField: true,
            showDestinationPicker: true,
            showTravelDateField: true,
            showTravelersField: true,
            messagePlaceholder: 'Tell us about your travel plans...',
            submitLabel: 'Send Message',
            privacyNote: 'Your information is safe with us.',
            teamTitle: "Who You'll Actually Speak With",
            teamSubtitle: 'Answered by our founding Kathmandu team.',
            teamMembers: [
              {
                name: 'Lal Gurung',
                role: 'Founder & Head of Trekking Operations',
                meta: '20+ years Himalayan guiding →',
                photoUrl: 'images/team/lal-gurung-2.jpeg',
                photoAlt: 'Lal Gurung',
                profileUrl: 'team/lal-gurung',
              },
            ],
            stepsTitle: 'What Happens Next',
            stepsSubtitle: 'Clear planning.',
            steps: [
              {
                heading: 'Direct reply within 4 hours',
                description: 'A local planner confirms receipt.',
              },
            ],
            linksTitle: 'Useful Planning Links',
            planningLinks: [{ label: 'Use the Tailor-Made Trip Builder', url: 'custom-plan' }],
          },
        },
        {
          sectionKey: 'office-location',
          blockType: 'contact_info',
          heading: 'Visit Our Office in Nayabazar, Kathmandu',
          subheading: 'Located just northwest of Thamel.',
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'contact_office_map',
            heading: 'Visit Our Office in Nayabazar, Kathmandu',
            subheading: 'Located just northwest of Thamel.',
            officePhotoUrl: 'images/namaste-kathmandu-office.jpg',
            officePhotoAlt: 'Kathmandu office',
            officePhotoPosition: 'center 62%',
            clockLabel: 'Kathmandu Local Time (NPT)',
            clockFallback: 'UTC+5:45',
            officeHoursBadge: 'Sun–Fri • 9 AM–7 PM',
            liveClockEnabled: true,
            companyName: 'Namaste Hiking Trek Pvt. Ltd.',
            addressLine1: 'Ekata Basti Marg, Nayabazar (Ward-16)',
            addressLine2: 'Kathmandu 44600, Bagmati Province, Nepal',
            officeHoursLabel: 'Office Hours:',
            officeHoursPrimary: 'Sunday – Friday, 9:00 AM – 7:00 PM NPT',
            officeHoursSaturdayNote: 'Saturday: By appointment.',
            emergencyNote: 'Emergency line active 24/7/365.',
            directionsLabel: 'Directions:',
            directionsText: '5–10 minutes from Thamel.',
            mapsButtonLabel: 'Open in Google Maps',
            mapsButtonUrl: 'https://www.google.com/maps/search/?api=1&query=Nayabazar+Kathmandu',
            briefingButtonLabel: 'Schedule Briefing',
            briefingTrekTitle: 'Office Briefing / Airport Pickup',
            mapEmbedUrl: 'https://maps.google.com/maps?q=Nayabazar+Kathmandu&output=embed',
            mapTitle: 'Kathmandu Office Map',
            mapCaptionAddress: 'Ekata Basti Marg, Nayabazar (Ward-16), Kathmandu 44600, Nepal',
            mapDirectionsLabel: 'Get Directions →',
            mapDirectionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Nayabazar+Kathmandu',
          },
        },
        {
          sectionKey: 'contact-faq',
          blockType: 'faq_list',
          heading: 'Frequently Asked Contact Questions',
          subheading: null,
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'contact_faq_cta',
            heading: 'Frequently Asked Contact Questions',
            items: [
              {
                question: 'How fast do you reply to inquiries?',
                answer: 'Within 4 hours by email and under 15 minutes on WhatsApp.',
              },
            ],
            showCtaCard: true,
            ctaHeading: 'Still Have Questions Before Planning Your Trek?',
            ctaBody: 'Our Kathmandu specialists reply within 4 hours.',
            ctaPrimaryLabel: 'Plan Your Custom Trek',
            ctaPrimaryUrl: 'custom-plan',
            ctaSecondaryLabel: 'Explore All Treks',
            ctaSecondaryUrl: 'nepal-trekking-packages',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('contact.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="contact-hero"');
    expect(htmlOut).toContain('Kathmandu Team');
    expect(htmlOut).not.toContain('<script>xss()</script>');
    expect(htmlOut).not.toContain('xss()');
    expect(htmlOut).toContain('class="contact-channels-section"');
    expect(htmlOut).toContain('data-copy="+9779849009919"');
    expect(htmlOut).toContain('class="contact-mobile-bar"');
    expect(htmlOut).toContain('id="contact-page-form"');
    expect(htmlOut).toContain('Lal Gurung');
    expect(htmlOut).toContain('What Happens Next');
    expect(htmlOut).toContain('class="contact-office-section"');
    expect(htmlOut).toContain('id="ktm-local-time"');
    expect(htmlOut).toContain('class="contact-map-frame"');
    expect(htmlOut).toContain('class="faq-frame-container"');
    expect(htmlOut).toContain('class="hub-cta-card"');
    expect(htmlOut).toContain('"@type": "FAQPage"');
  });

  it('renders all 10 /nepal-travel-guide structured sections with split sidebar composition and escapes unsafe strings', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Nepal Travel Guide',
      slug: 'nepal-travel-guide',
      templateKey: 'travel_guide',
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-12-29T00:00:00Z'),
      updatedAt: new Date('2026-12-29T00:00:00Z'),
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'The Complete Nepal Travel Guide',
          subheading: 'Field-tested handbook <script>alert(1)</script>',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_hero',
            title: 'The Complete Nepal Travel Guide',
            description: 'Field-tested handbook <script>alert(1)</script>',
            backgroundImageUrl: 'images/himalayan-bg.jpg',
            metaChips: [{ icon: 'calendar', label: 'Updated for 2026 Season' }],
          },
        },
        {
          sectionKey: 'pillars',
          blockType: 'feature_grid',
          heading: '4 Pillars of Nepal Trekking Preparation',
          subheading: 'Explore our comprehensive sub-guides.',
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_pillars',
            heading: '4 Pillars of Nepal Trekking Preparation',
            subheading: 'Explore our comprehensive sub-guides.',
            pillars: [
              {
                icon: 'passport',
                title: 'Nepal Tourist Visa',
                description: '15, 30, and 90-day on-arrival fees.',
                linkLabel: 'Read Visa Guide & Fees',
                linkUrl: 'nepal-visa',
              },
            ],
          },
        },
        {
          sectionKey: 'seasons',
          blockType: 'feature_grid',
          heading: 'When to Trek in Nepal: Seasonal Breakdown',
          subheading: 'Choose your window.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_seasons',
            heading: 'When to Trek in Nepal: Seasonal Breakdown',
            intro: 'Choose your window.',
            seasons: [
              {
                badge: 'Rainshadow Treks',
                tone: 'violet',
                title: 'Monsoon (June — Aug)',
                description: 'Upper Mustang stays completely dry.',
                featuredLinks: [{ label: 'Upper Mustang', url: 'treks/upper-mustang-trek' }],
              },
            ],
          },
        },
        {
          sectionKey: 'ams',
          blockType: 'timeline_steps',
          heading: 'High-Altitude Health: AMS Golden Rules',
          subheading: 'Acclimatize safely.',
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_ams',
            heading: 'High-Altitude Health: AMS Golden Rules',
            intro: 'Acclimatize safely.',
            warningTitle: 'The Golden Altitude Rule',
            warningBody: 'Never ascend with AMS symptoms.',
            rules: [{ icon: 'droplet', title: 'Hydrate Aggressively:', description: 'Drink 3-4L daily.' }],
          },
        },
        {
          sectionKey: 'currency',
          blockType: 'comparison_table',
          heading: 'Money, ATMs, Currency Exchange & Trail Expenses',
          subheading: 'Carry NPR cash.',
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_currency',
            heading: 'Money, ATMs, Currency Exchange & Trail Expenses',
            intro: 'Carry NPR cash.',
            columns: ['Expense Item', 'Typical Cost (NPR)', 'Approx. USD ($)', 'Notes'],
            expenses: [{ item: 'Hot Shower', costNpr: 'NPR 400 – 800', costUsd: '$3 – $6', notes: 'Gas/Solar' }],
            atmTipTitle: 'ATM Reality:',
            atmTipBody: 'Withdraw in Kathmandu.',
            atmTipEmphasis: 'Bring NPR 25,000–35,000.',
          },
        },
        {
          sectionKey: 'etiquette',
          blockType: 'feature_grid',
          heading: 'Local Customs, Cultural Etiquette & Trail Ethics',
          subheading: 'Respect mountain traditions.',
          sortOrder: 5,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_etiquette',
            heading: 'Local Customs, Cultural Etiquette & Trail Ethics',
            intro: 'Respect mountain traditions.',
            cards: [{ icon: 'handshake', title: 'The Namaste Greeting', description: 'Palms together.' }],
          },
        },
        {
          sectionKey: 'flights',
          blockType: 'text_block',
          heading: 'Domestic Flights & Mountain Weather Delays',
          subheading: null,
          sortOrder: 6,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_flights',
            heading: 'Domestic Flights & Mountain Weather Delays',
            body: 'Lukla and Jomsom rely on VFR.',
            calloutTone: 'info',
            calloutTitle: 'Golden Rule for International Flights',
            calloutBody: 'Schedule 1 to 2 buffer days in Kathmandu.',
          },
        },
        {
          sectionKey: 'faqs',
          blockType: 'faq_list',
          heading: 'Frequently Asked Travel Guide Questions',
          subheading: null,
          sortOrder: 7,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_faqs',
            heading: 'Frequently Asked Travel Guide Questions',
            items: [
              {
                question: 'Can I get a visa on arrival?',
                answer: 'Yes! Read our Nepal Visa Guide for details.',
                linkLabel: 'Nepal Visa Guide',
                linkUrl: 'nepal-visa',
              },
            ],
          },
        },
        {
          sectionKey: 'sidebar',
          blockType: 'feature_grid',
          heading: 'Guide Table of Contents',
          subheading: null,
          sortOrder: 8,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_sidebar',
            tocTitle: 'Guide Table of Contents',
            tocLinks: [{ icon: 'mountain', label: 'Best Trekking Seasons', anchor: '#seasons' }],
            dedicatedTitle: 'Explore Dedicated Guides',
            dedicatedLinks: [{ label: 'Nepal Tourist Visa Guide', url: 'nepal-visa' }],
            expertBoxTitle: 'Have Specific Questions?',
            expertBoxDesc: 'Talk directly with our experts.',
            expertButtonLabel: 'Ask an Expert',
            expertButtonOpensInquiry: true,
          },
        },
        {
          sectionKey: 'cta',
          blockType: 'cta_banner',
          heading: 'Ready to Plan Your Himalayan Adventure?',
          subheading: 'Contact our local team.',
          sortOrder: 9,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_guide_cta',
            heading: 'Ready to Plan Your Himalayan Adventure?',
            description: 'Contact our local team.',
            primaryCtaLabel: 'Talk to a Trek Planner ↗',
            primaryCtaOpensInquiry: true,
            secondaryCtaLabel: 'Explore All Treks',
            secondaryCtaUrl: 'nepal-trekking-packages',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('nepal-travel-guide.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="guide-hero-section"');
    expect(htmlOut).not.toContain('<script>alert(1)</script>');
    expect(htmlOut).not.toContain('alert(1)');
    expect(htmlOut).toContain('class="guide-hub-grid"');
    expect(htmlOut).toContain('class="guide-layout-split"');
    expect(htmlOut).toContain('class="guide-body-content"');
    expect(htmlOut).toContain('href="treks/upper-mustang-trek"');
    expect(htmlOut).toContain('class="guide-callout guide-callout-warning"');
    expect(htmlOut).toContain('class="guide-data-table"');
    expect(htmlOut).toContain('class="guide-callout guide-callout-info"');
    expect(htmlOut).toContain('class="faq-frame-container"');
    expect(htmlOut).toContain('class="guide-sidebar-nav"');
    expect(htmlOut).toContain('Ready to Plan Your Himalayan Adventure?');
  });

  it('renders all structured /privacy-policy page sections cleanly with escaping', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Privacy Policy',
      slug: 'privacy-policy',
      templateKey: 'legal',
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-12-29T00:00:00Z'),
      updatedAt: new Date('2026-12-29T00:00:00Z'),
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Privacy Policy',
          subheading: 'Your privacy and data safety are fundamental.',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'privacy_hero_showcase',
            title: 'Privacy Policy <script>alert(1)</script>',
            subtitle: 'Your privacy and data safety are fundamental.',
            showLastUpdated: true,
            lastUpdatedLabel: 'Last Updated:',
            lastUpdatedDate: 'August 2026',
            backgroundImageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa',
            overlayStrength: 'deep',
          },
        },
        {
          sectionKey: 'commitment',
          blockType: 'text_block',
          heading: 'Our Commitment to Your Privacy',
          subheading: null,
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'privacy_commitment_card',
            icon: 'shield',
            title: 'Our Commitment to Your Privacy',
            paragraphs: ['Namaste Hiking Trek Pvt. Ltd. operates in full compliance.'],
            showHighlightBox: true,
            highlightTone: 'emerald',
            highlightTitle: 'Core Guarantee:',
            highlightBody: 'We never sell, rent, or lease trekker personal data.',
          },
        },
        {
          sectionKey: 'information-we-collect',
          blockType: 'text_block',
          heading: '1. Information We Collect',
          subheading: null,
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'privacy_bullet_card',
            icon: 'file_text',
            title: '1. Information We Collect',
            introParagraph: 'We collect the following categories of information:',
            bulletItems: [
              { label: 'Personal Identification Data', description: 'Full legal name and passport copy.' },
            ],
            showHighlightBox: false,
          },
        },
        {
          sectionKey: 'payment-security',
          blockType: 'text_block',
          heading: '4. Payment Security & Encryption',
          subheading: null,
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'privacy_narrative_card',
            icon: 'credit_card',
            title: '4. Payment Security & Encryption',
            paragraphs: ['Handled via PCI-DSS Level 1 certified banking partners.'],
            showHighlightBox: false,
          },
        },
        {
          sectionKey: 'rights-and-contact',
          blockType: 'contact_info',
          heading: '7. Your Rights & Data Enquiries',
          subheading: null,
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'privacy_rights_contact',
            icon: 'help_circle',
            title: '7. Your Rights & Data Enquiries',
            paragraphs: ['You have the right to request access or deletion.'],
            officerBoxTone: 'blue',
            officerBoxTitle: 'Contact Our Privacy Officer:',
            emailLabel: 'Email:',
            emailAddress: 'info@namastehikingtrek.com',
            phoneLabel: 'WhatsApp / Phone:',
            phoneDisplay: '+977 984-9009919',
            phoneUrl: 'https://wa.me/9779849009919',
            officeLabel: 'Office:',
            officeAddress: 'Ekata Basti Marg, Nayabazar (KMC-16), Kathmandu, Nepal',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('privacy-policy.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="privacy-hero"');
    expect(htmlOut).toContain('Last Updated: August 2026');
    expect(htmlOut).not.toContain('<script>alert(1)</script>');
    expect(htmlOut).not.toContain('alert(1)');
    expect(htmlOut).toContain('class="privacy-card"');
    expect(htmlOut).toContain('class="privacy-highlight-box"');
    expect(htmlOut).toContain('Core Guarantee:');
    expect(htmlOut).toContain('<strong>Personal Identification Data:</strong>');
    expect(htmlOut).toContain('PCI-DSS Level 1');
    expect(htmlOut).toContain('border-left: 4px solid #3b82f6');
    expect(htmlOut).toContain('mailto:info@namastehikingtrek.com');
    expect(htmlOut).toContain('https://wa.me/9779849009919');
  });

  it('renders structured /nepal-visa page sections inside .guide-layout-split with hero, fees, KTM steps, documents, eligibility, extension, FAQs, and sidebar', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Nepal Tourist Visa Guide',
      slug: 'nepal-visa',
      templateKey: 'travel_guide',
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-12-29T00:00:00.000Z'),
      updatedAt: new Date('2026-12-29T00:00:00.000Z'),
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Nepal Tourist Visa Guide (2026)',
          subheading: 'Everything international travelers need to know.',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'nepal_visa_hero',
            title: 'Nepal Tourist Visa Guide (2026)',
            description: 'Everything international travelers need to know.',
            backgroundImageUrl: 'images/hero-himalayas.jpg',
            primaryCtaLabel: 'View 2026 Visa Fees',
            primaryCtaUrl: '#fees',
            secondaryCtaLabel: 'KTM Airport Arrival Steps',
            secondaryCtaUrl: '#airport-procedure',
            showScrollCue: true,
            scrollCueLabel: 'Scroll to Visa Fees & Steps',
            scrollCueUrl: '#fees',
          },
        },
        {
          sectionKey: 'fees',
          blockType: 'comparison_table',
          heading: 'Official Nepal Tourist Visa on Arrival Fees (2026)',
          subheading: 'Multiple-entry tourist visas on arrival.',
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'nepal_visa_fees',
            anchorId: 'fees',
            heading: 'Official Nepal Tourist Visa on Arrival Fees (2026)',
            columns: ['Visa Duration', 'Official Fee (USD)', 'Best Suited For', 'Privilege'],
            tiers: [
              { id: 't1', duration: '15 Days Visa', fee: 'USD $30', bestSuitedFor: 'Short treks', privilege: 'Multiple Entry' },
              { id: 't2', duration: '30 Days Visa', fee: 'USD $50', bestSuitedFor: 'Classic treks', privilege: 'Multiple Entry' },
            ],
            showCallout: true,
            calloutTone: 'info',
            calloutTitle: 'Currency Payment Advice',
            calloutBody: 'Crisp US Dollar cash is preferred.',
          },
        },
        {
          sectionKey: 'airport-procedure',
          blockType: 'timeline_steps',
          heading: 'Step-by-Step Arrival Procedure at Kathmandu Airport (KTM)',
          subheading: '3 key stations inside the arrival hall.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'nepal_visa_airport_steps',
            anchorId: 'airport-procedure',
            heading: 'Step-by-Step Arrival Procedure at Kathmandu Airport (KTM)',
            steps: [
              {
                id: 's1',
                stepNumber: '1',
                title: 'Fill the Electronic Visa Application',
                primaryOptionLabel: 'Option A (Recommended):',
                description: 'Pre-fill online at',
                linkLabel: 'nepaliport.immigration.gov.np',
                linkUrl: 'https://nepaliport.immigration.gov.np',
                afterLinkText: 'Print out the barcode slip.',
                secondaryOptionLabel: 'Option B:',
                secondaryDescription: 'Use the airport kiosk terminal.',
              },
            ],
          },
        },
        {
          sectionKey: 'requirements',
          blockType: 'feature_grid',
          heading: 'Mandatory Entry Documents Checklist',
          subheading: 'Carry-on essentials.',
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'nepal_visa_documents',
            anchorId: 'requirements',
            heading: 'Mandatory Entry Documents Checklist',
            items: [
              { id: 'd1', icon: 'passport', title: '6-Month Valid Passport', description: 'At least 6 months validity.' },
            ],
          },
        },
        {
          sectionKey: 'eligibility',
          blockType: 'text_block',
          heading: 'Nationalities & Visa Exemptions',
          subheading: 'Notable exceptions:',
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'nepal_visa_eligibility',
            anchorId: 'eligibility',
            heading: 'Nationalities & Visa Exemptions',
            rules: [
              { id: 'r1', tone: 'exempt', icon: 'check_circle', label: 'Indian Nationals', description: 'Do not require a visa.' },
              { id: 'r2', tone: 'restricted', icon: 'alert_triangle', label: 'Advance Visa Required', description: 'Apply at Nepalese Embassy.' },
            ],
          },
        },
        {
          sectionKey: 'extension',
          blockType: 'text_block',
          heading: 'Extending Your Visa in Nepal',
          subheading: 'Extend in Kathmandu or Pokhara.',
          sortOrder: 5,
          isVisible: true,
          contentJson: {
            layoutStyle: 'nepal_visa_extension',
            anchorId: 'extension',
            heading: 'Extending Your Visa in Nepal',
            rows: [
              { id: 'e1', icon: 'credit_card', label: 'Cost', description: 'Minimum extension is 15 days for USD $45.' },
            ],
          },
        },
        {
          sectionKey: 'faqs',
          blockType: 'faq_list',
          heading: 'Frequently Asked Visa Questions',
          subheading: null,
          sortOrder: 6,
          isVisible: true,
          contentJson: {
            layoutStyle: 'nepal_visa_faqs',
            anchorId: 'faqs',
            heading: 'Frequently Asked Visa Questions',
            items: [
              { id: 'f1', question: 'Can I leave and re-enter Nepal?', answer: 'Yes, visas on arrival are multiple-entry.' },
            ],
          },
        },
        {
          sectionKey: 'visa-sidebar',
          blockType: 'feature_grid',
          heading: 'Visa Guide Sections',
          subheading: null,
          sortOrder: 7,
          isVisible: true,
          contentJson: {
            layoutStyle: 'nepal_visa_sidebar',
            title: 'Visa Guide Sections',
            navLinks: [
              { id: 'n1', label: '2026 Visa Fees Table', href: '#fees', icon: 'credit_card' },
            ],
            relatedHeading: 'Next Travel Guide',
            relatedLinks: [
              { id: 'rel1', label: 'Equipment Packing Checklist', href: 'equipment-checklist' },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('nepal-visa.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="guide-hero-section visa-fullscreen-hero"');
    expect(htmlOut).toContain('Nepal Tourist Visa Guide (2026)');
    expect(htmlOut).toContain('class="visa-scroll-cue"');
    expect(htmlOut).toContain('class="guide-layout-split"');
    expect(htmlOut).toContain('id="fees"');
    expect(htmlOut).toContain('USD $30');
    expect(htmlOut).toContain('Currency Payment Advice');
    expect(htmlOut).toContain('class="visa-step-card"');
    expect(htmlOut).toContain('https://nepaliport.immigration.gov.np');
    expect(htmlOut).toContain('class="visa-req-grid"');
    expect(htmlOut).toContain('6-Month Valid Passport');
    expect(htmlOut).toContain('Indian Nationals:');
    expect(htmlOut).toContain('Advance Visa Required:');
    expect(htmlOut).toContain('Minimum extension is 15 days for USD $45.');
    expect(htmlOut).toContain('class="faq-frame-container"');
    expect(htmlOut).toContain('class="guide-sidebar-nav"');
    expect(htmlOut).toContain('Equipment Packing Checklist');
  });

  it('renders all structured /terms-and-conditions page sections cleanly with escaping', async () => {
    const termsPageId = '55555555-5555-4555-8555-555555555559';
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: termsPageId,
      title: 'Terms & Conditions',
      slug: 'terms-and-conditions',
      templateKey: 'legal',
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-12-29T00:00:00Z'),
      updatedAt: new Date('2026-12-29T00:00:00Z'),
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Terms & Conditions',
          subheading: 'Clear booking agreements and safety responsibilities.',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'terms_hero_showcase',
            title: 'Terms & Conditions',
            subtitle: 'Clear booking agreements and safety responsibilities.',
            showLastUpdated: true,
            lastUpdatedLabel: 'Last Updated:',
            lastUpdatedDate: 'August 2026',
            backgroundImageUrl:
              'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80',
            overlayStrength: 'deep',
          },
        },
        {
          sectionKey: 'contract-agreement',
          blockType: 'text_block',
          heading: 'Contract Agreement',
          subheading: null,
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'terms_contract_card',
            icon: 'file_text',
            title: 'Contract Agreement',
            paragraphs: ['Welcome to Namaste Hiking Trek Pvt. Ltd. <script>alert(1)</script>'],
            showHighlightBox: true,
            highlightTone: 'emerald',
            highlightTitle: 'Operational License:',
            highlightBody: 'We operate strictly under the laws of Nepal (NMA & TAAN).',
          },
        },
        {
          sectionKey: 'cancellation',
          blockType: 'text_block',
          heading: '2. Cancellation & Refund Policy',
          subheading: null,
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'terms_bullet_card',
            icon: 'x_circle',
            anchorId: 'cancellation',
            title: '2. Cancellation & Refund Policy',
            introParagraph:
              'Written notification must be submitted to info@namastehikingtrek.com. Fees apply:',
            inlineEmailAddress: 'info@namastehikingtrek.com',
            bulletItems: [
              { label: 'More than 30 Days Prior to Departure', description: '20% deposit transferable within 24 months.' },
            ],
            showHighlightBox: false,
          },
        },
        {
          sectionKey: 'mandatory-insurance',
          blockType: 'text_block',
          heading: '3. Mandatory High-Altitude Insurance',
          subheading: null,
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'terms_narrative_card',
            icon: 'shield',
            anchorId: 'insurance',
            title: '3. Mandatory High-Altitude Insurance',
            paragraphs: ['Comprehensive travel insurance is mandatory.'],
            showHighlightBox: true,
            highlightTone: 'red',
            highlightTitle: 'Insurance Requirement:',
            highlightBody: 'Must cover trekking up to 5,500 meters and helicopter rescue.',
            closingParagraphs: ['Namaste Hiking Trek coordinates immediate helicopter rescue.'],
          },
        },
        {
          sectionKey: 'governing-law-dispute',
          blockType: 'contact_info',
          heading: '7. Governing Law & Dispute Resolution',
          subheading: null,
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'terms_governing_law_contact',
            icon: 'landmark',
            anchorId: 'governing-law',
            title: '7. Governing Law & Dispute Resolution',
            paragraphs: ['Governed strictly by the laws of Nepal.'],
            contactBoxTone: 'blue',
            contactBoxTitle: 'Contact Operations Team:',
            emailLabel: 'Email:',
            emailAddress: 'info@namastehikingtrek.com',
            phoneLabel: 'WhatsApp / Phone:',
            phoneDisplay: '+977 984-9009919',
            phoneUrl: 'https://wa.me/9779849009919',
            officeLabel: 'Head Office:',
            officeAddress: 'Ekata Basti Marg, Nayabazar (KMC-16), Kathmandu, Nepal',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: termsPageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('terms-and-conditions.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="terms-hero"');
    expect(htmlOut).toContain('Last Updated: August 2026');
    expect(htmlOut).toContain('Operational License:');
    expect(htmlOut).not.toContain('<script>alert(1)</script>');
    expect(htmlOut).toContain('id="cancellation"');
    expect(htmlOut).toContain('href="mailto:info@namastehikingtrek.com"');
    expect(htmlOut).toContain('border-left: 4px solid #ef4444');
    expect(htmlOut).toContain('Insurance Requirement:');
    expect(htmlOut).toContain('Namaste Hiking Trek coordinates immediate helicopter rescue.');
    expect(htmlOut).toContain('border-left: 4px solid #3b82f6');
    expect(htmlOut).toContain('Contact Operations Team:');
    expect(htmlOut).toContain('+977 984-9009919');
  });

  it('renders all 8 structured /restricted-area-treks-nepal sections cleanly with escaping and inline styles', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Restricted Area Treks in Nepal',
      slug: 'restricted-area-treks-nepal',
      templateKey: 'directory',
      status: PublicationStatus.PUBLISHED,
      updatedAt: new Date('2026-12-29T00:00:00.000Z'),
      sections: [
        {
          sectionKey: 'restricted-area-hero',
          blockType: 'hero_banner',
          heading: 'Restricted Area Treks in Nepal',
          subheading: 'Crowd-free Himalayan borderlands <script>xss()</script>',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'restricted_area_hero',
            title: 'Restricted Area Treks in Nepal',
            description: 'Crowd-free Himalayan borderlands <script>xss()</script>',
            backgroundImageUrl: 'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
            primaryCtaLabel: 'Explore Restricted Area Treks ↓',
            primaryCtaHref: '#best-treks',
            secondaryCtaLabel: 'Plan Your Restricted Area Trek',
            secondaryCtaOpensModal: true,
          },
        },
        {
          sectionKey: 'best-treks',
          blockType: 'feature_grid',
          heading: 'Best Restricted Area Treks in Nepal',
          subheading: 'Curated government-permitted expeditions.',
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'restricted_area_best_treks',
            heading: 'Best Restricted Area Treks in Nepal',
            subtitle: 'Curated government-permitted expeditions.',
            cards: [
              {
                title: 'Upper Mustang Lo Manthang Trek',
                url: 'treks/upper-mustang-trek',
                imageSrc: 'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
                imageAlt: 'Upper Mustang Lo Manthang Trek',
                durationLabel: '14 Days',
                subregionLabel: 'Mustang Region',
                ratingText: '5.0 · Verified',
                starCount: 5,
                priceLabel: 'Starting from',
                priceText: '$1,650',
                statPrimaryLabel: 'Max',
                statPrimaryValue: '3,840 m',
                difficultyLabel: 'Moderate',
                tags: ['HIMALAYAN TREK', 'MUSTANG REGION', 'MODERATE'],
                summary: 'Forbidden Kingdom of Lo past Kagbeni.',
                ctaLabel: 'Inquire Now',
                inquiryTitle: 'Upper Mustang Lo Manthang Trek',
                trustNote: '✓ Licensed Local Operator',
                itineraryLinkLabel: 'View Itinerary →',
              },
            ],
          },
        },
        {
          sectionKey: 'compare-restricted-area-treks',
          blockType: 'comparison_table',
          heading: 'Compare Restricted Area Treks',
          subheading: 'Side-by-side comparison of RAP tiers.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'restricted_area_compare',
            heading: 'Compare Restricted Area Treks',
            subtitle: 'Side-by-side comparison of RAP tiers.',
            columnLabels: {
              trek: 'Trek',
              experience: 'Experience',
              challenge: 'Terrain / Challenge',
              highlights: 'Main Highlights',
            },
            compareRows: [
              {
                trekName: 'Upper Mustang',
                icon: 'landmark',
                experience: 'Walled Kingdom (14 Days | RAP $500/10d)',
                challengeLevel: 2,
                challengeLabel: 'Moderate (4,230m)',
                highlights: 'Lo Manthang (3,840m), Chhoser sky caves',
              },
            ],
          },
        },
        {
          sectionKey: 'choose-your-trek-by-experience',
          blockType: 'feature_grid',
          heading: 'Choose Your Trek by Experience',
          subheading: 'Match your dream restricted frontier.',
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'restricted_area_experiences',
            heading: 'Choose Your Trek by Experience',
            subtitle: 'Match your dream restricted frontier.',
            cards: [
              {
                title: 'Forbidden Kingdom Seekers',
                description: 'Walk behind medieval earthen walls in Lo Manthang.',
                imageSrc: 'images/treks/upper-mustang/upper-mustang-kagbeni-gateway-04.jpg',
                imageAlt: 'Forbidden Kingdom Seekers',
                linkLabel: 'View Treks →',
                linkUrl: 'treks/upper-mustang-trek',
              },
            ],
          },
        },
        {
          sectionKey: 'restricted-area-guide',
          blockType: 'feature_grid',
          heading: "Why Trek Nepal's Restricted Areas?",
          subheading: null,
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'restricted_area_guide',
            whyHeading: "Why Trek Nepal's Restricted Areas?",
            whyItems: ['Strict permit caps preserve authentic architecture'],
            seasonsHeading: 'Best Time to Trek',
            seasons: [
              {
                label: 'Monsoon / Summer (Jun–Aug)',
                note: 'Dry rain-shadow trekking in Mustang & Dolpo.',
                badgeText: 'Best: Mustang & Dolpo',
                badgeTone: 'excellent',
              },
            ],
            seasonsLinkLabel: 'View Detailed Season Guide →',
            seasonsLinkUrl: 'nepal-travel-guide',
            altitudeHeading: 'Altitude & Safety',
            altitudeItems: ['Mandatory licensed agency guide with pulse oximetry'],
            altitudeLinkLabel: 'Learn More →',
            altitudeLinkUrl: 'nepal-travel-guide',
          },
        },
        {
          sectionKey: 'restricted-area-travel-logistics',
          blockType: 'feature_grid',
          heading: 'Essential Travel Logistics',
          subheading: 'Operational briefing for Nepal RAP filing.',
          sortOrder: 5,
          isVisible: true,
          contentJson: {
            layoutStyle: 'restricted_area_logistics',
            heading: 'Essential Travel Logistics',
            subtitle: 'Operational briefing for Nepal RAP filing.',
            cards: [
              {
                icon: 'permit',
                title: 'Permits & Regulations',
                items: ['Minimum of 2 foreign trekkers + licensed guide required'],
                linkLabel: 'View Permit Details →',
                linkUrl: 'nepal-travel-guide',
              },
            ],
          },
        },
        {
          sectionKey: 'restricted-area-trust-band',
          blockType: 'cta_banner',
          heading: 'Experienced Guides. Proven Support. Real Adventures.',
          subheading: 'Government-registered Kathmandu operator.',
          sortOrder: 6,
          isVisible: true,
          contentJson: {
            layoutStyle: 'restricted_area_trust_band',
            title: 'Experienced Guides. Proven Support. Real Adventures.',
            description: 'Government-registered Kathmandu operator.',
            ctaLabel: 'Request a Custom Itinerary →',
            ctaOpensModal: true,
            pillars: [
              {
                icon: 'guides',
                title: 'Sherpa Guides',
                description: 'Licensed regional guides fluent in checkpoint rules.',
              },
            ],
          },
        },
        {
          sectionKey: 'restricted-area-faq',
          blockType: 'faq_list',
          heading: 'Frequently Asked Questions',
          subheading: null,
          sortOrder: 7,
          isVisible: true,
          contentJson: {
            layoutStyle: 'restricted_area_faq',
            heading: 'Frequently Asked Questions',
            items: [
              {
                question: 'What is a Restricted Area Trek in Nepal?',
                answer: 'Protected borderland regions requiring a special RAP permit.',
              },
            ],
            plannerTitle: 'Ready to Plan Your Restricted Area Trek?',
            plannerDescription: 'Share your month and group size for a route comparison.',
            plannerCtaLabel: 'Talk to a Trek Specialist →',
            plannerOpensModal: true,
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('restricted-area-treks-nepal.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('id="restricted-area-hero"');
    expect(htmlOut).not.toContain('<script>xss()</script>');
    expect(htmlOut).not.toContain('xss()');
    expect(htmlOut).toContain('id="best-treks"');
    expect(htmlOut).toContain('Upper Mustang Lo Manthang Trek');
    expect(htmlOut).toContain('id="compare-restricted-area-treks"');
    expect(htmlOut).toContain('Walled Kingdom (14 Days | RAP $500/10d)');
    expect(htmlOut).toContain('class="experience-grid"');
    expect(htmlOut).toContain('Forbidden Kingdom Seekers');
    expect(htmlOut).toContain('class="region-guide-grid"');
    expect(htmlOut).toContain('Best: Mustang &amp; Dolpo');
    expect(htmlOut).toContain('id="restricted-area-travel-logistics"');
    expect(htmlOut).toContain('Permits &amp; Regulations');
    expect(htmlOut).toContain('id="restricted-area-trust-band"');
    expect(htmlOut).toContain('Sherpa Guides');
    expect(htmlOut).toContain('id="restricted-area-faq"');
    expect(htmlOut).toContain('Ready to Plan Your Restricted Area Trek?');
    expect(htmlOut).toContain('"@type": "FAQPage"');
    expect(htmlOut).toContain('js/trip-card.js');
    expect(htmlOut).toContain('js/inquiry-modal.js');
  });

  it('renders all 11 structured /why-us page sections with safe escaping and FAQPage schema', async () => {
    const pageId = '99999999-9999-4999-8999-999999999999';
    mockPrisma.page.findFirst.mockResolvedValue({
      id: pageId,
      title: 'Why Choose Us',
      slug: 'why-us',
      templateKey: 'company',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Why Namaste Hiking Trek? Direct Local Expertise in the Himalayas',
          subheading: 'Led by Lal Gurung <script>xss()</script>',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_hero_showcase',
            heroStyle: 'why_us_hero_showcase',
            titleLead: 'Why Namaste Hiking Trek?',
            titleAccent: 'Direct Local Expertise in the Himalayas',
            leadText: 'Led by Lal Gurung <script>xss()</script>',
            backgroundImage: 'images/hero-himalayas.jpg',
            metrics: [
              { icon: 'award', value: '2024 & 2025', label: 'TripAdvisor Best of Best', highlight: true },
            ],
          },
        },
        {
          sectionKey: 'founder-message',
          blockType: 'text_block',
          heading: "Founder's Message — Lal Gurung",
          subheading: null,
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_founder_message',
            photoUrl: 'team images/lal-gurunng.avif',
            photoAlt: 'Lal Gurung',
            quote: '"Treat every guest as family."',
            founderName: 'Lal Gurung',
            metaItems: [{ icon: 'compass', label: 'Founder & Head of Trekking Operations' }],
          },
        },
        {
          sectionKey: 'comparison',
          blockType: 'comparison_table',
          heading: 'How We Compare Across Nepal',
          subheading: 'See how we compare.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_comparison_matrix',
            heading: 'How We Compare Across Nepal',
            subheading: 'See how we compare.',
            columns: ['Key Decision Factor', 'Overseas Agencies', 'Budget Operators', 'Namaste Hiking Trek'],
            comparisonRows: [
              {
                icon: 'map_pin',
                factor: 'Direct Local Operator',
                overseasStatus: 'no',
                overseasText: 'Adds 30-40% markup.',
                budgetStatus: 'warn',
                budgetText: 'Cuts corners.',
                brandStatus: 'yes',
                brandText: '100% Direct Kathmandu Operator.',
              },
            ],
          },
        },
        {
          sectionKey: 'pillars',
          blockType: 'feature_grid',
          heading: '12 Reasons Trekkers Choose Namaste Hiking Trek',
          subheading: null,
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_twelve_pillars',
            heading: '12 Reasons Trekkers Choose Namaste Hiking Trek',
            pillars: [
              {
                icon: 'mountain',
                tone: 'emerald',
                title: 'Founder-Led Alpine Pedigree',
                description: '20+ years guiding across the Himalayas.',
                bullets: ['Hands-on trail leadership.'],
              },
            ],
          },
        },
        {
          sectionKey: 'safety-care',
          blockType: 'timeline_steps',
          heading: 'The "Namaste 360°" Daily Safety System',
          subheading: null,
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_safety_system',
            heading: 'The "Namaste 360°" Daily Safety System',
            steps: [
              {
                icon: 'activity',
                tone: 'emerald',
                timeLabel: '07:00 AM • Morning',
                title: 'Vitals & SpO2 Check',
                description: 'Twice-daily pulse oximetry check.',
              },
            ],
            calloutIcon: 'helicopter',
            calloutTitle: 'Zero-Delay Emergency Airborne Rescue Protocol',
            calloutDescription: 'Direct helicopter dispatch lines.',
          },
        },
        {
          sectionKey: 'porter-charter',
          blockType: 'feature_grid',
          heading: 'Our Ethical Porter Welfare Charter: 20–22 kg Strict Cap',
          subheading: null,
          sortOrder: 5,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_porter_charter',
            heading: 'Our Ethical Porter Welfare Charter: 20–22 kg Strict Cap',
            intro: 'We strictly cap porter loads at 20-22 kg.',
            commitments: [{ title: '20–22 kg Strict Load Limit', description: 'Every duffel weighed.' }],
            panelTitle: 'Weight Limit Comparison Across Operators',
            bars: [
              { label: 'Namaste Hiking Trek Standard', valueLabel: '20–22 kg (Safe & Fair)', percent: 63, tone: 'emerald', highlight: true },
            ],
            footnote: '*Aligned with IPPG and KEEP.',
          },
        },
        {
          sectionKey: 'gear-kit',
          blockType: 'feature_grid',
          heading: 'Complimentary 4-Season Expedition Gear Pack',
          subheading: null,
          sortOrder: 6,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_gear_pack',
            heading: 'Complimentary 4-Season Expedition Gear Pack',
            cards: [
              {
                icon: 'shirt',
                tone: 'emerald',
                title: '800-Fill Goose Down Jacket',
                statusLabel: 'Complimentary trek loan',
                description: 'Engineered for sub-zero Himalayan evenings.',
              },
            ],
          },
        },
        {
          sectionKey: 'our-guides',
          blockType: 'team_list',
          heading: 'Meet Your Mountain Leaders',
          subheading: null,
          sortOrder: 7,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_mountain_leaders',
            heading: 'Meet Your Mountain Leaders',
            guides: [
              {
                name: 'Lal Gurung',
                role: 'Founder & Head of Trekking Operations',
                roleIcon: 'compass',
                photoUrl: 'team images/lal-gurunng.avif',
                photoAlt: 'Lal Gurung',
                bio: '20+ years guiding.',
                specialtyIcon: 'shield_check',
                specialties: 'High-altitude risk logistics.',
              },
            ],
            ctaLabel: 'Meet All 15 Licensed Mountain Guides',
            ctaUrl: 'team',
          },
        },
        {
          sectionKey: 'reviews',
          blockType: 'testimonial_showcase',
          heading: 'What Real Trekkers Say on TripAdvisor & Google',
          subheading: null,
          sortOrder: 8,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_reviews_hub',
            heading: 'What Real Trekkers Say on TripAdvisor & Google',
            routeFilterLabel: 'Filter by Route:',
            platformTabs: [{ key: 'all', label: 'All Platforms (123+)', ratingText: '' }],
            routePills: [{ key: 'all', label: 'All Trails' }],
            reviews: [
              {
                platform: 'tripadvisor',
                platformBadge: 'TripAdvisor Verified',
                trekKey: 'everest',
                rating: 5,
                title: '"Unmatched Care"',
                text: 'Twice-daily oximeter checks gave complete confidence.',
                initials: 'JM',
                authorName: 'James & Danielle Miller',
                authorMeta: 'Australia • Everest Base Camp Trek',
              },
            ],
            ctaLabel: 'Read All 123+ Traveler Reviews',
            ctaUrl: 'reviews',
          },
        },
        {
          sectionKey: 'legal-bonded',
          blockType: 'document_gallery',
          heading: 'Government-Authorized Certifications & Bonded Security',
          subheading: null,
          sortOrder: 9,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_certifications_hub',
            heading: 'Government-Authorized Certifications & Bonded Security',
            authorities: [
              {
                typeLabel: 'Tourism License',
                logoUrl: 'images/associations/logo-nepal-gov.svg',
                logoAlt: 'Government of Nepal',
                title: 'Department of Tourism (DoT)',
                description: 'Licensed adventure and trekking agency.',
              },
            ],
            bondedTitle: '100% Bonded Financial Protection for International Bookings',
            bondedDescription: 'Cash security deposits lodged with Government of Nepal.',
            bondedCtaLabel: 'View Stamped Documents',
            bondedCtaUrl: 'legal-documents',
          },
        },
        {
          sectionKey: 'faq',
          blockType: 'faq_list',
          heading: 'Frequently Asked Questions',
          subheading: null,
          sortOrder: 10,
          isVisible: true,
          contentJson: {
            layoutStyle: 'why_us_faq_showcase',
            heading: 'Frequently Asked Questions',
            items: [
              {
                question: 'How does Namaste Hiking Trek handle Acute Mountain Sickness (AMS)?',
                answer: 'Twice-daily pulse oximetry checks and helicopter rescue standby.',
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('why-us.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="why-hero"');
    expect(htmlOut).toContain('class="why-hero-metrics"');
    expect(htmlOut).not.toContain('<script>xss()</script>');
    expect(htmlOut).not.toContain('xss()');
    expect(htmlOut).toContain('class="founder-message-box"');
    expect(htmlOut).toContain('class="comp-table"');
    expect(htmlOut).toContain('class="pillars-grid"');
    expect(htmlOut).toContain('class="safety-timeline-grid"');
    expect(htmlOut).toContain('class="safety-rescue-callout"');
    expect(htmlOut).toContain('class="porter-charter-grid"');
    expect(htmlOut).toContain('class="gear-grid"');
    expect(htmlOut).toContain('class="guides-grid"');
    expect(htmlOut).toContain('class="interactive-review-container"');
    expect(htmlOut).toContain('class="statutory-grid"');
    expect(htmlOut).toContain('class="bonded-banner"');
    expect(htmlOut).toContain('class="faq-frame-container"');
    expect(htmlOut).toContain('"@type": "FAQPage"');
  });

  it('renders all 9 structured /trekking-regions-nepal studio sections with XSS escaping and FAQPage JSON-LD', async () => {
    const pageId = '88888888-8888-4888-8888-888888888888';
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      slug: 'trekking-regions-nepal',
      title: 'Trekking Regions in Nepal',
      templateKey: 'directory',
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-12-28T00:00:00Z'),
      updatedAt: new Date('2026-12-28T00:00:00Z'),
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Trekking Regions in Nepal',
          subheading: 'Explore Nepal regions <script>xss()</script>',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'regions_hub_hero',
            heroStyle: 'regions_hub_hero',
            title: 'Trekking Regions in Nepal',
            description: 'Explore Nepal regions <script>xss()</script>',
            subDescription: 'Discover routes by experience and season.',
            backgroundImageUrl: 'images/hero-himalayas.jpg',
            primaryCtaLabel: 'Explore Trekking Regions ↓',
            primaryCtaUrl: '#explore-regions',
            secondaryCtaLabel: 'Talk to a Trekking Expert ↗',
            secondaryCtaAction: 'inquiry',
          },
        },
        {
          sectionKey: 'range-explorer',
          blockType: 'feature_grid',
          heading: 'Nepal Trekking Regions Map',
          subheading: '800 km across the Great Himalayan Range.',
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'regions_hub_range_explorer',
            heading: 'Nepal Trekking Regions Map',
            subheading: '800 km across the Great Himalayan Range.',
            zones: [
              {
                title: 'Eastern Himalayas',
                pins: [{ label: 'Everest (Khumbu)', href: '#everest' }],
              },
            ],
            axisLabels: ['← Far-Western', 'Central', 'Eastern →'],
          },
        },
        {
          sectionKey: 'quick-finder',
          blockType: 'feature_grid',
          heading: 'Which Trekking Region in Nepal Is Right for You?',
          subheading: 'Filter by trip priority.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'regions_hub_quick_finder',
            heading: 'Which Trekking Region in Nepal Is Right for You?',
            subheading: 'Filter by trip priority.',
            options: [
              {
                subLabel: 'Looking for...',
                title: 'Iconic Himalayan Views',
                targetLabel: '→ Everest',
                href: '#everest',
              },
            ],
          },
        },
        {
          sectionKey: 'region-comparison',
          blockType: 'comparison_table',
          heading: "Compare Nepal's Trekking Regions",
          subheading: 'Compare difficulty and access.',
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'regions_hub_comparison_table',
            heading: "Compare Nepal's Trekking Regions",
            subheading: 'Compare difficulty and access.',
            columns: ['Region', 'Famous Treks', 'Difficulty', 'Best For', 'Access', 'Crowds'],
            comparisonRows: [
              {
                regionName: 'Everest (Khumbu)',
                regionIcon: 'mountain_snow',
                famousTreks: 'EBC, Gokyo Lakes',
                difficultyLabel: 'Moderate – Challenging',
                difficultyLevel: 'moderate_challenging',
                bestFor: 'Sherpa culture',
                accessLabel: 'Flight (Lukla)',
                accessIcon: 'flight',
                crowdLabel: 'High',
                crowdLevel: 'high',
              },
            ],
          },
        },
        {
          sectionKey: 'explore-regions',
          blockType: 'feature_grid',
          heading: 'Explore the Trekking Regions of Nepal',
          subheading: '12 detailed regional profiles.',
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'regions_hub_profiles',
            heading: 'Explore the Trekking Regions of Nepal',
            subheading: '12 detailed regional profiles.',
            regions: [
              {
                anchorId: 'everest',
                title: '1. Everest (Khumbu) Region',
                icon: 'mountain_snow',
                mediaPosition: 'left',
                imageUrl: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
                imageAlt: 'Everest Khumbu Region',
                description: 'Home to Mount Everest.',
                specs: [{ icon: 'trending_up', label: 'Highest Point', value: 'Kala Patthar (5,545 m)' }],
                treksLabel: 'Popular Treks in Everest:',
                treks: [{ label: 'Everest Base Camp (14 Days)', href: 'treks/everest-base-camp-trek' }],
                actions: [{ label: 'Explore Everest Region Hub →', href: 'everest-region-treks', variant: 'primary' }],
              },
            ],
          },
        },
        {
          sectionKey: 'style-and-seasons',
          blockType: 'comparison_table',
          heading: 'Which Part of Nepal Should You Trek? (By Style)',
          subheading: null,
          sortOrder: 5,
          isVisible: true,
          contentJson: {
            layoutStyle: 'regions_hub_style_seasons',
            styleHeading: 'Which Part of Nepal Should You Trek? (By Style)',
            styleCards: [
              {
                icon: 'footprints',
                title: 'For First-Time Trekkers',
                description: 'Reliable teahouses.',
                recommendedPrefix: 'Recommended:',
                recommendedText: 'Annapurna Foothills, Langtang Valley.',
              },
            ],
            seasonHeading: 'Best Trekking Regions in Nepal by Season',
            seasonColumns: ['Season', 'Months', 'Weather', 'Recommended Regions'],
            seasonRows: [
              {
                season: 'Summer / Monsoon',
                seasonTone: 'monsoon',
                months: 'June – August',
                conditions: 'Rain-shadow regions stay dry',
                recommendedRegions: 'Upper Mustang & Upper Dolpo',
                highlightRecommended: true,
              },
            ],
          },
        },
        {
          sectionKey: 'routes-directory',
          blockType: 'feature_grid',
          heading: 'Trekking Routes Directory by Region',
          subheading: null,
          sortOrder: 6,
          isVisible: true,
          contentJson: {
            layoutStyle: 'regions_hub_directory_versus',
            directoryHeading: 'Trekking Routes Directory by Region',
            directoryColumns: [
              {
                title: 'Everest Region',
                links: [{ label: 'Everest Base Camp Trek (14D)', href: 'treks/everest-base-camp-trek' }],
              },
            ],
            versusHeading: 'Everest vs Annapurna: Which Region Should You Choose?',
            versusIntro: 'Compare Nepal’s two flagship regions.',
            versusSides: [
              { title: 'Choose Everest If:', points: ['See Mount Everest in person'] },
              { title: 'Choose Annapurna If:', points: ['Maximum landscape variety'] },
            ],
          },
        },
        {
          sectionKey: 'guide-perspectives',
          blockType: 'team_list',
          heading: 'What Our Guides Say About Each Region',
          subheading: null,
          sortOrder: 7,
          isVisible: true,
          contentJson: {
            layoutStyle: 'regions_hub_guide_perspectives',
            heading: 'What Our Guides Say About Each Region',
            guides: [
              {
                name: 'Lal Gurung',
                role: 'Founder & Head of Operations (20+ Years)',
                avatarUrl: 'images/team/lal-gurung.avif',
                avatarAlt: 'Lal Gurung',
                quote: '"Branching toward Gokyo Lakes delivers pure Himalayan silence."',
              },
            ],
          },
        },
        {
          sectionKey: 'regions-faq',
          blockType: 'faq_list',
          heading: 'Frequently Asked Questions About Trekking Regions in Nepal',
          subheading: null,
          sortOrder: 8,
          isVisible: true,
          contentJson: {
            layoutStyle: 'regions_hub_faq_cta',
            heading: 'Frequently Asked Questions About Trekking Regions in Nepal',
            faqs: [
              {
                question: 'Which region can I trek during the monsoon season?',
                answer: 'Upper Mustang and Upper Dolpo lie in the rain shadow.',
              },
            ],
            items: [
              {
                question: 'Which region can I trek during the monsoon season?',
                answer: 'Upper Mustang and Upper Dolpo lie in the rain shadow.',
              },
            ],
            ctaHeading: 'Not Sure Which Nepal Trekking Region Is Right for You?',
            ctaDescription: 'Talk to our Kathmandu trekking specialists.',
            ctaPrimaryLabel: 'Help Me Choose a Trek',
            ctaPrimaryAction: 'inquiry',
            ctaSecondaryLabel: 'Explore All Treks',
            ctaSecondaryUrl: 'nepal-trekking-packages',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('trekking-regions-nepal.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('class="regions-hero-section regions-hero-fullscreen"');
    expect(htmlOut).not.toContain('<script>xss()</script>');
    expect(htmlOut).not.toContain('xss()');
    expect(htmlOut).toContain('class="range-explorer-card"');
    expect(htmlOut).toContain('class="quick-finder-grid"');
    expect(htmlOut).toContain('class="region-comp-table"');
    expect(htmlOut).toContain('class="templated-region-card"');
    expect(htmlOut).toContain('Kala Patthar (5,545 m)');
    expect(htmlOut).toContain('class="hub-style-grid"');
    expect(htmlOut).toContain('Upper Mustang &amp; Upper Dolpo');
    expect(htmlOut).toContain('class="hub-directory-grid"');
    expect(htmlOut).toContain('class="hub-versus-box"');
    expect(htmlOut).toContain('class="hub-guides-grid"');
    expect(htmlOut).toContain('class="faq-frame-container"');
    expect(htmlOut).toContain('class="hub-cta-card"');
    expect(htmlOut).toContain('"@type": "FAQPage"');
  });

  it('renders all 8 structured /travel-insurance sections inside .guide-layout-split with ins-fullscreen-page body class, XSS escaping, and FAQPage JSON-LD', async () => {
    const pageId = '99999999-9999-4999-8999-999999999999';
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      slug: 'travel-insurance',
      title: 'Travel & Helicopter Insurance',
      templateKey: 'travel_guide',
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-12-29T00:00:00Z'),
      updatedAt: new Date('2026-12-29T00:00:00Z'),
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Nepal Trekking Travel & Helicopter Insurance',
          subheading: 'Mandatory high-altitude coverage <script>xss()</script>',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_insurance_hero',
            heroStyle: 'travel_insurance_hero',
            title: 'Nepal Trekking Travel & Helicopter Insurance',
            description: 'Mandatory high-altitude coverage <script>xss()</script>',
            backgroundImageUrl: 'images/himalayan-bg.jpg',
            primaryCtaLabel: 'Check Policy Requirements',
            primaryCtaUrl: '#coverage',
            secondaryCtaLabel: 'Verify My Policy With Our Team',
            secondaryCtaAction: 'inquiry',
            cardTitle: 'Mandatory Trekking Insurance Standard',
            specs: [
              { label: 'Minimum Altitude Cover', value: 'Up to 6,000m', icon: 'mountain' },
              { label: 'Charter Cost Avoided', value: '$3,000 to $5,000 USD', icon: 'dollar_circle' },
            ],
            alertStrong: 'Watch for altitude caps:',
            alertBody: 'Standard policies cap at 3,000m.',
          },
        },
        {
          sectionKey: 'altitude_clause_callout',
          blockType: 'text_block',
          heading: 'The Non-Negotiable 6,000m Altitude Clause',
          subheading: null,
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_insurance_callout',
            tone: 'emergency',
            title: 'The Non-Negotiable 6,000m Altitude Clause',
            leadText: 'Standard policies exclude high altitude.',
            highlightClause: 'Your policy must explicitly state 6,000m helicopter rescue.',
            trailingText: 'Without this, upfront cash guarantees are required.',
          },
        },
        {
          sectionKey: 'coverage',
          blockType: 'feature_grid',
          heading: 'Checklist: What Your Policy Must Include',
          subheading: 'Verify all 5 provisions.',
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_insurance_coverage',
            anchorId: 'coverage',
            heading: 'Checklist: What Your Policy Must Include',
            lead: 'Verify all 5 provisions.',
            provisions: [
              { title: 'Emergency Helicopter Evacuation up to 6,000m', description: 'Direct airlift.', featured: true },
              { title: 'Inpatient Hospitalization', description: 'CIWEC & Era Hospital.', featured: false },
            ],
          },
        },
        {
          sectionKey: 'altitude_guide',
          blockType: 'comparison_table',
          heading: "Match Your Policy to Your Trek's Altitude",
          subheading: null,
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_insurance_altitude_table',
            anchorId: 'altitude-guide',
            heading: "Match Your Policy to Your Trek's Altitude",
            columnHeaders: ['Trek Category', 'Example Routes', 'Required Altitude Cover'],
            tierRows: [
              { category: 'Classic High-Altitude Treks', routes: 'Everest Base Camp (5,364m)', requiredCover: 'Up to 6,000m', icon: 'mountain' },
            ],
          },
        },
        {
          sectionKey: 'providers',
          blockType: 'feature_grid',
          heading: 'Recommended High-Altitude Travel Insurers',
          subheading: null,
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_insurance_providers',
            anchorId: 'providers',
            heading: 'Recommended High-Altitude Travel Insurers',
            providers: [
              { name: 'Global Rescue', description: 'Dedicated rescue desk.', availabilityLabel: 'Availability', availabilityValue: 'Worldwide', icon: 'shield_plus' },
            ],
          },
        },
        {
          sectionKey: 'rescue_protocol',
          blockType: 'timeline_steps',
          heading: 'How Helicopter Evacuation Works in Nepal',
          subheading: null,
          sortOrder: 5,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_insurance_rescue_protocol',
            anchorId: 'rescue-protocol',
            heading: 'How Helicopter Evacuation Works in Nepal',
            steps: [
              { stepNumber: '1', title: 'Clinical Assessment on Trail', description: 'SpO2 & vitals triage.' },
            ],
          },
        },
        {
          sectionKey: 'faqs',
          blockType: 'faq_list',
          heading: 'Insurance FAQs',
          subheading: null,
          sortOrder: 6,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_insurance_faqs',
            anchorId: 'faqs',
            heading: 'Insurance FAQs',
            items: [
              { question: 'What happens if my insurance does not cover 6,000 meters?', answer: 'Insurers refuse dispatch payment.' },
            ],
          },
        },
        {
          sectionKey: 'sidebar_nav',
          blockType: 'feature_grid',
          heading: 'Insurance Guide',
          subheading: null,
          sortOrder: 7,
          isVisible: true,
          contentJson: {
            layoutStyle: 'travel_insurance_sidebar',
            title: 'Insurance Guide',
            navLinks: [{ label: 'Mandatory Coverage Items', href: '#coverage', icon: 'check_square' }],
            relatedTitle: 'Explore More Guides',
            relatedGuides: [{ label: 'Recommended Medical Kit', href: 'recommended-medical-kit' }],
            verifyCardVisible: true,
            verifyTitle: 'Unsure if your policy qualifies?',
            verifyDescription: 'Send us your policy wording.',
            verifyPrimaryLabel: 'Ask Our Kathmandu Team',
            verifyPrimaryAction: 'inquiry',
            verifyWhatsappLabel: 'Chat on WhatsApp',
            verifyWhatsappUrl: 'https://wa.me/9779849009919',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('travel-insurance.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('<body class="ins-fullscreen-page">');
    expect(htmlOut).toContain('class="ins-hero-fullscreen"');
    expect(htmlOut).toContain('class="ins-hero-card"');
    expect(htmlOut).not.toContain('<script>xss()</script>');
    expect(htmlOut).not.toContain('xss()');
    expect(htmlOut).toContain('class="guide-layout-split"');
    expect(htmlOut).toContain('class="guide-callout guide-callout-emergency"');
    expect(htmlOut).toContain('class="ins-checklist-featured"');
    expect(htmlOut).toContain('class="ins-checklist-grid"');
    expect(htmlOut).toContain('class="guide-data-table ins-altitude-table"');
    expect(htmlOut).toContain('class="ins-providers-grid"');
    expect(htmlOut).toContain('class="ins-protocol-timeline"');
    expect(htmlOut).toContain('class="faq-frame-container"');
    expect(htmlOut).toContain('class="ins-sidebar-verify-card"');
    expect(htmlOut).toContain('"@type": "FAQPage"');
    expect(htmlOut).toContain('js/inquiry-modal.js');
  });

  it('auto-syncs existing published website pages on save and protects them from deletion when unpublished', async () => {
    const mkdirSpy = vi.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined as any);
    const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation(() => undefined);
    const unlinkSpy = vi.spyOn(fs, 'unlinkSync').mockImplementation(() => undefined);

    const realReadFileSync = fs.readFileSync.bind(fs);
    const readSpy = vi.spyOn(fs, 'readFileSync').mockImplementation((filePath: any, options?: any) => {
      const normalized = String(filePath).replace(/\\/g, '/');
      if (normalized.endsWith('/about-us.html')) {
        return '<!DOCTYPE html><html><body>Legacy handcrafted About Us</body></html>';
      }
      return realReadFileSync(filePath, options);
    });

    const syncResult = await syncEntityHtmlIfSafe(
      'page',
      pageId,
      'about-us',
      PublicationStatus.PUBLISHED,
      { actorId: 'user-full' },
      { allowInTest: true }
    );

    expect(syncResult.written).toBe(true);
    expect(syncResult.reason).toBe('updated');
    expect(syncResult.path).toBe('about-us.html');
    expect(mkdirSpy).toHaveBeenCalled();
    expect(writeSpy).toHaveBeenCalledTimes(1);
    const writtenHtml = String(writeSpy.mock.calls[0][1]);
    expect(writtenHtml).toContain('Local Himalayan Experts');
    expect(writtenHtml).toContain(CMS_SYNCED_MARKER);
    expect(writtenHtml).not.toContain(CMS_GENERATED_MARKER);

    // Unpublishing an existing/synced website page must preserve the file on disk (no unlink)
    readSpy.mockImplementation((filePath: any, options?: any) => {
      const normalized = String(filePath).replace(/\\/g, '/');
      if (normalized.endsWith('/about-us.html')) {
        return `<!DOCTYPE html><html><body>Synced About Us</body></html>\n${CMS_SYNCED_MARKER}\n`;
      }
      return realReadFileSync(filePath, options);
    });

    const draftResult = await syncEntityHtmlIfSafe(
      'page',
      pageId,
      'about-us',
      PublicationStatus.DRAFT,
      { actorId: 'user-full' },
      { allowInTest: true }
    );

    expect(draftResult.written).toBe(false);
    expect(draftResult.removed).toBe(false);
    expect(draftResult.reason).toBe('not_published');
    expect(unlinkSpy).not.toHaveBeenCalled();

    // Preserves existing static file if CMS page has 0 visible sections
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'About Namaste Hiking Trek',
      slug: 'about-us',
      templateKey: 'standard',
      status: PublicationStatus.PUBLISHED,
      sections: [],
    });

    const emptyResult = await syncEntityHtmlIfSafe(
      'page',
      pageId,
      'about-us',
      PublicationStatus.PUBLISHED,
      { actorId: 'user-full' },
      { allowInTest: true }
    );

    expect(emptyResult.written).toBe(false);
    expect(emptyResult.reason).toBe('existing_custom_html');
    expect(writeSpy).toHaveBeenCalledTimes(1);
  });

  it('renders a Leader / Guide profile page (/team/<slug>) with ../ rootPrefix, Person JSON-LD, and two-column layout', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Lal Gurung',
      slug: 'team/lal-gurung',
      templateKey: 'guide_profile',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 'gp-hero',
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Lal Gurung',
          subheading: 'Dhading, Nepal · 20 Years Experience',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'guide_profile_hero',
            name: 'Lal Gurung',
            role: 'Founder & Head of Trekking Operations',
            teamGroup: 'leadership',
            photoUrl: 'images/team/lal-gurung.avif',
            badgeLabel: 'Govt. Licensed Guide',
            summaryLine: 'Dhading, Nepal · 20 Years Experience',
            quote: 'Every Himalayan expedition begins with careful preparation.',
            primaryCtaLabel: 'Request Lal for Your Trek',
            fastFacts: [{ value: '20 Years', label: 'Experience' }],
          },
        },
        {
          id: 'gp-bio',
          sectionKey: 'bio-details',
          blockType: 'text_block',
          heading: 'About & Mountain Journey',
          subheading: null,
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'guide_profile_bio_details',
            heading: 'About & Mountain Journey',
            paragraphs: ['Born in Dhading, Lal began his mountain career over two decades ago.'],
            sidebar: {
              title: 'Guide Profile Details',
              role: 'Founder & Head of Trekking Operations',
              homeDistrict: 'Dhading, Nepal',
              languages: 'English, Nepali, Gurung',
              qualifications: 'NATHM & NMA Certified',
              longevity: '20 Years active mountain guiding',
              requestCtaLabel: 'Request Lal',
              allTeamLabel: 'View All 13 Team Members',
              allTeamUrl: '../team',
            },
          },
        },
        {
          id: 'gp-treks',
          sectionKey: 'featured-treks',
          blockType: 'feature_grid',
          heading: 'Featured Treks & Expeditions Led',
          subheading: null,
          sortOrder: 2,
          isVisible: true,
          contentJson: {
            layoutStyle: 'guide_profile_treks',
            heading: 'Featured Treks & Expeditions Led',
            treks: [
              {
                title: 'Everest Base Camp Trek',
                meta: '14 Days · 100+ Expeditions Led',
                url: '../treks/everest-base-camp-trek',
                ctaLabel: 'View Trek →',
              },
            ],
          },
        },
        {
          id: 'gp-reviews',
          sectionKey: 'traveler-reviews',
          blockType: 'testimonial_showcase',
          heading: 'What Trekkers Say About Lal',
          subheading: null,
          sortOrder: 3,
          isVisible: true,
          contentJson: {
            layoutStyle: 'guide_profile_reviews',
            heading: 'What Trekkers Say About Lal',
            reviews: [
              {
                author: 'AmarSingh',
                country: 'United States',
                rating: 5,
                trip: 'Annapurna Base Camp Trek',
                date: 'Nov 2025',
                quote: 'Lal Gurung was extremely helpful during planning.',
              },
            ],
          },
        },
        {
          id: 'gp-cta',
          sectionKey: 'reserve-guide-cta',
          blockType: 'cta_banner',
          heading: 'Want Lal Gurung on Your Trek?',
          subheading: 'Tell us your preferred dates.',
          sortOrder: 4,
          isVisible: true,
          contentJson: {
            layoutStyle: 'guide_profile_cta',
            heading: 'Want Lal Gurung on Your Trek?',
            description: 'Tell us your preferred dates.',
            primaryCtaLabel: 'Reserve Your Guide Today',
            secondaryCtaLabel: 'WhatsApp Us Now',
            secondaryCtaUrl: 'https://wa.me/9779849009919',
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('team/lal-gurung.html');
    expect(res.body.data.filename).toBe('lal-gurung.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('property="og:type" content="profile"');
    expect(htmlOut).toContain('"@type": "Person"');
    expect(htmlOut).toContain('"Gurung"');
    expect(htmlOut).toMatch(/href="\.\.\/index\.css\?v=\d+"/);
    expect(htmlOut).toContain('src="../images/team/lal-gurung.avif"');
    expect(htmlOut).toContain('class="profile-hero"');
    expect(htmlOut).toContain('Guide Profile Details');
    expect(htmlOut).toContain('Everest Base Camp Trek');
    expect(htmlOut).toContain('AmarSingh · United States');
    expect(htmlOut).toContain('Want Lal Gurung on Your Trek?');
  });

  it('renders the /team page with full TEAM_PAGE_INLINE_STYLE CSS and responsive grids', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Meet Our Team',
      slug: 'team',
      templateKey: 'company',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          id: 't-hero',
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Meet Our Mountain Team',
          subheading: 'Certified guides',
          sortOrder: 0,
          isVisible: true,
          contentJson: {
            layoutStyle: 'team_hero_showcase',
            title: 'Meet Our Mountain Team',
            description: 'Certified guides',
            trustMetrics: [{ icon: 'award', value: '100% Licensed', label: 'NATHM' }],
          },
        },
        {
          id: 't-lead',
          sectionKey: 'leadership-section',
          blockType: 'team_list',
          heading: 'Expedition Leadership',
          subheading: null,
          sortOrder: 1,
          isVisible: true,
          contentJson: {
            layoutStyle: 'team_leadership_grid',
            heading: 'Expedition Leadership',
            columns: 4,
            members: [
              {
                name: 'Lal Gurung',
                role: 'Founder',
                photoUrl: 'images/team/lal-gurung.avif',
                badgeLabel: 'Dhading Native',
                details: [{ icon: 'mountain', label: 'Experience', value: '20+ Years' }],
                quote: 'Safety first.',
                profileUrl: 'team/lal-gurung',
              },
            ],
          },
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('team.html');
    const htmlOut: string = res.body.data.html;
    expect(htmlOut).toContain('.team-hero-section {');
    expect(htmlOut).toContain('.leadership-card-grid {');
    expect(htmlOut).toContain('.guide-profile-card {');
    expect(htmlOut).toContain('.cert-grid {');
    expect(htmlOut).toContain('.hero-trust-grid {');
    expect(htmlOut).toContain('Lal Gurung');
  });

  it('rolls past-only CMS departure dates forward to upcoming years and filters past rows when upcoming dates exist', async () => {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const pastYear = now.getFullYear() - 1;
    const expectedAugYear = new Date(now.getFullYear(), 7, 5).getTime() >= todayMidnight ? now.getFullYear() : now.getFullYear() + 1;
    const expectedDecYear = new Date(now.getFullYear(), 11, 1).getTime() >= todayMidnight ? now.getFullYear() : now.getFullYear() + 1;

    mockPrisma.trekkingPackage.findFirst.mockResolvedValueOnce({
      id: trekId,
      title: 'Everest Base Camp Trek',
      slug: 'everest-base-camp-trek',
      shortDescription: 'Classic Himalayan trek.',
      fullDescription: 'Classic Himalayan trek.',
      durationDays: 14,
      priceAmount: '1345.00',
      currency: 'USD',
      difficulty: 'CHALLENGING',
      maxAltitudeM: 5364,
      bestSeason: 'Spring & Autumn',
      groupSize: '1-12',
      accommodation: 'Teahouses',
      transportation: 'Flight',
      meals: 'B, L, D',
      startPoint: 'Lukla',
      endPoint: 'Lukla',
      altitudeKey: 'ebc',
      weatherKey: 'ebc',
      status: PublicationStatus.PUBLISHED,
      region: { id: 'reg-ebc', name: 'Everest Region', slug: 'everest-region-treks' },
      featuredImage: null,
      itineraries: [{ dayNumber: 1, title: 'Arrive Kathmandu', description: 'Arrival.' }],
      highlights: [],
      inclusions: [],
      exclusions: [],
      galleryImages: [],
      packageDestinations: [],
      faqs: [],
      sectionsData: {
        bookingDates: {
          heading: 'Booking Dates & Availability for EBC trek',
          departures: [
            { startDate: 'Aug 5', endDate: `Aug 18, ${pastYear}`, status: 'AVAILABLE', spotsLeft: 'Available', price: '$1,345' },
            { startDate: 'Dec 1', endDate: `Dec 14, ${pastYear}`, status: 'GUARANTEED', spotsLeft: '4 spots left', price: '$1,395' },
          ],
        },
      },
    });

    const rolledRes = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'trek', entityId: trekId, writeToDisk: false });

    expect(rolledRes.status).toBe(200);
    const rolledHtml: string = rolledRes.body.data.html;
    expect(rolledHtml).toContain('data-cms-departures="true"');
    expect(rolledHtml).toContain(`data-start-date="${expectedAugYear}-08-05"`);
    expect(rolledHtml).toContain(`Aug 5 – Aug 18, ${expectedAugYear} (14 Days)`);
    expect(rolledHtml).toContain(`data-start-date="${expectedDecYear}-12-01"`);
    expect(rolledHtml).toContain(`Dec 1 – Dec 14, ${expectedDecYear} (14 Days)`);
    expect(rolledHtml).not.toContain(`data-start-date="${pastYear}-08-05"`);

    const futureYear = now.getFullYear() + 2;
    mockPrisma.trekkingPackage.findFirst.mockResolvedValueOnce({
      id: trekId,
      title: 'Everest Base Camp Trek',
      slug: 'everest-base-camp-trek',
      shortDescription: 'Classic Himalayan trek.',
      fullDescription: 'Classic Himalayan trek.',
      durationDays: 14,
      priceAmount: '1345.00',
      currency: 'USD',
      difficulty: 'CHALLENGING',
      maxAltitudeM: 5364,
      bestSeason: 'Spring & Autumn',
      groupSize: '1-12',
      accommodation: 'Teahouses',
      transportation: 'Flight',
      meals: 'B, L, D',
      startPoint: 'Lukla',
      endPoint: 'Lukla',
      altitudeKey: 'ebc',
      weatherKey: 'ebc',
      status: PublicationStatus.PUBLISHED,
      region: { id: 'reg-ebc', name: 'Everest Region', slug: 'everest-region-treks' },
      featuredImage: null,
      itineraries: [{ dayNumber: 1, title: 'Arrive Kathmandu', description: 'Arrival.' }],
      highlights: [],
      inclusions: [],
      exclusions: [],
      galleryImages: [],
      packageDestinations: [],
      faqs: [],
      sectionsData: {
        bookingDates: {
          departures: [
            { startDate: 'Aug 5', endDate: `Aug 18, ${pastYear}`, status: 'AVAILABLE', price: '$1,345' },
            { startDate: `${futureYear}-04-10`, endDate: `${futureYear}-04-23`, status: 'GUARANTEED', price: '$1,420' },
          ],
        },
      },
    });

    const mixedRes = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'trek', entityId: trekId, writeToDisk: false });

    expect(mixedRes.status).toBe(200);
    const mixedHtml: string = mixedRes.body.data.html;
    expect(mixedHtml).toContain(`data-start-date="${futureYear}-04-10"`);
    expect(mixedHtml).toContain(`Apr 10 – Apr 23, ${futureYear} (14 Days)`);
    expect(mixedHtml).not.toContain(`data-start-date="${pastYear}-08-05"`);
  });

  it('renders structured Fixed Departures page with stylesheet, body class, interactive script, and FAQPage schema', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Fixed Departure Treks in Nepal',
      slug: 'fixed-departures',
      templateKey: 'directory',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Fixed Departure Treks in Nepal',
          subheading: 'Browse guaranteed group dates.',
          contentJson: {
            layoutStyle: 'fixed_departures_hero',
            eyebrow: 'Live 2027–2028 Group Schedule',
            title: 'Fixed Departure Treks in Nepal',
            subtitle: 'Browse guaranteed group dates.',
            trustItems: [{ icon: 'shield', label: 'Guaranteed to Run' }],
            showPopularBar: true,
            popularLabel: 'Popular:',
          },
          sortOrder: 0,
          isVisible: true,
        },
        {
          sectionKey: 'departures-workspace',
          blockType: 'feature_grid',
          heading: 'Upcoming Fixed Departures',
          subheading: null,
          contentJson: {
            layoutStyle: 'fixed_departures_workspace',
            sidebarTitle: 'Filter Departures',
            privateBanner: {
              enabled: true,
              heading: "Don't see your ideal departure date?",
              description: 'Start any trek privately.',
              primaryCtaLabel: 'Request Private Date',
              inquiryTitle: 'Custom Private Departure',
              whatsappLabel: 'Chat on WhatsApp',
              whatsappUrl: 'https://wa.me/9779849009919',
            },
          },
          sortOrder: 1,
          isVisible: true,
        },
        {
          sectionKey: 'how-it-works',
          blockType: 'timeline_steps',
          heading: 'How Fixed Departures Work',
          subheading: 'Simple 3-step booking.',
          contentJson: {
            layoutStyle: 'fixed_departures_how_it_works',
            heading: 'How Fixed Departures Work',
            subtitle: 'Simple 3-step booking.',
            steps: [{ stepNumber: '1', title: 'Choose Your Trek', description: 'Pick your dates.' }],
          },
          sortOrder: 2,
          isVisible: true,
        },
        {
          sectionKey: 'faq',
          blockType: 'faq_list',
          heading: 'Fixed Departure FAQs',
          subheading: 'Common questions.',
          contentJson: {
            layoutStyle: 'fixed_departures_faq',
            heading: 'Fixed Departure FAQs',
            subtitle: 'Common questions.',
            items: [
              { question: 'Are departures guaranteed?', answer: 'Yes, all marked Guaranteed run.' },
            ],
          },
          sortOrder: 3,
          isVisible: true,
        },
      ],
    });

    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('fixed-departures.html');
    const html: string = res.body.data.html;
    expect(html).toContain('css/fixed-departures.css');
    expect(html).toContain('class="fd-page-body"');
    expect(html).toContain('id="fd-departures-feed"');
    expect(html).toContain('js/fixed-departures.js');
    expect(html).toContain('How Fixed Departures Work');
    expect(html).toContain('"@type": "FAQPage"');
  });

  it('renders structured News hub page and NewsArticle dispatches under news/<slug>.html', async () => {
    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'News & Trail Updates',
      slug: 'news',
      templateKey: 'directory',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Himalayan Trekking News & Trail Updates',
          subheading: 'Official trail advisories.',
          contentJson: {
            layoutStyle: 'news_hero_showcase',
            titlePrefix: 'Himalayan Trekking News &',
            titleHighlight: 'Trail Updates',
            description: 'Official trail advisories.',
            primaryCtaLabel: 'Read Latest Advisory',
            primaryCtaUrl: 'news/nepal-trekking-permits-and-flight-logistics-update-2027',
          },
          sortOrder: 0,
          isVisible: true,
        },
        {
          sectionKey: 'featured-news',
          blockType: 'text_block',
          heading: 'Spring 2027 Trail Update',
          subheading: 'Essential permit advisory.',
          contentJson: {
            layoutStyle: 'news_featured_story',
            categoryBadge: 'Trail & Permits',
            title: 'Spring 2027 Trail Update',
            excerpt: 'Essential permit advisory.',
            authorName: 'Lal Gurung',
            publishedLabel: 'Published Jan 1, 2027',
            ctaLabel: 'Read Full Story →',
            ctaUrl: 'news/nepal-trekking-permits-and-flight-logistics-update-2027',
          },
          sortOrder: 1,
          isVisible: true,
        },
        {
          sectionKey: 'latest-news',
          blockType: 'feature_grid',
          heading: 'Latest News & Dispatches',
          subheading: null,
          contentJson: {
            layoutStyle: 'news_dispatches_grid',
            heading: 'Latest News & Dispatches',
            columns: 3,
            filters: [
              { key: 'all', label: 'All News' },
              { key: 'trail-permits', label: 'Trail & Permits' },
            ],
            dispatches: [
              {
                id: 'd1',
                category: 'Trail & Permits',
                categoryKey: 'trail-permits',
                publishedDate: 'Jan 1, 2027',
                title: 'Permit & Lukla Update',
                excerpt: 'Manthali flight advice.',
                imageUrl: 'images/hero-himalayas.jpg',
                imageAlt: 'Lukla update',
                linkLabel: 'Read Story →',
                linkUrl: 'news/nepal-trekking-permits-and-flight-logistics-update-2027',
              },
            ],
          },
          sortOrder: 2,
          isVisible: true,
        },
        {
          sectionKey: 'news-newsletter',
          blockType: 'cta_banner',
          heading: 'Subscribe to Himalayan Trail Updates',
          subheading: 'Get trail alerts.',
          contentJson: {
            layoutStyle: 'news_newsletter_cta',
            heading: 'Subscribe to Himalayan Trail Updates',
            description: 'Get trail alerts.',
            formId: 'news-newsletter-form',
          },
          sortOrder: 3,
          isVisible: true,
        },
      ],
    });

    const hubRes = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(hubRes.status).toBe(200);
    expect(hubRes.body.data.relativePath).toBe('news.html');
    const hubHtml: string = hubRes.body.data.html;
    expect(hubHtml).toContain('class="news-hero"');
    expect(hubHtml).toContain('class="card news-featured-card"');
    expect(hubHtml).toContain('id="news-container"');
    expect(hubHtml).toContain('news-filter-btn');
    expect(hubHtml).toContain('id="news-newsletter-form"');

    mockPrisma.blogPost.findFirst.mockResolvedValueOnce({
      id: blogId,
      title: 'Nepal Trekking Permits & Flight Update 2027',
      slug: 'nepal-trekking-permits-and-flight-logistics-update-2027',
      excerpt: 'Essential pre-season advisory.',
      contentJson: {
        schemaVersion: 2,
        postType: 'news',
        editorMode: 'richtext',
        lead: 'Essential pre-season advisory.',
        updatedDate: '1 January 2027',
        isoDate: '2027-01-01',
      },
      contentHtmlSanitized: '<h2>Permit Overview</h2><p>Permits are required across all regions.</p>',
      readingTimeMin: 4,
      isFeatured: true,
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2027-01-01T00:00:00Z'),
      createdAt: new Date('2027-01-01T00:00:00Z'),
      updatedAt: new Date('2027-01-01T00:00:00Z'),
      author: { id: 'u1', fullName: 'Lal Gurung', avatarUrl: null },
      category: { id: 'c1', name: 'Trail & Permits', slug: 'trail-permits' },
      featuredImage: null,
      postTags: [],
      galleryImages: [],
      relatedPosts: [],
    });

    const newsArticleRes = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'blog', entityId: blogId, writeToDisk: false });

    expect(newsArticleRes.status).toBe(200);
    expect(newsArticleRes.body.data.relativePath).toBe(
      'news/nepal-trekking-permits-and-flight-logistics-update-2027.html'
    );
    const articleHtml: string = newsArticleRes.body.data.html;
    expect(articleHtml).toContain('"@type": "NewsArticle"');
    expect(articleHtml).toContain('href="../news">News</a>');
    expect(articleHtml).toContain('Reported by');
    expect(articleHtml).toContain('Published: 1 January 2027');
  });

  it('recovers clean featured news CTA label/URL from corrupted extractor data and preserves custom labels', async () => {
    const title = 'Nepal Trekking Permits, Lukla Flight Logistics & Spring 2027 Trail Update';
    const corruptedLabel =
      'Trail & Permits Nepal Trekking Permits, Lukla Flight Logistics & Spring 2027 Trail Update Essential pre-season advisory covering Everest, Annapurna, Manaslu, and Langtang permits, Ramechhap (Manthali) peak-season Lukla transfers, and buffer-day planning. By Lal Gurung · Published Jan 1, 2027 Read Full Story →';

    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'News & Trail Updates',
      slug: 'news',
      templateKey: 'directory',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'featured-news',
          blockType: 'text_block',
          heading: title,
          subheading: 'Essential pre-season advisory.',
          contentJson: {
            layoutStyle: 'news_featured_story',
            categoryBadge: 'Trail & Permits',
            title,
            excerpt: 'Essential pre-season advisory.',
            authorName: 'Lal Gurung',
            publishedLabel: 'Published Jan 1, 2027',
            ctaLabel: corruptedLabel,
            ctaUrl: '',
            linkedNewsSlug: 'nepal-trekking-permits-and-flight-logistics-update-2027',
          },
          sortOrder: 0,
          isVisible: true,
        },
      ],
    });

    const corruptedRes = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(corruptedRes.status).toBe(200);
    const corruptedHtml: string = corruptedRes.body.data.html;
    expect(corruptedHtml).toContain(
      '<a href="news/nepal-trekking-permits-and-flight-logistics-update-2027" class="btn btn-primary" style="padding: 10px 22px;">Read Full Story →</a>'
    );
    expect(corruptedHtml).not.toContain('Essential pre-season advisory covering Everest');

    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'News & Trail Updates',
      slug: 'news',
      templateKey: 'directory',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'featured-news',
          blockType: 'text_block',
          heading: title,
          subheading: 'Essential pre-season advisory.',
          contentJson: {
            layoutStyle: 'news_featured_story',
            categoryBadge: 'Trail & Permits',
            title,
            excerpt: 'Essential pre-season advisory.',
            ctaLabel: 'Read Full Spring 2027 Advisory →',
            ctaUrl: 'news/nepal-trekking-permits-and-flight-logistics-update-2027',
          },
          sortOrder: 0,
          isVisible: true,
        },
      ],
    });

    const customRes = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(customRes.status).toBe(200);
    expect(customRes.body.data.html).toContain('>Read Full Spring 2027 Advisory →</a>');
  });
});
