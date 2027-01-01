/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 4 sections of the Namaste Hiking Trek News hub page (`news.html`).
 *
 * Sections on /news:
 *  1. News Editorial Hero Banner      (`news_hero_showcase`)
 *  2. Featured News Story Split Card  (`news_featured_story`)
 *  3. Latest News & Dispatches Grid   (`news_dispatches_grid`)
 *  4. Trail Updates Newsletter Banner (`news_newsletter_cta`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type NewsPageSectionKind =
  | 'news_hero_showcase'
  | 'news_featured_story'
  | 'news_dispatches_grid'
  | 'news_newsletter_cta';

export const NEWS_PAGE_SECTION_LABELS: Record<NewsPageSectionKind, string> = {
  news_hero_showcase: 'News Editorial Hero',
  news_featured_story: 'Featured News Story',
  news_dispatches_grid: 'Dispatches & Filters Grid',
  news_newsletter_cta: 'Trail Updates Newsletter',
};

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveNewsPreviewUrl(src: string): string {
  const s = String(src || '').trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asBool(val: unknown, fallback: boolean): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function asArr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

export function resolveNewsPageSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): NewsPageSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in NEWS_PAGE_SECTION_LABELS) {
    return explicitStyle as NewsPageSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'news') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('news-hero')) {
    return 'news_hero_showcase';
  }
  if (key === 'featured-news' || key === 'featured_news' || key.includes('featured')) {
    return 'news_featured_story';
  }
  if (
    key === 'latest-news' ||
    key === 'latest_news' ||
    key.includes('dispatch') ||
    sec.blockType === 'feature_grid' ||
    /latest news/i.test(h)
  ) {
    return 'news_dispatches_grid';
  }
  if (
    key === 'news-newsletter' ||
    key === 'news_newsletter' ||
    key.includes('newsletter') ||
    sec.blockType === 'cta_banner'
  ) {
    return 'news_newsletter_cta';
  }

  return null;
}

// ============================================================================
// 1. NEWS EDITORIAL HERO (section.news-hero)
// ============================================================================

export interface NewsHeroData {
  layoutStyle: 'news_hero_showcase';
  titlePrefix: string;
  titleHighlight: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  showEmeraldGlow: boolean;
}

export const DEFAULT_NEWS_HERO_DATA: NewsHeroData = {
  layoutStyle: 'news_hero_showcase',
  titlePrefix: 'Himalayan Trekking News &',
  titleHighlight: 'Trail Updates',
  description:
    'Official trail advisories, Nepal permit announcements, Lukla flight schedules, seasonal departure news, and community dispatches from our Kathmandu operations desk.',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  primaryCtaLabel: 'Read Latest Advisory',
  primaryCtaUrl: 'news/nepal-trekking-permits-and-flight-logistics-update-2027',
  secondaryCtaLabel: 'Browse All Dispatches',
  secondaryCtaUrl: '#latest-news',
  showEmeraldGlow: true,
};

export function normalizeNewsHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NewsHeroData {
  const c = asObj(contentJson);
  const hasExplicit = typeof c.titlePrefix === 'string' || typeof c.titleHighlight === 'string';
  const rawHeading = asStr(heading).trim();
  const ampIdx = rawHeading.indexOf('&');
  const inferredPrefix =
    ampIdx > 0 ? rawHeading.slice(0, ampIdx + 1).trim() : rawHeading || DEFAULT_NEWS_HERO_DATA.titlePrefix;
  const inferredHighlight =
    ampIdx > 0 ? rawHeading.slice(ampIdx + 1).trim() : DEFAULT_NEWS_HERO_DATA.titleHighlight;

  return {
    layoutStyle: 'news_hero_showcase',
    titlePrefix: hasExplicit ? asStr(c.titlePrefix) : inferredPrefix,
    titleHighlight: hasExplicit ? asStr(c.titleHighlight) : inferredHighlight,
    description: asStr(c.description) || asStr(subheading) || DEFAULT_NEWS_HERO_DATA.description,
    backgroundImageUrl:
      asStr(c.backgroundImageUrl) || asStr(c.imageUrl) || DEFAULT_NEWS_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(c.primaryCtaLabel) || asStr(c.ctaLabel) || DEFAULT_NEWS_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(c.primaryCtaUrl) || asStr(c.ctaUrl) || DEFAULT_NEWS_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      typeof c.secondaryCtaLabel === 'string'
        ? c.secondaryCtaLabel
        : DEFAULT_NEWS_HERO_DATA.secondaryCtaLabel,
    secondaryCtaUrl: asStr(c.secondaryCtaUrl) || DEFAULT_NEWS_HERO_DATA.secondaryCtaUrl,
    showEmeraldGlow: asBool(c.showEmeraldGlow, true),
  };
}

export function serializeNewsHeroContent(
  existing: Record<string, unknown> | null | undefined,
  data: NewsHeroData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'news_hero_showcase',
    heroStyle: 'news_hero_showcase',
    titlePrefix: data.titlePrefix,
    titleHighlight: data.titleHighlight,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaText: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
    showEmeraldGlow: data.showEmeraldGlow,
  };
}

// ============================================================================
// 2. FEATURED NEWS STORY (section#featured-news)
// ============================================================================

export interface NewsFeaturedStoryData {
  layoutStyle: 'news_featured_story';
  categoryBadge: string;
  title: string;
  excerpt: string;
  authorName: string;
  publishedLabel: string;
  imageUrl: string;
  imageAlt: string;
  imageObjectPosition: string;
  ctaLabel: string;
  ctaUrl: string;
  linkedNewsSlug: string;
}

export const DEFAULT_NEWS_FEATURED_STORY_DATA: NewsFeaturedStoryData = {
  layoutStyle: 'news_featured_story',
  categoryBadge: 'Trail & Permits',
  title: 'Nepal Trekking Permits, Lukla Flight Logistics & Spring 2027 Trail Update',
  excerpt:
    'Essential pre-season advisory covering Everest, Annapurna, Manaslu, and Langtang permits, Ramechhap (Manthali) peak-season Lukla transfers, and buffer-day planning.',
  authorName: 'Lal Gurung',
  publishedLabel: 'Published Jan 1, 2027',
  imageUrl: 'images/treks/everest-base-camp/everest-base-camp-ama-dablam-view-pangboche-33.jpg',
  imageAlt: 'View of Ama Dablam along the Everest Base Camp trail near Pangboche, Nepal',
  imageObjectPosition: 'center',
  ctaLabel: 'Read Full Story →',
  ctaUrl: 'news/nepal-trekking-permits-and-flight-logistics-update-2027',
  linkedNewsSlug: 'nepal-trekking-permits-and-flight-logistics-update-2027',
};

function sanitizeFeaturedCtaLabel(rawLabel: string, title: string): string {
  const trimmed = rawLabel.trim();
  if (!trimmed) return 'Read Full Story →';
  if (title && trimmed.length > 80 && trimmed.includes(title)) {
    const trailingMatch = trimmed.match(
      /(Read\s+(?:Full\s+)?(?:Story|Advisory|Update|More)\s*→?)$/i
    );
    return trailingMatch ? trailingMatch[1].trim() : 'Read Full Story →';
  }
  return trimmed;
}

export function normalizeNewsFeaturedStoryData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NewsFeaturedStoryData {
  const c = asObj(contentJson);
  const title = asStr(c.title) || asStr(heading) || DEFAULT_NEWS_FEATURED_STORY_DATA.title;
  const linkedNewsSlug = asStr(c.linkedNewsSlug).trim().replace(/^\/+|\/+$/g, '');
  return {
    layoutStyle: 'news_featured_story',
    categoryBadge:
      asStr(c.categoryBadge || c.badge || c.eyebrow) ||
      DEFAULT_NEWS_FEATURED_STORY_DATA.categoryBadge,
    title,
    excerpt: asStr(c.excerpt) || asStr(subheading) || DEFAULT_NEWS_FEATURED_STORY_DATA.excerpt,
    authorName:
      typeof c.authorName === 'string'
        ? c.authorName
        : DEFAULT_NEWS_FEATURED_STORY_DATA.authorName,
    publishedLabel:
      typeof c.publishedLabel === 'string'
        ? c.publishedLabel
        : DEFAULT_NEWS_FEATURED_STORY_DATA.publishedLabel,
    imageUrl: asStr(c.imageUrl) || DEFAULT_NEWS_FEATURED_STORY_DATA.imageUrl,
    imageAlt:
      asStr(c.imageAlt) || asStr(c.title) || asStr(heading) || DEFAULT_NEWS_FEATURED_STORY_DATA.imageAlt,
    imageObjectPosition: asStr(c.imageObjectPosition) || 'center',
    ctaLabel: sanitizeFeaturedCtaLabel(asStr(c.ctaLabel), title),
    ctaUrl:
      asStr(c.ctaUrl) ||
      (linkedNewsSlug ? `news/${linkedNewsSlug}` : DEFAULT_NEWS_FEATURED_STORY_DATA.ctaUrl),
    linkedNewsSlug,
  };
}

export function serializeNewsFeaturedStoryContent(
  existing: Record<string, unknown> | null | undefined,
  data: NewsFeaturedStoryData
): Record<string, unknown> {
  const byline = [
    data.authorName.trim() ? `By ${data.authorName.trim()}` : '',
    data.publishedLabel.trim(),
  ]
    .filter(Boolean)
    .join(' · ');

  return {
    ...asObj(existing),
    layoutStyle: 'news_featured_story',
    categoryBadge: data.categoryBadge,
    badge: data.categoryBadge,
    eyebrow: data.categoryBadge,
    title: data.title,
    excerpt: data.excerpt,
    authorName: data.authorName,
    publishedLabel: data.publishedLabel,
    imageUrl: data.imageUrl,
    imageAlt: data.imageAlt,
    imageObjectPosition: data.imageObjectPosition,
    ctaLabel: data.ctaLabel,
    ctaUrl: data.ctaUrl,
    linkedNewsSlug: data.linkedNewsSlug,
    body: [data.excerpt, byline].filter(Boolean).join('\n\n'),
  };
}

// ============================================================================
// 3. LATEST NEWS & DISPATCHES GRID (section#latest-news / #news-container)
// ============================================================================

export interface NewsCategoryFilterOption {
  key: string;
  label: string;
}

export interface NewsDispatchCardItem {
  id: string;
  category: string;
  categoryKey: string;
  publishedDate: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  imageAlt: string;
  linkLabel: string;
  linkUrl: string;
}

export interface NewsDispatchesGridData {
  layoutStyle: 'news_dispatches_grid';
  heading: string;
  subheading: string;
  columns: 2 | 3;
  filters: NewsCategoryFilterOption[];
  dispatches: NewsDispatchCardItem[];
}

export const DEFAULT_NEWS_FILTERS: NewsCategoryFilterOption[] = [
  { key: 'all', label: 'All News' },
  { key: 'trail-permits', label: 'Trail & Permits' },
  { key: 'seasonal-updates', label: 'Seasonal Updates' },
  { key: 'company-community', label: 'Company & Community' },
];

export const DEFAULT_NEWS_DISPATCHES_GRID_DATA: NewsDispatchesGridData = {
  layoutStyle: 'news_dispatches_grid',
  heading: 'Latest News & Dispatches',
  subheading: '',
  columns: 3,
  filters: DEFAULT_NEWS_FILTERS.map((f) => ({ ...f })),
  dispatches: [
    {
      id: 'dispatch-permits-2027',
      category: 'Trail & Permits',
      categoryKey: 'trail-permits',
      publishedDate: 'Jan 1, 2027',
      title: 'Nepal Trekking Permits, Lukla Flight Logistics & Spring 2027 Trail Update',
      excerpt:
        'Region-by-region permit checklists, peak-season Manthali flight guidance, and licensed guide requirements before you fly to Kathmandu.',
      imageUrl: 'images/treks/everest-base-camp/everest-base-camp-ama-dablam-view-pangboche-33.jpg',
      imageAlt: 'Ama Dablam view near Pangboche on the Everest Base Camp trail',
      linkLabel: 'Read Story →',
      linkUrl: 'news/nepal-trekking-permits-and-flight-logistics-update-2027',
    },
    {
      id: 'dispatch-spring-2027-departures',
      category: 'Seasonal Updates',
      categoryKey: 'seasonal-updates',
      publishedDate: 'Dec 28, 2026',
      title: 'Spring 2027 Fixed Departures Open for Everest, Annapurna & Manaslu',
      excerpt:
        "Small-group departure windows for March–May 2027, route highlights, and solo-traveler booking options across Nepal's top trails.",
      imageUrl:
        'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-manang-gate-15.jpg',
      imageAlt: 'Trekking group arriving at the Manang village gate on the Annapurna Circuit',
      linkLabel: 'Read Story →',
      linkUrl: 'news/spring-2027-fixed-departures-everest-annapurna-manaslu',
    },
    {
      id: 'dispatch-winter-jackets-csr',
      category: 'Company & Community',
      categoryKey: 'company-community',
      publishedDate: 'Dec 18, 2026',
      title: 'Namaste Hiking Trek Completes Annual Winter Jackets & School Supplies Drive',
      excerpt:
        'Our team delivered warm jackets and classroom stationery to rural students while reinforcing ethical porter welfare standards.',
      imageUrl: 'images/csr/csr-winter-jackets-team.webp',
      imageAlt: 'Namaste Hiking Trek team distributing winter jackets during community outreach',
      linkLabel: 'Read Story →',
      linkUrl: 'news/winter-school-supplies-and-porter-welfare-drive-dhading',
    },
  ],
};

export function slugifyNewsCategoryKey(label: string): string {
  return String(label || '')
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'trail-permits';
}

export function normalizeNewsDispatchesGridData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NewsDispatchesGridData {
  const c = asObj(contentJson);
  const rawFilters = asArr<Record<string, unknown>>(c.filters);
  const filters: NewsCategoryFilterOption[] =
    rawFilters.length > 0
      ? rawFilters.map((f) => ({
          key: asStr(f.key) || 'all',
          label: asStr(f.label) || 'News',
        }))
      : DEFAULT_NEWS_FILTERS.map((f) => ({ ...f }));

  const rawDispatches = asArr<Record<string, unknown>>(c.dispatches);
  const rawItems = asArr<Record<string, unknown>>(c.items);
  const source = rawDispatches.length > 0 ? rawDispatches : rawItems;

  const dispatches: NewsDispatchCardItem[] =
    source.length > 0
      ? source.map((item, idx) => {
          const cat = asStr(item.category || item.badge) || 'Trail & Permits';
          return {
            id: asStr(item.id) || `dispatch-${idx + 1}`,
            category: cat,
            categoryKey: asStr(item.categoryKey) || slugifyNewsCategoryKey(cat),
            publishedDate: asStr(item.publishedDate),
            title: asStr(item.title),
            excerpt: asStr(item.excerpt || item.description),
            imageUrl:
              asStr(item.imageUrl) ||
              DEFAULT_NEWS_DISPATCHES_GRID_DATA.dispatches[idx]?.imageUrl ||
              '',
            imageAlt: asStr(item.imageAlt) || asStr(item.title),
            linkLabel: asStr(item.linkLabel) || 'Read Story →',
            linkUrl: asStr(item.linkUrl),
          };
        })
      : DEFAULT_NEWS_DISPATCHES_GRID_DATA.dispatches.map((d) => ({ ...d }));

  return {
    layoutStyle: 'news_dispatches_grid',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_NEWS_DISPATCHES_GRID_DATA.heading,
    subheading: typeof c.subheading === 'string' ? c.subheading : asStr(subheading),
    columns: c.columns === 2 ? 2 : 3,
    filters,
    dispatches,
  };
}

export function serializeNewsDispatchesGridContent(
  existing: Record<string, unknown> | null | undefined,
  data: NewsDispatchesGridData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'news_dispatches_grid',
    heading: data.heading,
    subheading: data.subheading,
    columns: data.columns,
    filters: data.filters,
    dispatches: data.dispatches,
    items: data.dispatches.map((d) => ({
      badge: d.category,
      title: d.title,
      description: d.excerpt,
      linkLabel: d.linkLabel,
      linkUrl: d.linkUrl,
      imageUrl: d.imageUrl,
      imageAlt: d.imageAlt,
    })),
  };
}

// ============================================================================
// 4. NEWS NEWSLETTER CTA BANNER (#news-newsletter-form)
// ============================================================================

export type NewsNewsletterTheme = 'navy' | 'midnight' | 'emerald';

export interface NewsNewsletterCtaData {
  layoutStyle: 'news_newsletter_cta';
  heading: string;
  description: string;
  inputPlaceholder: string;
  fieldLabel: string;
  buttonLabel: string;
  formId: string;
  theme: NewsNewsletterTheme;
}

export const DEFAULT_NEWS_NEWSLETTER_CTA_DATA: NewsNewsletterCtaData = {
  layoutStyle: 'news_newsletter_cta',
  heading: 'Subscribe to Himalayan Trail Updates',
  description:
    'Get seasonal trail alerts, permit news, Lukla flight advisories, and departure announcements delivered straight to your inbox.',
  inputPlaceholder: 'Enter your email address',
  fieldLabel: 'Email Address',
  buttonLabel: 'Subscribe',
  formId: 'news-newsletter-form',
  theme: 'navy',
};

export function normalizeNewsNewsletterCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NewsNewsletterCtaData {
  const c = asObj(contentJson);
  const rawTheme = asStr(c.theme);
  const theme: NewsNewsletterTheme =
    rawTheme === 'midnight' || rawTheme === 'emerald' ? rawTheme : 'navy';

  return {
    layoutStyle: 'news_newsletter_cta',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_NEWS_NEWSLETTER_CTA_DATA.heading,
    description:
      asStr(c.description) ||
      asStr(c.body) ||
      asStr(subheading) ||
      DEFAULT_NEWS_NEWSLETTER_CTA_DATA.description,
    inputPlaceholder:
      asStr(c.inputPlaceholder) || DEFAULT_NEWS_NEWSLETTER_CTA_DATA.inputPlaceholder,
    fieldLabel: asStr(c.fieldLabel) || DEFAULT_NEWS_NEWSLETTER_CTA_DATA.fieldLabel,
    buttonLabel:
      asStr(c.buttonLabel) || asStr(c.ctaLabel) || DEFAULT_NEWS_NEWSLETTER_CTA_DATA.buttonLabel,
    formId: asStr(c.formId) || DEFAULT_NEWS_NEWSLETTER_CTA_DATA.formId,
    theme,
  };
}

export function serializeNewsNewsletterCtaContent(
  existing: Record<string, unknown> | null | undefined,
  data: NewsNewsletterCtaData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'news_newsletter_cta',
    heading: data.heading,
    description: data.description,
    inputPlaceholder: data.inputPlaceholder,
    fieldLabel: data.fieldLabel,
    buttonLabel: data.buttonLabel,
    formId: data.formId,
    theme: data.theme,
    body: data.description,
    ctaLabel: data.buttonLabel,
    ctaUrl: `#${data.formId || 'news-newsletter-form'}`,
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER FOR /news PAGE
// ============================================================================

export function buildDefaultNewsPageSections(): PageSectionItem[] {
  const heroHeading = [
    DEFAULT_NEWS_HERO_DATA.titlePrefix,
    DEFAULT_NEWS_HERO_DATA.titleHighlight,
  ]
    .filter(Boolean)
    .join(' ');

  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: heroHeading,
      subheading: DEFAULT_NEWS_HERO_DATA.description,
      contentJson: serializeNewsHeroContent({}, DEFAULT_NEWS_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'featured-news',
      blockType: 'text_block',
      heading: DEFAULT_NEWS_FEATURED_STORY_DATA.title,
      subheading: DEFAULT_NEWS_FEATURED_STORY_DATA.excerpt,
      contentJson: serializeNewsFeaturedStoryContent({}, DEFAULT_NEWS_FEATURED_STORY_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'latest-news',
      blockType: 'feature_grid',
      heading: DEFAULT_NEWS_DISPATCHES_GRID_DATA.heading,
      subheading: DEFAULT_NEWS_DISPATCHES_GRID_DATA.subheading || null,
      contentJson: serializeNewsDispatchesGridContent({}, DEFAULT_NEWS_DISPATCHES_GRID_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'news-newsletter',
      blockType: 'cta_banner',
      heading: DEFAULT_NEWS_NEWSLETTER_CTA_DATA.heading,
      subheading: DEFAULT_NEWS_NEWSLETTER_CTA_DATA.description,
      contentJson: serializeNewsNewsletterCtaContent({}, DEFAULT_NEWS_NEWSLETTER_CTA_DATA),
      sortOrder: 3,
      isVisible: true,
    },
  ];
}
