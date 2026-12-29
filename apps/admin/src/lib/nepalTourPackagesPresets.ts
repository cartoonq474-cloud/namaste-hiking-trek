/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all sections of the Namaste Hiking Trek Nepal Tour Packages hub page
 * (`nepal-tour-packages.html` / `/nepal-tour-packages`).
 *
 * Sections on /nepal-tour-packages:
 *  1. Compact Dark Himalayan Hero with Breadcrumb (`tour_packages_hero`)
 *  2. 3-Column Full-Bleed Tour Packages Grid + Expandable Drawers & Inquiry Modal (`tour_packages_grid`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type NepalTourPackagesSectionKind =
  | 'tour_packages_hero'
  | 'tour_packages_grid';

export const NEPAL_TOUR_PACKAGES_SECTION_LABELS: Record<
  NepalTourPackagesSectionKind,
  string
> = {
  tour_packages_hero: 'Nepal Tours Hero',
  tour_packages_grid: 'Tour Packages Grid',
};

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveTourPackagesPreviewUrl(src: string): string {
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

export function resolveNepalTourPackagesSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): NepalTourPackagesSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in NEPAL_TOUR_PACKAGES_SECTION_LABELS) {
    return explicitStyle as NepalTourPackagesSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'nepal-tour-packages' && slug !== 'tours-nepal' && slug !== 'tours') {
    return null;
  }

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (
    sec.blockType === 'hero_banner' ||
    key === 'hero' ||
    key.includes('tour_packages_hero') ||
    key.includes('tours-hero')
  ) {
    return 'tour_packages_hero';
  }

  if (
    sec.blockType === 'feature_grid' ||
    key === 'browse_all_nepal_tour_packages' ||
    key === 'tours-container' ||
    key === 'tours_grid' ||
    key.includes('tour_packages') ||
    /browse all nepal tour packages|tour packages/i.test(h)
  ) {
    return 'tour_packages_grid';
  }

  return null;
}

// ============================================================================
// 1. HERO BANNER (section.reviews-hero-section on nepal-tour-packages.html)
// ============================================================================

export interface TourPackagesHeroData {
  layoutStyle: 'tour_packages_hero';
  showBreadcrumb: boolean;
  breadcrumbHomeLabel: string;
  breadcrumbHomeUrl: string;
  breadcrumbCurrentLabel: string;
  title: string;
  description: string;
  backgroundImageUrl: string;
  compactPadding: boolean;
}

export const DEFAULT_TOUR_PACKAGES_HERO_DATA: TourPackagesHeroData = {
  layoutStyle: 'tour_packages_hero',
  showBreadcrumb: true,
  breadcrumbHomeLabel: 'Home',
  breadcrumbHomeUrl: 'https://www.namastehikingtrek.com/',
  breadcrumbCurrentLabel: 'Nepal Tour Packages',
  title: 'Nepal Tour Packages & Sightseeing',
  description:
    'Discover ancient UNESCO World Heritage temples in Kathmandu, tranquil lakes in Pokhara, subtropical wildlife safaris in Chitwan, and luxury helicopter flights across Everest.',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  compactPadding: true,
};

export function normalizeTourPackagesHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TourPackagesHeroData {
  const c = asObj(contentJson);
  return {
    layoutStyle: 'tour_packages_hero',
    showBreadcrumb: asBool(c.showBreadcrumb, true),
    breadcrumbHomeLabel:
      asStr(c.breadcrumbHomeLabel).trim() ||
      DEFAULT_TOUR_PACKAGES_HERO_DATA.breadcrumbHomeLabel,
    breadcrumbHomeUrl:
      asStr(c.breadcrumbHomeUrl).trim() ||
      DEFAULT_TOUR_PACKAGES_HERO_DATA.breadcrumbHomeUrl,
    breadcrumbCurrentLabel:
      asStr(c.breadcrumbCurrentLabel).trim() ||
      DEFAULT_TOUR_PACKAGES_HERO_DATA.breadcrumbCurrentLabel,
    title:
      asStr(c.title).trim() ||
      asStr(heading).trim() ||
      DEFAULT_TOUR_PACKAGES_HERO_DATA.title,
    description:
      asStr(c.description).trim() ||
      asStr(subheading).trim() ||
      DEFAULT_TOUR_PACKAGES_HERO_DATA.description,
    backgroundImageUrl:
      asStr(c.backgroundImageUrl).trim() ||
      asStr(c.imageUrl).trim() ||
      DEFAULT_TOUR_PACKAGES_HERO_DATA.backgroundImageUrl,
    compactPadding: asBool(c.compactPadding, true),
  };
}

export function serializeTourPackagesHeroContent(
  existing: Record<string, unknown> | null | undefined,
  data: TourPackagesHeroData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'tour_packages_hero',
    heroStyle: 'tour_packages_hero',
    showBreadcrumb: data.showBreadcrumb,
    breadcrumbHomeLabel: data.breadcrumbHomeLabel,
    breadcrumbHomeUrl: data.breadcrumbHomeUrl,
    breadcrumbCurrentLabel: data.breadcrumbCurrentLabel,
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    compactPadding: data.compactPadding,
  };
}

// ============================================================================
// 2. TOUR PACKAGES GRID (section.section-padding + #tours-container)
// ============================================================================

export interface TourPackageGridCard {
  id: string;
  title: string;
  subregion: string;
  duration: string;
  imageUrl: string;
  imageAlt: string;
  ratingScore: number;
  ratingText: string;
  priceLabel: string;
  priceValue: string;
  ctaLabel: string;
  inquiryTitle: string;
  detailsTriggerLabel: string;
  tags: string[];
  location: string;
  level: string;
  summary: string;
  highlights: string[];
  trustNote: string;
  itineraryLinkLabel: string;
  href: string;
}

export interface TourPackagesGridData {
  layoutStyle: 'tour_packages_grid';
  heading: string;
  subheading: string;
  surfaceBg: 'slate' | 'white';
  columns: 2 | 3;
  enableCmsLiveSync: boolean;
  enableInquiryModal: boolean;
  inquiryModalHeading: string;
  inquiryModalSubtitle: string;
  inquiryModalButtonLabel: string;
  cards: TourPackageGridCard[];
}

export const TOUR_HUB_ROUTE_SUGGESTIONS = [
  'tour/kathmandu-cultural-heritage-tour',
  'tour/pokhara-valley-nature-tour',
  'tour/kathmandu-pokhara-chitwan-tour',
  'tour/chitwan-national-park-safari',
  'tour/nagarkot-sunrise-bhaktapur-tour',
  'tour/nepal-luxury-helicopter-tour',
  'tour/lumbini-birthplace-of-buddha-tour',
];

export const TOUR_HUB_LEVEL_OPTIONS = [
  'Easy / Cultural',
  'Easy / Scenic',
  'Easy / Multi-Activity',
  'Easy / Wildlife',
  'Easy / Panoramic',
  'Easy / Luxury Aerial',
  'Easy / Spiritual Pilgrimage',
  'Moderate',
] as const;

export const DEFAULT_TOUR_PACKAGES_GRID_CARDS: TourPackageGridCard[] = [
  {
    id: 'kathmandu-cultural-heritage-tour',
    title: 'Kathmandu Valley UNESCO World Heritage Cultural Tour',
    subregion: 'Cultural & Heritage',
    duration: '4 Days',
    imageUrl: 'images/tours/kathmandu-cultural-heritage-tour/boudhanath-stupa-golden-hour.jpg',
    imageAlt: 'Kathmandu Valley UNESCO World Heritage Cultural Tour',
    ratingScore: 5,
    ratingText: '5.0 · 92 reviews',
    priceLabel: 'Starting from',
    priceValue: '$399',
    ctaLabel: 'Inquire Now',
    inquiryTitle: 'Kathmandu Valley UNESCO World Heritage Cultural Tour',
    detailsTriggerLabel: 'Trip highlights & details',
    tags: ['CULTURAL TOUR', 'CULTURAL & HERITAGE', 'EASY'],
    location: 'Cultural & Heritage',
    level: 'Easy / Cultural',
    summary:
      'Explore the ancient heart of Nepal with a 4-day guided tour of 7 UNESCO World Heritage Sites in Kathmandu, Patan, and Bhaktapur.',
    highlights: [],
    trustNote: '✓ Licensed Local Operator',
    itineraryLinkLabel: 'View Tour Itinerary →',
    href: 'tour/kathmandu-cultural-heritage-tour',
  },
  {
    id: 'pokhara-valley-nature-tour',
    title: 'Pokhara Lakes, Caves & Sarangkot Himalayan Sunrise Tour',
    subregion: 'Nature & Scenic',
    duration: '4 Days',
    imageUrl: 'images/treks/gokyo-lakes/gokyo-trek-lake-mountain-reflection-14.jpg',
    imageAlt: 'Pokhara Lakes, Caves & Sarangkot Himalayan Sunrise Tour',
    ratingScore: 5,
    ratingText: '4.9 · 85 reviews',
    priceLabel: 'Starting from',
    priceValue: '$449',
    ctaLabel: 'Inquire Now',
    inquiryTitle: 'Pokhara Lakes, Caves & Sarangkot Himalayan Sunrise Tour',
    detailsTriggerLabel: 'Trip highlights & details',
    tags: ['CULTURAL TOUR', 'NATURE & SCENIC', 'EASY'],
    location: 'Nature & Scenic',
    level: 'Easy / Scenic',
    summary:
      "Immerse yourself in Pokhara's breathtaking scenery with Phewa Lake boating, Sarangkot mountain sunrise, and underground limestone caves.",
    highlights: [],
    trustNote: '✓ Licensed Local Operator',
    itineraryLinkLabel: 'View Tour Itinerary →',
    href: 'tour/pokhara-valley-nature-tour',
  },
  {
    id: 'kathmandu-pokhara-chitwan-tour',
    title: 'Best of Nepal: Kathmandu, Pokhara & Chitwan Wildlife Tour',
    subregion: 'Golden Triangle',
    duration: '8 Days',
    imageUrl: 'images/hero-himalayas.jpg',
    imageAlt: 'Best of Nepal: Kathmandu, Pokhara & Chitwan Wildlife Tour',
    ratingScore: 5,
    ratingText: '5.0 · Verified',
    priceLabel: 'Starting from',
    priceValue: '$799',
    ctaLabel: 'Inquire Now',
    inquiryTitle: 'Best of Nepal: Kathmandu, Pokhara & Chitwan Wildlife Tour',
    detailsTriggerLabel: 'Trip highlights & details',
    tags: ['WILDLIFE SAFARI', 'GOLDEN TRIANGLE', 'EASY'],
    location: 'Golden Triangle',
    level: 'Easy / Multi-Activity',
    summary:
      'The ultimate 8-day Nepal experience combining Kathmandu valley heritage, Pokhara lake views, and Chitwan subtropical jungle safari.',
    highlights: [],
    trustNote: '✓ Licensed Local Operator',
    itineraryLinkLabel: 'View Tour Itinerary →',
    href: 'tour/kathmandu-pokhara-chitwan-tour',
  },
  {
    id: 'chitwan-national-park-safari',
    title: 'Chitwan National Park Jungle Safari & Tharu Cultural Tour',
    subregion: 'Wildlife & Safari',
    duration: '3 Days',
    imageUrl: 'images/treks/pikey-peak/pikey-peak-solu-valley-landscape-04.jpg',
    imageAlt: 'Chitwan National Park Jungle Safari & Tharu Cultural Tour',
    ratingScore: 5,
    ratingText: '4.9 · 68 reviews',
    priceLabel: 'Starting from',
    priceValue: '$299',
    ctaLabel: 'Inquire Now',
    inquiryTitle: 'Chitwan National Park Jungle Safari & Tharu Cultural Tour',
    detailsTriggerLabel: 'Trip highlights & details',
    tags: ['WILDLIFE SAFARI', 'WILDLIFE & SAFARI', 'EASY'],
    location: 'Wildlife & Safari',
    level: 'Easy / Wildlife',
    summary:
      "Discover Nepal's rich wildlife in Chitwan National Park with deep jungle jeep safaris, river canoeing, and Tharu tribal traditions.",
    highlights: [],
    trustNote: '✓ Licensed Local Operator',
    itineraryLinkLabel: 'View Tour Itinerary →',
    href: 'tour/chitwan-national-park-safari',
  },
  {
    id: 'nagarkot-sunrise-bhaktapur-tour',
    title: 'Nagarkot Himalayan Sunrise & Bhaktapur Ancient City Tour',
    subregion: 'Scenic & Cultural',
    duration: '3 Days',
    imageUrl: 'images/treks/pikey-peak/pikey-peak-himalayan-sunrise-01.jpg',
    imageAlt: 'Nagarkot Himalayan Sunrise & Bhaktapur Ancient City Tour',
    ratingScore: 5,
    ratingText: '4.9 · 63 reviews',
    priceLabel: 'Starting from',
    priceValue: '$349',
    ctaLabel: 'Inquire Now',
    inquiryTitle: 'Nagarkot Himalayan Sunrise & Bhaktapur Ancient City Tour',
    detailsTriggerLabel: 'Trip highlights & details',
    tags: ['CULTURAL TOUR', 'SCENIC & CULTURAL', 'EASY'],
    location: 'Scenic & Cultural',
    level: 'Easy / Panoramic',
    summary:
      'Witness panoramic Himalayan views stretching from Annapurna to Mt. Everest from Nagarkot ridge, combined with Bhaktapur pottery heritage.',
    highlights: [],
    trustNote: '✓ Licensed Local Operator',
    itineraryLinkLabel: 'View Tour Itinerary →',
    href: 'tour/nagarkot-sunrise-bhaktapur-tour',
  },
  {
    id: 'nepal-luxury-helicopter-tour',
    title: 'Nepal Everest & Annapurna Luxury Helicopter Sightseeing Tour',
    subregion: 'Luxury & Aviation',
    duration: '5 Days',
    imageUrl:
      'images/treks/everest-base-camp/everest-base-camp-ama-dablam-view-pangboche-33.jpg',
    imageAlt: 'Nepal Everest & Annapurna Luxury Helicopter Sightseeing Tour',
    ratingScore: 5,
    ratingText: '5.0 · Verified',
    priceLabel: 'Starting from',
    priceValue: '$2,499',
    ctaLabel: 'Inquire Now',
    inquiryTitle: 'Nepal Everest & Annapurna Luxury Helicopter Sightseeing Tour',
    detailsTriggerLabel: 'Trip highlights & details',
    tags: ['HELI TOUR', 'LUXURY & AVIATION', 'EASY'],
    location: 'Luxury & Aviation',
    level: 'Easy / Luxury Aerial',
    summary:
      'Experience the ultimate VIP Himalayan journey with private helicopter landings at Everest Base Camp and 5-star luxury accommodations.',
    highlights: [],
    trustNote: '✓ Licensed Local Operator',
    itineraryLinkLabel: 'View Tour Itinerary →',
    href: 'tour/nepal-luxury-helicopter-tour',
  },
  {
    id: 'lumbini-birthplace-of-buddha-tour',
    title: 'Lumbini Birthplace of Buddha Sacred Tour',
    subregion: 'UNESCO Pilgrimage',
    duration: '4 Days',
    imageUrl: 'images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
    imageAlt: 'Lumbini Birthplace of Buddha Sacred Tour',
    ratingScore: 5,
    ratingText: '5.0 · 54 reviews',
    priceLabel: 'Starting from',
    priceValue: '$280',
    ctaLabel: 'Inquire Now',
    inquiryTitle: 'Lumbini Birthplace of Buddha Sacred Tour',
    detailsTriggerLabel: 'Trip highlights & details',
    tags: ['UNESCO PILGRIMAGE', 'EASY'],
    location: 'Lumbini Sacred Garden',
    level: 'Easy / Spiritual Pilgrimage',
    summary:
      'Walk the tranquil UNESCO Sacred Garden at Maya Devi Temple, Ashoka Pillar, international monasteries, and Tilaurakot Kapilvastu.',
    highlights: [],
    trustNote: '✓ Licensed Local Operator',
    itineraryLinkLabel: 'View Tour Itinerary →',
    href: 'tour/lumbini-birthplace-of-buddha-tour',
  },
];

export const DEFAULT_TOUR_PACKAGES_GRID_DATA: TourPackagesGridData = {
  layoutStyle: 'tour_packages_grid',
  heading: 'Browse All Nepal Tour Packages',
  subheading: '',
  surfaceBg: 'slate',
  columns: 3,
  enableCmsLiveSync: true,
  enableInquiryModal: true,
  inquiryModalHeading: 'Request a Custom Trip Quote',
  inquiryModalSubtitle:
    'Tell us your preferences, and our senior trip planner will craft a detailed day-by-day itinerary and pricing options for you.',
  inquiryModalButtonLabel: 'Send Custom Inquiry Request',
  cards: DEFAULT_TOUR_PACKAGES_GRID_CARDS,
};

export function cloneDefaultTourPackagesGridData(): TourPackagesGridData {
  return {
    ...DEFAULT_TOUR_PACKAGES_GRID_DATA,
    cards: DEFAULT_TOUR_PACKAGES_GRID_CARDS.map((c) => ({
      ...c,
      tags: [...c.tags],
      highlights: [...c.highlights],
    })),
  };
}

export function createBlankTourGridCard(index: number): TourPackageGridCard {
  return {
    id: `tour-pkg-${Date.now()}-${index}`,
    title: 'New Nepal Tour Package',
    subregion: 'Cultural & Heritage',
    duration: '4 Days',
    imageUrl: 'images/tours/kathmandu-cultural-heritage-tour/boudhanath-stupa-golden-hour.jpg',
    imageAlt: 'New Nepal Tour Package',
    ratingScore: 5,
    ratingText: '5.0 · Verified',
    priceLabel: 'Starting from',
    priceValue: '$399',
    ctaLabel: 'Inquire Now',
    inquiryTitle: 'New Nepal Tour Package',
    detailsTriggerLabel: 'Trip highlights & details',
    tags: ['CULTURAL TOUR', 'EASY'],
    location: 'Kathmandu Valley',
    level: 'Easy / Cultural',
    summary:
      'Describe the cultural sites, wildlife, or scenic highlights travelers will experience on this Nepal tour.',
    highlights: [],
    trustNote: '✓ Licensed Local Operator',
    itineraryLinkLabel: 'View Tour Itinerary →',
    href: 'tour/kathmandu-cultural-heritage-tour',
  };
}

function normalizeTourGridCard(raw: unknown, idx: number): TourPackageGridCard {
  const o = asObj(raw);
  const title = asStr(o.title).trim();
  const subregion = asStr(o.subregion || o.location).trim() || 'Cultural & Heritage';
  const tags = Array.isArray(o.tags)
    ? o.tags.map((t) => asStr(t).trim()).filter(Boolean)
    : [];
  const highlights = Array.isArray(o.highlights)
    ? o.highlights.map((h) => asStr(h).trim()).filter(Boolean)
    : [];
  const parsedRating = Number(o.ratingScore);
  const ratingScore = Number.isFinite(parsedRating)
    ? Math.min(5, Math.max(1, Math.round(parsedRating)))
    : 5;

  return {
    id: asStr(o.id).trim() || `tour-pkg-${idx + 1}`,
    title,
    subregion,
    duration: asStr(o.duration).trim() || '4 Days',
    imageUrl: asStr(o.imageUrl || o.image).trim(),
    imageAlt: asStr(o.imageAlt).trim() || title,
    ratingScore,
    ratingText: asStr(o.ratingText).trim() || '5.0 · Verified',
    priceLabel: asStr(o.priceLabel).trim() || 'Starting from',
    priceValue: asStr(o.priceValue || o.price).trim() || '$399',
    ctaLabel: asStr(o.ctaLabel).trim() || 'Inquire Now',
    inquiryTitle: asStr(o.inquiryTitle).trim() || title,
    detailsTriggerLabel:
      asStr(o.detailsTriggerLabel).trim() || 'Trip highlights & details',
    tags,
    location: asStr(o.location).trim() || subregion,
    level: asStr(o.level).trim() || 'Easy / Cultural',
    summary: asStr(o.summary || o.description).trim(),
    highlights,
    trustNote: asStr(o.trustNote).trim() || '✓ Licensed Local Operator',
    itineraryLinkLabel:
      asStr(o.itineraryLinkLabel || o.linkLabel).trim() || 'View Tour Itinerary →',
    href: asStr(o.href || o.linkUrl).trim(),
  };
}

export function normalizeTourPackagesGridData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TourPackagesGridData {
  const c = asObj(contentJson);
  const hasRichCards =
    c.layoutStyle === 'tour_packages_grid' && Array.isArray(c.cards);

  if (!hasRichCards) {
    // Graceful upgrade from legacy generic feature_grid import (which lacked
    // images/prices/drawers and misaligned descriptions): fall back to accurate defaults
    // while honoring any custom section heading.
    const fallback = cloneDefaultTourPackagesGridData();
    return {
      ...fallback,
      heading: asStr(heading).trim() || fallback.heading,
    };
  }

  return {
    layoutStyle: 'tour_packages_grid',
    heading:
      asStr(c.heading).trim() ||
      asStr(heading).trim() ||
      DEFAULT_TOUR_PACKAGES_GRID_DATA.heading,
    subheading:
      typeof c.subheading === 'string'
        ? c.subheading
        : asStr(subheading).trim(),
    surfaceBg: c.surfaceBg === 'white' ? 'white' : 'slate',
    columns: c.columns === 2 ? 2 : 3,
    enableCmsLiveSync: asBool(c.enableCmsLiveSync, true),
    enableInquiryModal: asBool(c.enableInquiryModal, true),
    inquiryModalHeading:
      asStr(c.inquiryModalHeading).trim() ||
      DEFAULT_TOUR_PACKAGES_GRID_DATA.inquiryModalHeading,
    inquiryModalSubtitle:
      asStr(c.inquiryModalSubtitle).trim() ||
      DEFAULT_TOUR_PACKAGES_GRID_DATA.inquiryModalSubtitle,
    inquiryModalButtonLabel:
      asStr(c.inquiryModalButtonLabel).trim() ||
      DEFAULT_TOUR_PACKAGES_GRID_DATA.inquiryModalButtonLabel,
    cards: (c.cards as unknown[]).map((card, idx) =>
      normalizeTourGridCard(card, idx)
    ),
  };
}

export function serializeTourPackagesGridContent(
  existing: Record<string, unknown> | null | undefined,
  data: TourPackagesGridData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'tour_packages_grid',
    heading: data.heading,
    subheading: data.subheading,
    surfaceBg: data.surfaceBg,
    columns: data.columns,
    enableCmsLiveSync: data.enableCmsLiveSync,
    enableInquiryModal: data.enableInquiryModal,
    inquiryModalHeading: data.inquiryModalHeading,
    inquiryModalSubtitle: data.inquiryModalSubtitle,
    inquiryModalButtonLabel: data.inquiryModalButtonLabel,
    cards: data.cards,
    // Keep generic `items` synced for standard fallback compatibility
    items: data.cards.map((card) => ({
      badge: `${card.duration} · ${card.priceValue}`,
      title: card.title,
      description: card.summary || card.subregion,
      linkLabel: card.itineraryLinkLabel || 'View Tour Itinerary →',
      linkUrl: card.href,
      imageUrl: card.imageUrl,
      imageAlt: card.imageAlt || card.title,
    })),
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER FOR /nepal-tour-packages
// ============================================================================

export function buildDefaultNepalTourPackagesSections(): PageSectionItem[] {
  const hero = { ...DEFAULT_TOUR_PACKAGES_HERO_DATA };
  const grid = cloneDefaultTourPackagesGridData();
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: hero.title,
      subheading: hero.description,
      contentJson: serializeTourPackagesHeroContent({}, hero),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'browse_all_nepal_tour_packages',
      blockType: 'feature_grid',
      heading: grid.heading,
      subheading: grid.subheading || null,
      contentJson: serializeTourPackagesGridContent({}, grid),
      sortOrder: 1,
      isVisible: true,
    },
  ];
}
