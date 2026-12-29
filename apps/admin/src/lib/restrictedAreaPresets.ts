/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 8 sections of the Namaste Hiking Trek Restricted Area Treks hub page
 * (`restricted-area-treks-nepal.html` -> `/restricted-area-treks-nepal`).
 *
 * Sections on /restricted-area-treks-nepal:
 *  1. Restricted Area Hero Banner            (`restricted_area_hero`)
 *  2. Best Restricted Area Treks Grid        (`restricted_area_best_treks`)
 *  3. Compare Restricted Area Treks Table    (`restricted_area_compare`)
 *  4. Choose Your Trek by Experience         (`restricted_area_experiences`)
 *  5. 3-Column Restricted Area Guide Grid    (`restricted_area_guide`)
 *  6. Essential Travel Logistics (4 Cards)   (`restricted_area_logistics`)
 *  7. Deep Navy Trust & Permits Band         (`restricted_area_trust_band`)
 *  8. FAQ Accordion & Sticky Planner Card    (`restricted_area_faq`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type RestrictedAreaSectionKind =
  | 'restricted_area_hero'
  | 'restricted_area_best_treks'
  | 'restricted_area_compare'
  | 'restricted_area_experiences'
  | 'restricted_area_guide'
  | 'restricted_area_logistics'
  | 'restricted_area_trust_band'
  | 'restricted_area_faq';

export const RESTRICTED_AREA_SECTION_LABELS: Record<RestrictedAreaSectionKind, string> = {
  restricted_area_hero: 'Restricted Area Hero',
  restricted_area_best_treks: 'Restricted Treks Grid',
  restricted_area_compare: 'RAP Comparison Table',
  restricted_area_experiences: 'Choose by Experience',
  restricted_area_guide: '3-Column Region Guide',
  restricted_area_logistics: 'Travel Logistics (4 Cards)',
  restricted_area_trust_band: 'Navy Trust & Permits Band',
  restricted_area_faq: 'FAQ & Specialist Card',
};

export type RestrictedCompareIconKey =
  | 'landmark'
  | 'peaks'
  | 'waves'
  | 'map'
  | 'mountain'
  | 'trees'
  | 'compass'
  | 'flag';

export type RestrictedSeasonTone = 'excellent' | 'good' | 'rainy';

export type RestrictedLogisticsIconKey =
  | 'permit'
  | 'lodge'
  | 'flight'
  | 'peak'
  | 'compass'
  | 'shield';

export type RestrictedTrustIconKey = 'guides' | 'safe' | 'emergency' | 'authentic';

export const RESTRICTED_COMPARE_ICON_OPTIONS: Array<{
  value: RestrictedCompareIconKey;
  label: string;
}> = [
  { value: 'landmark', label: 'Landmark / Monastery' },
  { value: 'peaks', label: 'Twin 8,000m Peaks' },
  { value: 'waves', label: 'Alpine Lake / Plateau' },
  { value: 'map', label: 'Combo Route Map' },
  { value: 'mountain', label: 'High Pass / Fortress' },
  { value: 'trees', label: 'Sanctuary / Wilderness' },
  { value: 'compass', label: 'Frontier Compass' },
  { value: 'flag', label: 'Expedition Flag' },
];

export const RESTRICTED_LOGISTICS_ICON_OPTIONS: Array<{
  value: RestrictedLogisticsIconKey;
  label: string;
}> = [
  { value: 'permit', label: 'Permits & Regulations' },
  { value: 'lodge', label: 'Accommodation & Food' },
  { value: 'flight', label: 'Getting to These Regions' },
  { value: 'peak', label: 'Peak Climbing' },
  { value: 'compass', label: 'Route & Guide Info' },
  { value: 'shield', label: 'Safety & Insurance' },
];

export const RESTRICTED_TRUST_ICON_OPTIONS: Array<{
  value: RestrictedTrustIconKey;
  label: string;
}> = [
  { value: 'guides', label: 'Sherpa Guides' },
  { value: 'safe', label: 'Safe Itineraries' },
  { value: 'emergency', label: 'Emergency Support' },
  { value: 'authentic', label: 'Authentic Experience' },
];

export const RESTRICTED_CHALLENGE_COLORS: Record<1 | 2 | 3 | 4, string> = {
  1: '#059669',
  2: '#D97706',
  3: '#EA580C',
  4: '#DC2626',
};

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveRestrictedAreaPreviewUrl(src: string): string {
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
 * one of the 8 dedicated `/restricted-area-treks-nepal` visual section studios.
 */
export function resolveRestrictedAreaSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): RestrictedAreaSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in RESTRICTED_AREA_SECTION_LABELS) {
    return explicitStyle as RestrictedAreaSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (
    slug !== 'restricted-area-treks-nepal' &&
    slug !== 'restricted-area-treks'
  ) {
    return null;
  }

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (
    sec.blockType === 'hero_banner' ||
    key === 'hero' ||
    key === 'restricted-area-hero' ||
    key === 'restricted_area_hero'
  ) {
    return 'restricted_area_hero';
  }
  if (
    key === 'best-treks' ||
    key === 'best_treks' ||
    key === 'restricted-area-best-treks' ||
    /best restricted area treks/i.test(h)
  ) {
    return 'restricted_area_best_treks';
  }
  if (
    sec.blockType === 'comparison_table' ||
    key.includes('compare') ||
    /compare restricted area treks/i.test(h)
  ) {
    return 'restricted_area_compare';
  }
  if (
    key.includes('experience') ||
    /choose your trek by experience/i.test(h)
  ) {
    return 'restricted_area_experiences';
  }
  if (
    key.includes('guide') ||
    key.includes('why_trek') ||
    /why trek nepal'?s restricted areas/i.test(h) ||
    /best time to trek/i.test(h)
  ) {
    return 'restricted_area_guide';
  }
  if (
    key.includes('logistics') ||
    key.includes('travel-logistics') ||
    /essential travel logistics/i.test(h)
  ) {
    return 'restricted_area_logistics';
  }
  if (
    key.includes('trust') ||
    sec.blockType === 'cta_banner' ||
    /experienced guides\.?\s*proven support/i.test(h) ||
    (sec.blockType === 'text_block' && /guides|support|permits/i.test(h))
  ) {
    return 'restricted_area_trust_band';
  }
  if (
    sec.blockType === 'faq_list' ||
    key.includes('faq') ||
    /frequently asked questions/i.test(h)
  ) {
    return 'restricted_area_faq';
  }

  return null;
}

// ============================================================================
// 1. RESTRICTED AREA HERO BANNER (#restricted-area-hero)
// ============================================================================

export interface RestrictedAreaHeroData {
  layoutStyle: 'restricted_area_hero';
  title: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  secondaryCtaOpensModal: boolean;
  secondaryCtaInquiryTitle: string;
}

export const DEFAULT_RESTRICTED_AREA_HERO_DATA: RestrictedAreaHeroData = {
  layoutStyle: 'restricted_area_hero',
  title: 'Restricted Area Treks in Nepal',
  description:
    "Discover Nepal's most fiercely protected, crowd-free Himalayan borderlands—accessible only with special government Restricted Area Permits (RAP). From the medieval walled kingdom of Upper Mustang and sacred Tsum Valley to Manaslu Circuit, Nar Phu stone fortresses, Upper Dolpo, and far-eastern Kanchenjunga, experience untouched ancient cultures and raw wilderness.",
  backgroundImageUrl:
    'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
  primaryCtaLabel: 'Explore Restricted Area Treks ↓',
  primaryCtaHref: '#best-treks',
  secondaryCtaLabel: 'Plan Your Restricted Area Trek',
  secondaryCtaHref: '',
  secondaryCtaOpensModal: true,
  secondaryCtaInquiryTitle: 'Restricted Area Trek Inquiry',
};

export function normalizeRestrictedAreaHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RestrictedAreaHeroData {
  const c = asObj(contentJson);
  const secondaryHref = asStr(c.secondaryCtaHref || c.secondaryCtaUrl).trim();
  return {
    layoutStyle: 'restricted_area_hero',
    title:
      asStr(c.title).trim() ||
      asStr(heading).trim() ||
      DEFAULT_RESTRICTED_AREA_HERO_DATA.title,
    description:
      asStr(c.description).trim() ||
      asStr(subheading).trim() ||
      DEFAULT_RESTRICTED_AREA_HERO_DATA.description,
    backgroundImageUrl:
      asStr(c.backgroundImageUrl || c.imageUrl).trim() ||
      DEFAULT_RESTRICTED_AREA_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(c.primaryCtaLabel || c.ctaLabel || c.ctaText).trim() ||
      DEFAULT_RESTRICTED_AREA_HERO_DATA.primaryCtaLabel,
    primaryCtaHref:
      asStr(c.primaryCtaHref || c.ctaUrl).trim() ||
      DEFAULT_RESTRICTED_AREA_HERO_DATA.primaryCtaHref,
    secondaryCtaLabel:
      typeof c.secondaryCtaLabel === 'string'
        ? c.secondaryCtaLabel
        : DEFAULT_RESTRICTED_AREA_HERO_DATA.secondaryCtaLabel,
    secondaryCtaHref: secondaryHref,
    secondaryCtaOpensModal:
      typeof c.secondaryCtaOpensModal === 'boolean'
        ? c.secondaryCtaOpensModal
        : !secondaryHref,
    secondaryCtaInquiryTitle:
      asStr(c.secondaryCtaInquiryTitle).trim() ||
      DEFAULT_RESTRICTED_AREA_HERO_DATA.secondaryCtaInquiryTitle,
  };
}

export function serializeRestrictedAreaHeroContent(
  existing: Record<string, unknown> | null | undefined,
  data: RestrictedAreaHeroData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'restricted_area_hero',
    heroStyle: 'restricted_area_hero',
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaHref: data.primaryCtaHref,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaHref,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaHref: data.secondaryCtaOpensModal ? '' : data.secondaryCtaHref,
    secondaryCtaUrl: data.secondaryCtaOpensModal ? '' : data.secondaryCtaHref,
    secondaryCtaOpensModal: data.secondaryCtaOpensModal,
    secondaryCtaInquiryTitle: data.secondaryCtaInquiryTitle,
  };
}

// ============================================================================
// 2. BEST RESTRICTED AREA TREKS GRID (#best-treks)
// ============================================================================

export interface RestrictedAreaTrekCard {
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
  statPrimaryLabel: string;
  statPrimaryValue: string;
  difficultyLabel: string;
  tags: string[];
  summary: string;
  detailsTriggerLabel: string;
  ctaLabel: string;
  inquiryTitle: string;
  trustNote: string;
  itineraryLinkLabel: string;
}

export interface RestrictedAreaBestTreksData {
  layoutStyle: 'restricted_area_best_treks';
  heading: string;
  subtitle: string;
  cards: RestrictedAreaTrekCard[];
}

export const DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA: RestrictedAreaBestTreksData = {
  layoutStyle: 'restricted_area_best_treks',
  heading: 'Best Restricted Area Treks in Nepal',
  subtitle:
    "Curated government-permitted expeditions spanning 11 to 25 days across Nepal's premier restricted corridors. Special Department of Immigration permits limit visitor volume, safeguard fragile Tibetan-Buddhist and Bon ecosystems, and ensure your journey supports local mountain communities under licensed Nepali agency supervision.",
  cards: [
    {
      title: 'Upper Mustang Lo Manthang Trek',
      url: 'treks/upper-mustang-trek',
      imageSrc:
        'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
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
      summary:
        "Cross into the rain-shadow Forbidden Kingdom of Lo past Kagbeni to the whitewashed walled capital of Lo Manthang (3,840m). Explore 15th-century monasteries, Chhoser cliff sky caves, crimson Dhakmar canyons, and monsoon-proof high-desert trails under Nepal's signature $500 10-day RAP permit.",
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Upper Mustang Lo Manthang Trek',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      title: 'Manaslu Circuit Trek',
      url: 'treks/manaslu-circuit-trek',
      imageSrc:
        'images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-04.jpg',
      imageAlt: 'Manaslu Circuit Trek',
      durationLabel: '14 Days',
      subregionLabel: 'Manaslu Region, Gorkha',
      ratingText: '5.0 · 64 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$1,130',
      statPrimaryLabel: 'Max',
      statPrimaryValue: '5,106 m',
      difficultyLabel: 'Challenging',
      tags: ['HIMALAYAN TREK', 'MANASLU REGION', 'CHALLENGING'],
      summary:
        "Nepal's #1 restricted teahouse circuit: follow the roaring Budhi Gandaki gorge around Mt. Manaslu (8,163m), acclimate amid Nubri monasteries in Sama Gaon, and cross sweeping Larkya La Pass (5,106m) into Bhimthang with far fewer crowds than Annapurna.",
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Manaslu Circuit Trek',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      title: 'Tsum Valley Sacred Cultural Trek',
      url: 'treks/tsum-valley-trek',
      imageSrc: 'images/treks/manaslu-circuit/manaslu-circuit-river-gorge-08.jpg',
      imageAlt: 'Tsum Valley Sacred Cultural Trek',
      durationLabel: '16 Days',
      subregionLabel: 'Manaslu Region',
      ratingText: '5.0 · Verified',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$1,050',
      statPrimaryLabel: 'Max',
      statPrimaryValue: '3,700 m',
      difficultyLabel: 'Moderate to Challenging',
      tags: ['HIMALAYAN TREK', 'MANASLU REGION', 'MODERATE TO CHALLENGING'],
      summary:
        "Slip into the hidden Tibetan-Buddhist 'Valley of Happiness' flanked by Ganesh Himal and Shringi Himal. Walk past carved mani walls, Rachen Nunnery, Milarepa's meditation cave (Piren Phu), and Mu Gompa (3,700m) inside a living non-violence (shyagya) sanctuary.",
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Tsum Valley Sacred Cultural Trek',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      title: 'Upper Dolpo Shey Gompa Expedition',
      url: 'dolpo-region-treks',
      imageSrc:
        'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
      imageAlt: 'Upper Dolpo Shey Gompa Expedition',
      durationLabel: '24 Days',
      subregionLabel: 'Restricted Area, Nepal',
      ratingText: '5.0 · Verified',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$2,890',
      statPrimaryLabel: 'Location',
      statPrimaryValue: 'Restricted Area, Nepal',
      difficultyLabel: 'Moderate',
      tags: ['HIMALAYAN TREK', 'RESTRICTED AREA', 'MODERATE'],
      summary:
        'The ultimate remote camping trek north of Dhaulagiri: stand above turquoise Shey Phoksundo Lake (3,612m), cross Kang La (5,360m) to 11th-century Shey Gompa and Crystal Mountain, and walk wild yak-caravan trails steeped in ancient Bon religion.',
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Upper Dolpo Shey Gompa Expedition',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      title: 'Manaslu Tsum Valley Trek',
      url: 'treks/manaslu-tsum-valley-trek',
      imageSrc:
        'images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-clouds-11.jpg',
      imageAlt: 'Manaslu Tsum Valley Trek',
      durationLabel: '21 Days',
      subregionLabel: 'Manaslu Region',
      ratingText: '5.0 · Verified',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$1,865',
      statPrimaryLabel: 'Max',
      statPrimaryValue: '5,106 m',
      difficultyLabel: 'Challenging',
      tags: ['HIMALAYAN TREK', 'MANASLU REGION', 'CHALLENGING'],
      summary:
        "Unite two extraordinary restricted zones on one epic 18–21 day adventure: warm up among Tsum Valley's cliffside monasteries before linking directly onto the Manaslu Circuit around Mt. Manaslu (8,163m) and over Larkya La Pass (5,106m).",
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Manaslu Tsum Valley Trek',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      title: 'Nar Phu Valley Trek',
      url: 'treks/nar-phu-valley-trek',
      imageSrc:
        'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekkers-mountain-valley-13.jpg',
      imageAlt: 'Nar Phu Valley Trek',
      durationLabel: '16 Days',
      subregionLabel: 'Annapurna / Nar Phu Region',
      ratingText: '5.0 · Verified',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$1,390',
      statPrimaryLabel: 'Max',
      statPrimaryValue: '5,416 m',
      difficultyLabel: 'Challenging',
      tags: ['HIMALAYAN TREK', 'ANNAPURNA / NAR PHU RE', 'CHALLENGING'],
      summary:
        'Branch off Koto above the Annapurna Circuit gorge into the dramatic stone-fortress villages of Nar and Phu (4,080m). Walk narrow limestone slots, Tashi Lhakhang monastery, and sweeping Kang La Pass (5,320m) descending straight toward Manang.',
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Nar Phu Valley Trek',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      title: 'Kanchenjunga Base Camp Trek',
      url: 'treks/kanchenjunga-base-camp-trek',
      imageSrc:
        'images/treks/mera-peak/mera-peak-climber-summit-banner-06.jpg',
      imageAlt: 'Kanchenjunga Base Camp Trek',
      durationLabel: '26 Days',
      subregionLabel: 'Kanchenjunga Region',
      ratingText: '5.0 · Verified',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$1,970',
      statPrimaryLabel: 'Max',
      statPrimaryValue: '5,143 m',
      difficultyLabel: 'Challenging to Strenuous',
      tags: ['HIMALAYAN TREK', 'KANCHENJUNGA REGION', 'CHALLENGING TO STRENUOUS'],
      summary:
        "Journey to Nepal's far eastern frontier to experience both Pangpema North Base Camp (5,143m) and Oktang South Base Camp (4,730m) beneath Mt. Kanchenjunga (8,586m), traversing Limbu foothills, Ghunsa Sherpa villages, and Sele Le Pass (4,290m).",
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Kanchenjunga Base Camp Trek',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
    {
      title: 'Makalu Base Camp Trek',
      url: 'treks/makalu-base-camp-trek',
      imageSrc:
        'images/treks/mera-peak/mera-peak-climbers-sunrise-snowfield-10.jpg',
      imageAlt: 'Makalu Base Camp Trek',
      durationLabel: '18 Days',
      subregionLabel: 'Makalu Region',
      ratingText: '5.0 · Verified',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$1,890',
      statPrimaryLabel: 'Max',
      statPrimaryValue: '4,870 m',
      difficultyLabel: 'Challenging',
      tags: ['HIMALAYAN TREK', 'MAKALU REGION', 'CHALLENGING'],
      summary:
        "Explore protected Makalu Barun National Park beneath the world's 5th highest peak, Mt. Makalu (8,485m), climbing from lush Arun gorges over Shipton La (4,216m) into sheer granite Barun Valley—note: requires NP permit rather than RAP, offering easy pairing with restricted east-Nepal traverses.",
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Makalu Base Camp Trek',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    },
  ],
};

function normalizeTrekCard(raw: Record<string, unknown>, fallback?: RestrictedAreaTrekCard): RestrictedAreaTrekCard {
  const title = asStr(raw.title).trim() || fallback?.title || '';
  const tags = asStrArr(raw.tags);
  const statVal =
    asStr(raw.statPrimaryValue || raw.maxAltitude).trim() ||
    fallback?.statPrimaryValue ||
    '';
  const statLabel =
    asStr(raw.statPrimaryLabel).trim() ||
    fallback?.statPrimaryLabel ||
    (/\bm\b/i.test(statVal) ? 'Max' : 'Location');
  return {
    title,
    url: asStr(raw.url || raw.linkUrl).trim() || fallback?.url || 'treks/',
    imageSrc: asStr(raw.imageSrc || raw.imageUrl).trim() || fallback?.imageSrc || '',
    imageAlt: asStr(raw.imageAlt).trim() || title || fallback?.imageAlt || '',
    durationLabel: asStr(raw.durationLabel || raw.badge).trim() || fallback?.durationLabel || '14 Days',
    subregionLabel: asStr(raw.subregionLabel).trim() || fallback?.subregionLabel || 'Restricted Area, Nepal',
    ratingText: asStr(raw.ratingText).trim() || fallback?.ratingText || '5.0 · Verified',
    starCount: Math.min(5, Math.max(1, Math.round(asNum(raw.starCount, fallback?.starCount ?? 5)))),
    priceLabel: asStr(raw.priceLabel).trim() || fallback?.priceLabel || 'Starting from',
    priceText: asStr(raw.priceText).trim() || fallback?.priceText || '',
    statPrimaryLabel: statLabel,
    statPrimaryValue: statVal,
    difficultyLabel: asStr(raw.difficultyLabel).trim() || fallback?.difficultyLabel || 'Challenging',
    tags: tags.length > 0 ? tags.slice(0, 5) : fallback?.tags || ['HIMALAYAN TREK', 'RESTRICTED AREA'],
    summary: asStr(raw.summary || raw.description).trim() || fallback?.summary || '',
    detailsTriggerLabel:
      asStr(raw.detailsTriggerLabel).trim() || fallback?.detailsTriggerLabel || 'Trip highlights & details',
    ctaLabel: asStr(raw.ctaLabel).trim() || fallback?.ctaLabel || 'Inquire Now',
    inquiryTitle: asStr(raw.inquiryTitle).trim() || title || fallback?.inquiryTitle || '',
    trustNote: asStr(raw.trustNote).trim() || fallback?.trustNote || '✓ Licensed Local Operator',
    itineraryLinkLabel: asStr(raw.itineraryLinkLabel).trim() || fallback?.itineraryLinkLabel || 'View Itinerary →',
  };
}

export function normalizeRestrictedAreaBestTreksData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RestrictedAreaBestTreksData {
  const c = asObj(contentJson);
  const rawCards = asArr<Record<string, unknown>>(c.cards);
  const rawItems = rawCards.length === 0 ? asArr<Record<string, unknown>>(c.items) : [];
  const source = rawCards.length > 0 ? rawCards : rawItems;

  const cards =
    source.length > 0
      ? source.map((item, idx) =>
          normalizeTrekCard(item, DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA.cards[idx])
        )
      : DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA.cards.map((card) => ({
          ...card,
          tags: [...card.tags],
        }));

  return {
    layoutStyle: 'restricted_area_best_treks',
    heading:
      asStr(c.heading).trim() ||
      asStr(heading).trim() ||
      DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA.heading,
    subtitle:
      asStr(c.subtitle).trim() ||
      asStr(subheading).trim() ||
      DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA.subtitle,
    cards,
  };
}

export function serializeRestrictedAreaBestTreksContent(
  existing: Record<string, unknown> | null | undefined,
  data: RestrictedAreaBestTreksData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'restricted_area_best_treks',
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
// 3. COMPARE RESTRICTED AREA TREKS TABLE (#compare-restricted-area-treks)
// ============================================================================

export interface RestrictedAreaCompareRow {
  trekName: string;
  trekUrl: string;
  icon: RestrictedCompareIconKey;
  experience: string;
  challengeLevel: 1 | 2 | 3 | 4;
  challengeLabel: string;
  highlights: string;
}

export interface RestrictedAreaCompareData {
  layoutStyle: 'restricted_area_compare';
  heading: string;
  subtitle: string;
  columns: {
    trek: string;
    experience: string;
    challenge: string;
    highlights: string;
  };
  rows: RestrictedAreaCompareRow[];
}

export const DEFAULT_RESTRICTED_AREA_COMPARE_DATA: RestrictedAreaCompareData = {
  layoutStyle: 'restricted_area_compare',
  heading: 'Compare Restricted Area Treks',
  subtitle:
    'Side-by-side comparison of every featured restricted and wild-frontier itinerary—covering permit type, seasonal RAP cost tier, altitude, teahouse vs. camping style, and prime trekking months.',
  columns: {
    trek: 'Trek',
    experience: 'Experience',
    challenge: 'Terrain / Challenge',
    highlights: 'Main Highlights',
  },
  rows: [
    {
      trekName: 'Upper Mustang',
      trekUrl: 'treks/upper-mustang-trek',
      icon: 'landmark',
      experience: 'Walled Kingdom (14 Days | RAP $500/10d)',
      challengeLevel: 2,
      challengeLabel: 'Moderate (4,230m)',
      highlights:
        'Lo Manthang (3,840m), Chhoser sky caves, Tiji Festival, dry monsoon trekking, teahouses & jeep option',
    },
    {
      trekName: 'Manaslu Circuit',
      trekUrl: 'treks/manaslu-circuit-trek',
      icon: 'peaks',
      experience: '8,000m Circuit (14–16 Days | RAP $75–100/7d)',
      challengeLevel: 3,
      challengeLabel: 'Challenging (5,106m)',
      highlights:
        'Budhi Gandaki gorge, Sama Gaon, Larkya La (5,106m), teahouse lodges, zero flights required',
    },
    {
      trekName: 'Tsum Valley',
      trekUrl: 'treks/tsum-valley-trek',
      icon: 'landmark',
      experience: 'Sacred Valley (14–16 Days | RAP $30–40/7d)',
      challengeLevel: 2,
      challengeLabel: 'Moderate–Challenging (3,700m)',
      highlights:
        'Mu Gompa, Rachen Nunnery, Milarepa Cave, Ganesh Himal views, preserved shyagya culture',
    },
    {
      trekName: 'Upper Dolpo',
      trekUrl: 'dolpo-region-treks',
      icon: 'waves',
      experience: 'Remote Camping (21–25 Days | RAP $500/10d)',
      challengeLevel: 4,
      challengeLabel: 'Strenuous (5,360m)',
      highlights:
        'Shey Phoksundo Lake, Kang La (5,360m), Shey Gompa, Bon-Po heritage, dry summer season',
    },
    {
      trekName: 'Manaslu + Tsum Combo',
      trekUrl: 'treks/manaslu-tsum-valley-trek',
      icon: 'map',
      experience: 'Grand 2-Zone Loop (18–21 Days)',
      challengeLevel: 4,
      challengeLabel: 'Challenging–Strenuous (5,106m)',
      highlights:
        'Complete Tsum monasteries joined with Manaslu Circuit & Larkya La Pass, top cultural value',
    },
    {
      trekName: 'Nar Phu Valley',
      trekUrl: 'treks/nar-phu-valley-trek',
      icon: 'mountain',
      experience: 'Stone Fortress (12–16 Days | RAP $75–100/7d)',
      challengeLevel: 3,
      challengeLabel: 'Challenging (5,320m)',
      highlights:
        'Slot canyon entry from Koto, medieval Nar & Phu villages, Kang La Pass (5,320m) into Manang',
    },
    {
      trekName: 'Kanchenjunga Base Camp Trek',
      trekUrl: 'treks/kanchenjunga-base-camp-trek',
      icon: 'peaks',
      experience: 'East 8,000m Wild (26 Days | RAP $20/wk)',
      challengeLevel: 4,
      challengeLabel: 'Strenuous (5,143m)',
      highlights:
        'North & South base camps under 8,586m Kanchenjunga, Ghunsa, Sele Le Pass, quiet lodges',
    },
    {
      trekName: 'Makalu Base Camp',
      trekUrl: 'treks/makalu-base-camp-trek',
      icon: 'trees',
      experience: 'Barun Sanctuary (16–18 Days | NP Permit)',
      challengeLevel: 4,
      challengeLabel: 'Strenuous (4,870m)',
      highlights:
        'Makalu (8,485m), Shipton La (4,216m), lush biodiversity, raw granite cliffs & zero RAP fee',
    },
  ],
};

function inferCompareChallengeLevel(label: string): 1 | 2 | 3 | 4 {
  const s = label.toLowerCase();
  if (s.includes('strenuous') || s.includes('demanding') || s.includes('extreme')) return 4;
  if (s.includes('moderate') && s.includes('challenging')) return 2;
  if (s.includes('challenging')) return 3;
  if (s.includes('easy')) return 1;
  return 2;
}

export function normalizeRestrictedAreaCompareData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RestrictedAreaCompareData {
  const c = asObj(contentJson);
  const rawCols = c.columns;
  const colsObj =
    rawCols && !Array.isArray(rawCols) && typeof rawCols === 'object'
      ? (rawCols as Record<string, unknown>)
      : null;
  const colsArr = Array.isArray(rawCols) ? rawCols.map((x) => asStr(x).trim()) : [];

  const columns = {
    trek:
      asStr(colsObj?.trek).trim() ||
      colsArr[0] ||
      DEFAULT_RESTRICTED_AREA_COMPARE_DATA.columns.trek,
    experience:
      asStr(colsObj?.experience).trim() ||
      colsArr[1] ||
      DEFAULT_RESTRICTED_AREA_COMPARE_DATA.columns.experience,
    challenge:
      asStr(colsObj?.challenge).trim() ||
      colsArr[2] ||
      DEFAULT_RESTRICTED_AREA_COMPARE_DATA.columns.challenge,
    highlights:
      asStr(colsObj?.highlights).trim() ||
      colsArr[3] ||
      DEFAULT_RESTRICTED_AREA_COMPARE_DATA.columns.highlights,
  };

  const rawRows = Array.isArray(c.compareRows)
    ? c.compareRows
    : Array.isArray(c.rows)
      ? c.rows
      : [];

  let rows: RestrictedAreaCompareRow[] = [];
  if (rawRows.length > 0) {
    rows = rawRows.map((entry, idx) => {
      const fb = DEFAULT_RESTRICTED_AREA_COMPARE_DATA.rows[idx];
      if (Array.isArray(entry)) {
        const challengeLabel = asStr(entry[2]).trim() || fb?.challengeLabel || 'Challenging';
        return {
          trekName: asStr(entry[0]).trim() || fb?.trekName || '',
          trekUrl: fb?.trekUrl || '',
          icon: fb?.icon || 'mountain',
          experience: asStr(entry[1]).trim() || fb?.experience || '',
          challengeLevel: fb?.challengeLevel ?? inferCompareChallengeLevel(challengeLabel),
          challengeLabel,
          highlights: asStr(entry[3]).trim() || fb?.highlights || '',
        };
      }
      const r = asObj(entry);
      const challengeLabel = asStr(r.challengeLabel).trim() || fb?.challengeLabel || 'Challenging';
      const rawLevel = asNum(r.challengeLevel, fb?.challengeLevel ?? inferCompareChallengeLevel(challengeLabel));
      const clampedLevel = (Math.min(4, Math.max(1, Math.round(rawLevel))) as 1 | 2 | 3 | 4);
      const validIcon = RESTRICTED_COMPARE_ICON_OPTIONS.some((o) => o.value === r.icon)
        ? (r.icon as RestrictedCompareIconKey)
        : fb?.icon || 'mountain';
      return {
        trekName: asStr(r.trekName).trim() || fb?.trekName || '',
        trekUrl: asStr(r.trekUrl).trim() || fb?.trekUrl || '',
        icon: validIcon,
        experience: asStr(r.experience).trim() || fb?.experience || '',
        challengeLevel: clampedLevel,
        challengeLabel,
        highlights: asStr(r.highlights).trim() || fb?.highlights || '',
      };
    });
  } else {
    rows = DEFAULT_RESTRICTED_AREA_COMPARE_DATA.rows.map((r) => ({ ...r }));
  }

  return {
    layoutStyle: 'restricted_area_compare',
    heading:
      asStr(c.heading).trim() ||
      asStr(heading).trim() ||
      DEFAULT_RESTRICTED_AREA_COMPARE_DATA.heading,
    subtitle:
      asStr(c.subtitle).trim() ||
      asStr(subheading).trim() ||
      DEFAULT_RESTRICTED_AREA_COMPARE_DATA.subtitle,
    columns,
    rows,
  };
}

export function serializeRestrictedAreaCompareContent(
  existing: Record<string, unknown> | null | undefined,
  data: RestrictedAreaCompareData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'restricted_area_compare',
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
// 4. CHOOSE YOUR TREK BY EXPERIENCE (6 Photo Cards)
// ============================================================================

export interface RestrictedAreaExperienceCard {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  linkLabel: string;
  linkUrl: string;
}

export interface RestrictedAreaExperiencesData {
  layoutStyle: 'restricted_area_experiences';
  heading: string;
  subtitle: string;
  cards: RestrictedAreaExperienceCard[];
}

export const DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA: RestrictedAreaExperiencesData = {
  layoutStyle: 'restricted_area_experiences',
  heading: 'Choose Your Trek by Experience',
  subtitle:
    'Choose the restricted frontier that matches your dream terrain—rain-shadow desert canyons, sacred Buddhist valleys, 8,000m base camps, or stone-fortress villages untouched by mass tourism.',
  cards: [
    {
      title: 'Forbidden Kingdom Seekers',
      description:
        'Walk behind medieval earthen walls in Lo Manthang (Upper Mustang) or explore cliffside fortress homes in Nar and Phu above the Annapurna gorge.',
      imageSrc: 'images/treks/upper-mustang/upper-mustang-kagbeni-gateway-04.jpg',
      imageAlt: 'Forbidden Kingdom Seekers',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/upper-mustang-trek',
    },
    {
      title: 'Untouched Wilderness Trekkers',
      description:
        'Leave commercial corridors behind across Upper Dolpo, Kanchenjunga, and Makalu Barun where yak caravans and wildlife outnumber trekkers.',
      imageSrc:
        'images/treks/dhaulagiri-circuit/dhaulagiri-circuit-mountain-massif-snowfield-01.jpg',
      imageAlt: 'Untouched Wilderness Trekkers',
      linkLabel: 'View Treks →',
      linkUrl: 'dolpo-region-treks',
    },
    {
      title: 'Sacred Valley Explorers',
      description:
        'Experience intact Tibetan-Buddhist and Bon-Po sanctuaries in Tsum Valley, Shey Gompa, and Ringmo where ancient monastic rhythms endure.',
      imageSrc: 'images/gallery-lake.jpg',
      imageAlt: 'Sacred Valley Explorers',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/tsum-valley-trek',
    },
    {
      title: 'Solitude Seekers',
      description:
        'Government permit caps keep trails serene around Manaslu (8,163m) and Larkya La Pass—delivering classic Himalayan drama without crowded queues.',
      imageSrc:
        'images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-clouds-11.jpg',
      imageAlt: 'Solitude Seekers',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/manaslu-circuit-trek',
    },
    {
      title: 'Summer Monsoon Travelers',
      description:
        'Upper Mustang and Upper Dolpo lie inside the rain shadow north of Annapurna and Dhaulagiri—offering sunny, dry trekking from June through August.',
      imageSrc: 'images/treks/upper-mustang/upper-mustang-drakmar-red-cliffs-02.jpg',
      imageAlt: 'Summer Monsoon Travelers',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/upper-mustang-trek',
    },
    {
      title: 'High Pass Collectors',
      description:
        'Cross legendary 5,000m+ frontiers—Larkya La (5,106m), Kang La (5,320m / 5,360m), Numa La (5,309m), and Sele Le—all inside protected zones.',
      imageSrc: 'images/gallery-pass.jpg',
      imageAlt: 'High Pass Collectors',
      linkLabel: 'View Treks →',
      linkUrl: 'treks/nar-phu-valley-trek',
    },
  ],
};

export function normalizeRestrictedAreaExperiencesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RestrictedAreaExperiencesData {
  const c = asObj(contentJson);
  const rawCards = asArr<Record<string, unknown>>(c.cards);
  const rawItems = rawCards.length === 0 ? asArr<Record<string, unknown>>(c.items) : [];
  const source = rawCards.length > 0 ? rawCards : rawItems;

  const cards =
    source.length > 0
      ? source.map((item, idx) => {
          const fb = DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA.cards[idx];
          const title = asStr(item.title).trim() || fb?.title || '';
          return {
            title,
            description: asStr(item.description).trim() || fb?.description || '',
            imageSrc: asStr(item.imageSrc || item.imageUrl).trim() || fb?.imageSrc || '',
            imageAlt: asStr(item.imageAlt).trim() || title || fb?.imageAlt || '',
            linkLabel: asStr(item.linkLabel).trim() || fb?.linkLabel || 'View Treks →',
            linkUrl: asStr(item.linkUrl).trim() || fb?.linkUrl || 'treks/',
          };
        })
      : DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA.cards.map((card) => ({ ...card }));

  return {
    layoutStyle: 'restricted_area_experiences',
    heading:
      asStr(c.heading).trim() ||
      asStr(heading).trim() ||
      DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA.heading,
    subtitle:
      asStr(c.subtitle).trim() ||
      asStr(subheading).trim() ||
      DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA.subtitle,
    cards,
  };
}

export function serializeRestrictedAreaExperiencesContent(
  existing: Record<string, unknown> | null | undefined,
  data: RestrictedAreaExperiencesData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'restricted_area_experiences',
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
// 5. 3-COLUMN RESTRICTED AREA GUIDE GRID (Why / Seasons / Altitude & Safety)
// ============================================================================

export interface RestrictedAreaSeasonRow {
  label: string;
  note: string;
  badgeText: string;
  badgeTone: RestrictedSeasonTone;
}

export interface RestrictedAreaGuideData {
  layoutStyle: 'restricted_area_guide';
  whyHeading: string;
  whyItems: string[];
  whyLinkLabel: string;
  whyLinkUrl: string;
  seasonsHeading: string;
  seasons: RestrictedAreaSeasonRow[];
  seasonsLinkLabel: string;
  seasonsLinkUrl: string;
  altitudeHeading: string;
  altitudeItems: string[];
  altitudeLinkLabel: string;
  altitudeLinkUrl: string;
}

export const DEFAULT_RESTRICTED_AREA_GUIDE_DATA: RestrictedAreaGuideData = {
  layoutStyle: 'restricted_area_guide',
  whyHeading: "Why Trek Nepal's Restricted Areas?",
  whyItems: [
    'Strict permit caps preserve authentic medieval architecture, rare dialects, and serene trails far below Everest or Annapurna traffic',
    'Explore living Tibetan-Buddhist and ancient Bon-Po heritage across Mustang, Tsum, Nar Phu, and Dolpo before modernization reshapes it',
    'Permit revenue directly supports borderland conservation, trail maintenance, and protected national park communities',
    "Two of Nepal's premier restricted zones—Upper Mustang and Upper Dolpo—deliver sunny, dry summer trekking during monsoon months",
    "Stand beneath three of the world's highest peaks: Kanchenjunga (8,586m), Makalu (8,485m), and Manaslu (8,163m)",
    'Diverse styles fit every comfort level: boutique heritage lodges in Mustang, cozy teahouses in Manaslu, or wild camping in Dolpo',
    'Mandatory licensed guides elevate safety, cultural translation, monastery access, and high-pass weather decisions',
    'Unmatched sense of discovery walking intact salt-trade caravan routes, stone fortresses, and sacred high-altitude sanctuaries',
  ],
  whyLinkLabel: '',
  whyLinkUrl: '',
  seasonsHeading: 'Best Time to Trek',
  seasons: [
    {
      label: 'Spring (Mar–May)',
      note: "Prime window for Manaslu, Tsum, Nar Phu, Kanchenjunga, and Makalu with booming rhododendrons; May hosts Upper Mustang's iconic Tiji Festival.",
      badgeText: 'Excellent',
      badgeTone: 'excellent',
    },
    {
      label: 'Monsoon / Summer (Jun–Aug)',
      note: 'Ideal dry rain-shadow season for Upper Mustang and Upper Dolpo while lush valleys shine; avoid lower-gorge eastern/central monsoon trails.',
      badgeText: 'Best: Mustang & Dolpo',
      badgeTone: 'excellent',
    },
    {
      label: 'Autumn (Sep–Nov)',
      note: 'Widest all-region window with razor-sharp mountain views, stable passes (Larkya La, Kang La, Sele Le), and harvest festivals across nearly every zone.',
      badgeText: 'Excellent',
      badgeTone: 'excellent',
    },
    {
      label: 'Winter (Dec–Feb)',
      note: 'Harsh cold, snowed-in 5,000m passes, and seasonal village migrations close Dolpo, Nar Phu, and upper Manaslu/Mustang routes.',
      badgeText: 'Passes closed',
      badgeTone: 'good',
    },
  ],
  seasonsLinkLabel: 'View Detailed Season Guide →',
  seasonsLinkUrl: 'nepal-travel-guide',
  altitudeHeading: 'Altitude & Safety',
  altitudeItems: [
    'Acclimatization schedules tailored individually per region—from gentle 3,840m Lo Manthang stays to 5,360m Kang La camping stages in Dolpo',
    'Mandatory licensed agency guide oversees morning/evening SpO2 pulse oximetry, Lake Louise AMS checks, and conservative pace control',
    'Satellite communication (Garmin inReach / sat-phone) deployed in zero-signal frontiers like Upper Dolpo and far-eastern ridges',
    'Pre-identified helicopter landing zones across key villages (Sama Gaon, Lo Manthang, Phoksundo, Ghunsa, Koto) for rapid evacuation',
    'Travel insurance explicitly covering trekking up to 5,500m (and remote helicopter evacuation in restricted districts) is strictly mandatory',
    'Early alpine starts across every 5,000m+ pass prevent afternoon wind, whiteout, and softened-snow fatigue',
    'Build 1–3 buffer days into international flights—especially for STOL airports in Jomsom, Juphal, Tumlingtar, or Bhadrapur',
  ],
  altitudeLinkLabel: 'Learn More →',
  altitudeLinkUrl: 'nepal-travel-guide',
};

export function normalizeRestrictedAreaGuideData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): RestrictedAreaGuideData {
  const c = asObj(contentJson);
  const whyItems = asStrArr(c.whyItems);
  const altitudeItems = asStrArr(c.altitudeItems);
  const rawSeasons = asArr<Record<string, unknown>>(c.seasons);

  const seasons: RestrictedAreaSeasonRow[] =
    rawSeasons.length > 0
      ? rawSeasons.map((s, idx) => {
          const fb = DEFAULT_RESTRICTED_AREA_GUIDE_DATA.seasons[idx];
          const toneRaw = asStr(s.badgeTone).trim().toLowerCase();
          const badgeTone: RestrictedSeasonTone =
            toneRaw === 'good' || toneRaw === 'rainy' || toneRaw === 'excellent'
              ? toneRaw
              : fb?.badgeTone || 'excellent';
          return {
            label: asStr(s.label).trim() || fb?.label || '',
            note: asStr(s.note).trim() || fb?.note || '',
            badgeText: asStr(s.badgeText).trim() || fb?.badgeText || 'Excellent',
            badgeTone,
          };
        })
      : DEFAULT_RESTRICTED_AREA_GUIDE_DATA.seasons.map((s) => ({ ...s }));

  return {
    layoutStyle: 'restricted_area_guide',
    whyHeading:
      asStr(c.whyHeading).trim() ||
      asStr(heading).trim() ||
      DEFAULT_RESTRICTED_AREA_GUIDE_DATA.whyHeading,
    whyItems:
      whyItems.length > 0
        ? whyItems
        : [...DEFAULT_RESTRICTED_AREA_GUIDE_DATA.whyItems],
    whyLinkLabel:
      typeof c.whyLinkLabel === 'string'
        ? c.whyLinkLabel
        : DEFAULT_RESTRICTED_AREA_GUIDE_DATA.whyLinkLabel,
    whyLinkUrl:
      typeof c.whyLinkUrl === 'string'
        ? c.whyLinkUrl
        : DEFAULT_RESTRICTED_AREA_GUIDE_DATA.whyLinkUrl,
    seasonsHeading:
      asStr(c.seasonsHeading).trim() ||
      DEFAULT_RESTRICTED_AREA_GUIDE_DATA.seasonsHeading,
    seasons,
    seasonsLinkLabel:
      typeof c.seasonsLinkLabel === 'string'
        ? c.seasonsLinkLabel
        : DEFAULT_RESTRICTED_AREA_GUIDE_DATA.seasonsLinkLabel,
    seasonsLinkUrl:
      asStr(c.seasonsLinkUrl).trim() ||
      DEFAULT_RESTRICTED_AREA_GUIDE_DATA.seasonsLinkUrl,
    altitudeHeading:
      asStr(c.altitudeHeading).trim() ||
      DEFAULT_RESTRICTED_AREA_GUIDE_DATA.altitudeHeading,
    altitudeItems:
      altitudeItems.length > 0
        ? altitudeItems
        : [...DEFAULT_RESTRICTED_AREA_GUIDE_DATA.altitudeItems],
    altitudeLinkLabel:
      typeof c.altitudeLinkLabel === 'string'
        ? c.altitudeLinkLabel
        : DEFAULT_RESTRICTED_AREA_GUIDE_DATA.altitudeLinkLabel,
    altitudeLinkUrl:
      asStr(c.altitudeLinkUrl).trim() ||
      DEFAULT_RESTRICTED_AREA_GUIDE_DATA.altitudeLinkUrl,
  };
}

export function serializeRestrictedAreaGuideContent(
  existing: Record<string, unknown> | null | undefined,
  data: RestrictedAreaGuideData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'restricted_area_guide',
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
        title: data.whyHeading,
        description: data.whyItems.join(' • '),
        linkLabel: data.whyLinkLabel,
        linkUrl: data.whyLinkUrl,
      },
      {
        title: data.seasonsHeading,
        description: data.seasons.map((s) => `${s.label}: ${s.badgeText}`).join(' • '),
        linkLabel: data.seasonsLinkLabel,
        linkUrl: data.seasonsLinkUrl,
      },
      {
        title: data.altitudeHeading,
        description: data.altitudeItems.join(' • '),
        linkLabel: data.altitudeLinkLabel,
        linkUrl: data.altitudeLinkUrl,
      },
    ],
  };
}

// ============================================================================
// 6. ESSENTIAL TRAVEL LOGISTICS (#restricted-area-travel-logistics)
// ============================================================================

export interface RestrictedAreaLogisticsCard {
  icon: RestrictedLogisticsIconKey;
  title: string;
  items: string[];
  linkLabel: string;
  linkUrl: string;
}

export interface RestrictedAreaLogisticsData {
  layoutStyle: 'restricted_area_logistics';
  heading: string;
  subtitle: string;
  cards: RestrictedAreaLogisticsCard[];
}

export const DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA: RestrictedAreaLogisticsData = {
  layoutStyle: 'restricted_area_logistics',
  heading: 'Essential Travel Logistics',
  subtitle:
    "Your complete operational briefing for Nepal's Restricted Area Permits (RAP): exact filing rules, fee structures, lodging styles, access hubs, and peak add-ons.",
  cards: [
    {
      icon: 'permit',
      title: 'Permits & Regulations',
      items: [
        "RAP fees are set by Nepal's Department of Immigration (e.g., Mustang/Upper Dolpo $500/10d; Manaslu/Nar Phu $75–100/7d; Tsum $30–40/7d; Kanchenjunga $20/wk)",
        'Every Restricted Area Permit strictly requires a minimum of 2 foreign trekkers + government-licensed guide booked via a registered agency',
        'Additional park fees apply: ACAP (NPR 3,000), MCAP (NPR 3,000), KCAP (NPR 2,000), Shey Phoksundo NP (NPR 3,000 + VAT)',
        'Original passport + valid Nepal visa + passport photos required in Kathmandu for Immigration permit issuance (allow 1–2 working days)',
        'Solo traveler? Contact us to pair onto an existing small-group departure or discuss compliant permit options',
      ],
      linkLabel: 'View Permit Details →',
      linkUrl: 'nepal-travel-guide',
    },
    {
      icon: 'lodge',
      title: 'Accommodation & Food',
      items: [
        'Teahouse / boutique lodge options: Upper Mustang, Lower Mustang, Manaslu Circuit, Tsum Valley, and Nar Phu Valley',
        'Basic community lodge options: Kanchenjunga Base Camp Trek and Makalu Base Camp (simple wooden rooms, hearty dal bhat & soups)',
        'Full camping expeditions required: Upper Dolpo, Lumba Sumba Traverse, and off-trail trans-Himalayan links',
        'Carry sufficient Nepali Rupees from Kathmandu/Pokhara—ATMs are scarce or nonexistent past regional gateway towns',
        'Expect limited electricity/Wi-Fi in remote stretches; bring a 20,000mAh power bank and warm -15°C to -20°C sleeping bag',
      ],
      linkLabel: 'What to Expect →',
      linkUrl: 'nepal-travel-guide',
    },
    {
      icon: 'flight',
      title: 'Getting to These Regions',
      items: [
        'Road access (no flights!): Manaslu & Tsum (8–9h jeep to Machha Khola) and Nar Phu (7–8h jeep via Besisahar to Koto)',
        'Single domestic flight hubs: Upper Mustang (Pokhara–Jomsom 20m) and Makalu (Kathmandu–Tumlingtar 45m + jeep)',
        'Multi-step remote access: Upper Dolpo (KTM–Nepalgunj–Juphal flights) and Kanchenjunga (KTM–Bhadrapur + 7–9h jeep via Ilam)',
        'STOL mountain flights enforce 15 kg baggage limits and can delay due to wind/cloud—always include buffer days',
        'Checkpoint inspections along restricted corridors strictly verify original RAP papers, guide license, and entry/exit dates',
      ],
      linkLabel: 'Travel Guide →',
      linkUrl: 'nepal-travel-guide',
    },
    {
      icon: 'peak',
      title: 'Peak Climbing',
      items: [
        'Saribung Peak (6,328m) & Damodar Kunda: high eastern Mustang expeditions linking toward Nar Phu',
        'Himlung Himal (7,126m) & Chulu Far East (6,059m): classic climbs bordering Nar Phu & Manang',
        "Larke Peak (6,249m): dramatic alpine summit overlooking Manaslu Circuit's Larkya La",
        'Kanjiroba (6,883m) & Baruntse (7,129m): remote expedition peaks flanking Dolpo and Makalu',
        'Note: all restricted-area peak climbs require separate NMA or DoT mountaineering permits in addition to RAP',
      ],
      linkLabel: 'View All Peaks →',
      linkUrl: 'peak-climbing-nepal',
    },
  ],
};

export function normalizeRestrictedAreaLogisticsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RestrictedAreaLogisticsData {
  const c = asObj(contentJson);
  const rawCards = asArr<Record<string, unknown>>(c.cards);

  const cards: RestrictedAreaLogisticsCard[] =
    rawCards.length > 0
      ? rawCards.map((card, idx) => {
          const fb = DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA.cards[idx];
          const validIcon = RESTRICTED_LOGISTICS_ICON_OPTIONS.some(
            (o) => o.value === card.icon
          )
            ? (card.icon as RestrictedLogisticsIconKey)
            : fb?.icon || 'permit';
          const bullets = asStrArr(card.items);
          return {
            icon: validIcon,
            title: asStr(card.title).trim() || fb?.title || '',
            items: bullets.length > 0 ? bullets : fb?.items ? [...fb.items] : [''],
            linkLabel: asStr(card.linkLabel).trim() || fb?.linkLabel || 'Learn More →',
            linkUrl: asStr(card.linkUrl).trim() || fb?.linkUrl || 'nepal-travel-guide',
          };
        })
      : DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA.cards.map((card) => ({
          ...card,
          items: [...card.items],
        }));

  return {
    layoutStyle: 'restricted_area_logistics',
    heading:
      asStr(c.heading).trim() ||
      asStr(heading).trim() ||
      DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA.heading,
    subtitle:
      asStr(c.subtitle).trim() ||
      asStr(subheading).trim() ||
      DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA.subtitle,
    cards,
  };
}

export function serializeRestrictedAreaLogisticsContent(
  existing: Record<string, unknown> | null | undefined,
  data: RestrictedAreaLogisticsData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'restricted_area_logistics',
    heading: data.heading,
    subtitle: data.subtitle,
    cards: data.cards,
    items: data.cards.map((card) => ({
      title: card.title,
      description: card.items.join(' • '),
      linkLabel: card.linkLabel,
      linkUrl: card.linkUrl,
    })),
  };
}

// ============================================================================
// 7. DEEP NAVY TRUST & PERMITS BAND (#restricted-area-trust-band)
// ============================================================================

export interface RestrictedAreaTrustPillar {
  icon: RestrictedTrustIconKey;
  title: string;
  description: string;
}

export interface RestrictedAreaTrustBandData {
  layoutStyle: 'restricted_area_trust_band';
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  ctaOpensModal: boolean;
  ctaInquiryTitle: string;
  pillars: RestrictedAreaTrustPillar[];
}

export const DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA: RestrictedAreaTrustBandData = {
  layoutStyle: 'restricted_area_trust_band',
  title: 'Experienced Guides. Proven Support. Real Adventures.',
  description:
    "Restricted-area permits aren't DIY paperwork—every passport date, entry/exit checkpoint, and guide credential must match Immigration records. As a government-registered Kathmandu operator, we process every permit cleanly and lead every corridor safely.",
  ctaLabel: 'Request a Custom Itinerary →',
  ctaHref: '',
  ctaOpensModal: true,
  ctaInquiryTitle: 'Restricted Area Custom Itinerary',
  pillars: [
    {
      icon: 'guides',
      title: 'Sherpa Guides',
      description:
        'Licensed regional guides fluent in Manaslu, Mustang, Tsum, Nar Phu, Dolpo & Kanchenjunga checkpoint rules and cultures.',
    },
    {
      icon: 'safe',
      title: 'Safe Itineraries',
      description:
        'Realistic acclimatization and weather-buffer itineraries tailored separately to desert plateaus, 8,000m gorges, and camping trails.',
    },
    {
      icon: 'emergency',
      title: 'Emergency Support',
      description:
        '24/7 Kathmandu dispatch, pulse oximetry, satellite comms on camping treks, and verified evacuation procedures.',
    },
    {
      icon: 'authentic',
      title: 'Authentic Experience',
      description:
        'Direct registered Nepali trekking agency—no overseas broker markups, fair-wage porters, and transparent permit receipts.',
    },
  ],
};

export function normalizeRestrictedAreaTrustBandData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RestrictedAreaTrustBandData {
  const c = asObj(contentJson);
  const rawPillars = asArr<Record<string, unknown>>(c.pillars);
  const ctaHref = asStr(c.ctaHref || c.ctaUrl).trim();

  const pillars: RestrictedAreaTrustPillar[] =
    rawPillars.length > 0
      ? rawPillars.map((p, idx) => {
          const fb = DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA.pillars[idx];
          const validIcon = RESTRICTED_TRUST_ICON_OPTIONS.some((o) => o.value === p.icon)
            ? (p.icon as RestrictedTrustIconKey)
            : fb?.icon || 'guides';
          return {
            icon: validIcon,
            title: asStr(p.title).trim() || fb?.title || '',
            description: asStr(p.description).trim() || fb?.description || '',
          };
        })
      : DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA.pillars.map((p) => ({ ...p }));

  return {
    layoutStyle: 'restricted_area_trust_band',
    title:
      asStr(c.title).trim() ||
      asStr(heading).trim() ||
      DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA.title,
    description:
      asStr(c.description || c.body).trim() ||
      asStr(subheading).trim() ||
      DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA.description,
    ctaLabel:
      asStr(c.ctaLabel).trim() ||
      DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA.ctaLabel,
    ctaHref,
    ctaOpensModal:
      typeof c.ctaOpensModal === 'boolean' ? c.ctaOpensModal : !ctaHref,
    ctaInquiryTitle:
      asStr(c.ctaInquiryTitle).trim() ||
      DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA.ctaInquiryTitle,
    pillars,
  };
}

export function serializeRestrictedAreaTrustBandContent(
  existing: Record<string, unknown> | null | undefined,
  data: RestrictedAreaTrustBandData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'restricted_area_trust_band',
    title: data.title,
    description: data.description,
    body: data.description,
    ctaLabel: data.ctaLabel,
    ctaHref: data.ctaOpensModal ? '' : data.ctaHref,
    ctaUrl: data.ctaOpensModal ? '' : data.ctaHref,
    ctaOpensModal: data.ctaOpensModal,
    ctaInquiryTitle: data.ctaInquiryTitle,
    pillars: data.pillars,
  };
}

// ============================================================================
// 8. FAQ ACCORDION & STICKY PLANNER CARD (#restricted-area-faq)
// ============================================================================

export interface RestrictedAreaFaqItem {
  question: string;
  answer: string;
}

export interface RestrictedAreaFaqData {
  layoutStyle: 'restricted_area_faq';
  heading: string;
  subtitle: string;
  items: RestrictedAreaFaqItem[];
  plannerTitle: string;
  plannerDescription: string;
  plannerCtaLabel: string;
  plannerCtaHref: string;
  plannerOpensModal: boolean;
  plannerInquiryTitle: string;
}

export const DEFAULT_RESTRICTED_AREA_FAQ_DATA: RestrictedAreaFaqData = {
  layoutStyle: 'restricted_area_faq',
  heading: 'Frequently Asked Questions',
  subtitle: '',
  items: [
    {
      question: 'What is a Restricted Area Trek in Nepal?',
      answer:
        "A Restricted Area Trek enters protected borderland regions—primarily along Nepal's northern Tibetan and eastern Sikkimese frontiers—designated by the Government of Nepal to safeguard delicate alpine ecosystems, ancient Buddhist/Bon cultures, and national security. Entry requires a special Restricted Area Permit (RAP) issued by the Department of Immigration alongside a licensed guide and registered local agency.",
    },
    {
      question: 'Can a solo traveler trek in restricted areas?',
      answer:
        'Under Department of Immigration rules, independent solo trekking is prohibited in restricted zones—every RAP requires a minimum of two foreign trekkers traveling together on the same itinerary with a licensed Nepali guide. However, solo travelers regularly join our open small-group departures or contact us in advance to match safely with another trekker for the permit.',
    },
    {
      question: 'Which restricted area trek is best for first-timers?',
      answer:
        'Manaslu Circuit and Upper Mustang are the most accessible restricted treks for fit beginners. Manaslu offers comfortable teahouses, dramatic mountain scenery, and affordable RAP fees (USD $75–$100 for the first 7 days), while Upper Mustang keeps altitudes gentler (mostly 3,500m–4,230m) with upgraded heritage lodges and optional 4WD jeep support.',
    },
    {
      question: 'How long does it take to process a Restricted Area Permit?',
      answer:
        'Once you arrive in Kathmandu with your original passport, valid Nepal tourist visa, and passport photos, our agency normally obtains your RAP within 1 to 2 business days (excluding Saturdays and public holidays). Sending passport and visa scans in advance lets us prepare paperwork early so you spend less time waiting in Kathmandu.',
    },
    {
      question: 'Which restricted regions can I trek during the monsoon (June–August)?',
      answer:
        "Upper Mustang and Upper Dolpo are two of Nepal's finest summer trekking destinations because they sit in the dry Himalayan rain shadow behind Annapurna and Dhaulagiri. You'll enjoy sunny skies, blossoming buckwheat/barley fields, and minimal rain while southern trails like Annapurna South, Langtang, and Kanchenjunga are wet and clouded.",
    },
    {
      question: "How much do Nepal's Restricted Area Permits cost?",
      answer:
        'Seasonal government tariffs vary by region (verify latest rates at booking): Upper Mustang and Upper Dolpo are historically USD $500 for the first 10 days (+$50/day); Manaslu and Nar Phu are USD $100/7 days in autumn (+$15/day) and $75/7 days Dec–Aug (+$10/day); Tsum Valley is $40/$30 for 7 days (+$7/day); and Kanchenjunga is $20/week for the first 4 weeks.',
    },
    {
      question: 'Are restricted treks teahouse-based or camping expeditions?',
      answer:
        'It depends on the region: Upper Mustang, Manaslu Circuit, Tsum Valley, and Nar Phu offer comfortable teahouses or heritage lodges throughout. Kanchenjunga offers simpler seasonal community lodges. Remote frontiers like Upper Dolpo and trans-Himalayan links (e.g., Lumba Sumba) still require fully supported tented camping with cooks and pack animals.',
    },
    {
      question: 'What conservation permits are required alongside a RAP?',
      answer:
        'Restricted Area Permits cover border entry, while National Park or Conservation Area permits fund wildlife protection separately—for example, Manaslu needs both MCAP and ACAP (NPR 3,000 each), Upper Mustang needs ACAP (NPR 3,000), Upper Dolpo needs Shey Phoksundo NP (NPR 3,000 + VAT), and Kanchenjunga needs KCAP (NPR 2,000). Our packages itemize every required fee transparently.',
    },
  ],
  plannerTitle: 'Ready to Plan Your Restricted Area Trek?',
  plannerDescription:
    "Unsure whether Manaslu, Upper Mustang, Nar Phu, Tsum Valley, Dolpo, or Kanchenjunga fits your dates and budget? Share your month, group size, and comfort preference—we'll send a clear permit and route comparison.",
  plannerCtaLabel: 'Talk to a Trek Specialist →',
  plannerCtaHref: '',
  plannerOpensModal: true,
  plannerInquiryTitle: 'Restricted Area Trek Specialist Consultation',
};

export function normalizeRestrictedAreaFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RestrictedAreaFaqData {
  const c = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(c.items);
  const plannerHref = asStr(c.plannerCtaHref || c.plannerCtaUrl).trim();

  const items: RestrictedAreaFaqItem[] =
    rawItems.length > 0
      ? rawItems.map((it, idx) => {
          const fb = DEFAULT_RESTRICTED_AREA_FAQ_DATA.items[idx];
          return {
            question: asStr(it.question).trim() || fb?.question || '',
            answer: asStr(it.answer).trim() || fb?.answer || '',
          };
        })
      : DEFAULT_RESTRICTED_AREA_FAQ_DATA.items.map((it) => ({ ...it }));

  return {
    layoutStyle: 'restricted_area_faq',
    heading:
      asStr(c.heading).trim() ||
      asStr(heading).trim() ||
      DEFAULT_RESTRICTED_AREA_FAQ_DATA.heading,
    subtitle:
      typeof c.subtitle === 'string'
        ? c.subtitle
        : asStr(subheading).trim() || DEFAULT_RESTRICTED_AREA_FAQ_DATA.subtitle,
    items,
    plannerTitle:
      asStr(c.plannerTitle).trim() ||
      DEFAULT_RESTRICTED_AREA_FAQ_DATA.plannerTitle,
    plannerDescription:
      asStr(c.plannerDescription).trim() ||
      DEFAULT_RESTRICTED_AREA_FAQ_DATA.plannerDescription,
    plannerCtaLabel:
      asStr(c.plannerCtaLabel).trim() ||
      DEFAULT_RESTRICTED_AREA_FAQ_DATA.plannerCtaLabel,
    plannerCtaHref: plannerHref,
    plannerOpensModal:
      typeof c.plannerOpensModal === 'boolean'
        ? c.plannerOpensModal
        : !plannerHref,
    plannerInquiryTitle:
      asStr(c.plannerInquiryTitle).trim() ||
      DEFAULT_RESTRICTED_AREA_FAQ_DATA.plannerInquiryTitle,
  };
}

export function serializeRestrictedAreaFaqContent(
  existing: Record<string, unknown> | null | undefined,
  data: RestrictedAreaFaqData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'restricted_area_faq',
    heading: data.heading,
    subtitle: data.subtitle,
    items: data.items,
    plannerTitle: data.plannerTitle,
    plannerDescription: data.plannerDescription,
    plannerCtaLabel: data.plannerCtaLabel,
    plannerCtaHref: data.plannerOpensModal ? '' : data.plannerCtaHref,
    plannerOpensModal: data.plannerOpensModal,
    plannerInquiryTitle: data.plannerInquiryTitle,
  };
}

// ============================================================================
// FULL 8-SECTION STARTER TEMPLATE FOR /restricted-area-treks-nepal
// ============================================================================

export function buildRestrictedAreaStarterSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'restricted-area-hero',
      blockType: 'hero_banner',
      heading: DEFAULT_RESTRICTED_AREA_HERO_DATA.title,
      subheading: DEFAULT_RESTRICTED_AREA_HERO_DATA.description,
      contentJson: serializeRestrictedAreaHeroContent(
        {},
        DEFAULT_RESTRICTED_AREA_HERO_DATA
      ),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'best-treks',
      blockType: 'feature_grid',
      heading: DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA.heading,
      subheading: DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA.subtitle,
      contentJson: serializeRestrictedAreaBestTreksContent(
        {},
        DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA
      ),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'compare-restricted-area-treks',
      blockType: 'comparison_table',
      heading: DEFAULT_RESTRICTED_AREA_COMPARE_DATA.heading,
      subheading: DEFAULT_RESTRICTED_AREA_COMPARE_DATA.subtitle,
      contentJson: serializeRestrictedAreaCompareContent(
        {},
        DEFAULT_RESTRICTED_AREA_COMPARE_DATA
      ),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'choose-your-trek-by-experience',
      blockType: 'feature_grid',
      heading: DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA.heading,
      subheading: DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA.subtitle,
      contentJson: serializeRestrictedAreaExperiencesContent(
        {},
        DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA
      ),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'restricted-area-guide',
      blockType: 'feature_grid',
      heading: DEFAULT_RESTRICTED_AREA_GUIDE_DATA.whyHeading,
      subheading: null,
      contentJson: serializeRestrictedAreaGuideContent(
        {},
        DEFAULT_RESTRICTED_AREA_GUIDE_DATA
      ),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'restricted-area-travel-logistics',
      blockType: 'feature_grid',
      heading: DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA.heading,
      subheading: DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA.subtitle,
      contentJson: serializeRestrictedAreaLogisticsContent(
        {},
        DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA
      ),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'restricted-area-trust-band',
      blockType: 'cta_banner',
      heading: DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA.title,
      subheading: DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA.description,
      contentJson: serializeRestrictedAreaTrustBandContent(
        {},
        DEFAULT_RESTRICTED_AREA_TRUST_BAND_DATA
      ),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'restricted-area-faq',
      blockType: 'faq_list',
      heading: DEFAULT_RESTRICTED_AREA_FAQ_DATA.heading,
      subheading: null,
      contentJson: serializeRestrictedAreaFaqContent(
        {},
        DEFAULT_RESTRICTED_AREA_FAQ_DATA
      ),
      sortOrder: 7,
      isVisible: true,
    },
  ];
}
