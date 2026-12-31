/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 7 sections of the Namaste Hiking Trek Reviews page (reviews.html).
 */
import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type ReviewsPageSectionKind =
  | 'reviews_hero_showcase'
  | 'reviews_platform_badges'
  | 'reviews_video_stories'
  | 'reviews_verified_grid'
  | 'reviews_guide_leaderboard'
  | 'reviews_faq_accordion'
  | 'reviews_submission_modal';

export const REVIEWS_PAGE_SECTION_LABELS: Record<ReviewsPageSectionKind, string> = {
  reviews_hero_showcase: 'Reviews Hero & Scorecard',
  reviews_platform_badges: 'Verified Platform Ratings',
  reviews_video_stories: 'Trail Video Stories',
  reviews_verified_grid: 'Filterable Reviews Grid',
  reviews_guide_leaderboard: 'Featured Guide Leaders',
  reviews_faq_accordion: 'Reviews FAQ Accordion',
  reviews_submission_modal: 'Write a Review Modal',
};

export type ReviewPlatformKey =
  | 'tripadvisor'
  | 'google'
  | 'trustpilot'
  | 'facebook'
  | 'bookmundi'
  | 'tourradar';

export type ReviewRegionKey =
  | 'everest'
  | 'annapurna'
  | 'manaslu'
  | 'langtang'
  | 'mustang'
  | 'remote';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveReviewsPreviewUrl(src: string): string {
  const s = String(src || '').trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asNum(val: unknown, fallback: number): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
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

export function deriveReviewerInitials(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function normalizePlatformKey(raw: unknown): ReviewPlatformKey {
  const s = String(raw || '').trim().toLowerCase();
  if (s.includes('tripadvisor')) return 'tripadvisor';
  if (s.includes('trustpilot')) return 'trustpilot';
  if (s.includes('facebook') || s === 'fb') return 'facebook';
  if (s.includes('bookmundi')) return 'bookmundi';
  if (s.includes('tourradar')) return 'tourradar';
  return 'google';
}

export function normalizeReviewRegionKey(raw: unknown): ReviewRegionKey {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'everest' || s.includes('khumbu') || s.includes('gokyo')) return 'everest';
  if (s === 'annapurna') return 'annapurna';
  if (s === 'manaslu') return 'manaslu';
  if (s === 'langtang') return 'langtang';
  if (s === 'mustang') return 'mustang';
  return 'remote';
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 7 dedicated /reviews Page Studio editors.
 */
export function resolveReviewsPageSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): ReviewsPageSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in REVIEWS_PAGE_SECTION_LABELS) {
    return explicitStyle as ReviewsPageSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'reviews' && slug !== 'review' && slug !== 'testimonials') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' && (key === 'hero' || key.includes('hero'))) {
    return 'reviews_hero_showcase';
  }
  if (
    key === 'platform-ratings' ||
    key === 'platform_ratings' ||
    key === 'verified_ratings_across_review_platforms' ||
    /verified ratings across review platforms|review platforms/i.test(h)
  ) {
    return 'reviews_platform_badges';
  }
  if (
    key === 'video-stories' ||
    key === 'video_stories' ||
    key === 'video_stories_from_the_trail' ||
    /video stories/i.test(h)
  ) {
    return 'reviews_video_stories';
  }
  if (
    sec.blockType === 'testimonial_showcase' ||
    key === 'verified-reviews' ||
    key === 'verified_reviews' ||
    key === 'browse_trekker_reviews' ||
    /browse trekker reviews/i.test(h)
  ) {
    return 'reviews_verified_grid';
  }
  if (
    key === 'guide-spotlight' ||
    key === 'guide_spotlight' ||
    key === 'meet_our_featured_guide_leaders' ||
    /featured guide leaders|guide spotlight|guide leaderboard/i.test(h)
  ) {
    return 'reviews_guide_leaderboard';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'reviews-faq' ||
    key === 'reviews_faq' ||
    /frequently asked questions/i.test(h)
  ) {
    return 'reviews_faq_accordion';
  }
  if (
    sec.blockType === 'contact_info' ||
    key === 'leave-review-modal' ||
    key === 'leave_review_modal' ||
    /submit your trekker review|write a review/i.test(h)
  ) {
    return 'reviews_submission_modal';
  }

  return null;
}

// ============================================================================
// 1. REVIEWS HERO & OVERALL RATING SCORECARD (.reviews-hero-section)
// ============================================================================

export interface ReviewsRatingBarItem {
  stars: number;
  percent: number;
}

export interface ReviewsHeroData {
  layoutStyle: 'reviews_hero_showcase';
  title: string;
  description: string;
  backgroundImageUrl: string;
  overallScore: string;
  starCount: number;
  verifiedCountLabel: string;
  platformsSummary: string;
  showPlatformIcons: boolean;
  ratingBars: ReviewsRatingBarItem[];
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaOpensModal: boolean;
  secondaryCtaUrl: string;
}

export const DEFAULT_REVIEWS_HERO_DATA: ReviewsHeroData = {
  layoutStyle: 'reviews_hero_showcase',
  title: 'Real Stories from Real Trekkers',
  description:
    'Read 1,200+ verified 5.0-rated reviews from travelers who trekked Everest, Annapurna, Manaslu, Langtang, Upper Mustang, and Mera Peak with our Kathmandu team.',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  overallScore: '5.0',
  starCount: 5,
  verifiedCountLabel: '1,200+ Verified Reviews',
  platformsSummary: '5.0 / 5.0 Across TripAdvisor, Google, Trustpilot & Facebook',
  showPlatformIcons: true,
  ratingBars: [
    { stars: 5, percent: 97 },
    { stars: 4, percent: 3 },
    { stars: 3, percent: 0 },
  ],
  primaryCtaLabel: 'Browse Trekker Reviews',
  primaryCtaUrl: '#verified-reviews',
  secondaryCtaLabel: 'Write a Review',
  secondaryCtaOpensModal: true,
  secondaryCtaUrl: '#leave-review-modal',
};

export function normalizeReviewsHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ReviewsHeroData {
  const raw = asObj(contentJson);
  const rawBars = asArr<Record<string, unknown>>(raw.ratingBars);
  const ratingBars: ReviewsRatingBarItem[] =
    rawBars.length > 0
      ? rawBars.map((b, i) => ({
          stars: Math.min(5, Math.max(1, Math.round(asNum(b.stars, 5 - i)))),
          percent: Math.min(100, Math.max(0, Math.round(asNum(b.percent, 0)))),
        }))
      : DEFAULT_REVIEWS_HERO_DATA.ratingBars.map((b) => ({ ...b }));

  return {
    layoutStyle: 'reviews_hero_showcase',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_REVIEWS_HERO_DATA.title,
    description:
      asStr(raw.description) ||
      asStr(subheading) ||
      DEFAULT_REVIEWS_HERO_DATA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_REVIEWS_HERO_DATA.backgroundImageUrl,
    overallScore: asStr(raw.overallScore) || DEFAULT_REVIEWS_HERO_DATA.overallScore,
    starCount: Math.min(5, Math.max(1, Math.round(asNum(raw.starCount, 5)))),
    verifiedCountLabel:
      asStr(raw.verifiedCountLabel) || DEFAULT_REVIEWS_HERO_DATA.verifiedCountLabel,
    platformsSummary:
      asStr(raw.platformsSummary) || DEFAULT_REVIEWS_HERO_DATA.platformsSummary,
    showPlatformIcons: asBool(raw.showPlatformIcons, true),
    ratingBars,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) ||
      asStr(raw.ctaLabel) ||
      DEFAULT_REVIEWS_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) ||
      asStr(raw.ctaUrl) ||
      DEFAULT_REVIEWS_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(raw.secondaryCtaLabel) || DEFAULT_REVIEWS_HERO_DATA.secondaryCtaLabel,
    secondaryCtaOpensModal: asBool(raw.secondaryCtaOpensModal, true),
    secondaryCtaUrl:
      asStr(raw.secondaryCtaUrl) || DEFAULT_REVIEWS_HERO_DATA.secondaryCtaUrl,
  };
}

export function serializeReviewsHeroContent(
  existing: Record<string, unknown>,
  data: ReviewsHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'reviews_hero_showcase',
    heroStyle: 'reviews_hero_showcase',
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    overallScore: data.overallScore,
    starCount: data.starCount,
    verifiedCountLabel: data.verifiedCountLabel,
    platformsSummary: data.platformsSummary,
    showPlatformIcons: data.showPlatformIcons,
    ratingBars: data.ratingBars,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaOpensModal: data.secondaryCtaOpensModal,
    secondaryCtaUrl: data.secondaryCtaUrl,
  };
}

// ============================================================================
// 2. PLATFORM VERIFICATION & EXTERNAL PROFILES (.platform-badges-grid)
// ============================================================================

export interface ReviewsPlatformCardItem {
  platform: ReviewPlatformKey;
  name: string;
  ratingLabel: string;
  ratingStars: number;
  accentColor: string;
  subtitle: string;
  linkLabel: string;
  linkUrl: string;
}

export interface ReviewsPlatformsData {
  layoutStyle: 'reviews_platform_badges';
  heading: string;
  subheading: string;
  platforms: ReviewsPlatformCardItem[];
}

export const DEFAULT_REVIEWS_PLATFORMS_DATA: ReviewsPlatformsData = {
  layoutStyle: 'reviews_platform_badges',
  heading: 'Verified Ratings Across Review Platforms',
  subheading: '',
  platforms: [
    {
      platform: 'tripadvisor',
      name: 'TripAdvisor',
      ratingLabel: '5.0 / 5.0 Rating',
      ratingStars: 5,
      accentColor: '#00AA6C',
      subtitle: "Travelers' Choice Best of the Best 2025",
      linkLabel: 'Read Reviews on TripAdvisor ↗',
      linkUrl:
        'https://www.tripadvisor.com/Attraction_Review-g293890-d11885776-Reviews-Nepal_Intrepid_Treks-Kathmandu_Kathmandu_Valley_Bagmati_Zone_Central_Region.html',
    },
    {
      platform: 'google',
      name: 'Google Reviews',
      ratingLabel: '5.0 / 5.0 Rating',
      ratingStars: 5,
      accentColor: '#2563EB',
      subtitle: 'Verified Google Business Profile',
      linkLabel: 'Read Reviews on Google ↗',
      linkUrl: 'https://share.google/ybz3bWUMXRhirCxem',
    },
    {
      platform: 'trustpilot',
      name: 'Trustpilot',
      ratingLabel: '5.0 / 5.0 Rating',
      ratingStars: 5,
      accentColor: '#059669',
      subtitle: 'TrustScore: Excellent',
      linkLabel: 'Read Reviews on Trustpilot ↗',
      linkUrl: 'https://www.trustpilot.com/review/heavenhimalaya.com',
    },
    {
      platform: 'facebook',
      name: 'Facebook Community',
      ratingLabel: '5.0 / 5.0 Rating',
      ratingStars: 5,
      accentColor: '#4F46E5',
      subtitle: 'Namaste Hiking Trek Page',
      linkLabel: 'Visit Facebook Page ↗',
      linkUrl: 'https://www.facebook.com/profile.php?id=61567404111243',
    },
  ],
};

const PLATFORM_DEFAULT_ACCENTS: Record<ReviewPlatformKey, string> = {
  tripadvisor: '#00AA6C',
  google: '#2563EB',
  trustpilot: '#059669',
  facebook: '#4F46E5',
  bookmundi: '#0D9488',
  tourradar: '#0284C7',
};

export function normalizeReviewsPlatformsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ReviewsPlatformsData {
  const raw = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(raw.platforms).length > 0
      ? asArr<Record<string, unknown>>(raw.platforms)
      : asArr<Record<string, unknown>>(raw.items);

  const platforms: ReviewsPlatformCardItem[] = rawList
    .map((item) => {
      const name = asStr(item.name || item.title);
      const platform = normalizePlatformKey(item.platform || item.badge || name);
      return {
        platform,
        name: name || 'Review Platform',
        ratingLabel: asStr(item.ratingLabel) || '5.0 / 5.0 Rating',
        ratingStars: Math.min(5, Math.max(1, Math.round(asNum(item.ratingStars, 5)))),
        accentColor: asStr(item.accentColor) || PLATFORM_DEFAULT_ACCENTS[platform],
        subtitle: asStr(item.subtitle || item.description),
        linkLabel: asStr(item.linkLabel) || `Read Reviews on ${name || 'Platform'} ↗`,
        linkUrl: asStr(item.linkUrl),
      };
    })
    .filter((p) => p.name);

  return {
    layoutStyle: 'reviews_platform_badges',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_REVIEWS_PLATFORMS_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_REVIEWS_PLATFORMS_DATA.subheading,
    platforms:
      platforms.length > 0
        ? platforms
        : DEFAULT_REVIEWS_PLATFORMS_DATA.platforms.map((p) => ({ ...p })),
  };
}

export function serializeReviewsPlatformsContent(
  existing: Record<string, unknown>,
  data: ReviewsPlatformsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'reviews_platform_badges',
    heading: data.heading,
    subheading: data.subheading,
    platforms: data.platforms,
    items: data.platforms.map((p) => ({
      badge: p.platform,
      title: p.name,
      description: `${p.ratingLabel} — ${p.subtitle}`.trim(),
      linkLabel: p.linkLabel,
      linkUrl: p.linkUrl,
    })),
  };
}

// ============================================================================
// 3. VIDEO STORIES SHOWCASE (.video-stories-section)
// ============================================================================

export interface ReviewsVideoStoryItem {
  author: string;
  quote: string;
  guideName: string;
  posterUrl: string;
  posterAlt: string;
  videoSrc: string;
  modalTitle: string;
  modalSubtitle: string;
  trekUrl: string;
}

export interface ReviewsVideoStoriesData {
  layoutStyle: 'reviews_video_stories';
  heading: string;
  subheading: string;
  stories: ReviewsVideoStoryItem[];
}

export const DEFAULT_REVIEWS_VIDEO_STORIES_DATA: ReviewsVideoStoriesData = {
  layoutStyle: 'reviews_video_stories',
  heading: 'Video Stories From the Trail',
  subheading:
    'Real moments from summits, glacial lakes, and high passes with our local Himalayan guides.',
  stories: [
    {
      author: 'Lyn K. & Climbing Team',
      quote: 'Reaching Mera Peak summit (6,476m) with Lal Gurung',
      guideName: 'Lal Gurung',
      posterUrl: 'images/treks/mera-peak/mera-peak-climbers-summit-11.jpg',
      posterAlt: 'Trekkers celebrating on Mera Peak summit',
      videoSrc: '',
      modalTitle: 'Mera Peak Summit (6,476m)',
      modalSubtitle: 'Led by Lal Gurung and our high-altitude climbing crew',
      trekUrl: 'treks/mera-peak-climbing',
    },
    {
      author: 'Wing Yiu C. & Group',
      quote: 'Gokyo Lakes and Khumbu peaks with Kamal & Bir Gurung',
      guideName: 'Kamal & Bir Gurung',
      posterUrl: 'images/treks/gokyo-lakes/gokyo-trek-trek-guide-alpine-lake-09.jpg',
      posterAlt: 'Guide standing beside a turquoise alpine lake in Gokyo with snowy Khumbu peaks',
      videoSrc: '',
      modalTitle: 'Everest Base Camp & Gokyo Lakes',
      modalSubtitle: 'Guided by Kamal Gurung and Bir Gurung ("Prince")',
      trekUrl: 'treks/everest-base-camp-via-gokyo-lake-trek',
    },
    {
      author: 'Ibrahim A.',
      quote: 'Annapurna Circuit teahouses and pacing with Hemlal Gurung',
      guideName: 'Hemlal Gurung',
      posterUrl:
        'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-mountain-view-05.jpg',
      posterAlt: 'Trekking group walking a scenic high valley trail on the Annapurna Circuit',
      videoSrc: '',
      modalTitle: 'Annapurna Circuit Trek',
      modalSubtitle: 'Guided by Hemlal Gurung across Thorong La Pass',
      trekUrl: 'treks/annapurna-circuit-trek',
    },
  ],
};

export function normalizeReviewsVideoStoriesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ReviewsVideoStoriesData {
  const raw = asObj(contentJson);
  const rawStories =
    asArr<Record<string, unknown>>(raw.stories).length > 0
      ? asArr<Record<string, unknown>>(raw.stories)
      : asArr<Record<string, unknown>>(raw.items);

  const stories: ReviewsVideoStoryItem[] = rawStories
    .map((s) => ({
      author: asStr(s.author || s.title),
      quote: asStr(s.quote || s.caption || s.description).replace(/^[“"]+|[”"]+$/g, ''),
      guideName: asStr(s.guideName || s.authority),
      posterUrl: asStr(s.posterUrl || s.imageUrl),
      posterAlt: asStr(s.posterAlt || s.title),
      videoSrc: asStr(s.videoSrc),
      modalTitle: asStr(s.modalTitle || s.title),
      modalSubtitle: asStr(s.modalSubtitle),
      trekUrl: asStr(s.trekUrl || s.linkUrl),
    }))
    .filter((s) => s.author || s.modalTitle || s.posterUrl);

  return {
    layoutStyle: 'reviews_video_stories',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_REVIEWS_VIDEO_STORIES_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_REVIEWS_VIDEO_STORIES_DATA.subheading,
    stories:
      stories.length > 0
        ? stories
        : DEFAULT_REVIEWS_VIDEO_STORIES_DATA.stories.map((s) => ({ ...s })),
  };
}

export function serializeReviewsVideoStoriesContent(
  existing: Record<string, unknown>,
  data: ReviewsVideoStoriesData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'reviews_video_stories',
    heading: data.heading,
    subheading: data.subheading,
    stories: data.stories,
    items: data.stories.map((s) => ({
      title: s.author,
      authority: s.guideName,
      regNumber: s.videoSrc ? 'Video Ready' : 'Preview',
      imageUrl: s.posterUrl,
      caption: s.quote,
    })),
  };
}

// ============================================================================
// 4. SEARCH & FILTERABLE VERIFIED REVIEW CARDS GRID (#verified-reviews)
// ============================================================================

export interface ReviewsFilterTabItem {
  key: 'all' | ReviewRegionKey;
  label: string;
}

export interface ReviewCardPhoto {
  url: string;
  alt: string;
}

export interface VerifiedReviewCardItem {
  region: ReviewRegionKey;
  verifiedLabel: string;
  sourcePlatform: ReviewPlatformKey;
  sourceLabel: string;
  rating: number;
  reviewerName: string;
  reviewerInitials: string;
  avatarGradient: string;
  tripDateMeta: string;
  trekLabel: string;
  trekUrl: string;
  guideLabel: string;
  guideUrl: string;
  guideAvatarUrl: string;
  headline: string;
  reviewText: string;
  photos: ReviewCardPhoto[];
  routeFooterNote: string;
  helpfulCount: number;
}

export interface ReviewsVerifiedGridData {
  layoutStyle: 'reviews_verified_grid';
  heading: string;
  subheading: string;
  searchPlaceholder: string;
  filterTabs: ReviewsFilterTabItem[];
  emptyStateTitle: string;
  emptyStateMessage: string;
  emptyStateButtonLabel: string;
  reviews: VerifiedReviewCardItem[];
}

export const AVATAR_GRADIENT_PRESETS: Array<{ label: string; value: string }> = [
  { label: 'Emerald Alpine', value: 'linear-gradient(135deg, #10B981, #059669)' },
  { label: 'Deep Navy Summit', value: 'linear-gradient(135deg, #071D36, #0F172A)' },
  { label: 'Cobalt Sky', value: 'linear-gradient(135deg, #2563EB, #1D4ED8)' },
  { label: 'Forest Pine', value: 'linear-gradient(135deg, #059669, #047857)' },
  { label: 'Amber Sunrise', value: 'linear-gradient(135deg, #D97706, #B45309)' },
  { label: 'Glacier Blue', value: 'linear-gradient(135deg, #0284C7, #0369A1)' },
  { label: 'Mustang Copper', value: 'linear-gradient(135deg, #C85A17, #9A3412)' },
  { label: 'Slate Granite', value: 'linear-gradient(135deg, #0F172A, #334155)' },
  { label: 'Deep Spruce', value: 'linear-gradient(135deg, #047857, #065F46)' },
  { label: 'Royal Ridge', value: 'linear-gradient(135deg, #1E40AF, #1D4ED8)' },
];

export const DEFAULT_REVIEWS_FILTER_TABS: ReviewsFilterTabItem[] = [
  { key: 'all', label: 'All Featured Reviews' },
  { key: 'everest', label: 'Everest Khumbu' },
  { key: 'annapurna', label: 'Annapurna Massif' },
  { key: 'manaslu', label: 'Manaslu Circuit' },
  { key: 'langtang', label: 'Langtang Valley' },
  { key: 'mustang', label: 'Upper Mustang' },
  { key: 'remote', label: 'Remote & Peak Climbing' },
];

export const DEFAULT_REVIEWS_VERIFIED_GRID_DATA: ReviewsVerifiedGridData = {
  layoutStyle: 'reviews_verified_grid',
  heading: 'Browse Trekker Reviews',
  subheading: '',
  searchPlaceholder:
    'Search reviews by guide (e.g. Lal, Hemlal, Surya), trek, or traveler...',
  filterTabs: DEFAULT_REVIEWS_FILTER_TABS.map((t) => ({ ...t })),
  emptyStateTitle: 'No reviews match that search or filter',
  emptyStateMessage:
    'Try clearing your search term or switching back to all featured reviews.',
  emptyStateButtonLabel: 'Show All Reviews',
  reviews: [
    {
      region: 'everest',
      verifiedLabel: 'Verified Trekker',
      sourcePlatform: 'trustpilot',
      sourceLabel: 'Trustpilot',
      rating: 5,
      reviewerName: 'HT',
      reviewerInitials: 'HT',
      avatarGradient: 'linear-gradient(135deg, #10B981, #059669)',
      tripDateMeta: 'EBC & Gokyo Lakes • Sep 2024',
      trekLabel: 'EBC & Gokyo Lakes Trek ↗',
      trekUrl: 'treks/everest-base-camp-via-gokyo-lake-trek',
      guideLabel: 'Lead Guide: Surya Bahadur Kumal ↗',
      guideUrl: 'team/surya-bahadur-kumal',
      guideAvatarUrl: 'images/team/surya-bahadur-kumal.avif',
      headline: 'Caring guidance and safe route adjustments in changing weather',
      reviewText:
        'We had a safe 14-day EBC and Gokyo Lakes trip. Pre-trip communication was quick and helpful with packing advice, and our guide Surya paid close attention to our pace to check when we needed rest and adjusted the itinerary during bad weather so we could finish safely.',
      photos: [
        {
          url: 'images/treks/gokyo-lakes/gokyo-trek-turquoise-lake-panorama-13.jpg',
          alt: 'Gokyo turquoise glacial lake panorama',
        },
        {
          url: 'images/treks/gokyo-lakes/gokyo-trek-trek-guide-alpine-lake-09.jpg',
          alt: 'Guide and trekker along Gokyo lakeside trail',
        },
        {
          url: 'images/treks/gokyo-lakes/gokyo-trek-prayer-flags-mountain-view-15.jpg',
          alt: 'Prayer flags overlooking Gokyo peaks',
        },
      ],
      routeFooterNote: '14-Day Khumbu Route',
      helpfulCount: 18,
    },
    {
      region: 'everest',
      verifiedLabel: 'Verified Trekker',
      sourcePlatform: 'tripadvisor',
      sourceLabel: 'TripAdvisor',
      rating: 5,
      reviewerName: 'Wing Yiu C.',
      reviewerInitials: 'WY',
      avatarGradient: 'linear-gradient(135deg, #071D36, #0F172A)',
      tripDateMeta: 'EBC & Gokyo Lakes • May 2023',
      trekLabel: 'Everest Base Camp (14 Days) ↗',
      trekUrl: 'treks/everest-base-camp-trek',
      guideLabel: 'Guide: Bir Gurung ("Prince") ↗',
      guideUrl: 'team/bir-gurung',
      guideAvatarUrl: 'images/team/bir-gurung.avif',
      headline: 'Learning the mountains and local culture with our guides',
      reviewText:
        'Kamal and Prince took great care of everything we needed on the trail—drinking water, meals, and warm lodges. They explained Nepalese culture and named every peak we pointed to each day, which is the best part of trekking with local guides.',
      photos: [
        {
          url: 'images/treks/everest-base-camp/everest-base-camp-ama-dablam-view-pangboche-33.jpg',
          alt: 'Ama Dablam view from Pangboche trail',
        },
        {
          url: 'images/treks/everest-base-camp/everest-base-camp-tengboche-monastery-blessing-26.jpg',
          alt: 'Tengboche Monastery in the Khumbu valley',
        },
        {
          url: 'images/treks/everest-base-camp/everest-base-camp-trail-to-everest-base-camp-34.jpg',
          alt: 'Trekkers along the trail to Everest Base Camp',
        },
      ],
      routeFooterNote: 'Guided by Kamal & Bir Gurung',
      helpfulCount: 24,
    },
    {
      region: 'annapurna',
      verifiedLabel: 'Verified Trekker',
      sourcePlatform: 'google',
      sourceLabel: 'Google Reviews',
      rating: 5,
      reviewerName: 'Amar Singh',
      reviewerInitials: 'AS',
      avatarGradient: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
      tripDateMeta: 'Annapurna Base Camp • Nov 2025',
      trekLabel: 'Annapurna Base Camp (12 Days) ↗',
      trekUrl: 'treks/annapurna-base-camp-trek',
      guideLabel: 'Lead Guide: Hemlal Gurung ↗',
      guideUrl: 'team/hemlal-gurung',
      guideAvatarUrl: 'images/team/hemlal-gurung.avif',
      headline: 'Calm problem-solving and thoughtful care from Kathmandu to ABC',
      reviewText:
        'Lal Gurung customized our itinerary and kept communication honest when weather looked uncertain. On the trail, Hemlal stayed calm even when luggage was delayed by the airline and managed local logistics and teahouses smoothly.',
      photos: [
        {
          url: 'images/treks/annapurna-base-camp/annapurna-base-camp-annapurna-range-sunrise-03.jpg',
          alt: 'Sunrise on the Annapurna range from Base Camp',
        },
        {
          url: 'images/treks/annapurna-base-camp/annapurna-base-camp-trekking-group-prayer-flags-snow-02.jpg',
          alt: 'Trekkers at snow-covered Annapurna Base Camp',
        },
        {
          url: 'images/treks/annapurna-base-camp/annapurna-base-camp-snowy-trail-teahouse-11.jpg',
          alt: 'Mountain teahouse along the Annapurna Sanctuary trail',
        },
      ],
      routeFooterNote: 'With Lal & Hemlal Gurung',
      helpfulCount: 29,
    },
    {
      region: 'annapurna',
      verifiedLabel: 'Verified Trekker',
      sourcePlatform: 'google',
      sourceLabel: 'Google Reviews',
      rating: 5,
      reviewerName: 'Rachel Attya',
      reviewerInitials: 'RA',
      avatarGradient: 'linear-gradient(135deg, #059669, #047857)',
      tripDateMeta: 'Annapurna Circuit • Feb 2026',
      trekLabel: 'Annapurna Circuit Trek (13 Days) ↗',
      trekUrl: 'treks/annapurna-circuit-trek',
      guideLabel: 'Lead Guide: Hemlal Gurung ↗',
      guideUrl: 'team/hemlal-gurung',
      guideAvatarUrl: 'images/team/hemlal-gurung.avif',
      headline: 'Well-chosen teahouses, attentive pacing, and great local support',
      reviewText:
        'Our guide Hemlal and our porter were dependable companions throughout the Annapurna Circuit. The city stays, teahouse rooms, and meals along the route were consistently well organized, and we felt looked after at every step.',
      photos: [
        {
          url: 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekkers-cliffside-trail-01.jpg',
          alt: 'Trekkers along the high cliffside trail in Annapurna',
        },
        {
          url: 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-tilicho-lake-11.jpg',
          alt: 'Trekking group at Tilicho Lake',
        },
        {
          url: 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-manang-gate-15.jpg',
          alt: 'Group arrival at Manang gate',
        },
      ],
      routeFooterNote: '17-Day Custom Annapurna Route',
      helpfulCount: 21,
    },
    {
      region: 'manaslu',
      verifiedLabel: 'Verified Trekker',
      sourcePlatform: 'tripadvisor',
      sourceLabel: 'TripAdvisor',
      rating: 5,
      reviewerName: 'Cornelia B.',
      reviewerInitials: 'CB',
      avatarGradient: 'linear-gradient(135deg, #D97706, #B45309)',
      tripDateMeta: 'Manaslu Circuit • Nov 2024',
      trekLabel: 'Manaslu Circuit Trek (13 Days) ↗',
      trekUrl: 'treks/manaslu-circuit-trek',
      guideLabel: 'Lead Guide: Suman Gurung ↗',
      guideUrl: 'team/suman-gurung',
      guideAvatarUrl: 'images/team/suman-gurung.avif',
      headline: 'Responsive planning and great company across Manaslu',
      reviewText:
        'The Manaslu Circuit was a trip we will not forget. We had clear mountain views, met welcoming people in the villages, and the team stayed responsive throughout—always finding practical solutions when needed while keeping the mood fun.',
      photos: [
        {
          url: 'images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-04.jpg',
          alt: 'Sunrise on the Manaslu massif',
        },
        {
          url: 'images/treks/manaslu-circuit/manaslu-circuit-suspension-bridge-mountain-view-03.jpg',
          alt: 'Suspension bridge over the Budhi Gandaki gorge',
        },
        {
          url: 'images/treks/manaslu-circuit/manaslu-circuit-village-prayer-flags-13.jpg',
          alt: 'Prayer flags in a Manaslu mountain village',
        },
      ],
      routeFooterNote: 'Restricted Area Permit Route',
      helpfulCount: 16,
    },
    {
      region: 'langtang',
      verifiedLabel: 'Verified Trekker',
      sourcePlatform: 'google',
      sourceLabel: 'Google Reviews',
      rating: 5,
      reviewerName: 'Harmonica',
      reviewerInitials: 'HM',
      avatarGradient: 'linear-gradient(135deg, #0284C7, #0369A1)',
      tripDateMeta: 'Langtang Valley • May 2025',
      trekLabel: 'Langtang Valley Trek (8 Days) ↗',
      trekUrl: 'treks/langtang-valley-trek',
      guideLabel: 'Lead Guide: David Gurung ↗',
      guideUrl: 'team/david-gurung',
      guideAvatarUrl: 'images/team/david-gurung.avif',
      headline: 'Thoughtful Langtang trekking and plenty of laughs along the way',
      reviewText:
        'Thanks to Lal Gurung and the whole field crew, our Langtang Valley trek went smoothly from start to finish. Experienced guides and helpers looked after every detail—and kept evenings lively teaching us card games in the teahouses.',
      photos: [
        {
          url: 'images/treks/langtang-valley/langtang-trek-trekkers-mountain-view-01.jpg',
          alt: 'Trekkers overlooking Langtang Valley peaks',
        },
        {
          url: 'images/treks/langtang-valley/langtang-trek-trekkers-prayer-flags-02.jpg',
          alt: 'Trekkers by prayer flags in Langtang',
        },
        {
          url: 'images/treks/langtang-valley/langtang-trek-trekking-community-group-photo-07.jpg',
          alt: 'Trekking group photo in Langtang Valley',
        },
      ],
      routeFooterNote: '8-Day Valley & Glacier Route',
      helpfulCount: 14,
    },
    {
      region: 'mustang',
      verifiedLabel: 'Verified Trekker',
      sourcePlatform: 'tripadvisor',
      sourceLabel: 'TripAdvisor',
      rating: 5,
      reviewerName: 'Chiakiar',
      reviewerInitials: 'CH',
      avatarGradient: 'linear-gradient(135deg, #C85A17, #9A3412)',
      tripDateMeta: 'Upper Mustang to Lo Manthang • Nov 2022',
      trekLabel: 'Upper Mustang Trek (14 Days) ↗',
      trekUrl: 'treks/upper-mustang-trek',
      guideLabel: 'Guide: Ganga Gurung ↗',
      guideUrl: 'team/ganga-gurung',
      guideAvatarUrl: 'images/team/ganga-gurung.avif',
      headline: 'Patient team coordination across our 13-person Mustang group',
      reviewText:
        'Our group of 13 trekked all the way to Lo Manthang. Lal, Ganga, and the support crew kept our long formation together patiently and cheerfully, and greeted us with warm smiles at every teahouse arrival.',
      photos: [
        {
          url: 'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
          alt: 'Walled city of Lo Manthang in Upper Mustang',
        },
        {
          url: 'images/treks/upper-mustang/upper-mustang-drakmar-red-cliffs-02.jpg',
          alt: 'Red cliffs of Drakmar in Upper Mustang',
        },
        {
          url: 'images/treks/upper-mustang/upper-mustang-chhoser-sky-caves-03.jpg',
          alt: 'Chhoser cliffside sky caves in Upper Mustang',
        },
      ],
      routeFooterNote: 'Led by Lal & Ganga Gurung',
      helpfulCount: 19,
    },
    {
      region: 'remote',
      verifiedLabel: 'Verified Climber',
      sourcePlatform: 'tripadvisor',
      sourceLabel: 'TripAdvisor',
      rating: 5,
      reviewerName: 'Lyn K.',
      reviewerInitials: 'LK',
      avatarGradient: 'linear-gradient(135deg, #0F172A, #334155)',
      tripDateMeta: 'Mera Peak Climbing (6,476m) • May 2023',
      trekLabel: 'Mera Peak Climbing (18 Days) ↗',
      trekUrl: 'treks/mera-peak-climbing',
      guideLabel: 'Lead Guide: Lal Gurung ↗',
      guideUrl: 'team/lal-gurung',
      guideAvatarUrl: 'images/team/lal-gurung.avif',
      headline: 'All four of us summited Mera Peak despite weather and luggage delays',
      reviewText:
        'This was my first trip to Nepal, and thanks to Lal and our two porters our group of four all reached the Mera Peak summit while many other teams turned back. When lost luggage and weather forced flight and lodge changes, Lal rebooked everything calmly.',
      photos: [
        {
          url: 'images/treks/mera-peak/mera-peak-climbers-summit-11.jpg',
          alt: 'Climbers on Mera Peak summit',
        },
        {
          url: 'images/treks/mera-peak/mera-peak-climbers-sunrise-snowfield-10.jpg',
          alt: 'Climbers ascending Mera Peak snowfield at sunrise',
        },
        {
          url: 'images/treks/mera-peak/mera-peak-glacial-lake-mountain-09.jpg',
          alt: 'Glacial lake below Mera Peak',
        },
      ],
      routeFooterNote: '6,476m Trekking Peak Summit',
      helpfulCount: 32,
    },
    {
      region: 'remote',
      verifiedLabel: 'Verified Climber',
      sourcePlatform: 'tripadvisor',
      sourceLabel: 'TripAdvisor',
      rating: 5,
      reviewerName: 'Tina N.',
      reviewerInitials: 'TN',
      avatarGradient: 'linear-gradient(135deg, #047857, #065F46)',
      tripDateMeta: 'Mera Peak Climbing • Apr 2023',
      trekLabel: 'Mera Peak Climbing (18 Days) ↗',
      trekUrl: 'treks/mera-peak-climbing',
      guideLabel: 'Lead Guide: Lal Gurung ↗',
      guideUrl: 'team/lal-gurung',
      guideAvatarUrl: 'images/team/lal-gurung.avif',
      headline: "My summit gear reached Lukla in time thanks to Lal's quick action",
      reviewText:
        'When my airline delayed my bag containing all my summit clothing, Lal met me late at night in Kathmandu and arranged for my gear to arrive in Lukla before we even started. All four women on our team reached the summit safely.',
      photos: [
        {
          url: 'images/treks/mera-peak/mera-peak-climber-summit-banner-06.jpg',
          alt: 'Mera Peak summit ridge view',
        },
        {
          url: 'images/treks/mera-peak/mera-peak-summit-route-snow-07.jpg',
          alt: 'Snowy summit route up Mera Peak',
        },
        {
          url: 'images/treks/mera-peak/mera-peak-trekkers-glacial-lake-08.jpg',
          alt: 'Trekkers walking past glacial lake in Hinku valley',
        },
      ],
      routeFooterNote: 'Remote Hinku Valley Expedition',
      helpfulCount: 27,
    },
    {
      region: 'remote',
      verifiedLabel: 'Verified Trekker',
      sourcePlatform: 'tripadvisor',
      sourceLabel: 'TripAdvisor',
      rating: 5,
      reviewerName: 'Singing',
      reviewerInitials: 'SG',
      avatarGradient: 'linear-gradient(135deg, #1E40AF, #1D4ED8)',
      tripDateMeta: 'Pikey Peak Trek • Apr 2026',
      trekLabel: 'Pikey Peak Trek (9 Days) ↗',
      trekUrl: 'treks/pikey-peak-trek',
      guideLabel: 'Lead Guide: Kamal Gurung ↗',
      guideUrl: 'team/kamal-gurung',
      guideAvatarUrl: 'images/team/kamal-gurung.avif',
      headline: 'Quiet mountain ridges without the crowds',
      reviewText:
        'If you want wide Himalayan views without busy trails, Pikey Peak is ideal. Our guides Kamal, Hemlal, and Jiban looked after everyone carefully, and we talked and laughed along the trail like old friends.',
      photos: [
        {
          url: 'images/treks/pikey-peak/pikey-peak-everest-range-panorama-08.jpg',
          alt: 'Everest range panorama from Pikey Peak',
        },
        {
          url: 'images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
          alt: 'Thupten Chholing Monastery along Pikey Peak trail',
        },
        {
          url: 'images/treks/pikey-peak/pikey-peak-trekking-team-group-07.jpg',
          alt: 'Trekking group photo on Pikey Peak',
        },
      ],
      routeFooterNote: 'Guided by Kamal, Hemlal & Jiban',
      helpfulCount: 15,
    },
  ],
};

export function normalizeReviewsVerifiedGridData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ReviewsVerifiedGridData {
  const raw = asObj(contentJson);

  const rawTabs = asArr<Record<string, unknown>>(raw.filterTabs);
  const filterTabs: ReviewsFilterTabItem[] =
    rawTabs.length > 0
      ? rawTabs.map((t) => ({
          key:
            asStr(t.key).toLowerCase() === 'all'
              ? 'all'
              : normalizeReviewRegionKey(t.key),
          label: asStr(t.label) || 'Reviews',
        }))
      : DEFAULT_REVIEWS_FILTER_TABS.map((t) => ({ ...t }));

  const rawReviews =
    asArr<Record<string, unknown>>(raw.reviews).length > 0
      ? asArr<Record<string, unknown>>(raw.reviews)
      : asArr<Record<string, unknown>>(raw.items);

  const reviews: VerifiedReviewCardItem[] = rawReviews
    .map((r, idx) => {
      const reviewerName = asStr(r.reviewerName || r.author);
      const sourcePlatform = normalizePlatformKey(r.sourcePlatform || r.sourceLabel);
      const sourceLabel =
        asStr(r.sourceLabel) ||
        (sourcePlatform === 'tripadvisor'
          ? 'TripAdvisor'
          : sourcePlatform === 'trustpilot'
            ? 'Trustpilot'
            : sourcePlatform === 'facebook'
              ? 'Facebook'
              : 'Google Reviews');
      const photos = asArr<Record<string, unknown>>(r.photos)
        .map((p) => ({ url: asStr(p.url), alt: asStr(p.alt) }))
        .filter((p) => p.url);

      return {
        region: normalizeReviewRegionKey(r.region || r.trip),
        verifiedLabel: asStr(r.verifiedLabel) || 'Verified Trekker',
        sourcePlatform,
        sourceLabel,
        rating: Math.min(5, Math.max(1, Math.round(asNum(r.rating, 5)))),
        reviewerName,
        reviewerInitials:
          asStr(r.reviewerInitials) || deriveReviewerInitials(reviewerName),
        avatarGradient:
          asStr(r.avatarGradient) ||
          AVATAR_GRADIENT_PRESETS[idx % AVATAR_GRADIENT_PRESETS.length].value,
        tripDateMeta: asStr(r.tripDateMeta || r.country),
        trekLabel: asStr(r.trekLabel || r.trip),
        trekUrl: asStr(r.trekUrl),
        guideLabel: asStr(r.guideLabel),
        guideUrl: asStr(r.guideUrl),
        guideAvatarUrl: asStr(r.guideAvatarUrl),
        headline: asStr(r.headline || r.title).replace(/^[“"]+|[”"]+$/g, ''),
        reviewText: asStr(r.reviewText || r.quote).replace(/^[“"]+|[”"]+$/g, ''),
        photos,
        routeFooterNote: asStr(r.routeFooterNote),
        helpfulCount: Math.max(0, Math.round(asNum(r.helpfulCount, 12))),
      };
    })
    .filter((r) => r.reviewerName || r.reviewText);

  return {
    layoutStyle: 'reviews_verified_grid',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_REVIEWS_VERIFIED_GRID_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_REVIEWS_VERIFIED_GRID_DATA.subheading,
    searchPlaceholder:
      asStr(raw.searchPlaceholder) ||
      DEFAULT_REVIEWS_VERIFIED_GRID_DATA.searchPlaceholder,
    filterTabs,
    emptyStateTitle:
      asStr(raw.emptyStateTitle) || DEFAULT_REVIEWS_VERIFIED_GRID_DATA.emptyStateTitle,
    emptyStateMessage:
      asStr(raw.emptyStateMessage) ||
      DEFAULT_REVIEWS_VERIFIED_GRID_DATA.emptyStateMessage,
    emptyStateButtonLabel:
      asStr(raw.emptyStateButtonLabel) ||
      DEFAULT_REVIEWS_VERIFIED_GRID_DATA.emptyStateButtonLabel,
    reviews:
      reviews.length > 0
        ? reviews
        : DEFAULT_REVIEWS_VERIFIED_GRID_DATA.reviews.map((r) => ({
            ...r,
            photos: r.photos.map((p) => ({ ...p })),
          })),
  };
}

export function serializeReviewsVerifiedGridContent(
  existing: Record<string, unknown>,
  data: ReviewsVerifiedGridData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'reviews_verified_grid',
    heading: data.heading,
    subheading: data.subheading,
    searchPlaceholder: data.searchPlaceholder,
    filterTabs: data.filterTabs,
    emptyStateTitle: data.emptyStateTitle,
    emptyStateMessage: data.emptyStateMessage,
    emptyStateButtonLabel: data.emptyStateButtonLabel,
    reviews: data.reviews,
    items: data.reviews.map((r) => ({
      author: r.reviewerName,
      country: r.tripDateMeta,
      trip: r.trekLabel,
      rating: r.rating,
      quote: r.reviewText,
    })),
  };
}

// ============================================================================
// 5. GUIDE SPOTLIGHT LEADERBOARD (.guide-leaderboard-grid)
// ============================================================================

export interface ReviewsGuideLeaderItem {
  name: string;
  role: string;
  statsHighlight: string;
  quote: string;
  photoUrl: string;
  profileLabel: string;
  profileUrl: string;
}

export interface ReviewsGuideLeaderboardData {
  layoutStyle: 'reviews_guide_leaderboard';
  heading: string;
  subheading: string;
  guides: ReviewsGuideLeaderItem[];
}

export const DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA: ReviewsGuideLeaderboardData = {
  layoutStyle: 'reviews_guide_leaderboard',
  heading: 'Meet Our Featured Guide Leaders',
  subheading:
    'Our NATHM and NMA-certified mountain leaders are consistently praised by trekkers for steady pacing, clear communication, and calm decisions in the mountains.',
  guides: [
    {
      name: 'Lal Gurung',
      role: 'Founder & Head of Trekking Operations',
      statsHighlight: '20+ Yrs • 100+ EBC, 80+ ABC & Mera Peak',
      quote:
        'When lost luggage and weather forced flight changes, Lal rebooked everything calmly and led all four of us to the Mera Peak summit.',
      photoUrl: 'images/team/lal-gurung.avif',
      profileLabel: "View Lal's Profile →",
      profileUrl: 'team/lal-gurung',
    },
    {
      name: 'Bhagawan Kumal',
      role: 'Senior Trekking Guide & Team Leader',
      statsHighlight: '22+ Yrs • 150+ EBC & 200+ ABC',
      quote:
        'Two decades guiding high Himalayan passes across Everest and Annapurna with patient pacing and strong group care.',
      photoUrl: 'images/team/bhagawan-kumal.avif',
      profileLabel: "View Bhagawan's Profile →",
      profileUrl: 'team/bhagawan-kumal',
    },
    {
      name: 'Bir Gurung ("Prince")',
      role: 'Mountain Guide & Trek Leader',
      statsHighlight: '12+ Yrs • 100+ EBC & 200+ Annapurna',
      quote:
        'Prince explained Nepalese culture and named the peaks for us every day on the trail to Gokyo and Everest Base Camp.',
      photoUrl: 'images/team/bir-gurung.avif',
      profileLabel: "View Bir's Profile →",
      profileUrl: 'team/bir-gurung',
    },
    {
      name: 'Hemlal Gurung',
      role: 'Senior Adventure Mountain Guide',
      statsHighlight: '9+ Yrs • 25+ EBC & 15+ Annapurna',
      quote:
        'Calm, encouraging, and resourceful—Hemlal handled delayed luggage smoothly and arranged great teahouses every night.',
      photoUrl: 'images/team/hemlal-gurung.avif',
      profileLabel: "View Hemlal's Profile →",
      profileUrl: 'team/hemlal-gurung',
    },
  ],
};

export function normalizeReviewsGuideLeaderboardData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ReviewsGuideLeaderboardData {
  const raw = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(raw.guides).length > 0
      ? asArr<Record<string, unknown>>(raw.guides)
      : asArr<Record<string, unknown>>(raw.members);

  const guides: ReviewsGuideLeaderItem[] = rawList
    .map((g) => {
      const name = asStr(g.name);
      const firstName = name.split(/\s+/)[0] || 'Guide';
      return {
        name,
        role: asStr(g.role),
        statsHighlight: asStr(g.statsHighlight || g.experience),
        quote: asStr(g.quote || g.bio).replace(/^[“"]+|[”"]+$/g, ''),
        photoUrl: asStr(g.photoUrl),
        profileLabel: asStr(g.profileLabel) || `View ${firstName}'s Profile →`,
        profileUrl: asStr(g.profileUrl),
      };
    })
    .filter((g) => g.name);

  return {
    layoutStyle: 'reviews_guide_leaderboard',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA.subheading,
    guides:
      guides.length > 0
        ? guides
        : DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA.guides.map((g) => ({ ...g })),
  };
}

export function serializeReviewsGuideLeaderboardContent(
  existing: Record<string, unknown>,
  data: ReviewsGuideLeaderboardData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'reviews_guide_leaderboard',
    heading: data.heading,
    subheading: data.subheading,
    guides: data.guides,
    members: data.guides.map((g) => ({
      name: g.name,
      role: g.role,
      experience: g.statsHighlight,
      bio: g.quote,
      photoUrl: g.photoUrl,
      profileUrl: g.profileUrl,
    })),
  };
}

// ============================================================================
// 6. TRAVELER FAQ ACCORDION (.faq-frame-container)
// ============================================================================

export interface ReviewsFaqItem {
  question: string;
  answer: string;
}

export interface ReviewsFaqData {
  layoutStyle: 'reviews_faq_accordion';
  heading: string;
  subheading: string;
  items: ReviewsFaqItem[];
}

export const DEFAULT_REVIEWS_FAQ_DATA: ReviewsFaqData = {
  layoutStyle: 'reviews_faq_accordion',
  heading: 'Frequently Asked Questions About Reviews',
  subheading: '',
  items: [
    {
      question: 'Where do the reviews on this page come from?',
      answer:
        'Our reviews come from travelers who completed treks and climbs with our Kathmandu team and shared feedback on TripAdvisor, Google, Trustpilot, Facebook, or directly after their trip.',
    },
    {
      question: 'Can I request a specific lead guide for my upcoming trek?',
      answer:
        'Yes. If you would like to trek with Lal Gurung, Bhagawan Kumal, Bir Gurung, Hemlal Gurung, Kamal Gurung, Surya Bahadur Kumal, or another guide from our team page, let us know when booking and we will check their schedule for your dates.',
    },
    {
      question: 'How do I submit a review after completing my trip?',
      answer:
        'After your trek, our team sends a post-trip feedback link. You can also click "Write a Review" at the top of this page to share your experience directly with our Kathmandu office.',
    },
  ],
};

export function normalizeReviewsFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ReviewsFaqData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items);
  const items: ReviewsFaqItem[] = rawItems
    .map((it) => ({
      question: asStr(it.question),
      answer: asStr(it.answer),
    }))
    .filter((it) => it.question || it.answer);

  return {
    layoutStyle: 'reviews_faq_accordion',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_REVIEWS_FAQ_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || DEFAULT_REVIEWS_FAQ_DATA.subheading,
    items: items.length > 0 ? items : DEFAULT_REVIEWS_FAQ_DATA.items.map((i) => ({ ...i })),
  };
}

export function serializeReviewsFaqContent(
  existing: Record<string, unknown>,
  data: ReviewsFaqData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'reviews_faq_accordion',
    heading: data.heading,
    subheading: data.subheading,
    items: data.items,
  };
}

// ============================================================================
// 7. INTERACTIVE LEAVE A REVIEW MODAL (#leave-review-modal)
// ============================================================================

export interface ReviewsSubmissionModalData {
  layoutStyle: 'reviews_submission_modal';
  badge: string;
  heading: string;
  subtitle: string;
  targetEmail: string;
  nameLabel: string;
  namePlaceholder: string;
  countryLabel: string;
  countryPlaceholder: string;
  trekLabel: string;
  trekOptions: string[];
  guideLabel: string;
  guideOptions: string[];
  ratingLabel: string;
  headlineLabel: string;
  headlinePlaceholder: string;
  reviewLabel: string;
  reviewPlaceholder: string;
  submitLabel: string;
  successTitle: string;
  successMessage: string;
  closeLabel: string;
}

export const DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA: ReviewsSubmissionModalData = {
  layoutStyle: 'reviews_submission_modal',
  badge: 'Share Your Mountain Journey',
  heading: 'Submit Your Trekker Review',
  subtitle: 'Help future travelers choose their Himalayan adventure.',
  targetEmail: 'info@namastehikingtrek.com',
  nameLabel: 'Your Full Name *',
  namePlaceholder: 'e.g. Alex Carter',
  countryLabel: 'Country / City *',
  countryPlaceholder: 'e.g. Melbourne, Australia',
  trekLabel: 'Trek Completed *',
  trekOptions: [
    'Everest Base Camp Trek (14 Days)',
    'EBC & Gokyo Lakes Trek (14 Days)',
    'Mera Peak Climbing (18 Days)',
    'Annapurna Base Camp Trek (12 Days)',
    'Annapurna Circuit Trek (13 Days)',
    'Manaslu Circuit Trek (13 Days)',
    'Langtang Valley Trek (8 Days)',
    'Upper Mustang Trek (14 Days)',
    'Pikey Peak Trek (9 Days)',
    'Mardi Himal Ridge Trek (6 Days)',
  ],
  guideLabel: 'Lead Guide Name',
  guideOptions: [
    'Lal Gurung',
    'Kamal Gurung',
    'Bhagawan Kumal',
    'Bir Gurung ("Prince")',
    'Hemlal Gurung',
    'David Gurung',
    'Ganga Gurung',
    'Surya Bahadur Kumal',
    'Suman Gurung',
    'Ram Gurung',
    'Jiban Gurung',
    'Kapil Jung Kunwar',
    'Nishan Gurung',
    'Other / Not Listed',
  ],
  ratingLabel: 'Overall Rating *',
  headlineLabel: 'Review Headline *',
  headlinePlaceholder: 'e.g. Memorable Annapurna trek with Hemlal',
  reviewLabel: 'Your Detailed Review *',
  reviewPlaceholder:
    'Share your experience with your guide, pacing, teahouses, and trail logistics...',
  submitLabel: 'Publish My Review',
  successTitle: 'Review Submitted Successfully!',
  successMessage:
    'Thank you for sharing your experience with Namaste Hiking Trek! Your review has been delivered to our Kathmandu office for verification.',
  closeLabel: 'Close Window',
};

export function normalizeReviewsSubmissionModalData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ReviewsSubmissionModalData {
  const raw = asObj(contentJson);
  const rawTreks = asArr<unknown>(raw.trekOptions).map((x) => asStr(x).trim()).filter(Boolean);
  const rawGuides = asArr<unknown>(raw.guideOptions).map((x) => asStr(x).trim()).filter(Boolean);

  return {
    layoutStyle: 'reviews_submission_modal',
    badge: asStr(raw.badge) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.badge,
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.heading,
    subtitle:
      asStr(raw.subtitle) || asStr(subheading) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.subtitle,
    targetEmail:
      asStr(raw.targetEmail) || asStr(raw.email) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.targetEmail,
    nameLabel: asStr(raw.nameLabel) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.nameLabel,
    namePlaceholder:
      asStr(raw.namePlaceholder) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.namePlaceholder,
    countryLabel: asStr(raw.countryLabel) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.countryLabel,
    countryPlaceholder:
      asStr(raw.countryPlaceholder) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.countryPlaceholder,
    trekLabel: asStr(raw.trekLabel) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.trekLabel,
    trekOptions:
      rawTreks.length > 0 ? rawTreks : [...DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.trekOptions],
    guideLabel: asStr(raw.guideLabel) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.guideLabel,
    guideOptions:
      rawGuides.length > 0 ? rawGuides : [...DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.guideOptions],
    ratingLabel: asStr(raw.ratingLabel) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.ratingLabel,
    headlineLabel:
      asStr(raw.headlineLabel) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.headlineLabel,
    headlinePlaceholder:
      asStr(raw.headlinePlaceholder) ||
      DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.headlinePlaceholder,
    reviewLabel: asStr(raw.reviewLabel) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.reviewLabel,
    reviewPlaceholder:
      asStr(raw.reviewPlaceholder) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.reviewPlaceholder,
    submitLabel: asStr(raw.submitLabel) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.submitLabel,
    successTitle: asStr(raw.successTitle) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.successTitle,
    successMessage:
      asStr(raw.successMessage) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.successMessage,
    closeLabel: asStr(raw.closeLabel) || DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.closeLabel,
  };
}

export function serializeReviewsSubmissionModalContent(
  existing: Record<string, unknown>,
  data: ReviewsSubmissionModalData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'reviews_submission_modal',
    badge: data.badge,
    heading: data.heading,
    subtitle: data.subtitle,
    targetEmail: data.targetEmail,
    email: data.targetEmail,
    nameLabel: data.nameLabel,
    namePlaceholder: data.namePlaceholder,
    countryLabel: data.countryLabel,
    countryPlaceholder: data.countryPlaceholder,
    trekLabel: data.trekLabel,
    trekOptions: data.trekOptions,
    guideLabel: data.guideLabel,
    guideOptions: data.guideOptions,
    ratingLabel: data.ratingLabel,
    headlineLabel: data.headlineLabel,
    headlinePlaceholder: data.headlinePlaceholder,
    reviewLabel: data.reviewLabel,
    reviewPlaceholder: data.reviewPlaceholder,
    submitLabel: data.submitLabel,
    successTitle: data.successTitle,
    successMessage: data.successMessage,
    closeLabel: data.closeLabel,
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER FOR /reviews PAGE
// ============================================================================

export function buildDefaultReviewsPageSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_REVIEWS_HERO_DATA.title,
      subheading: DEFAULT_REVIEWS_HERO_DATA.description,
      contentJson: serializeReviewsHeroContent({}, DEFAULT_REVIEWS_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'platform-ratings',
      blockType: 'feature_grid',
      heading: DEFAULT_REVIEWS_PLATFORMS_DATA.heading,
      subheading: null,
      contentJson: serializeReviewsPlatformsContent({}, DEFAULT_REVIEWS_PLATFORMS_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'video-stories',
      blockType: 'document_gallery',
      heading: DEFAULT_REVIEWS_VIDEO_STORIES_DATA.heading,
      subheading: DEFAULT_REVIEWS_VIDEO_STORIES_DATA.subheading,
      contentJson: serializeReviewsVideoStoriesContent({}, DEFAULT_REVIEWS_VIDEO_STORIES_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'verified-reviews',
      blockType: 'testimonial_showcase',
      heading: DEFAULT_REVIEWS_VERIFIED_GRID_DATA.heading,
      subheading: null,
      contentJson: serializeReviewsVerifiedGridContent({}, DEFAULT_REVIEWS_VERIFIED_GRID_DATA),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'guide-spotlight',
      blockType: 'team_list',
      heading: DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA.heading,
      subheading: DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA.subheading,
      contentJson: serializeReviewsGuideLeaderboardContent(
        {},
        DEFAULT_REVIEWS_GUIDE_LEADERBOARD_DATA
      ),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'reviews-faq',
      blockType: 'faq_list',
      heading: DEFAULT_REVIEWS_FAQ_DATA.heading,
      subheading: null,
      contentJson: serializeReviewsFaqContent({}, DEFAULT_REVIEWS_FAQ_DATA),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'leave-review-modal',
      blockType: 'contact_info',
      heading: DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.heading,
      subheading: DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA.subtitle,
      contentJson: serializeReviewsSubmissionModalContent(
        {},
        DEFAULT_REVIEWS_SUBMISSION_MODAL_DATA
      ),
      sortOrder: 6,
      isVisible: true,
    },
  ];
}
