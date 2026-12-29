/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for Leader & Guide Profile pages (`/team/<slug>` -> `team/<slug>.html`).
 */
import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type GuideProfileSectionKind =
  | 'guide_profile_hero'
  | 'guide_profile_bio_details'
  | 'guide_profile_treks'
  | 'guide_profile_reviews'
  | 'guide_profile_cta';

export const GUIDE_PROFILE_SECTION_LABELS: Record<GuideProfileSectionKind, string> = {
  guide_profile_hero: 'Profile Hero & Fast Facts',
  guide_profile_bio_details: 'Biography & Sidebar Details',
  guide_profile_treks: 'Featured Treks Led',
  guide_profile_reviews: 'Verified Traveler Reviews',
  guide_profile_cta: 'Reserve Guide CTA Banner',
};

export type GuideTeamGroup = 'leadership' | 'guides' | 'support';

export const GUIDE_TEAM_GROUP_LABELS: Record<GuideTeamGroup, string> = {
  leadership: 'Expedition Leadership',
  guides: 'Senior Mountain Guides',
  support: 'Logistics & Support',
};

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveGuideProfilePreviewUrl(src: string): string {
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

export function isGuideProfilePageSlug(slug?: string | null, templateKey?: string | null): boolean {
  const s = String(slug || '').trim().toLowerCase();
  const t = String(templateKey || '').trim().toLowerCase();
  return t === 'guide_profile' || s.startsWith('team/');
}

export function resolveGuideProfileSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): GuideProfileSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in GUIDE_PROFILE_SECTION_LABELS) {
    return explicitStyle as GuideProfileSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (!slug.startsWith('team/')) return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero') return 'guide_profile_hero';
  if (key === 'bio-details' || key === 'bio_details' || /mountain journey|about/i.test(h)) {
    return 'guide_profile_bio_details';
  }
  if (key === 'featured-treks' || key === 'featured_treks' || /featured treks|expeditions led/i.test(h)) {
    return 'guide_profile_treks';
  }
  if (
    sec.blockType === 'testimonial_showcase' ||
    key === 'traveler-reviews' ||
    key === 'traveler_reviews' ||
    /what trekkers say/i.test(h)
  ) {
    return 'guide_profile_reviews';
  }
  if (sec.blockType === 'cta_banner' || key === 'reserve-guide-cta' || key === 'reserve_guide_cta') {
    return 'guide_profile_cta';
  }
  return null;
}

// ============================================================================
// 1. PROFILE HERO & FAST FACTS
// ============================================================================

export interface GuideFastFactItem {
  value: string;
  label: string;
}

export interface GuideProfileHeroData {
  layoutStyle: 'guide_profile_hero';
  name: string;
  role: string;
  teamGroup: GuideTeamGroup;
  photoUrl: string;
  photoPosition: string;
  badgeLabel: string;
  summaryLine: string;
  quote: string;
  primaryCtaLabel: string;
  primaryCtaOpensInquiry: boolean;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  fastFacts: GuideFastFactItem[];
  backTeamLabel: string;
  backTeamUrl: string;
  storyLinkLabel: string;
  storyLinkUrl: string;
}

export const DEFAULT_GUIDE_PROFILE_HERO: GuideProfileHeroData = {
  layoutStyle: 'guide_profile_hero',
  name: 'Senior Mountain Guide',
  role: 'Licensed Mountain Trekking Guide',
  teamGroup: 'guides',
  photoUrl: 'images/team/lal-gurung.avif',
  photoPosition: 'center 20%',
  badgeLabel: 'Govt. Licensed Guide',
  summaryLine: 'Dhading, Nepal · 10+ Years Experience · Everest · Annapurna · Manaslu',
  quote:
    'Every Himalayan expedition begins with careful preparation, patient pacing, and unwavering care for every trekker.',
  primaryCtaLabel: 'Request Guide for Your Trek',
  primaryCtaOpensInquiry: true,
  primaryCtaUrl: '/custom-plan',
  secondaryCtaLabel: 'WhatsApp Us',
  secondaryCtaUrl: 'https://wa.me/9779849009919',
  fastFacts: [
    { value: '10+ Years', label: 'Experience' },
    { value: '100%', label: 'Licensed' },
    { value: '5.0 ★', label: 'Guest Rating' },
    { value: 'First Aid', label: 'Certified' },
  ],
  backTeamLabel: '← Back to All Team',
  backTeamUrl: '../team',
  storyLinkLabel: 'Explore Company Story',
  storyLinkUrl: '../about-us#our-team',
};

export function normalizeGuideProfileHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): GuideProfileHeroData {
  const raw = asObj(contentJson);
  const rawFacts = asArr<Record<string, unknown>>(raw.fastFacts);
  const fastFacts = rawFacts
    .map((f) => ({ value: asStr(f.value), label: asStr(f.label) }))
    .filter((f) => f.value || f.label);

  const rawGroup = asStr(raw.teamGroup).toLowerCase();
  const teamGroup: GuideTeamGroup =
    rawGroup === 'leadership' || rawGroup === 'support' ? rawGroup : 'guides';

  return {
    layoutStyle: 'guide_profile_hero',
    name: asStr(raw.name) || asStr(heading) || DEFAULT_GUIDE_PROFILE_HERO.name,
    role: asStr(raw.role) || DEFAULT_GUIDE_PROFILE_HERO.role,
    teamGroup,
    photoUrl: asStr(raw.photoUrl) || asStr(raw.imageUrl) || DEFAULT_GUIDE_PROFILE_HERO.photoUrl,
    photoPosition: asStr(raw.photoPosition) || 'center 20%',
    badgeLabel: asStr(raw.badgeLabel) || DEFAULT_GUIDE_PROFILE_HERO.badgeLabel,
    summaryLine: asStr(raw.summaryLine) || asStr(subheading) || DEFAULT_GUIDE_PROFILE_HERO.summaryLine,
    quote: asStr(raw.quote),
    primaryCtaLabel: asStr(raw.primaryCtaLabel) || DEFAULT_GUIDE_PROFILE_HERO.primaryCtaLabel,
    primaryCtaOpensInquiry: asBool(raw.primaryCtaOpensInquiry, true),
    primaryCtaUrl: asStr(raw.primaryCtaUrl) || '/custom-plan',
    secondaryCtaLabel: asStr(raw.secondaryCtaLabel || 'WhatsApp Us'),
    secondaryCtaUrl: asStr(raw.secondaryCtaUrl) || 'https://wa.me/9779849009919',
    fastFacts:
      fastFacts.length > 0
        ? fastFacts
        : DEFAULT_GUIDE_PROFILE_HERO.fastFacts.map((f) => ({ ...f })),
    backTeamLabel: asStr(raw.backTeamLabel) || '← Back to All Team',
    backTeamUrl: asStr(raw.backTeamUrl) || '../team',
    storyLinkLabel: asStr(raw.storyLinkLabel) || 'Explore Company Story',
    storyLinkUrl: asStr(raw.storyLinkUrl) || '../about-us#our-team',
  };
}

export function serializeGuideProfileHeroContent(
  existing: Record<string, unknown>,
  data: GuideProfileHeroData
): Record<string, unknown> {
  return {
    ...existing,
    ...data,
    layoutStyle: 'guide_profile_hero',
    heroStyle: 'guide_profile_hero',
    imageUrl: data.photoUrl,
  };
}

// ============================================================================
// 2. BIOGRAPHY & STICKY SIDEBAR PROFILE DETAILS
// ============================================================================

export interface GuideProfileSidebarDetails {
  title: string;
  role: string;
  homeDistrict: string;
  languages: string;
  qualifications: string;
  longevity: string;
  requestCtaLabel: string;
  allTeamLabel: string;
  allTeamUrl: string;
}

export interface GuideProfileBioDetailsData {
  layoutStyle: 'guide_profile_bio_details';
  heading: string;
  paragraphs: string[];
  sidebar: GuideProfileSidebarDetails;
}

export const DEFAULT_GUIDE_PROFILE_BIO_DETAILS: GuideProfileBioDetailsData = {
  layoutStyle: 'guide_profile_bio_details',
  heading: 'About & Mountain Journey',
  paragraphs: [
    'Born in the Himalayan foothills of Nepal, this guide trained through the National Academy of Tourism and Hotel Management (NATHM) and leads high-altitude treks across Everest, Annapurna, Manaslu, and Langtang.',
    'Focused on daily acclimatization tracking, authentic local hospitality, and calm mountain leadership in changing alpine conditions.',
  ],
  sidebar: {
    title: 'Guide Profile Details',
    role: 'Licensed Mountain Trekking Guide',
    homeDistrict: 'Dhading, Nepal',
    languages: 'English, Nepali, Hindi',
    qualifications: 'NATHM Guide License, Wilderness First Aid, Altitude Safety',
    longevity: '10+ Years active mountain guiding',
    requestCtaLabel: 'Request Guide',
    allTeamLabel: 'View All 13 Team Members',
    allTeamUrl: '../team',
  },
};

export function normalizeGuideProfileBioDetailsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): GuideProfileBioDetailsData {
  const raw = asObj(contentJson);
  const rawParas = Array.isArray(raw.paragraphs)
    ? raw.paragraphs.map((p) => asStr(p)).filter((p) => p.trim().length > 0)
    : asStr(raw.body)
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

  const rawSb = asObj(raw.sidebar);

  return {
    layoutStyle: 'guide_profile_bio_details',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_GUIDE_PROFILE_BIO_DETAILS.heading,
    paragraphs:
      rawParas.length > 0 ? rawParas : [...DEFAULT_GUIDE_PROFILE_BIO_DETAILS.paragraphs],
    sidebar: {
      title: asStr(rawSb.title) || 'Guide Profile Details',
      role: asStr(rawSb.role) || DEFAULT_GUIDE_PROFILE_BIO_DETAILS.sidebar.role,
      homeDistrict: asStr(rawSb.homeDistrict) || 'Nepal',
      languages: asStr(rawSb.languages) || 'English, Nepali',
      qualifications: asStr(rawSb.qualifications),
      longevity: asStr(rawSb.longevity),
      requestCtaLabel: asStr(rawSb.requestCtaLabel) || 'Request Guide',
      allTeamLabel: asStr(rawSb.allTeamLabel) || 'View All 13 Team Members',
      allTeamUrl: asStr(rawSb.allTeamUrl) || '../team',
    },
  };
}

export function serializeGuideProfileBioDetailsContent(
  existing: Record<string, unknown>,
  data: GuideProfileBioDetailsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'guide_profile_bio_details',
    heading: data.heading,
    paragraphs: data.paragraphs,
    body: data.paragraphs.join('\n\n'),
    sidebar: data.sidebar,
  };
}

// ============================================================================
// 3. FEATURED TREKS & EXPEDITIONS LED
// ============================================================================

export interface GuideFeaturedTrekItem {
  title: string;
  meta: string;
  url: string;
  ctaLabel: string;
}

export interface GuideProfileTreksData {
  layoutStyle: 'guide_profile_treks';
  heading: string;
  treks: GuideFeaturedTrekItem[];
}

export const DEFAULT_GUIDE_PROFILE_TREKS: GuideProfileTreksData = {
  layoutStyle: 'guide_profile_treks',
  heading: 'Featured Treks & Expeditions Led',
  treks: [
    {
      title: 'Everest Base Camp Trek',
      meta: '14 Days · 30+ Expeditions Led',
      url: '../treks/everest-base-camp-trek',
      ctaLabel: 'View Trek →',
    },
    {
      title: 'Annapurna Base Camp Trek',
      meta: '12 Days · 25+ Expeditions Led',
      url: '../treks/annapurna-base-camp-trek',
      ctaLabel: 'View Trek →',
    },
  ],
};

export function normalizeGuideProfileTreksData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): GuideProfileTreksData {
  const raw = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(raw.treks).length > 0
      ? asArr<Record<string, unknown>>(raw.treks)
      : asArr<Record<string, unknown>>(raw.items);

  const treks = rawList
    .map((t) => ({
      title: asStr(t.title),
      meta: asStr(t.meta || t.description),
      url: asStr(t.url || t.linkUrl) || '../nepal-trekking-packages',
      ctaLabel: asStr(t.ctaLabel || t.linkLabel) || 'View Trek →',
    }))
    .filter((t) => t.title || t.meta);

  return {
    layoutStyle: 'guide_profile_treks',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_GUIDE_PROFILE_TREKS.heading,
    treks,
  };
}

export function serializeGuideProfileTreksContent(
  existing: Record<string, unknown>,
  data: GuideProfileTreksData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'guide_profile_treks',
    heading: data.heading,
    treks: data.treks,
    items: data.treks.map((t) => ({
      title: t.title,
      description: t.meta,
      linkLabel: t.ctaLabel,
      linkUrl: t.url,
    })),
  };
}

// ============================================================================
// 4. VERIFIED TRAVELER REVIEWS
// ============================================================================

export interface GuideTravelerReviewItem {
  author: string;
  country: string;
  rating: number;
  trip: string;
  date: string;
  quote: string;
}

export interface GuideProfileReviewsData {
  layoutStyle: 'guide_profile_reviews';
  heading: string;
  reviews: GuideTravelerReviewItem[];
}

export const DEFAULT_GUIDE_PROFILE_REVIEWS: GuideProfileReviewsData = {
  layoutStyle: 'guide_profile_reviews',
  heading: 'What Trekkers Say',
  reviews: [
    {
      author: 'Verified Trekker',
      country: 'United States',
      rating: 5,
      trip: 'Everest Base Camp Trek',
      date: 'Nov 2025',
      quote:
        'Professional, calm, and deeply knowledgeable about the trail, teahouses, and altitude acclimatization.',
    },
  ],
};

export function normalizeGuideProfileReviewsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): GuideProfileReviewsData {
  const raw = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(raw.reviews).length > 0
      ? asArr<Record<string, unknown>>(raw.reviews)
      : asArr<Record<string, unknown>>(raw.items);

  const reviews = rawList
    .map((r) => ({
      author: asStr(r.author),
      country: asStr(r.country),
      rating: Math.min(5, Math.max(1, Number(r.rating) || 5)),
      trip: asStr(r.trip),
      date: asStr(r.date),
      quote: asStr(r.quote),
    }))
    .filter((r) => r.author || r.quote);

  return {
    layoutStyle: 'guide_profile_reviews',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_GUIDE_PROFILE_REVIEWS.heading,
    reviews,
  };
}

export function serializeGuideProfileReviewsContent(
  existing: Record<string, unknown>,
  data: GuideProfileReviewsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'guide_profile_reviews',
    heading: data.heading,
    reviews: data.reviews,
    items: data.reviews.map((r) => ({
      author: r.author,
      country: r.country,
      trip: [r.trip, r.date].filter(Boolean).join(' · '),
      rating: r.rating,
      quote: r.quote,
    })),
  };
}

// ============================================================================
// 5. RESERVE GUIDE CTA BANNER
// ============================================================================

export interface GuideProfileCtaData {
  layoutStyle: 'guide_profile_cta';
  heading: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaOpensInquiry: boolean;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
}

export const DEFAULT_GUIDE_PROFILE_CTA: GuideProfileCtaData = {
  layoutStyle: 'guide_profile_cta',
  heading: 'Want This Guide on Your Trek?',
  description:
    'Tell us your preferred dates, group size, and route. We will check departure availability and confirm within 24 hours.',
  backgroundImageUrl:
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80',
  primaryCtaLabel: 'Reserve Your Guide Today',
  primaryCtaOpensInquiry: true,
  primaryCtaUrl: '/custom-plan',
  secondaryCtaLabel: 'WhatsApp Us Now',
  secondaryCtaUrl: 'https://wa.me/9779849009919',
};

export function normalizeGuideProfileCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): GuideProfileCtaData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'guide_profile_cta',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_GUIDE_PROFILE_CTA.heading,
    description:
      asStr(raw.description) ||
      asStr(raw.body) ||
      asStr(subheading) ||
      DEFAULT_GUIDE_PROFILE_CTA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_GUIDE_PROFILE_CTA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) ||
      asStr(raw.ctaLabel) ||
      DEFAULT_GUIDE_PROFILE_CTA.primaryCtaLabel,
    primaryCtaOpensInquiry: asBool(raw.primaryCtaOpensInquiry, true),
    primaryCtaUrl: asStr(raw.primaryCtaUrl || raw.ctaUrl) || '/custom-plan',
    secondaryCtaLabel: asStr(raw.secondaryCtaLabel ?? 'WhatsApp Us Now'),
    secondaryCtaUrl: asStr(raw.secondaryCtaUrl) || 'https://wa.me/9779849009919',
  };
}

export function serializeGuideProfileCtaContent(
  existing: Record<string, unknown>,
  data: GuideProfileCtaData
): Record<string, unknown> {
  return {
    ...existing,
    ...data,
    layoutStyle: 'guide_profile_cta',
    body: data.description,
    imageUrl: data.backgroundImageUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
  };
}

// ============================================================================
// STARTER SECTIONS BUILDER (FOR NEW LEADER / GUIDE PROFILES)
// ============================================================================

export function buildGuideProfileStarterSections(opts?: {
  name?: string;
  role?: string;
  teamGroup?: GuideTeamGroup;
  photoUrl?: string;
  homeDistrict?: string;
  experience?: string;
  languages?: string;
}): PageSectionItem[] {
  const name = (opts?.name || 'New Mountain Guide').trim();
  const firstName = name.split(/\s+/)[0] || 'Guide';
  const role = (opts?.role || 'Adventure Mountain Guide').trim();
  const teamGroup: GuideTeamGroup = opts?.teamGroup || 'guides';
  const photoUrl = (opts?.photoUrl || 'images/team/lal-gurung.avif').trim();
  const homeDistrict = (opts?.homeDistrict || 'Dhading, Nepal').trim();
  const experience = (opts?.experience || '8+ Years').trim();
  const languages = (opts?.languages || 'English, Nepali, Hindi').trim();

  const hero: GuideProfileHeroData = {
    ...DEFAULT_GUIDE_PROFILE_HERO,
    name,
    role,
    teamGroup,
    photoUrl,
    summaryLine: `${homeDistrict} · ${experience} Experience · Everest · Annapurna`,
    primaryCtaLabel: `Request ${firstName} for Your Trek`,
    fastFacts: [
      { value: experience, label: 'Experience' },
      { value: '100%', label: 'Licensed' },
      { value: '5.0 ★', label: 'Guest Rating' },
      { value: 'First Aid', label: 'Certified' },
    ],
  };

  const bio: GuideProfileBioDetailsData = {
    ...DEFAULT_GUIDE_PROFILE_BIO_DETAILS,
    sidebar: {
      ...DEFAULT_GUIDE_PROFILE_BIO_DETAILS.sidebar,
      role,
      homeDistrict,
      languages,
      longevity: `${experience} active mountain guiding`,
      requestCtaLabel: `Request ${firstName}`,
    },
  };

  const treks: GuideProfileTreksData = {
    ...DEFAULT_GUIDE_PROFILE_TREKS,
    treks: DEFAULT_GUIDE_PROFILE_TREKS.treks.map((t) => ({ ...t })),
  };

  const reviews: GuideProfileReviewsData = {
    ...DEFAULT_GUIDE_PROFILE_REVIEWS,
    heading: `What Trekkers Say About ${firstName}`,
    reviews: DEFAULT_GUIDE_PROFILE_REVIEWS.reviews.map((r) => ({ ...r })),
  };

  const cta: GuideProfileCtaData = {
    ...DEFAULT_GUIDE_PROFILE_CTA,
    heading: `Want ${name} on Your Trek?`,
    description: `Tell us your preferred dates, group size, and route. We will check ${firstName}'s departure schedule and confirm availability within 24 hours.`,
  };

  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: name,
      subheading: hero.summaryLine,
      contentJson: serializeGuideProfileHeroContent({}, hero),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'bio-details',
      blockType: 'text_block',
      heading: bio.heading,
      subheading: role,
      contentJson: serializeGuideProfileBioDetailsContent({}, bio),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'featured-treks',
      blockType: 'feature_grid',
      heading: treks.heading,
      subheading: null,
      contentJson: serializeGuideProfileTreksContent({}, treks),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'traveler-reviews',
      blockType: 'testimonial_showcase',
      heading: reviews.heading,
      subheading: null,
      contentJson: serializeGuideProfileReviewsContent({}, reviews),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'reserve-guide-cta',
      blockType: 'cta_banner',
      heading: cta.heading,
      subheading: cta.description,
      contentJson: serializeGuideProfileCtaContent({}, cta),
      sortOrder: 4,
      isVisible: true,
    },
  ];
}
