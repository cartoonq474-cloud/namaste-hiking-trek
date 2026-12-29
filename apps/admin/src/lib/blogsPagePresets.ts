/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 4 sections of the Namaste Hiking Trek Blogs hub page (blogs.html).
 *
 * Sections on /blogs:
 *  1. Editorial Hero Banner           (`blogs_hero_showcase`)
 *  2. Featured Guide Split Card       (`blogs_featured_guide`)
 *  3. Latest Travel Articles Grid     (`blogs_articles_grid`)
 *  4. Newsletter Subscription Banner  (`blogs_newsletter_cta`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type BlogsPageSectionKind =
  | 'blogs_hero_showcase'
  | 'blogs_featured_guide'
  | 'blogs_articles_grid'
  | 'blogs_newsletter_cta';

export const BLOGS_PAGE_SECTION_LABELS: Record<BlogsPageSectionKind, string> = {
  blogs_hero_showcase: 'Blogs Editorial Hero',
  blogs_featured_guide: 'Featured Guide Card',
  blogs_articles_grid: 'Latest Articles Grid',
  blogs_newsletter_cta: 'Blogs Newsletter CTA',
};

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveBlogsPreviewUrl(src: string): string {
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

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 4 dedicated /blogs page visual studio editors.
 */
export function resolveBlogsPageSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): BlogsPageSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in BLOGS_PAGE_SECTION_LABELS) {
    return explicitStyle as BlogsPageSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'blogs' && slug !== 'blog') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('blogs-hero') || key.includes('blogs_hero')) {
    return 'blogs_hero_showcase';
  }
  if (
    key === 'featured-guide' ||
    key === 'featured_guide' ||
    key.includes('featured') ||
    /everest base camp vs\.? annapurna/i.test(h)
  ) {
    return 'blogs_featured_guide';
  }
  if (
    key === 'latest-articles' ||
    key === 'latest_articles' ||
    key.includes('article') ||
    key.includes('blogs_grid') ||
    sec.blockType === 'feature_grid' ||
    /latest travel articles/i.test(h)
  ) {
    return 'blogs_articles_grid';
  }
  if (
    key === 'blog-newsletter' ||
    key === 'blog_newsletter' ||
    key === 'newsletter' ||
    key.includes('newsletter') ||
    key.includes('subscribe') ||
    sec.blockType === 'cta_banner' ||
    /subscribe to himalayan/i.test(h)
  ) {
    return 'blogs_newsletter_cta';
  }

  return null;
}

// ============================================================================
// 1. BLOGS EDITORIAL HERO (section.blogs-hero)
// ============================================================================

export interface BlogsHeroData {
  layoutStyle: 'blogs_hero_showcase';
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

export const DEFAULT_BLOGS_HERO_DATA: BlogsHeroData = {
  layoutStyle: 'blogs_hero_showcase',
  titlePrefix: 'Himalayan Trekking Blog &',
  titleHighlight: 'Trail Guides',
  description:
    'Field-tested route comparisons, gear checklists, altitude safety advice, and seasonal Nepal insights written directly by our Kathmandu guide team.',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  primaryCtaLabel: 'Read Everest vs. Annapurna',
  primaryCtaUrl: 'blog/everest-base-camp-vs-annapurna-circuit',
  secondaryCtaLabel: 'Browse All Guides',
  secondaryCtaUrl: '#latest-articles',
  showEmeraldGlow: true,
};

export function splitBlogsHeroHeading(fullHeading: string): {
  titlePrefix: string;
  titleHighlight: string;
} {
  const clean = fullHeading.trim();
  if (!clean) {
    return {
      titlePrefix: DEFAULT_BLOGS_HERO_DATA.titlePrefix,
      titleHighlight: DEFAULT_BLOGS_HERO_DATA.titleHighlight,
    };
  }
  const ampIdx = clean.indexOf('&');
  if (ampIdx > 0 && ampIdx < clean.length - 1) {
    return {
      titlePrefix: clean.slice(0, ampIdx + 1).trim(),
      titleHighlight: clean.slice(ampIdx + 1).trim(),
    };
  }
  const words = clean.split(/\s+/);
  if (words.length >= 3) {
    return {
      titlePrefix: words.slice(0, -2).join(' '),
      titleHighlight: words.slice(-2).join(' '),
    };
  }
  return { titlePrefix: clean, titleHighlight: '' };
}

export function normalizeBlogsHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): BlogsHeroData {
  const c = asObj(contentJson);
  const split = splitBlogsHeroHeading(asStr(heading));
  const hasExplicitParts =
    typeof c.titlePrefix === 'string' || typeof c.titleHighlight === 'string';

  return {
    layoutStyle: 'blogs_hero_showcase',
    titlePrefix: hasExplicitParts
      ? asStr(c.titlePrefix)
      : split.titlePrefix || DEFAULT_BLOGS_HERO_DATA.titlePrefix,
    titleHighlight: hasExplicitParts
      ? asStr(c.titleHighlight)
      : split.titleHighlight || DEFAULT_BLOGS_HERO_DATA.titleHighlight,
    description:
      asStr(c.description) || asStr(subheading) || DEFAULT_BLOGS_HERO_DATA.description,
    backgroundImageUrl:
      asStr(c.backgroundImageUrl) ||
      asStr(c.imageUrl) ||
      DEFAULT_BLOGS_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(c.primaryCtaLabel) ||
      asStr(c.ctaLabel) ||
      asStr(c.ctaText) ||
      DEFAULT_BLOGS_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(c.primaryCtaUrl) ||
      asStr(c.ctaUrl) ||
      DEFAULT_BLOGS_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      typeof c.secondaryCtaLabel === 'string'
        ? c.secondaryCtaLabel
        : DEFAULT_BLOGS_HERO_DATA.secondaryCtaLabel,
    secondaryCtaUrl:
      asStr(c.secondaryCtaUrl) || DEFAULT_BLOGS_HERO_DATA.secondaryCtaUrl,
    showEmeraldGlow: asBool(c.showEmeraldGlow, true),
  };
}

export function serializeBlogsHeroContent(
  existing: Record<string, unknown> | null | undefined,
  data: BlogsHeroData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'blogs_hero_showcase',
    heroStyle: 'blogs_hero_showcase',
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
// 2. FEATURED GUIDE SPLIT CARD (section#featured-guide)
// ============================================================================

export interface BlogsFeaturedGuideData {
  layoutStyle: 'blogs_featured_guide';
  title: string;
  excerpt: string;
  authorName: string;
  updatedLabel: string;
  imageUrl: string;
  imageAlt: string;
  imageObjectPosition: string;
  ctaLabel: string;
  ctaUrl: string;
  linkedBlogSlug: string;
}

export const DEFAULT_BLOGS_FEATURED_GUIDE_DATA: BlogsFeaturedGuideData = {
  layoutStyle: 'blogs_featured_guide',
  title: 'Everest Base Camp vs. Annapurna Circuit: Which Trek Should You Choose?',
  excerpt:
    'A side-by-side guide comparing routes, day-by-day itineraries, altitude nights, difficulty, costs, seasons, permits, and teahouse comfort.',
  authorName: 'Lal Gurung',
  updatedLabel: 'Updated Dec 24, 2026',
  imageUrl:
    'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
  imageAlt: 'Everest Base Camp vs. Annapurna Circuit',
  imageObjectPosition: 'center',
  ctaLabel: 'Read Full Guide →',
  ctaUrl: 'blog/everest-base-camp-vs-annapurna-circuit',
  linkedBlogSlug: 'everest-base-camp-vs-annapurna-circuit',
};

function parseMetaByline(raw: string): { authorName: string; updatedLabel: string } {
  const clean = raw.trim();
  if (!clean) {
    return {
      authorName: DEFAULT_BLOGS_FEATURED_GUIDE_DATA.authorName,
      updatedLabel: DEFAULT_BLOGS_FEATURED_GUIDE_DATA.updatedLabel,
    };
  }
  const parts = clean.split(/[·•|]/).map((s) => s.trim()).filter(Boolean);
  const authorRaw = (parts[0] || '').replace(/^by\s+/i, '').trim();
  return {
    authorName: authorRaw || DEFAULT_BLOGS_FEATURED_GUIDE_DATA.authorName,
    updatedLabel: parts[1] || '',
  };
}

export function normalizeBlogsFeaturedGuideData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): BlogsFeaturedGuideData {
  const c = asObj(contentJson);
  const bodyStr = asStr(c.body);
  const bodyParas = bodyStr
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  // When imported generically as a text_block, body may contain excerpt + byline
  const inferredByline =
    bodyParas.length > 1 && /^by\s+/i.test(bodyParas[1]) ? parseMetaByline(bodyParas[1]) : null;
  const fallbackExcerpt =
    asStr(c.excerpt) ||
    asStr(subheading) ||
    (bodyParas[0] && !/^by\s+/i.test(bodyParas[0]) ? bodyParas[0] : '') ||
    DEFAULT_BLOGS_FEATURED_GUIDE_DATA.excerpt;

  return {
    layoutStyle: 'blogs_featured_guide',
    title: asStr(c.title) || asStr(heading) || DEFAULT_BLOGS_FEATURED_GUIDE_DATA.title,
    excerpt: fallbackExcerpt,
    authorName:
      typeof c.authorName === 'string'
        ? c.authorName
        : inferredByline?.authorName || DEFAULT_BLOGS_FEATURED_GUIDE_DATA.authorName,
    updatedLabel:
      typeof c.updatedLabel === 'string'
        ? c.updatedLabel
        : inferredByline?.updatedLabel ?? DEFAULT_BLOGS_FEATURED_GUIDE_DATA.updatedLabel,
    imageUrl:
      asStr(c.imageUrl) || DEFAULT_BLOGS_FEATURED_GUIDE_DATA.imageUrl,
    imageAlt:
      asStr(c.imageAlt) || asStr(c.title) || asStr(heading) || DEFAULT_BLOGS_FEATURED_GUIDE_DATA.imageAlt,
    imageObjectPosition: asStr(c.imageObjectPosition) || 'center',
    ctaLabel:
      asStr(c.ctaLabel) || DEFAULT_BLOGS_FEATURED_GUIDE_DATA.ctaLabel,
    ctaUrl:
      asStr(c.ctaUrl) || DEFAULT_BLOGS_FEATURED_GUIDE_DATA.ctaUrl,
    linkedBlogSlug: asStr(c.linkedBlogSlug),
  };
}

export function serializeBlogsFeaturedGuideContent(
  existing: Record<string, unknown> | null | undefined,
  data: BlogsFeaturedGuideData
): Record<string, unknown> {
  const byline = [
    data.authorName.trim() ? `By ${data.authorName.trim()}` : '',
    data.updatedLabel.trim(),
  ]
    .filter(Boolean)
    .join(' · ');

  return {
    ...asObj(existing),
    layoutStyle: 'blogs_featured_guide',
    title: data.title,
    excerpt: data.excerpt,
    authorName: data.authorName,
    updatedLabel: data.updatedLabel,
    imageUrl: data.imageUrl,
    imageAlt: data.imageAlt,
    imageObjectPosition: data.imageObjectPosition,
    ctaLabel: data.ctaLabel,
    ctaUrl: data.ctaUrl,
    linkedBlogSlug: data.linkedBlogSlug,
    // Keep standard text_block fallback fields in sync
    eyebrow: 'Featured Guide',
    body: [data.excerpt, byline].filter(Boolean).join('\n\n'),
  };
}

// ============================================================================
// 3. LATEST TRAVEL ARTICLES GRID (section#latest-articles / #blogs-container)
// ============================================================================

export interface BlogsArticleCardItem {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  imageAlt: string;
  linkLabel: string;
  linkUrl: string;
}

export interface BlogsArticlesGridData {
  layoutStyle: 'blogs_articles_grid';
  heading: string;
  subheading: string;
  columns: 2 | 3;
  enableCmsLiveSync: boolean;
  articles: BlogsArticleCardItem[];
}

export const DEFAULT_BLOGS_ARTICLES_GRID_DATA: BlogsArticlesGridData = {
  layoutStyle: 'blogs_articles_grid',
  heading: 'Latest Travel Articles',
  subheading: '',
  columns: 3,
  enableCmsLiveSync: true,
  articles: [
    {
      id: 'article-everest-packing',
      category: 'Gear & Packing',
      title: 'Ultimate Everest Packing Checklist for 2026',
      excerpt:
        'Layering rules, down jackets, sleeping bags, and essential gear to keep warm at 5,000 meters.',
      imageUrl: 'images/treks/everest-base-camp/everest-base-camp-mountain-trail-view-12.jpg',
      imageAlt: 'Gear Packing List',
      linkLabel: 'Read Guide →',
      linkUrl: 'equipment-checklist',
    },
    {
      id: 'article-ams-safety',
      category: 'High Altitude Safety',
      title: 'How to Prevent Altitude Sickness (AMS)',
      excerpt:
        'Acclimatization rules, Diamox usage guidelines, and symptoms every high-altitude hiker must recognize.',
      imageUrl: 'images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg',
      imageAlt: 'AMS Altitude Safety',
      linkLabel: 'Read Guide →',
      linkUrl: 'recommended-medical-kit',
    },
    {
      id: 'article-nepal-travel-guide',
      category: 'Travel Planning',
      title: 'Nepal Travel Guide: Seasons & Essentials',
      excerpt:
        'Best trekking seasons, permits, teahouse etiquette, and trail logistics for planning your Nepal trip.',
      imageUrl:
        'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-manang-gate-15.jpg',
      imageAlt: 'Nepal Travel Guide',
      linkLabel: 'Read Guide →',
      linkUrl: 'nepal-travel-guide',
    },
  ],
};

export function normalizeBlogsArticlesGridData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): BlogsArticlesGridData {
  const c = asObj(contentJson);
  const rawArticles = asArr<Record<string, unknown>>(c.articles);
  const rawItems = asArr<Record<string, unknown>>(c.items);
  const source = rawArticles.length > 0 ? rawArticles : rawItems;

  const articles: BlogsArticleCardItem[] =
    source.length > 0
      ? source.map((item, idx) => ({
          id: asStr(item.id) || `article-${idx + 1}`,
          category: asStr(item.category || item.badge) || 'Travel Guide',
          title: asStr(item.title),
          excerpt: asStr(item.excerpt || item.description),
          imageUrl:
            asStr(item.imageUrl) ||
            DEFAULT_BLOGS_ARTICLES_GRID_DATA.articles[idx]?.imageUrl ||
            '',
          imageAlt: asStr(item.imageAlt) || asStr(item.title),
          linkLabel: asStr(item.linkLabel) || 'Read Guide →',
          linkUrl: asStr(item.linkUrl),
        }))
      : DEFAULT_BLOGS_ARTICLES_GRID_DATA.articles.map((a) => ({ ...a }));

  return {
    layoutStyle: 'blogs_articles_grid',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_BLOGS_ARTICLES_GRID_DATA.heading,
    subheading: typeof c.subheading === 'string' ? c.subheading : asStr(subheading),
    columns: c.columns === 2 ? 2 : 3,
    enableCmsLiveSync: asBool(c.enableCmsLiveSync, true),
    articles,
  };
}

export function serializeBlogsArticlesGridContent(
  existing: Record<string, unknown> | null | undefined,
  data: BlogsArticlesGridData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'blogs_articles_grid',
    heading: data.heading,
    subheading: data.subheading,
    columns: data.columns,
    enableCmsLiveSync: data.enableCmsLiveSync,
    articles: data.articles,
    // Keep standard feature_grid items in sync
    items: data.articles.map((a) => ({
      badge: a.category,
      title: a.title,
      description: a.excerpt,
      linkLabel: a.linkLabel,
      linkUrl: a.linkUrl,
      imageUrl: a.imageUrl,
      imageAlt: a.imageAlt,
    })),
  };
}

// ============================================================================
// 4. NEWSLETTER CTA BANNER (dark band + #blog-newsletter-form)
// ============================================================================

export type BlogsNewsletterTheme = 'navy' | 'midnight' | 'emerald';

export interface BlogsNewsletterCtaData {
  layoutStyle: 'blogs_newsletter_cta';
  heading: string;
  description: string;
  inputPlaceholder: string;
  fieldLabel: string;
  buttonLabel: string;
  formId: string;
  theme: BlogsNewsletterTheme;
}

export const DEFAULT_BLOGS_NEWSLETTER_CTA_DATA: BlogsNewsletterCtaData = {
  layoutStyle: 'blogs_newsletter_cta',
  heading: 'Subscribe to Himalayan Travel Updates',
  description:
    'Get seasonal trail updates, permit news, and exclusive trekking discounts delivered to your inbox once a month.',
  inputPlaceholder: 'Enter your email address',
  fieldLabel: 'Email Address',
  buttonLabel: 'Subscribe',
  formId: 'blog-newsletter-form',
  theme: 'navy',
};

export function normalizeBlogsNewsletterCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): BlogsNewsletterCtaData {
  const c = asObj(contentJson);
  const rawTheme = asStr(c.theme);
  const theme: BlogsNewsletterTheme =
    rawTheme === 'midnight' || rawTheme === 'emerald' ? rawTheme : 'navy';

  return {
    layoutStyle: 'blogs_newsletter_cta',
    heading:
      asStr(c.heading) || asStr(heading) || DEFAULT_BLOGS_NEWSLETTER_CTA_DATA.heading,
    description:
      asStr(c.description) ||
      asStr(c.body) ||
      asStr(subheading) ||
      DEFAULT_BLOGS_NEWSLETTER_CTA_DATA.description,
    inputPlaceholder:
      asStr(c.inputPlaceholder) || DEFAULT_BLOGS_NEWSLETTER_CTA_DATA.inputPlaceholder,
    fieldLabel: asStr(c.fieldLabel) || DEFAULT_BLOGS_NEWSLETTER_CTA_DATA.fieldLabel,
    buttonLabel:
      asStr(c.buttonLabel) ||
      asStr(c.ctaLabel) ||
      DEFAULT_BLOGS_NEWSLETTER_CTA_DATA.buttonLabel,
    formId: asStr(c.formId) || DEFAULT_BLOGS_NEWSLETTER_CTA_DATA.formId,
    theme,
  };
}

export function serializeBlogsNewsletterCtaContent(
  existing: Record<string, unknown> | null | undefined,
  data: BlogsNewsletterCtaData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'blogs_newsletter_cta',
    heading: data.heading,
    description: data.description,
    inputPlaceholder: data.inputPlaceholder,
    fieldLabel: data.fieldLabel,
    buttonLabel: data.buttonLabel,
    formId: data.formId,
    theme: data.theme,
    // Keep standard cta_banner keys in sync
    body: data.description,
    ctaLabel: data.buttonLabel,
    ctaUrl: `#${data.formId || 'blog-newsletter-form'}`,
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER FOR /blogs PAGE
// ============================================================================

export function buildDefaultBlogsPageSections(): PageSectionItem[] {
  const heroHeading = [
    DEFAULT_BLOGS_HERO_DATA.titlePrefix,
    DEFAULT_BLOGS_HERO_DATA.titleHighlight,
  ]
    .filter(Boolean)
    .join(' ');

  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: heroHeading,
      subheading: DEFAULT_BLOGS_HERO_DATA.description,
      contentJson: serializeBlogsHeroContent({}, DEFAULT_BLOGS_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'featured-guide',
      blockType: 'text_block',
      heading: DEFAULT_BLOGS_FEATURED_GUIDE_DATA.title,
      subheading: DEFAULT_BLOGS_FEATURED_GUIDE_DATA.excerpt,
      contentJson: serializeBlogsFeaturedGuideContent({}, DEFAULT_BLOGS_FEATURED_GUIDE_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'latest-articles',
      blockType: 'feature_grid',
      heading: DEFAULT_BLOGS_ARTICLES_GRID_DATA.heading,
      subheading: DEFAULT_BLOGS_ARTICLES_GRID_DATA.subheading || null,
      contentJson: serializeBlogsArticlesGridContent({}, DEFAULT_BLOGS_ARTICLES_GRID_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'blog-newsletter',
      blockType: 'cta_banner',
      heading: DEFAULT_BLOGS_NEWSLETTER_CTA_DATA.heading,
      subheading: DEFAULT_BLOGS_NEWSLETTER_CTA_DATA.description,
      contentJson: serializeBlogsNewsletterCtaContent({}, DEFAULT_BLOGS_NEWSLETTER_CTA_DATA),
      sortOrder: 3,
      isVisible: true,
    },
  ];
}
