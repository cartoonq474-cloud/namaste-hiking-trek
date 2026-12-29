/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 8 sections of the Namaste Hiking Trek Peak Climbing hub page
 * (`peak-climbing-nepal.html` -> `/peak-climbing-nepal`).
 *
 * Sections on /peak-climbing-nepal:
 *  1. Peak Climbing Hero Banner               (`peak_climbing_hero`)
 *  2. Best Peak Climbing Expeditions Grid     (`peak_climbing_expeditions`)
 *  3. Compare Nepal Peak Climbing Routes      (`peak_climbing_compare`)
 *  4. Choose Your Trek by Experience          (`peak_climbing_experiences`)
 *  5. 3-Column Climbing Guide                 (`peak_climbing_guide`)
 *  6. Essential Travel Logistics (4 Cards)    (`peak_climbing_logistics`)
 *  7. Deep Navy Trust & Custom Expedition Band(`peak_climbing_trust_band`)
 *  8. FAQ Accordion & Sticky Planner Card     (`peak_climbing_faq`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type PeakClimbingSectionKind =
  | 'peak_climbing_hero'
  | 'peak_climbing_expeditions'
  | 'peak_climbing_compare'
  | 'peak_climbing_experiences'
  | 'peak_climbing_guide'
  | 'peak_climbing_logistics'
  | 'peak_climbing_trust_band'
  | 'peak_climbing_faq';

export const PEAK_CLIMBING_SECTION_LABELS: Record<PeakClimbingSectionKind, string> = {
  peak_climbing_hero: 'Peak Climbing Hero',
  peak_climbing_expeditions: 'Expeditions Trip Grid',
  peak_climbing_compare: 'Route Comparison Table',
  peak_climbing_experiences: 'Choose by Experience',
  peak_climbing_guide: '3-Column Climbing Guide',
  peak_climbing_logistics: 'Travel Logistics (4 Cards)',
  peak_climbing_trust_band: 'Navy Trust & Support Band',
  peak_climbing_faq: 'Peak FAQ & Specialist Card',
};

export type PeakCompareIconKey =
  | 'mountain'
  | 'peaks'
  | 'snowflake'
  | 'flag'
  | 'compass'
  | 'clock'
  | 'map';

export type PeakSeasonTone = 'excellent' | 'good' | 'rainy';

export type PeakLogisticsIconKey =
  | 'permit'
  | 'lodge'
  | 'flight'
  | 'peak'
  | 'compass'
  | 'shield';

export type PeakTrustIconKey = 'guides' | 'safe' | 'emergency' | 'authentic';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolvePeakClimbingPreviewUrl(src: string): string {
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

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function asArr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function asStrArr(val: unknown): string[] {
  return Array.isArray(val)
    ? val.map((x) => asStr(x).trim()).filter(Boolean)
    : [];
}

/**
 * Single source of truth for resolving whether a PageSectionItem should render
 * one of the 8 dedicated `/peak-climbing-nepal` visual section studios.
 */
export function resolvePeakClimbingSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): PeakClimbingSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in PEAK_CLIMBING_SECTION_LABELS) {
    return explicitStyle as PeakClimbingSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'peak-climbing-nepal' && slug !== 'peak-climbing') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (
    sec.blockType === 'hero_banner' ||
    key === 'hero' ||
    key === 'peak-climbing-hero' ||
    key === 'peak_climbing_hero'
  ) {
    return 'peak_climbing_hero';
  }
  if (
    key === 'best-treks' ||
    key === 'best_treks' ||
    key.includes('expedition') ||
    /best peak climbing expeditions/i.test(h)
  ) {
    return 'peak_climbing_expeditions';
  }
  if (
    sec.blockType === 'comparison_table' ||
    key.includes('compare') ||
    /compare nepal peak climbing/i.test(h)
  ) {
    return 'peak_climbing_compare';
  }
  if (
    key.includes('experience') ||
    /choose your trek by experience/i.test(h)
  ) {
    return 'peak_climbing_experiences';
  }
  if (
    key === 'climbing-guide' ||
    key === 'climbing_guide' ||
    key.includes('why_climb') ||
    key.includes('why-climb') ||
    /why climb peaks in nepal/i.test(h)
  ) {
    return 'peak_climbing_guide';
  }
  if (
    key.includes('logistics') ||
    key.includes('travel_logistics') ||
    /essential travel logistics/i.test(h)
  ) {
    return 'peak_climbing_logistics';
  }
  if (
    key.includes('trust') ||
    sec.blockType === 'cta_banner' ||
    (sec.blockType === 'text_block' && /experienced guides|proven support/i.test(h)) ||
    /experienced guides\.\s*proven support/i.test(h)
  ) {
    return 'peak_climbing_trust_band';
  }
  if (
    sec.blockType === 'faq_list' ||
    key.includes('faq') ||
    /frequently asked questions/i.test(h)
  ) {
    return 'peak_climbing_faq';
  }

  return null;
}

// ============================================================================
// 1. PEAK CLIMBING HERO BANNER (`section#peak-climbing-hero.region-hero`)
// ============================================================================

export interface PeakClimbingHeroData {
  layoutStyle: 'peak_climbing_hero';
  title: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaMode: 'inquiry' | 'link';
  secondaryCtaHref: string;
  secondaryCtaInquiryTitle: string;
}

export const DEFAULT_PEAK_CLIMBING_HERO_DATA: PeakClimbingHeroData = {
  layoutStyle: 'peak_climbing_hero',
  title: 'Peak Climbing in Nepal',
  description:
    "Step beyond trekking trails onto Nepal's iconic 5,500m to 6,476m Himalayan summits with licensed Sherpa climbing guides. Choose beginner-friendly snow ascents like Yala Peak (5,500m) and Mera Peak (6,476m), or semi-technical alpine classics including Island Peak (6,189m), Lobuche East (6,119m), and Pisang Peak (6,091m).",
  backgroundImageUrl: 'images/treks/mera-peak/mera-peak-climbers-sunrise-snowfield-10.jpg',
  primaryCtaLabel: 'Explore Peak Climbing Treks ↓',
  primaryCtaHref: '#best-treks',
  secondaryCtaLabel: 'Plan Your Peak Climbing Trek',
  secondaryCtaMode: 'inquiry',
  secondaryCtaHref: '',
  secondaryCtaInquiryTitle: 'Peak Climbing in Nepal',
};

export function normalizePeakClimbingHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): PeakClimbingHeroData {
  const c = asObj(contentJson);
  const secHref = asStr(c.secondaryCtaHref || c.secondaryCtaUrl).trim();
  const modeRaw = asStr(c.secondaryCtaMode).trim();
  const secondaryCtaMode: 'inquiry' | 'link' =
    modeRaw === 'link' || (!modeRaw && secHref.length > 0) ? 'link' : 'inquiry';

  return {
    layoutStyle: 'peak_climbing_hero',
    title: asStr(c.title) || asStr(heading) || DEFAULT_PEAK_CLIMBING_HERO_DATA.title,
    description:
      asStr(c.description) || asStr(subheading) || DEFAULT_PEAK_CLIMBING_HERO_DATA.description,
    backgroundImageUrl:
      asStr(c.backgroundImageUrl) ||
      asStr(c.imageUrl) ||
      DEFAULT_PEAK_CLIMBING_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(c.primaryCtaLabel) ||
      asStr(c.ctaLabel) ||
      DEFAULT_PEAK_CLIMBING_HERO_DATA.primaryCtaLabel,
    primaryCtaHref:
      asStr(c.primaryCtaHref) ||
      asStr(c.ctaUrl) ||
      DEFAULT_PEAK_CLIMBING_HERO_DATA.primaryCtaHref,
    secondaryCtaLabel:
      typeof c.secondaryCtaLabel === 'string'
        ? c.secondaryCtaLabel
        : DEFAULT_PEAK_CLIMBING_HERO_DATA.secondaryCtaLabel,
    secondaryCtaMode,
    secondaryCtaHref: secHref,
    secondaryCtaInquiryTitle:
      asStr(c.secondaryCtaInquiryTitle) ||
      DEFAULT_PEAK_CLIMBING_HERO_DATA.secondaryCtaInquiryTitle,
  };
}

export function serializePeakClimbingHeroContent(
  existing: Record<string, unknown> | null | undefined,
  data: PeakClimbingHeroData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'peak_climbing_hero',
    heroStyle: 'peak_climbing_hero',
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaHref: data.primaryCtaHref,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaHref,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaMode: data.secondaryCtaMode,
    secondaryCtaHref: data.secondaryCtaHref,
    secondaryCtaUrl: data.secondaryCtaHref,
    secondaryCtaInquiryTitle: data.secondaryCtaInquiryTitle,
  };
}

// ============================================================================
// 2. BEST PEAK CLIMBING EXPEDITIONS GRID (`section#best-treks`)
// ============================================================================

export interface PeakExpeditionCard {
  id: string;
  title: string;
  url: string;
  imageSrc: string;
  imageAlt: string;
  durationLabel: string;
  subregionLabel: string;
  ratingText: string;
  starCount: number;
  priceLabel: string;
  priceText: string;
  maxAltitude: string;
  difficultyLabel: string;
  tags: string[];
  summary: string;
  detailsTriggerLabel: string;
  ctaLabel: string;
  inquiryTitle: string;
  trustNote: string;
  itineraryLinkLabel: string;
}

export interface PeakClimbingExpeditionsData {
  layoutStyle: 'peak_climbing_expeditions';
  heading: string;
  subtitle: string;
  cards: PeakExpeditionCard[];
}

export const DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA: PeakClimbingExpeditionsData = {
  layoutStyle: 'peak_climbing_expeditions',
  heading: 'Best Peak Climbing Expeditions in Nepal',
  subtitle:
    'All-inclusive NMA trekking peak expeditions blending classic Himalayan acclimatization treks (EBC, Gokyo, Hinku Valley, or Langtang) with structured pre-summit rope training, high-camp logistics, group climbing hardware, and 1:1 or 1:2 Sherpa summit-day ratios for maximum safety and summit success.',
  cards: [
    {
      id: 'island-peak-ebc',
      title: 'Island Peak with Everest Base Camp',
      url: 'treks/everest-base-camp-trek',
      imageSrc:
        'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
      imageAlt: 'Island Peak with Everest Base Camp',
      durationLabel: '20 Days',
      subregionLabel: 'Everest Region',
      ratingText: '5.0 · 142 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$2,420',
      maxAltitude: '5,545 m',
      difficultyLabel: 'Moderate',
      tags: ['PEAK CLIMBING', 'EVEREST REGION', 'MODERATE'],
      summary:
        "Acclimatize along the iconic Everest Base Camp trek to Kala Patthar (5,545m), then divert up the Imja Valley to climb Island Peak / Imja Tse (6,189m). Cross the gleaming glacial plateau, climb a steep fixed-rope snow headwall with crampons and jumar, and top out face-to-face with Lhotse's colossal 8,516m south wall and Ama Dablam.",
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Island Peak with Everest Base Camp',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      id: 'mera-peak-climbing',
      title: 'Mera Peak Climbing Expedition',
      url: 'treks/mera-peak-climbing',
      imageSrc: 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg',
      imageAlt: 'Mera Peak Climbing Expedition with Namaste Hiking Trek Summit Team',
      durationLabel: '18 Days',
      subregionLabel: 'Everest Region',
      ratingText: '5.0 · 74 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$2,280',
      maxAltitude: '6,476 m',
      difficultyLabel: 'Alpine PD (Strenuous Glaciated)',
      tags: ['PEAK CLIMBING', 'EVEREST REGION', 'ALPINE PD (STRENUOUS GLACIATED)'],
      summary:
        "Ascend Nepal's highest official trekking peak (6,476m) through the quiet, forested Hinku Valley—far from crowded EBC trails. With non-technical glacier walking slopes, high camp at 5,780m, and a breathtaking sunrise crest revealing five 8,000m giants (Everest, Lhotse, Cho Oyu, Makalu & Kanchenjunga), Mera is the premier first 6,000m climb.",
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Mera Peak Climbing Expedition',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      id: 'lobuche-east-ebc',
      title: 'Lobuche East Peak & EBC',
      url: 'treks/everest-base-camp-trek',
      imageSrc:
        'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
      imageAlt: 'Lobuche East Peak & EBC',
      durationLabel: '21 Days',
      subregionLabel: 'Everest Region',
      ratingText: '5.0 · 142 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$2,350',
      maxAltitude: '5,545 m',
      difficultyLabel: 'Moderate',
      tags: ['PEAK CLIMBING', 'EVEREST REGION', 'MODERATE'],
      summary:
        "Pair Everest Base Camp with one of Khumbu's most exhilarating semi-technical climbs: Lobuche East (6,119m). Progress from High Camp (5,400m) over exposed rock slabs and steep fixed-line snow ridges to a dramatic knife-edge false summit boasting unobstructed panoramas straight down onto the Khumbu Glacier, Everest, Nuptse, and Pumori.",
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Lobuche East Peak & EBC',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      id: 'yala-peak-langtang',
      title: 'Yala Peak Climbing (Langtang)',
      url: 'treks/langtang-valley-trek',
      imageSrc:
        'images/treks/langtang-valley/langtang-trek-snowy-mountain-landscape-05.jpg',
      imageAlt: 'Yala Peak Climbing (Langtang)',
      durationLabel: '11 Days',
      subregionLabel: 'Langtang Region',
      ratingText: '5.0 · 84 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$1,290',
      maxAltitude: '4,984 m',
      difficultyLabel: 'Moderate',
      tags: ['PEAK CLIMBING', 'LANGTANG REGION', 'MODERATE'],
      summary:
        'The ideal first-time Himalayan peak climb just a 6–8 hour drive north of Kathmandu—zero domestic flights required. Acclimatize in Langtang Valley up to Kyanjin Gompa (3,870m), set high camp around 4,600m, practice crampons and rope skills, and summit Yala Peak (5,500m) overlooking Langtang Lirung and Shishapangma (8,027m).',
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Yala Peak Climbing (Langtang)',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
  ],
};

export function normalizePeakClimbingExpeditionsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): PeakClimbingExpeditionsData {
  const c = asObj(contentJson);
  const rawCards = Array.isArray(c.cards) ? asArr(c.cards) : null;

  let cards: PeakExpeditionCard[];
  if (rawCards && rawCards.length > 0) {
    cards = rawCards.map((item, idx) => {
      const title = asStr(item.title) || `Peak Expedition ${idx + 1}`;
      return {
        id: asStr(item.id) || `peak-card-${idx + 1}`,
        title,
        url: asStr(item.url || item.linkUrl) || 'treks/mera-peak-climbing',
        imageSrc:
          asStr(item.imageSrc || item.imageUrl) ||
          'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg',
        imageAlt: asStr(item.imageAlt) || title,
        durationLabel: asStr(item.durationLabel || item.badge) || '18 Days',
        subregionLabel: asStr(item.subregionLabel) || 'Everest Region',
        ratingText: asStr(item.ratingText) || '5.0 · Verified',
        starCount: Math.min(5, Math.max(1, Math.round(asNum(item.starCount, 5)))),
        priceLabel: asStr(item.priceLabel) || 'Starting from',
        priceText: asStr(item.priceText) || '$2,280',
        maxAltitude: asStr(item.maxAltitude) || '6,189 m',
        difficultyLabel: asStr(item.difficultyLabel) || 'Moderate',
        tags: asStrArr(item.tags).length
          ? asStrArr(item.tags)
          : ['PEAK CLIMBING', 'HIMALAYA'],
        summary: asStr(item.summary || item.description),
        detailsTriggerLabel: asStr(item.detailsTriggerLabel) || 'Trip highlights & details',
        ctaLabel: asStr(item.ctaLabel) || 'Inquire Now',
        inquiryTitle: asStr(item.inquiryTitle) || title,
        trustNote: asStr(item.trustNote) || '✓ Licensed Local Operator',
        itineraryLinkLabel: asStr(item.itineraryLinkLabel) || 'View Itinerary →',
      };
    });
  } else if (Array.isArray(c.cards) && c.cards.length === 0) {
    cards = [];
  } else {
    cards = DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA.cards.map((card) => ({
      ...card,
      tags: [...card.tags],
    }));
  }

  return {
    layoutStyle: 'peak_climbing_expeditions',
    heading:
      asStr(c.heading) ||
      asStr(heading) ||
      DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA.heading,
    subtitle:
      asStr(c.subtitle) ||
      asStr(subheading) ||
      DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA.subtitle,
    cards,
  };
}

export function serializePeakClimbingExpeditionsContent(
  existing: Record<string, unknown> | null | undefined,
  data: PeakClimbingExpeditionsData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'peak_climbing_expeditions',
    heading: data.heading,
    subtitle: data.subtitle,
    cards: data.cards,
    items: data.cards.map((card) => ({
      badge: card.durationLabel,
      title: card.title,
      description: card.summary,
      linkLabel: card.itineraryLinkLabel,
      linkUrl: card.url,
      imageUrl: card.imageSrc,
    })),
  };
}

// ============================================================================
// 3. COMPARE NEPAL PEAK CLIMBING ROUTES (`section#compare-peak-climbing-treks`)
// ============================================================================

export interface PeakCompareColumns {
  trek: string;
  experience: string;
  challenge: string;
  highlights: string;
}

export interface PeakCompareRow {
  id: string;
  trekName: string;
  trekUrl: string;
  icon: PeakCompareIconKey;
  experience: string;
  challengeLevel: 1 | 2 | 3 | 4;
  challengeLabel: string;
  highlights: string;
}

export interface PeakClimbingCompareData {
  layoutStyle: 'peak_climbing_compare';
  heading: string;
  subtitle: string;
  columns: PeakCompareColumns;
  rows: PeakCompareRow[];
}

export const PEAK_CHALLENGE_COLORS: Record<1 | 2 | 3 | 4, string> = {
  1: '#059669',
  2: '#D97706',
  3: '#EA580C',
  4: '#DC2626',
};

export const DEFAULT_PEAK_CLIMBING_COMPARE_DATA: PeakClimbingCompareData = {
  layoutStyle: 'peak_climbing_compare',
  heading: 'Compare Nepal Peak Climbing Routes',
  subtitle:
    "Compare Nepal's premier NMA trekking peaks by summit height, Alpine grade, technical demand (fixed ropes, rock, glacier), typical duration, and standout views before choosing your first or next summit.",
  columns: {
    trek: 'Trek',
    experience: 'Experience',
    challenge: 'Terrain / Challenge',
    highlights: 'Main Highlights',
  },
  rows: [
    {
      id: 'cmp-island-peak',
      trekName: 'Island Peak (6,189m)',
      trekUrl: '',
      icon: 'mountain',
      experience: 'EBC + Classic Climb (18–20 Days)',
      challengeLevel: 4,
      challengeLabel: 'PD+ / Semi-Technical',
      highlights:
        'Imja Valley glacier, fixed-rope headwall (45–60°), ladder crevasse crossing, Lhotse & Ama Dablam views',
    },
    {
      id: 'cmp-mera-peak',
      trekName: 'Mera Peak (6,476m)',
      trekUrl: '',
      icon: 'peaks',
      experience: 'Highest Trekking Peak (18 Days)',
      challengeLevel: 3,
      challengeLabel: 'F / Non-Technical Snow',
      highlights:
        'Wild Hinku Valley approach, gradual glacier slope, 5× 8,000m panorama (Everest, Lhotse, Cho Oyu, Makalu, Kanchenjunga)',
    },
    {
      id: 'cmp-lobuche-east',
      trekName: 'Lobuche East (6,119m)',
      trekUrl: '',
      icon: 'mountain',
      experience: 'Steep Ridge Climb (16–19 Days)',
      challengeLevel: 4,
      challengeLabel: 'PD+ / Technical Ridge',
      highlights:
        'Exposed granite slabs, sustained fixed lines, knife-edge summit overlooking EBC, Everest & Pumori',
    },
    {
      id: 'cmp-yala-peak',
      trekName: 'Yala Peak (5,500m)',
      trekUrl: '',
      icon: 'peaks',
      experience: 'Beginner Langtang Peak (11–14 Days)',
      challengeLevel: 2,
      challengeLabel: 'F / Beginner Friendly',
      highlights:
        'No flight needed, Kyanjin Gompa acclimatization, gentle snow crest overlooking Shishapangma (8,027m)',
    },
    {
      id: 'cmp-pisang-peak',
      trekName: 'Pisang Peak (6,091m)',
      trekUrl: '',
      icon: 'mountain',
      experience: 'Annapurna Circuit Climb (16–18 Days)',
      challengeLevel: 3,
      challengeLabel: 'PD / Moderate Snow',
      highlights:
        'Pairs with Annapurna Circuit & Thorong La, dramatic west ridge facing Annapurna II & IV',
    },
    {
      id: 'cmp-chulu-west',
      trekName: 'Chulu West (6,419m)',
      trekUrl: '',
      icon: 'peaks',
      experience: 'Expedition Conditioning (19–22 Days)',
      challengeLevel: 4,
      challengeLabel: 'PD+ / Strenuous Alpine',
      highlights:
        'Remote north-Annapurna massif, multi-camp alpine climb preparing mountaineers for 7,000m peaks',
    },
    {
      id: 'cmp-tent-peak',
      trekName: 'Tent Peak / Tharpu Chuli (5,663m)',
      trekUrl: '',
      icon: 'mountain',
      experience: 'Sanctuary Summit (13–15 Days)',
      challengeLevel: 3,
      challengeLabel: 'PD / Moderate Alpine',
      highlights:
        'Heart of Annapurna Sanctuary cirque, 360° walls of Annapurna I, Machapuchare & Hiunchuli',
    },
  ],
};

function inferLevelFromLabel(label: string): 1 | 2 | 3 | 4 {
  const s = label.toLowerCase();
  if (s.includes('pd+') || s.includes('strenuous') || s.includes('technical') || s.includes('extreme')) {
    return 4;
  }
  if (s.includes('beginner') || s.includes('easy')) return 2;
  if (s.includes('pd') || s.includes('snow') || s.includes('moderate')) return 3;
  return 3;
}

export function normalizePeakClimbingCompareData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): PeakClimbingCompareData {
  const c = asObj(contentJson);
  const rawCols = c.columns;
  let columns: PeakCompareColumns = { ...DEFAULT_PEAK_CLIMBING_COMPARE_DATA.columns };
  if (Array.isArray(rawCols)) {
    columns = {
      trek: asStr(rawCols[0]) || 'Trek',
      experience: asStr(rawCols[1]) || 'Experience',
      challenge: asStr(rawCols[2]) || 'Terrain / Challenge',
      highlights: asStr(rawCols[3]) || 'Main Highlights',
    };
  } else if (rawCols && typeof rawCols === 'object') {
    const colObj = asObj(rawCols);
    columns = {
      trek: asStr(colObj.trek) || 'Trek',
      experience: asStr(colObj.experience) || 'Experience',
      challenge: asStr(colObj.challenge) || 'Terrain / Challenge',
      highlights: asStr(colObj.highlights) || 'Main Highlights',
    };
  }

  let rows: PeakCompareRow[] = [];
  if (Array.isArray(c.compareRows) && c.compareRows.length > 0) {
    rows = asArr(c.compareRows).map((r, idx) => {
      const lvl = Math.min(4, Math.max(1, Math.round(asNum(r.challengeLevel, 3)))) as 1 | 2 | 3 | 4;
      const iconRaw = asStr(r.icon) as PeakCompareIconKey;
      return {
        id: asStr(r.id) || `cmp-${idx + 1}`,
        trekName: asStr(r.trekName),
        trekUrl: asStr(r.trekUrl),
        icon: iconRaw || (idx % 2 === 0 ? 'mountain' : 'peaks'),
        experience: asStr(r.experience),
        challengeLevel: lvl,
        challengeLabel: asStr(r.challengeLabel),
        highlights: asStr(r.highlights),
      };
    });
  } else if (Array.isArray(c.rows) && c.rows.length > 0) {
    rows = c.rows
      .map((row, idx): PeakCompareRow | null => {
        if (Array.isArray(row)) {
          const trekName = asStr(row[0]);
          const experience = asStr(row[1]);
          const challengeLabel = asStr(row[2]);
          const highlights = asStr(row[3]);
          if (!trekName) return null;
          return {
            id: `cmp-${idx + 1}`,
            trekName,
            trekUrl: '',
            icon: idx % 2 === 0 ? 'mountain' : 'peaks',
            experience,
            challengeLevel: inferLevelFromLabel(challengeLabel),
            challengeLabel,
            highlights,
          };
        }
        if (row && typeof row === 'object') {
          const o = asObj(row);
          const lvl = Math.min(4, Math.max(1, Math.round(asNum(o.challengeLevel, 3)))) as 1 | 2 | 3 | 4;
          return {
            id: asStr(o.id) || `cmp-${idx + 1}`,
            trekName: asStr(o.trekName),
            trekUrl: asStr(o.trekUrl),
            icon: (asStr(o.icon) as PeakCompareIconKey) || 'mountain',
            experience: asStr(o.experience),
            challengeLevel: lvl,
            challengeLabel: asStr(o.challengeLabel),
            highlights: asStr(o.highlights),
          };
        }
        return null;
      })
      .filter((x): x is PeakCompareRow => Boolean(x));
  } else if (Array.isArray(c.compareRows) && c.compareRows.length === 0) {
    rows = [];
  } else {
    rows = DEFAULT_PEAK_CLIMBING_COMPARE_DATA.rows.map((r) => ({ ...r }));
  }

  return {
    layoutStyle: 'peak_climbing_compare',
    heading:
      asStr(c.heading) ||
      asStr(heading) ||
      DEFAULT_PEAK_CLIMBING_COMPARE_DATA.heading,
    subtitle:
      asStr(c.subtitle) ||
      asStr(subheading) ||
      DEFAULT_PEAK_CLIMBING_COMPARE_DATA.subtitle,
    columns,
    rows,
  };
}

export function serializePeakClimbingCompareContent(
  existing: Record<string, unknown> | null | undefined,
  data: PeakClimbingCompareData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'peak_climbing_compare',
    heading: data.heading,
    subtitle: data.subtitle,
    columns: [
      data.columns.trek,
      data.columns.experience,
      data.columns.challenge,
      data.columns.highlights,
    ],
    columnLabels: data.columns,
    compareRows: data.rows,
    rows: data.rows.map((r) => [
      r.trekName,
      r.experience,
      r.challengeLabel,
      r.highlights,
    ]),
  };
}

// ============================================================================
// 4. CHOOSE YOUR TREK BY EXPERIENCE (`.experience-grid`, 6 cards)
// ============================================================================

export interface PeakExperienceCard {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  linkLabel: string;
  linkUrl: string;
}

export interface PeakClimbingExperiencesData {
  layoutStyle: 'peak_climbing_experiences';
  heading: string;
  subtitle: string;
  cards: PeakExperienceCard[];
}

export const DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA: PeakClimbingExperiencesData = {
  layoutStyle: 'peak_climbing_experiences',
  heading: 'Choose Your Trek by Experience',
  subtitle:
    'Match your current climbing experience, technical appetite, and altitude background to the right Himalayan peak—from first crampon steps at 5,500m to classic 6,000m+ fixed-rope summits.',
  cards: [
    {
      id: 'exp-first-time',
      title: 'First-Time Mountaineers',
      description:
        'Start strong on Yala Peak (5,500m) or Mera Peak (6,476m)—non-technical snow domes designed to teach crampon balance, glacier pacing, and high-camp life.',
      imageSrc: 'images/treks/mera-peak/mera-peak-climbers-snowy-trail-01.jpg',
      imageAlt: 'First-Time Mountaineers',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/mera-peak-climbing',
    },
    {
      id: 'exp-semi-tech',
      title: 'Semi-Technical Climbers',
      description:
        'Step up to Island Peak (6,189m) or Pisang Peak (6,091m), adding glacier crevasse ladders, steep fixed-rope jumaring, and rewarding alpine summit ridges.',
      imageSrc:
        'images/treks/everest-cho-la-pass/everest-cho-la-pass-trekkers-icy-trail-07.jpg',
      imageAlt: 'Semi-Technical Climbers',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/everest-base-camp-trek',
    },
    {
      id: 'exp-ridge-rock',
      title: 'Ridge & Rock Climbers',
      description:
        'Challenge yourself on Lobuche East (6,119m) or Chulu West (6,419m)—sustained rock-and-snow ridges demanding focus, stamina, and rope discipline.',
      imageSrc: 'images/gallery-peak.jpg',
      imageAlt: 'Ridge & Rock Climbers',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/everest-base-camp-trek',
    },
    {
      id: 'exp-8000m-panorama',
      title: '8,000m Panorama Seekers',
      description:
        "Mera Peak's windswept crest unveils a rare five-giant horizon: Everest, Lhotse, Makalu, Cho Oyu, and distant Kanchenjunga glowing in first dawn light.",
      imageSrc: 'images/treks/mera-peak/mera-peak-climber-summit-banner-06.jpg',
      imageAlt: '8,000m Panorama Seekers',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/mera-peak-climbing',
    },
    {
      id: 'exp-classic-combo',
      title: 'Classic Trek + Summit Combos',
      description:
        'Check off two bucket-list milestones on a single trip by pairing Everest Base Camp, Langtang Valley, or the Annapurna Circuit with a real summit.',
      imageSrc: 'images/gallery-pass.jpg',
      imageAlt: 'Classic Trek + Summit Combos',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/everest-base-camp-trek',
    },
    {
      id: 'exp-future-7000m',
      title: 'Future 7,000m/8,000m Aspirants',
      description:
        'Use structured Sherpa-led climbs on Mera, Island Peak, and Lobuche East to dial in cold-weather layering, nutrition, and thin-air recovery above 6,000m.',
      imageSrc: 'images/treks/mera-peak/mera-peak-climbers-summit-11.jpg',
      imageAlt: 'Future 7,000m/8,000m Aspirants',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/mera-peak-climbing',
    },
  ],
};

export function normalizePeakClimbingExperiencesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): PeakClimbingExperiencesData {
  const c = asObj(contentJson);
  const rawList = Array.isArray(c.cards)
    ? asArr(c.cards)
    : Array.isArray(c.items) && c.items.length > 0
      ? asArr(c.items)
      : null;

  let cards: PeakExperienceCard[];
  if (rawList && rawList.length > 0) {
    cards = rawList.map((item, idx) => {
      const def = DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA.cards[idx];
      const title = asStr(item.title) || def?.title || `Experience ${idx + 1}`;
      return {
        id: asStr(item.id) || `exp-${idx + 1}`,
        title,
        description: asStr(item.description) || def?.description || '',
        imageSrc:
          asStr(item.imageSrc || item.imageUrl) ||
          def?.imageSrc ||
          'images/gallery-peak.jpg',
        imageAlt: asStr(item.imageAlt) || title,
        linkLabel: asStr(item.linkLabel) || 'View Treks →',
        linkUrl: asStr(item.linkUrl) || def?.linkUrl || 'treks/mera-peak-climbing',
      };
    });
  } else if (Array.isArray(c.cards) && c.cards.length === 0) {
    cards = [];
  } else {
    cards = DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA.cards.map((card) => ({ ...card }));
  }

  return {
    layoutStyle: 'peak_climbing_experiences',
    heading:
      asStr(c.heading) ||
      asStr(heading) ||
      DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA.heading,
    subtitle:
      asStr(c.subtitle) ||
      asStr(subheading) ||
      DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA.subtitle,
    cards,
  };
}

export function serializePeakClimbingExperiencesContent(
  existing: Record<string, unknown> | null | undefined,
  data: PeakClimbingExperiencesData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'peak_climbing_experiences',
    heading: data.heading,
    subtitle: data.subtitle,
    cards: data.cards,
    items: data.cards.map((card) => ({
      badge: '',
      title: card.title,
      description: card.description,
      linkLabel: card.linkLabel,
      linkUrl: card.linkUrl,
      imageUrl: card.imageSrc,
    })),
  };
}

// ============================================================================
// 5. 3-COLUMN CLIMBING GUIDE (`.region-guide-grid`)
// ============================================================================

export interface PeakSeasonRow {
  id: string;
  label: string;
  note: string;
  badgeText: string;
  badgeTone: PeakSeasonTone;
}

export interface PeakClimbingGuideData {
  layoutStyle: 'peak_climbing_guide';
  whyHeading: string;
  whyItems: string[];
  whyLinkLabel: string;
  whyLinkUrl: string;
  seasonsHeading: string;
  seasons: PeakSeasonRow[];
  seasonsLinkLabel: string;
  seasonsLinkUrl: string;
  altitudeHeading: string;
  altitudeItems: string[];
  altitudeLinkLabel: string;
  altitudeLinkUrl: string;
}

export const DEFAULT_PEAK_CLIMBING_GUIDE_DATA: PeakClimbingGuideData = {
  layoutStyle: 'peak_climbing_guide',
  whyHeading: 'Why Climb Peaks in Nepal?',
  whyItems: [
    'Led by NMA-certified Sherpa climbing guides with dozens of 6,000m, 7,000m, and 8,000m summits—not just trekking guides',
    'Mandatory hands-on pre-summit skills workshop covering crampons, ice-axe arrest, harness clipping, figure-8 rappelling, and jumar ascending',
    'Generous climb-high, sleep-low acclimatization via classic trekking routes (EBC, Hinku Valley, Langtang, or Annapurna) boosts summit rates',
    'All communal expedition gear supplied—4-season tents, climbing ropes, snow bars, ice screws, ladders, kitchen tent, and hot summit-day meals',
    'Transparent all-in NMA peak permits, garbage deposit handling, national park fees, and local rural entry clearances',
    'High-altitude safety standard: daily pulse oximetry, emergency oxygen option, satellite comms, and proven rescue-helicopter protocols',
    'Intimate summit-day Sherpa ratios (typically 1:2 or private 1:1 upon request) ensure personal pacing and turnaround judgment',
    'Ideal stepping stones from classic trekking into true alpine mountaineering—no prior 8,000m résumé required for beginner peaks',
  ],
  whyLinkLabel: '',
  whyLinkUrl: '',
  seasonsHeading: 'Best Time to Trek',
  seasons: [
    {
      id: 'season-spring',
      label: 'Spring (Apr–May)',
      note: 'Optimal warmer summit-day temperatures, longer daylight hours, steady alpine weather, and classic Himalayan expedition buzz across Khumbu & Annapurna.',
      badgeText: 'Excellent',
      badgeTone: 'excellent',
    },
    {
      id: 'season-autumn',
      label: 'Autumn (Oct–Nov)',
      note: 'Crispest blue skies, firm stable snowpack, and exceptional 8,000m visibility—arguably the top season for Mera, Island, Lobuche, and Yala peaks.',
      badgeText: 'Excellent',
      badgeTone: 'excellent',
    },
    {
      id: 'season-winter',
      label: 'Winter (Dec–Feb)',
      note: 'Extremely frigid summit winds (-25°C to -35°C wind chill) and brittle hard ice make most 6,000m+ peaks suitable only for hardcore winter specialists.',
      badgeText: 'Extreme cold',
      badgeTone: 'good',
    },
    {
      id: 'season-monsoon',
      label: 'Monsoon (Jun–Aug)',
      note: 'Heavy precipitation, avalanche danger, whiteouts, and flight disruptions shut down prime climbing activity across Everest and Annapurna peaks.',
      badgeText: 'Unsafe / closed',
      badgeTone: 'rainy',
    },
  ],
  seasonsLinkLabel: 'View Detailed Season Guide →',
  seasonsLinkUrl: 'nepal-travel-guide',
  altitudeHeading: 'Altitude & Safety',
  altitudeItems: [
    'Proven 10–14 day trekking approach builds red blood cell adaptation safely before moving above 5,000m to Base Camp and High Camp',
    'Pre-summit practice session at Base Camp covers rope transitions, crampon walking, and rappelling while still fresh and well-oxygenated',
    'Pre-dawn alpine summit pushes (typically 1:00–2:30 AM) ensure firm snow conditions and return before afternoon clouds and winds build',
    'Strict turnaround time rules enforced by your lead climbing Sherpa to protect team safety against exhaustion or incoming storms',
    'Daily SpO2 pulse oximeter checks, Lake Louise AMS monitoring, supplemental emergency oxygen backup on 6,000m+ peaks, and satellite comms',
    'Mandatory specialized mountaineering travel insurance covering climbing peaks up to 6,500m (and helicopter evacuation—verify exclusions carefully!)',
    'Double-insulated mountaineering boots (e.g., B2/B3 grade rated for -20°C), down mittens, summit parka, and glacier goggles protect against frostbite',
  ],
  altitudeLinkLabel: 'Learn More →',
  altitudeLinkUrl: 'nepal-travel-guide',
};

export function normalizePeakClimbingGuideData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): PeakClimbingGuideData {
  const c = asObj(contentJson);
  const hasStructured =
    Array.isArray(c.whyItems) ||
    Array.isArray(c.seasons) ||
    Array.isArray(c.altitudeItems);

  const whyItems = hasStructured
    ? asStrArr(c.whyItems)
    : [...DEFAULT_PEAK_CLIMBING_GUIDE_DATA.whyItems];

  const seasons = hasStructured
    ? asArr(c.seasons).map((s, idx) => {
        const toneRaw = asStr(s.badgeTone).toLowerCase();
        const badgeTone: PeakSeasonTone =
          toneRaw === 'good' || toneRaw === 'rainy' ? toneRaw : 'excellent';
        return {
          id: asStr(s.id) || `season-${idx + 1}`,
          label: asStr(s.label),
          note: asStr(s.note),
          badgeText: asStr(s.badgeText) || 'Excellent',
          badgeTone,
        };
      })
    : DEFAULT_PEAK_CLIMBING_GUIDE_DATA.seasons.map((s) => ({ ...s }));

  const altitudeItems = hasStructured
    ? asStrArr(c.altitudeItems)
    : [...DEFAULT_PEAK_CLIMBING_GUIDE_DATA.altitudeItems];

  return {
    layoutStyle: 'peak_climbing_guide',
    whyHeading:
      asStr(c.whyHeading) ||
      (hasStructured ? asStr(heading) : '') ||
      DEFAULT_PEAK_CLIMBING_GUIDE_DATA.whyHeading,
    whyItems,
    whyLinkLabel: asStr(c.whyLinkLabel),
    whyLinkUrl: asStr(c.whyLinkUrl),
    seasonsHeading:
      asStr(c.seasonsHeading) || DEFAULT_PEAK_CLIMBING_GUIDE_DATA.seasonsHeading,
    seasons,
    seasonsLinkLabel:
      typeof c.seasonsLinkLabel === 'string'
        ? c.seasonsLinkLabel
        : DEFAULT_PEAK_CLIMBING_GUIDE_DATA.seasonsLinkLabel,
    seasonsLinkUrl:
      asStr(c.seasonsLinkUrl) || DEFAULT_PEAK_CLIMBING_GUIDE_DATA.seasonsLinkUrl,
    altitudeHeading:
      asStr(c.altitudeHeading) || DEFAULT_PEAK_CLIMBING_GUIDE_DATA.altitudeHeading,
    altitudeItems,
    altitudeLinkLabel:
      typeof c.altitudeLinkLabel === 'string'
        ? c.altitudeLinkLabel
        : DEFAULT_PEAK_CLIMBING_GUIDE_DATA.altitudeLinkLabel,
    altitudeLinkUrl:
      asStr(c.altitudeLinkUrl) || DEFAULT_PEAK_CLIMBING_GUIDE_DATA.altitudeLinkUrl,
  };
}

export function serializePeakClimbingGuideContent(
  existing: Record<string, unknown> | null | undefined,
  data: PeakClimbingGuideData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'peak_climbing_guide',
    whyHeading: data.whyHeading,
    whyItems: data.whyItems,
    whyLinkLabel: data.whyLinkLabel,
    whyLinkUrl: data.whyLinkUrl,
    seasonsHeading: data.seasonsHeading,
    seasons: data.seasons,
    seasonsLinkLabel: data.seasonsLinkLabel,
    seasonsLinkUrl: data.seasonsLinkUrl,
    altitudeHeading: data.altitudeHeading,
    altitudeItems: data.altitudeItems,
    altitudeLinkLabel: data.altitudeLinkLabel,
    altitudeLinkUrl: data.altitudeLinkUrl,
    items: [
      {
        badge: 'Why Climb',
        title: data.whyHeading,
        description: data.whyItems.join(' • '),
        linkLabel: data.whyLinkLabel,
        linkUrl: data.whyLinkUrl,
      },
      {
        badge: 'Seasons',
        title: data.seasonsHeading,
        description: data.seasons
          .map((s) => `${s.label}: ${s.badgeText}`)
          .join(' • '),
        linkLabel: data.seasonsLinkLabel,
        linkUrl: data.seasonsLinkUrl,
      },
      {
        badge: 'Safety',
        title: data.altitudeHeading,
        description: data.altitudeItems.join(' • '),
        linkLabel: data.altitudeLinkLabel,
        linkUrl: data.altitudeLinkUrl,
      },
    ],
  };
}

// ============================================================================
// 6. ESSENTIAL TRAVEL LOGISTICS (`section#peak-climbing-travel-logistics`)
// ============================================================================

export interface PeakLogisticsCard {
  id: string;
  icon: PeakLogisticsIconKey;
  title: string;
  items: string[];
  linkLabel: string;
  linkUrl: string;
}

export interface PeakClimbingLogisticsData {
  layoutStyle: 'peak_climbing_logistics';
  heading: string;
  subtitle: string;
  cards: PeakLogisticsCard[];
}

export const DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA: PeakClimbingLogisticsData = {
  layoutStyle: 'peak_climbing_logistics',
  heading: 'Essential Travel Logistics',
  subtitle:
    'Everything required to stand safely on a Himalayan summit: NMA permits, teahouse-plus-high-camp lodging, approach flights, and exact group vs. personal climbing gear breakdown.',
  cards: [
    {
      id: 'log-permits',
      icon: 'permit',
      title: 'Permits & Regulations',
      items: [
        'Official Nepal Mountaineering Association (NMA) Peak Permit (seasonal fees vary—spring highest, autumn mid, winter/summer lowest)',
        'National Park / Conservation Area fees: Sagarmatha NP, Langtang NP, Makalu Barun NP, or ACAP depending on your chosen peak',
        'Local rural municipality trekking entry permits + refundable NMA garbage deposit handled directly by our Kathmandu office',
        'Mandatory NMA-certified climbing Sherpa guide assigned to every permitted expedition',
        'Verify latest statutory NMA royalty tariffs (adjusted periodically) when confirming your departure dates',
      ],
      linkLabel: 'View Permit Details →',
      linkUrl: 'nepal-travel-guide',
    },
    {
      id: 'log-accommodation',
      icon: 'lodge',
      title: 'Accommodation & Food',
      items: [
        'Cozy teahouses and mountain lodges used throughout every trekking approach (EBC, Hinku Valley, Langtang, or Annapurna)',
        'Base Camp & High Camp shift to expedition-grade 4-season sleeping tents, insulated mats, dining/mess tent, and toilet tent',
        'Fresh high-calorie expedition nutrition cooked by our camp chef: soups, pasta, dal bhat, porridge, hot electrolyte drinks & summit snacks',
        'Solar/lodge charging available on approach trails; bring spare lithium batteries kept warm inside your jacket on summit night',
        'Full porter/yak support carries group tents, food, and extra duffels so you walk light with a comfortable 5–7 kg daypack',
      ],
      linkLabel: 'What to Expect →',
      linkUrl: 'nepal-travel-guide',
    },
    {
      id: 'log-getting-there',
      icon: 'flight',
      title: 'Getting to the Peaks',
      items: [
        'Everest / Khumbu peaks (Island, Lobuche, Mera): 30–35 min flight to Lukla (often operating via Ramechhap in peak Oct/Apr weeks)',
        'Langtang peaks (Yala Peak, Naya Kanga): 6–8 hour scenic overland drive to Syabrubesi—zero mountain flight delays',
        'Annapurna peaks (Pisang, Chulu West, Tent Peak): drive or short flight from Kathmandu to Pokhara, then jeep to Chame or trailhead',
        'Always schedule 2–3 weather buffer days after Lukla flights ahead of your international flight home',
        'Baggage weight on Lukla STOL flights is strictly capped (15 kg combined)—extra gear stores free at our Kathmandu office',
      ],
      linkLabel: 'Travel Guide →',
      linkUrl: 'nepal-travel-guide',
    },
    {
      id: 'log-climbing-gear',
      icon: 'peak',
      title: 'Climbing Gear & Safety',
      items: [
        'Provided by Namaste Hiking Trek: expedition tents, cooking/dining gear, dynamic/static fixed ropes, snow bars, ice screws, ladders & medical kit',
        'Personal technical kit (buy or rent easily in Thamel): mountaineering boots (B2/B3), 12-point crampons, ice axe, harness, helmet, jumar, figure-8 & carabiners',
        'Personal cold-weather kit: -20°C sleeping bag, heavyweight down summit jacket, insulated gloves/mittens, hardshell jacket & pants, glacier goggles',
        'Pre-departure Thamel gear check: our lead climbing guide inspects every rental boot and crampon fit personally before leaving Kathmandu',
        'Dedicated supplemental oxygen option and Gamow/PAC bag available on request for private or 6,400m+ expeditions',
      ],
      linkLabel: 'View Gear List →',
      linkUrl: 'equipment-checklist',
    },
  ],
};

const DEFAULT_LOGISTICS_ICONS: PeakLogisticsIconKey[] = ['permit', 'lodge', 'flight', 'peak'];

export function normalizePeakClimbingLogisticsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): PeakClimbingLogisticsData {
  const c = asObj(contentJson);
  const rawCards = Array.isArray(c.cards) ? asArr(c.cards) : null;

  let cards: PeakLogisticsCard[];
  if (rawCards && rawCards.length > 0) {
    cards = rawCards.map((item, idx) => ({
      id: asStr(item.id) || `log-${idx + 1}`,
      icon:
        (asStr(item.icon) as PeakLogisticsIconKey) ||
        DEFAULT_LOGISTICS_ICONS[idx % DEFAULT_LOGISTICS_ICONS.length],
      title: asStr(item.title) || `Logistics Card ${idx + 1}`,
      items: asStrArr(item.items),
      linkLabel: asStr(item.linkLabel) || 'Learn More →',
      linkUrl: asStr(item.linkUrl) || 'nepal-travel-guide',
    }));
  } else if (Array.isArray(c.cards) && c.cards.length === 0) {
    cards = [];
  } else {
    cards = DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA.cards.map((card) => ({
      ...card,
      items: [...card.items],
    }));
  }

  return {
    layoutStyle: 'peak_climbing_logistics',
    heading:
      asStr(c.heading) ||
      asStr(heading) ||
      DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA.heading,
    subtitle:
      asStr(c.subtitle) ||
      asStr(subheading) ||
      DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA.subtitle,
    cards,
  };
}

export function serializePeakClimbingLogisticsContent(
  existing: Record<string, unknown> | null | undefined,
  data: PeakClimbingLogisticsData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'peak_climbing_logistics',
    heading: data.heading,
    subtitle: data.subtitle,
    cards: data.cards,
    items: data.cards.map((card) => ({
      badge: card.icon,
      title: card.title,
      description: card.items.join(' • '),
      linkLabel: card.linkLabel,
      linkUrl: card.linkUrl,
    })),
  };
}

// ============================================================================
// 7. DEEP NAVY TRUST & SUPPORT BAND (`section#peak-climbing-trust-band`)
// ============================================================================

export interface PeakTrustPillar {
  id: string;
  icon: PeakTrustIconKey;
  title: string;
  description: string;
}

export interface PeakClimbingTrustBandData {
  layoutStyle: 'peak_climbing_trust_band';
  title: string;
  description: string;
  ctaLabel: string;
  ctaMode: 'inquiry' | 'link';
  ctaHref: string;
  pillars: PeakTrustPillar[];
}

export const DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA: PeakClimbingTrustBandData = {
  layoutStyle: 'peak_climbing_trust_band',
  title: 'Experienced Guides. Proven Support. Real Adventures.',
  description:
    'Above 6,000 meters, guide judgment matters more than anything else. Our NMA-certified Sherpa leaders bring calm alpine decision-making, fixed-rope mastery, thorough pre-summit coaching, and zero-compromise expedition support from Kathmandu to summit crest.',
  ctaLabel: 'Request a Custom Itinerary →',
  ctaMode: 'inquiry',
  ctaHref: '',
  pillars: [
    {
      id: 'pillar-guides',
      icon: 'guides',
      title: 'Sherpa Guides',
      description:
        'NMA-licensed Sherpa climbing guides trained in glacier rescue, fixed-line rigging, and high-altitude medical care.',
    },
    {
      id: 'pillar-safe',
      icon: 'safe',
      title: 'Safe Itineraries',
      description:
        'Proper trekking-first acclimatization schedules, pre-summit skills drills, and conservative turnaround discipline.',
    },
    {
      id: 'pillar-emergency',
      icon: 'emergency',
      title: 'Emergency Support',
      description:
        'Satellite communicator, emergency oxygen backup, pulse oximetry, and rapid helicopter rescue dispatch.',
    },
    {
      id: 'pillar-authentic',
      icon: 'authentic',
      title: 'Authentic Experience',
      description:
        'Transparent local operator—direct NMA permit filings, fair-wage high-altitude staff, and quality Thamel gear checks.',
    },
  ],
};

const DEFAULT_TRUST_ICONS: PeakTrustIconKey[] = ['guides', 'safe', 'emergency', 'authentic'];

export function normalizePeakClimbingTrustBandData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): PeakClimbingTrustBandData {
  const c = asObj(contentJson);
  const rawPillars = Array.isArray(c.pillars) ? asArr(c.pillars) : null;
  const ctaHref = asStr(c.ctaHref || c.ctaUrl).trim();
  const modeRaw = asStr(c.ctaMode).trim();
  const ctaMode: 'inquiry' | 'link' =
    modeRaw === 'link' || (!modeRaw && ctaHref.length > 0) ? 'link' : 'inquiry';

  let pillars: PeakTrustPillar[];
  if (rawPillars && rawPillars.length > 0) {
    pillars = rawPillars.map((p, idx) => ({
      id: asStr(p.id) || `pillar-${idx + 1}`,
      icon:
        (asStr(p.icon) as PeakTrustIconKey) ||
        DEFAULT_TRUST_ICONS[idx % DEFAULT_TRUST_ICONS.length],
      title: asStr(p.title) || `Pillar ${idx + 1}`,
      description: asStr(p.description),
    }));
  } else if (Array.isArray(c.pillars) && c.pillars.length === 0) {
    pillars = [];
  } else {
    pillars = DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA.pillars.map((p) => ({ ...p }));
  }

  return {
    layoutStyle: 'peak_climbing_trust_band',
    title:
      asStr(c.title) ||
      asStr(heading) ||
      DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA.title,
    description:
      asStr(c.description) ||
      asStr(c.body) ||
      asStr(subheading) ||
      DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA.description,
    ctaLabel:
      asStr(c.ctaLabel) || DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA.ctaLabel,
    ctaMode,
    ctaHref,
    pillars,
  };
}

export function serializePeakClimbingTrustBandContent(
  existing: Record<string, unknown> | null | undefined,
  data: PeakClimbingTrustBandData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'peak_climbing_trust_band',
    title: data.title,
    description: data.description,
    body: data.description,
    ctaLabel: data.ctaLabel,
    ctaMode: data.ctaMode,
    ctaHref: data.ctaHref,
    ctaUrl: data.ctaHref,
    pillars: data.pillars,
  };
}

// ============================================================================
// 8. FAQ ACCORDION & STICKY SPECIALIST PLANNER (`section#peak-climbing-faq`)
// ============================================================================

export interface PeakFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PeakClimbingFaqData {
  layoutStyle: 'peak_climbing_faq';
  heading: string;
  items: PeakFaqItem[];
  plannerTitle: string;
  plannerDescription: string;
  plannerCtaLabel: string;
  plannerCtaMode: 'inquiry' | 'link';
  plannerCtaHref: string;
}

export const DEFAULT_PEAK_CLIMBING_FAQ_DATA: PeakClimbingFaqData = {
  layoutStyle: 'peak_climbing_faq',
  heading: 'Frequently Asked Questions',
  items: [
    {
      id: 'faq-1',
      question: 'Do I need prior mountaineering experience for Mera Peak or Yala Peak?',
      answer:
        'No prior technical mountaineering résumé is required for beginner-friendly peaks like Yala Peak (5,500m) or Mera Peak (6,476m), provided you have strong aerobic fitness, multi-day hiking stamina, and comfort sleeping in sub-zero tents at high altitude. Our Sherpa guides teach essential crampon, ice-axe, and rope-walking skills during a mandatory practice session before summit day.',
    },
    {
      id: 'faq-2',
      question: 'What gear is provided by Namaste Hiking Trek for peak climbing?',
      answer:
        "We supply all communal mountaineering and camp equipment: 4-season expedition tents, sleeping mats, dining and kitchen tents, stoves, fuel, climbing ropes, snow bars, ice screws, rock pitons, aluminum crevasse ladders (where required), first-aid kits, and satellite safety comms. Personal items (boots, crampons, harness, helmet, ice axe, jumar, down suit/jacket, and -20°C sleeping bag) are brought personally or rented with our guide's help in Thamel.",
    },
    {
      id: 'faq-3',
      question: 'Which peak is best for my first 6,000m climb: Mera Peak or Island Peak?',
      answer:
        'Choose Mera Peak (6,476m) if you want higher altitude and magnificent 8,000m views with gentle, non-technical glacier walking slopes—ideal for strong hikers with no rock/rope experience. Choose Island Peak (6,189m) if you want to include Everest Base Camp and enjoy the thrill of fixed-rope snow climbing and a steeper, more dramatic alpine summit ridge.',
    },
    {
      id: 'faq-4',
      question: 'How difficult is Lobuche East compared to Island Peak?',
      answer:
        'Lobuche East (6,119m) is generally considered slightly more technical and sustained than Island Peak due to longer exposed granite slab sections, continuous fixed-rope pitch climbing above High Camp, and a narrow, airy summit ridge. Both are rated PD+ and suit fit trekkers with good head for heights and prior scrambling or basic climbing comfort.',
    },
    {
      id: 'faq-5',
      question: 'How much training do I need before a Nepal peak climbing trip?',
      answer:
        'Plan 3 to 5 months of structured conditioning focusing on zone-2 cardio endurance (running, cycling, brisk uphill hiking), weighted pack hikes (8–12 kg), lower-body strength (lunges, step-ups, squats), and core stability. Practicing 2–3 long consecutive hill days mimics the stamina demanded by a 10–14 hour summit push in thin air.',
    },
    {
      id: 'faq-6',
      question: 'What kind of travel insurance is required for peak climbing?',
      answer:
        'Standard trekking insurance rarely covers climbing with ropes or altitudes above 5,000m! You must purchase specialized mountaineering/expedition insurance that explicitly covers trekking peak climbing up to 6,500m, use of ropes/crampons/ice axe, medical treatment, and emergency helicopter evacuation without exclusions for your chosen peak.',
    },
    {
      id: 'faq-7',
      question: 'What are the NMA peak climbing permit fees?',
      answer:
        'Nepal Mountaineering Association (NMA) royalties vary by season and peak category (Group A vs. Group B), with Spring (March–May) carrying the highest tariff, Autumn (September–November) moderate, and Winter/Summer the lowest. Our packages include current official NMA permit processing, refundable garbage deposits, park permits, and mandatory climbing Sherpa fees.',
    },
    {
      id: 'faq-8',
      question: "What if I don't reach the summit due to weather or altitude?",
      answer:
        'Himalayan safety always comes first. Every itinerary includes a built-in contingency/weather day at Base Camp or High Camp to maximize safe summit windows. If severe winds, storms, or AMS symptoms prevent topping out, your climbing Sherpa will prioritize a safe descent—making the journey, glacier skills, and acclimatized ridge views deeply rewarding regardless.',
    },
  ],
  plannerTitle: 'Ready to Plan Your Peak Climbing Trek?',
  plannerDescription:
    'Dreaming of your first 5,500m–6,476m Himalayan summit? Tell us your past hiking/climbing experience and target season—our climbing Sherpa team will match you to the right peak, training timeline, and rental gear checklist.',
  plannerCtaLabel: 'Talk to a Trek Specialist →',
  plannerCtaMode: 'inquiry',
  plannerCtaHref: '',
};

export function normalizePeakClimbingFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): PeakClimbingFaqData {
  const c = asObj(contentJson);
  const rawItems = Array.isArray(c.items) ? asArr(c.items) : null;
  const plannerHref = asStr(c.plannerCtaHref).trim();
  const modeRaw = asStr(c.plannerCtaMode).trim();
  const plannerCtaMode: 'inquiry' | 'link' =
    modeRaw === 'link' || (!modeRaw && plannerHref.length > 0) ? 'link' : 'inquiry';

  let items: PeakFaqItem[];
  if (rawItems && rawItems.length > 0) {
    items = rawItems.map((f, idx) => ({
      id: asStr(f.id) || `faq-${idx + 1}`,
      question: asStr(f.question),
      answer: asStr(f.answer),
    }));
  } else if (Array.isArray(c.items) && c.items.length === 0) {
    items = [];
  } else {
    items = DEFAULT_PEAK_CLIMBING_FAQ_DATA.items.map((f) => ({ ...f }));
  }

  return {
    layoutStyle: 'peak_climbing_faq',
    heading:
      asStr(c.heading) ||
      asStr(heading) ||
      DEFAULT_PEAK_CLIMBING_FAQ_DATA.heading,
    items,
    plannerTitle:
      asStr(c.plannerTitle) || DEFAULT_PEAK_CLIMBING_FAQ_DATA.plannerTitle,
    plannerDescription:
      asStr(c.plannerDescription) ||
      DEFAULT_PEAK_CLIMBING_FAQ_DATA.plannerDescription,
    plannerCtaLabel:
      asStr(c.plannerCtaLabel) || DEFAULT_PEAK_CLIMBING_FAQ_DATA.plannerCtaLabel,
    plannerCtaMode,
    plannerCtaHref: plannerHref,
  };
}

export function serializePeakClimbingFaqContent(
  existing: Record<string, unknown> | null | undefined,
  data: PeakClimbingFaqData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'peak_climbing_faq',
    heading: data.heading,
    items: data.items.map((f) => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
    })),
    plannerTitle: data.plannerTitle,
    plannerDescription: data.plannerDescription,
    plannerCtaLabel: data.plannerCtaLabel,
    plannerCtaMode: data.plannerCtaMode,
    plannerCtaHref: data.plannerCtaHref,
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER (All 8 Sections for /peak-climbing-nepal)
// ============================================================================

export function buildDefaultPeakClimbingSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'peak-climbing-hero',
      blockType: 'hero_banner',
      heading: DEFAULT_PEAK_CLIMBING_HERO_DATA.title,
      subheading: DEFAULT_PEAK_CLIMBING_HERO_DATA.description,
      contentJson: serializePeakClimbingHeroContent({}, DEFAULT_PEAK_CLIMBING_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'best-treks',
      blockType: 'feature_grid',
      heading: DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA.heading,
      subheading: DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA.subtitle,
      contentJson: serializePeakClimbingExpeditionsContent(
        {},
        DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA
      ),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'compare-peak-climbing-treks',
      blockType: 'comparison_table',
      heading: DEFAULT_PEAK_CLIMBING_COMPARE_DATA.heading,
      subheading: DEFAULT_PEAK_CLIMBING_COMPARE_DATA.subtitle,
      contentJson: serializePeakClimbingCompareContent(
        {},
        DEFAULT_PEAK_CLIMBING_COMPARE_DATA
      ),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'choose-by-experience',
      blockType: 'feature_grid',
      heading: DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA.heading,
      subheading: DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA.subtitle,
      contentJson: serializePeakClimbingExperiencesContent(
        {},
        DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA
      ),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'climbing-guide',
      blockType: 'feature_grid',
      heading: DEFAULT_PEAK_CLIMBING_GUIDE_DATA.whyHeading,
      subheading: null,
      contentJson: serializePeakClimbingGuideContent(
        {},
        DEFAULT_PEAK_CLIMBING_GUIDE_DATA
      ),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'peak-climbing-travel-logistics',
      blockType: 'feature_grid',
      heading: DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA.heading,
      subheading: DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA.subtitle,
      contentJson: serializePeakClimbingLogisticsContent(
        {},
        DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA
      ),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'peak-climbing-trust-band',
      blockType: 'cta_banner',
      heading: DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA.title,
      subheading: DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA.description,
      contentJson: serializePeakClimbingTrustBandContent(
        {},
        DEFAULT_PEAK_CLIMBING_TRUST_BAND_DATA
      ),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'peak-climbing-faq',
      blockType: 'faq_list',
      heading: DEFAULT_PEAK_CLIMBING_FAQ_DATA.heading,
      subheading: null,
      contentJson: serializePeakClimbingFaqContent({}, DEFAULT_PEAK_CLIMBING_FAQ_DATA),
      sortOrder: 7,
      isVisible: true,
    },
  ];
}
