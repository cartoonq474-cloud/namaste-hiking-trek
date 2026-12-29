/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 10 sections of the Namaste Hiking Trek Nepal Travel Guide page
 * (`nepal-travel-guide.html`).
 *
 * Sections on /nepal-travel-guide:
 *  1. Travel Guide Hero Banner             (`travel_guide_hero`)
 *  2. 4 Pillars Bento Grid                 (`travel_guide_pillars`)
 *  3. Seasonal Breakdown (2x2 Grid)        (`travel_guide_seasons`)
 *  4. High-Altitude Health & AMS Rules     (`travel_guide_ams`)
 *  5. Currency, ATMs & Trail Expenses      (`travel_guide_currency`)
 *  6. Cultural Etiquette & Trail Ethics    (`travel_guide_etiquette`)
 *  7. Domestic Flights & Weather Delays    (`travel_guide_flights`)
 *  8. Frequently Asked Travel Questions    (`travel_guide_faqs`)
 *  9. Sticky Guide Sidebar Navigation      (`travel_guide_sidebar`)
 * 10. Custom Plan Adventure CTA Banner     (`travel_guide_cta`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type TravelGuideSectionKind =
  | 'travel_guide_hero'
  | 'travel_guide_pillars'
  | 'travel_guide_seasons'
  | 'travel_guide_ams'
  | 'travel_guide_currency'
  | 'travel_guide_etiquette'
  | 'travel_guide_flights'
  | 'travel_guide_faqs'
  | 'travel_guide_sidebar'
  | 'travel_guide_cta';

export const TRAVEL_GUIDE_SECTION_LABELS: Record<TravelGuideSectionKind, string> = {
  travel_guide_hero: 'Travel Guide Hero',
  travel_guide_pillars: '4 Pillars Bento Grid',
  travel_guide_seasons: 'Seasonal Breakdown',
  travel_guide_ams: 'AMS Altitude Protocol',
  travel_guide_currency: 'Currency & Trail Costs',
  travel_guide_etiquette: 'Customs & Etiquette',
  travel_guide_flights: 'Flights & Buffer Days',
  travel_guide_faqs: 'Travel Guide FAQs',
  travel_guide_sidebar: 'Sticky Guide Sidebar',
  travel_guide_cta: 'Guide Adventure CTA',
};

export type TravelGuideIconKey =
  | 'calendar'
  | 'mountain'
  | 'shield'
  | 'passport'
  | 'backpack'
  | 'shield_plus'
  | 'medkit'
  | 'droplet'
  | 'footprints'
  | 'bed'
  | 'activity'
  | 'handshake'
  | 'rotate_cw'
  | 'camera'
  | 'banknote'
  | 'plane'
  | 'help_circle'
  | 'lightbulb'
  | 'alert_triangle'
  | 'compass';

export type TravelGuideSeasonTone = 'emerald' | 'alpine' | 'violet' | 'slate';
export type TravelGuideCalloutTone = 'info' | 'warning' | 'emerald';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveTravelGuidePreviewUrl(src: string): string {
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

function asSeasonTone(val: unknown, fallback: TravelGuideSeasonTone): TravelGuideSeasonTone {
  return val === 'emerald' || val === 'alpine' || val === 'violet' || val === 'slate'
    ? val
    : fallback;
}

function asCalloutTone(val: unknown, fallback: TravelGuideCalloutTone): TravelGuideCalloutTone {
  return val === 'info' || val === 'warning' || val === 'emerald' ? val : fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 10 dedicated /nepal-travel-guide visual section studios.
 */
export function resolveTravelGuideSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): TravelGuideSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in TRAVEL_GUIDE_SECTION_LABELS) {
    return explicitStyle as TravelGuideSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'nepal-travel-guide') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('guide-hero') || key.includes('guide_hero')) {
    return 'travel_guide_hero';
  }
  if (
    key === 'pillars' ||
    key === '4_pillars' ||
    key === 'four_pillars' ||
    key.includes('pillar') ||
    /4 pillars|trekking preparation/i.test(h)
  ) {
    return 'travel_guide_pillars';
  }
  if (
    key === 'seasons' ||
    key.includes('season') ||
    /when to trek|seasonal breakdown/i.test(h)
  ) {
    return 'travel_guide_seasons';
  }
  if (
    key === 'ams' ||
    key.includes('altitude') ||
    /high-altitude health|ams golden/i.test(h)
  ) {
    return 'travel_guide_ams';
  }
  if (
    key === 'currency' ||
    key.includes('money') ||
    key.includes('expense') ||
    sec.blockType === 'comparison_table' ||
    /money, atms|currency exchange|trail expenses/i.test(h)
  ) {
    return 'travel_guide_currency';
  }
  if (
    key === 'etiquette' ||
    key.includes('custom') ||
    /local customs|cultural etiquette|trail ethics/i.test(h)
  ) {
    return 'travel_guide_etiquette';
  }
  if (
    key === 'flights' ||
    key.includes('flight') ||
    /domestic flights|weather delays/i.test(h)
  ) {
    return 'travel_guide_flights';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'faqs' ||
    key === 'faq' ||
    /frequently asked/i.test(h)
  ) {
    return 'travel_guide_faqs';
  }
  if (
    key === 'sidebar' ||
    key.includes('sidebar') ||
    key.includes('toc') ||
    /guide table of contents/i.test(h)
  ) {
    return 'travel_guide_sidebar';
  }
  if (
    sec.blockType === 'cta_banner' ||
    key === 'cta' ||
    key.includes('cta') ||
    /ready to plan your himalayan/i.test(h)
  ) {
    return 'travel_guide_cta';
  }

  return null;
}

// ============================================================================
// 1. TRAVEL GUIDE HERO (section.guide-hero-section)
// ============================================================================

export interface TravelGuideHeroChip {
  icon: TravelGuideIconKey;
  label: string;
}

export interface TravelGuideHeroData {
  layoutStyle: 'travel_guide_hero';
  eyebrowBadge: string;
  title: string;
  description: string;
  backgroundImageUrl: string;
  metaChips: TravelGuideHeroChip[];
}

export const DEFAULT_TRAVEL_GUIDE_HERO_DATA: TravelGuideHeroData = {
  layoutStyle: 'travel_guide_hero',
  eyebrowBadge: '',
  title: 'The Complete Nepal Travel Guide',
  description:
    'Your field-tested handbook for Himalayan trekking. Everything you need to know about visas, gear essentials, emergency helicopter insurance, mountain health, currency, and trail etiquette.',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  metaChips: [
    { icon: 'calendar', label: 'Updated for 2026 Season' },
    { icon: 'mountain', label: 'High-Altitude Verified' },
    { icon: 'shield', label: 'Kathmandu Operations Tested' },
  ],
};

export function normalizeTravelGuideHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelGuideHeroData {
  const c = asObj(contentJson);
  const rawChips = asArr<Record<string, unknown>>(c.metaChips)
    .map((chip, idx) => ({
      icon: (asStr(chip.icon) ||
        DEFAULT_TRAVEL_GUIDE_HERO_DATA.metaChips[idx % 3].icon) as TravelGuideIconKey,
      label: asStr(chip.label),
    }))
    .filter((chip) => chip.label);

  const fallbackHighlights = Array.isArray(c.highlights)
    ? c.highlights
        .map((h, idx) => ({
          icon: DEFAULT_TRAVEL_GUIDE_HERO_DATA.metaChips[idx % 3].icon,
          label: asStr(h).trim(),
        }))
        .filter((h) => h.label)
    : [];

  return {
    layoutStyle: 'travel_guide_hero',
    eyebrowBadge: asStr(c.eyebrowBadge || c.badge),
    title: asStr(c.title) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_HERO_DATA.title,
    description:
      asStr(c.description) ||
      asStr(subheading) ||
      DEFAULT_TRAVEL_GUIDE_HERO_DATA.description,
    backgroundImageUrl:
      asStr(c.backgroundImageUrl) ||
      asStr(c.imageUrl) ||
      DEFAULT_TRAVEL_GUIDE_HERO_DATA.backgroundImageUrl,
    metaChips:
      rawChips.length > 0
        ? rawChips
        : fallbackHighlights.length > 0
          ? fallbackHighlights
          : DEFAULT_TRAVEL_GUIDE_HERO_DATA.metaChips.map((m) => ({ ...m })),
  };
}

export function serializeTravelGuideHeroContent(
  existing: Record<string, unknown>,
  data: TravelGuideHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_hero',
    heroStyle: 'travel_guide_hero',
    badge: data.eyebrowBadge,
    eyebrowBadge: data.eyebrowBadge,
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    metaChips: data.metaChips,
    highlights: data.metaChips.map((c) => c.label),
  };
}

// ============================================================================
// 2. 4 PILLARS BENTO GRID (.guide-hub-grid)
// ============================================================================

export interface TravelGuidePillarCard {
  icon: TravelGuideIconKey;
  title: string;
  description: string;
  linkLabel: string;
  linkUrl: string;
}

export interface TravelGuidePillarsData {
  layoutStyle: 'travel_guide_pillars';
  heading: string;
  subheading: string;
  pillars: TravelGuidePillarCard[];
}

export const DEFAULT_TRAVEL_GUIDE_PILLARS_DATA: TravelGuidePillarsData = {
  layoutStyle: 'travel_guide_pillars',
  heading: '4 Pillars of Nepal Trekking Preparation',
  subheading:
    'Explore our comprehensive sub-guides designed specifically for Himalayan travelers.',
  pillars: [
    {
      icon: 'passport',
      title: 'Nepal Tourist Visa',
      description:
        '15, 30, and 90-day on-arrival visa fees ($30, $50, $125), required documents, airport electronic kiosk steps, and Kathmandu extension guidelines.',
      linkLabel: 'Read Visa Guide & Fees',
      linkUrl: 'nepal-visa',
    },
    {
      icon: 'backpack',
      title: 'Equipment Checklist',
      description:
        'Interactive 4-layer clothing system, broken-in trekking boots, down jackets, sleeping bags, packs, and gear rental rates in Thamel, Kathmandu.',
      linkLabel: 'View Gear Checklist',
      linkUrl: 'equipment-checklist',
    },
    {
      icon: 'shield_plus',
      title: 'Travel & Heli Insurance',
      description:
        'Mandatory high-altitude coverage: 6,000m emergency helicopter evacuation, hospital admission guarantees, recommended insurers, and claim protocols.',
      linkLabel: 'View Insurance Guide',
      linkUrl: 'travel-insurance',
    },
    {
      icon: 'medkit',
      title: 'Recommended Medical Kit',
      description:
        'High-altitude pharmacy advice: Diamox (Acetazolamide) dosage, AMS prevention, blister care, pain relief, stomach remedies, and water purification.',
      linkLabel: 'View Medical Kit Guide',
      linkUrl: 'recommended-medical-kit',
    },
  ],
};

export function normalizeTravelGuidePillarsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelGuidePillarsData {
  const c = asObj(contentJson);
  const sourceArr =
    asArr<Record<string, unknown>>(c.pillars).length > 0
      ? asArr<Record<string, unknown>>(c.pillars)
      : asArr<Record<string, unknown>>(c.items);

  const pillars = sourceArr
    .map((p, idx) => ({
      icon: (asStr(p.icon) ||
        DEFAULT_TRAVEL_GUIDE_PILLARS_DATA.pillars[idx % 4].icon) as TravelGuideIconKey,
      title: asStr(p.title),
      description: asStr(p.description),
      linkLabel:
        asStr(p.linkLabel) ||
        DEFAULT_TRAVEL_GUIDE_PILLARS_DATA.pillars[idx % 4].linkLabel,
      linkUrl:
        asStr(p.linkUrl) ||
        DEFAULT_TRAVEL_GUIDE_PILLARS_DATA.pillars[idx % 4].linkUrl,
    }))
    .filter((p) => p.title || p.description);

  return {
    layoutStyle: 'travel_guide_pillars',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_PILLARS_DATA.heading,
    subheading:
      asStr(c.subheading) ||
      asStr(subheading) ||
      DEFAULT_TRAVEL_GUIDE_PILLARS_DATA.subheading,
    pillars:
      pillars.length > 0
        ? pillars
        : DEFAULT_TRAVEL_GUIDE_PILLARS_DATA.pillars.map((p) => ({ ...p })),
  };
}

export function serializeTravelGuidePillarsContent(
  existing: Record<string, unknown>,
  data: TravelGuidePillarsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_pillars',
    heading: data.heading,
    subheading: data.subheading,
    pillars: data.pillars,
    items: data.pillars.map((p) => ({
      badge: p.icon,
      title: p.title,
      description: p.description,
      linkLabel: p.linkLabel,
      linkUrl: p.linkUrl,
    })),
  };
}

// ============================================================================
// 3. SEASONAL BREAKDOWN (#seasons)
// ============================================================================

export interface TravelGuideSeasonCard {
  badge: string;
  tone: TravelGuideSeasonTone;
  title: string;
  description: string;
  featuredLinks: Array<{ label: string; url: string }>;
}

export interface TravelGuideSeasonsData {
  layoutStyle: 'travel_guide_seasons';
  heading: string;
  intro: string;
  seasons: TravelGuideSeasonCard[];
}

export const DEFAULT_TRAVEL_GUIDE_SEASONS_DATA: TravelGuideSeasonsData = {
  layoutStyle: 'travel_guide_seasons',
  heading: 'When to Trek in Nepal: Seasonal Breakdown',
  intro:
    "Nepal's Himalayan climate varies dramatically with elevation and seasons. Choosing the right window ensures clear skies, safe high-pass crossings, and unforgettable mountain vistas.",
  seasons: [
    {
      badge: 'Peak Season',
      tone: 'emerald',
      title: 'Autumn (Sept — Nov)',
      description:
        'The most popular trekking window in Nepal. Post-monsoon air is crisp and crystal-clear, offering the finest mountain views, stable high-pressure systems, and pleasant daytime temperatures.',
      featuredLinks: [],
    },
    {
      badge: 'Second Peak Season',
      tone: 'alpine',
      title: 'Spring (March — May)',
      description:
        'Hillsides blaze with blooming red and pink rhododendrons. Days grow warmer and longer, making it ideal for crossing high passes like Thorong La (5,416m) and Cho La (5,420m).',
      featuredLinks: [],
    },
    {
      badge: 'Rainshadow Treks',
      tone: 'violet',
      title: 'Monsoon (June — Aug)',
      description:
        'Lower valleys experience rainfall and leeches, but trans-Himalayan rainshadow regions like Upper Mustang and Upper Dolpo remain completely dry, sunny, and culturally vibrant!',
      featuredLinks: [
        { label: 'Upper Mustang', url: 'treks/upper-mustang-trek' },
        { label: 'Upper Dolpo', url: 'dolpo-region-treks' },
      ],
    },
    {
      badge: 'Quiet & Crisp',
      tone: 'slate',
      title: 'Winter (Dec — Feb)',
      description:
        'Crisp blue skies and empty trails with virtually no crowds. Extremely cold at high lodges (-15°C to -20°C at night), but fantastic for lower panoramic treks like Poon Hill and Tamang Heritage.',
      featuredLinks: [],
    },
  ],
};

export function normalizeTravelGuideSeasonsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelGuideSeasonsData {
  const c = asObj(contentJson);
  const defaultTones: TravelGuideSeasonTone[] = ['emerald', 'alpine', 'violet', 'slate'];
  const sourceArr =
    asArr<Record<string, unknown>>(c.seasons).length > 0
      ? asArr<Record<string, unknown>>(c.seasons)
      : asArr<Record<string, unknown>>(c.items);

  const seasons = sourceArr
    .map((s, idx) => ({
      badge: asStr(s.badge) || DEFAULT_TRAVEL_GUIDE_SEASONS_DATA.seasons[idx % 4].badge,
      tone: asSeasonTone(s.tone, defaultTones[idx % 4]),
      title: asStr(s.title),
      description: asStr(s.description),
      featuredLinks: asArr<Record<string, unknown>>(s.featuredLinks)
        .map((lnk) => ({ label: asStr(lnk.label), url: asStr(lnk.url) }))
        .filter((lnk) => lnk.label || lnk.url),
    }))
    .filter((s) => s.title || s.description);

  return {
    layoutStyle: 'travel_guide_seasons',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_SEASONS_DATA.heading,
    intro:
      asStr(c.intro) ||
      asStr(subheading) ||
      DEFAULT_TRAVEL_GUIDE_SEASONS_DATA.intro,
    seasons:
      seasons.length > 0
        ? seasons
        : DEFAULT_TRAVEL_GUIDE_SEASONS_DATA.seasons.map((s) => ({
            ...s,
            featuredLinks: s.featuredLinks.map((l) => ({ ...l })),
          })),
  };
}

export function serializeTravelGuideSeasonsContent(
  existing: Record<string, unknown>,
  data: TravelGuideSeasonsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_seasons',
    heading: data.heading,
    intro: data.intro,
    seasons: data.seasons,
    items: data.seasons.map((s) => ({
      badge: s.badge,
      title: s.title,
      description: s.description,
      linkLabel: s.featuredLinks[0]?.label || '',
      linkUrl: s.featuredLinks[0]?.url || '',
    })),
  };
}

// ============================================================================
// 4. HIGH-ALTITUDE HEALTH: AMS GOLDEN RULES (#ams)
// ============================================================================

export interface TravelGuideAmsRule {
  icon: TravelGuideIconKey;
  title: string;
  description: string;
}

export interface TravelGuideAmsData {
  layoutStyle: 'travel_guide_ams';
  heading: string;
  intro: string;
  warningTitle: string;
  warningBody: string;
  rules: TravelGuideAmsRule[];
}

export const DEFAULT_TRAVEL_GUIDE_AMS_DATA: TravelGuideAmsData = {
  layoutStyle: 'travel_guide_ams',
  heading: 'High-Altitude Health: AMS Golden Rules',
  intro:
    'Acute Mountain Sickness (AMS) can affect anyone above 2,500m (8,200ft) regardless of age, gender, or marathon fitness. Acclimatization is a biological process that cannot be rushed.',
  warningTitle: 'The Golden Altitude Rule',
  warningBody:
    'Never ascend with symptoms of altitude sickness. If a trekker has a persistent headache, nausea, or dizziness, they must rest. If symptoms worsen or fail to improve within 24 hours, immediate descent is mandatory.',
  rules: [
    {
      icon: 'droplet',
      title: 'Hydrate Aggressively:',
      description:
        'Drink 3 to 4 liters of clean, treated water or warm garlic/ginger tea daily. Dehydration mimics and exacerbates AMS symptoms.',
    },
    {
      icon: 'footprints',
      title: 'Pace Yourself — "Bistari, Bistari":',
      description:
        'In Nepali, "Bistari" means slowly. Maintain an easy conversational rhythm where you never gasp for breath. Slow and steady wins the mountain.',
    },
    {
      icon: 'bed',
      title: 'Climb High, Sleep Low:',
      description:
        'All Namaste Hiking Trek itineraries schedule afternoon acclimatization walks to higher viewpoints before returning down to sleep, stimulating oxygen red-blood cell production.',
    },
    {
      icon: 'activity',
      title: 'Daily Pulse Oximeter Monitoring:',
      description:
        'Our lead guides check your blood oxygen saturation (SpO2) and resting heart rate every morning and evening to detect AMS signs before they become clinical emergencies.',
    },
  ],
};

export function normalizeTravelGuideAmsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelGuideAmsData {
  const c = asObj(contentJson);
  const sourceArr =
    asArr<Record<string, unknown>>(c.rules).length > 0
      ? asArr<Record<string, unknown>>(c.rules)
      : asArr<Record<string, unknown>>(c.steps);

  const rules = sourceArr
    .map((r, idx) => ({
      icon: (asStr(r.icon) ||
        DEFAULT_TRAVEL_GUIDE_AMS_DATA.rules[idx % 4].icon) as TravelGuideIconKey,
      title: asStr(r.title),
      description: asStr(r.description),
    }))
    .filter((r) => r.title || r.description);

  return {
    layoutStyle: 'travel_guide_ams',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_AMS_DATA.heading,
    intro: asStr(c.intro) || asStr(subheading) || DEFAULT_TRAVEL_GUIDE_AMS_DATA.intro,
    warningTitle: asStr(c.warningTitle) || DEFAULT_TRAVEL_GUIDE_AMS_DATA.warningTitle,
    warningBody: asStr(c.warningBody) || DEFAULT_TRAVEL_GUIDE_AMS_DATA.warningBody,
    rules:
      rules.length > 0
        ? rules
        : DEFAULT_TRAVEL_GUIDE_AMS_DATA.rules.map((r) => ({ ...r })),
  };
}

export function serializeTravelGuideAmsContent(
  existing: Record<string, unknown>,
  data: TravelGuideAmsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_ams',
    heading: data.heading,
    intro: data.intro,
    warningTitle: data.warningTitle,
    warningBody: data.warningBody,
    rules: data.rules,
    steps: data.rules.map((r, idx) => ({
      marker: `Rule ${idx + 1}`,
      title: r.title,
      description: r.description,
    })),
  };
}

// ============================================================================
// 5. MONEY, ATMS, CURRENCY EXCHANGE & TRAIL EXPENSES (#currency)
// ============================================================================

export interface TravelGuideExpenseRow {
  item: string;
  costNpr: string;
  costUsd: string;
  notes: string;
}

export interface TravelGuideCurrencyData {
  layoutStyle: 'travel_guide_currency';
  heading: string;
  intro: string;
  columns: [string, string, string, string];
  expenses: TravelGuideExpenseRow[];
  atmTipTitle: string;
  atmTipBody: string;
  atmTipEmphasis: string;
}

export const DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA: TravelGuideCurrencyData = {
  layoutStyle: 'travel_guide_currency',
  heading: 'Money, ATMs, Currency Exchange & Trail Expenses',
  intro:
    'The official currency is the Nepalese Rupee (NPR). While your guided package covers your main meals and lodge beds, you will need cash on trail for personal extras.',
  columns: ['Expense Item', 'Typical Cost (NPR)', 'Approx. USD ($)', 'Notes'],
  expenses: [
    {
      item: 'Hot Shower (Gas/Solar)',
      costNpr: 'NPR 400 – 800',
      costUsd: '$3 – $6',
      notes: 'Price increases with altitude and firewood scarcity',
    },
    {
      item: 'Device / Phone Charging',
      costNpr: 'NPR 300 – 600',
      costUsd: '$2.50 – $4.50',
      notes: 'Full phone or power bank charge in dining hall',
    },
    {
      item: 'Wi-Fi Card (24 Hours)',
      costNpr: 'NPR 600 – 1,000',
      costUsd: '$4.50 – $7.50',
      notes: 'Everest Link or AirJaldi cards in teahouses',
    },
    {
      item: 'Mineral / Boiled Water (1L)',
      costNpr: 'NPR 200 – 500',
      costUsd: '$1.50 – $3.80',
      notes: 'We recommend water purification tablets/filters instead',
    },
    {
      item: 'Snacks & Bakery Treats',
      costNpr: 'NPR 300 – 600',
      costUsd: '$2 – $5',
      notes: 'Snickers, apple pie, Pringles in village bakeries',
    },
  ],
  atmTipTitle: 'ATM Reality:',
  atmTipBody:
    'Kathmandu and Pokhara have abundant ATMs (Nabil Bank, Himalayan Bank, Standard Chartered). Past Namche Bazaar or Besisahar, ATMs are either non-existent or frequently out of cash/electricity.',
  atmTipEmphasis:
    'Always withdraw NPR 25,000 to 35,000 per person in Kathmandu before embarking on your trek.',
};

export function normalizeTravelGuideCurrencyData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelGuideCurrencyData {
  const c = asObj(contentJson);
  const rawCols = Array.isArray(c.columns) ? c.columns.map((x) => asStr(x).trim()) : [];
  const columns: [string, string, string, string] = [
    rawCols[0] || DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.columns[0],
    rawCols[1] || DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.columns[1],
    rawCols[2] || DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.columns[2],
    rawCols[3] || DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.columns[3],
  ];

  let expenses: TravelGuideExpenseRow[] = asArr<Record<string, unknown>>(c.expenses)
    .map((e) => ({
      item: asStr(e.item),
      costNpr: asStr(e.costNpr),
      costUsd: asStr(e.costUsd),
      notes: asStr(e.notes),
    }))
    .filter((e) => e.item || e.costNpr || e.costUsd || e.notes);

  if (expenses.length === 0 && Array.isArray(c.rows)) {
    expenses = c.rows
      .filter((r): r is unknown[] => Array.isArray(r))
      .map((r) => ({
        item: asStr(r[0]),
        costNpr: asStr(r[1]),
        costUsd: asStr(r[2]),
        notes: asStr(r[3]),
      }))
      .filter((e) => e.item || e.costNpr);
  }

  return {
    layoutStyle: 'travel_guide_currency',
    heading:
      asStr(c.heading) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.heading,
    intro: asStr(c.intro) || asStr(subheading) || DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.intro,
    columns,
    expenses:
      expenses.length > 0
        ? expenses
        : DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.expenses.map((e) => ({ ...e })),
    atmTipTitle: asStr(c.atmTipTitle) || DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.atmTipTitle,
    atmTipBody:
      asStr(c.atmTipBody) ||
      asStr(c.note) ||
      DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.atmTipBody,
    atmTipEmphasis:
      asStr(c.atmTipEmphasis) || DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.atmTipEmphasis,
  };
}

export function serializeTravelGuideCurrencyContent(
  existing: Record<string, unknown>,
  data: TravelGuideCurrencyData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_currency',
    heading: data.heading,
    intro: data.intro,
    columns: data.columns,
    expenses: data.expenses,
    rows: data.expenses.map((e) => [e.item, e.costNpr, e.costUsd, e.notes]),
    atmTipTitle: data.atmTipTitle,
    atmTipBody: data.atmTipBody,
    atmTipEmphasis: data.atmTipEmphasis,
    note: [data.atmTipTitle, data.atmTipBody, data.atmTipEmphasis].filter(Boolean).join(' '),
  };
}

// ============================================================================
// 6. LOCAL CUSTOMS, CULTURAL ETIQUETTE & TRAIL ETHICS (#etiquette)
// ============================================================================

export interface TravelGuideEtiquetteCard {
  icon: TravelGuideIconKey;
  title: string;
  description: string;
}

export interface TravelGuideEtiquetteData {
  layoutStyle: 'travel_guide_etiquette';
  heading: string;
  intro: string;
  cards: TravelGuideEtiquetteCard[];
}

export const DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA: TravelGuideEtiquetteData = {
  layoutStyle: 'travel_guide_etiquette',
  heading: 'Local Customs, Cultural Etiquette & Trail Ethics',
  intro:
    "Nepal's mountain communities—Sherpa, Tamang, Gurung, Rai, and Thakali—are renowned for their hospitality, Buddhist traditions, and deep connection with sacred peaks.",
  cards: [
    {
      icon: 'handshake',
      title: 'The Namaste Greeting',
      description:
        'Press your palms together at your chest and bow gently saying "Namaste" ("I bow to the divine in you"). It is the universal and most respectful greeting in Nepal.',
    },
    {
      icon: 'rotate_cw',
      title: 'Walk Clockwise',
      description:
        'Always walk clockwise around Buddhist stupas, chortens, and mani stone walls (keeping the holy monument on your right hand side). Spin prayer wheels clockwise too!',
    },
    {
      icon: 'camera',
      title: 'Photography Courtesy',
      description:
        'Always ask permission before taking portraits of locals, monks, or children. Never take photos inside sacred monastery shrines when forbidden.',
    },
    {
      icon: 'banknote',
      title: 'Porter & Guide Tipping',
      description:
        "Tipping is customary in Nepal's trekking industry. As a guideline, budgeting 10% to 15% of your total trip cost pooled as a tip for your guide and porter team is standard practice.",
    },
  ],
};

export function normalizeTravelGuideEtiquetteData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelGuideEtiquetteData {
  const c = asObj(contentJson);
  const sourceArr =
    asArr<Record<string, unknown>>(c.cards).length > 0
      ? asArr<Record<string, unknown>>(c.cards)
      : asArr<Record<string, unknown>>(c.items);

  const cards = sourceArr
    .map((item, idx) => ({
      icon: (asStr(item.icon) ||
        DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA.cards[idx % 4].icon) as TravelGuideIconKey,
      title: asStr(item.title),
      description: asStr(item.description),
    }))
    .filter((item) => item.title || item.description);

  return {
    layoutStyle: 'travel_guide_etiquette',
    heading:
      asStr(c.heading) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA.heading,
    intro:
      asStr(c.intro) || asStr(subheading) || DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA.intro,
    cards:
      cards.length > 0
        ? cards
        : DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA.cards.map((item) => ({ ...item })),
  };
}

export function serializeTravelGuideEtiquetteContent(
  existing: Record<string, unknown>,
  data: TravelGuideEtiquetteData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_etiquette',
    heading: data.heading,
    intro: data.intro,
    cards: data.cards,
    items: data.cards.map((c) => ({
      badge: c.icon,
      title: c.title,
      description: c.description,
    })),
  };
}

// ============================================================================
// 7. DOMESTIC FLIGHTS & MOUNTAIN WEATHER DELAYS (#flights)
// ============================================================================

export interface TravelGuideFlightsData {
  layoutStyle: 'travel_guide_flights';
  heading: string;
  body: string;
  calloutTone: TravelGuideCalloutTone;
  calloutTitle: string;
  calloutBody: string;
}

export const DEFAULT_TRAVEL_GUIDE_FLIGHTS_DATA: TravelGuideFlightsData = {
  layoutStyle: 'travel_guide_flights',
  heading: 'Domestic Flights & Mountain Weather Delays',
  body: 'High-altitude airstrips such as Lukla (Tenzing-Hillary Airport for Everest) and Jomsom (Mustang) rely purely on Visual Flight Rules (VFR). If clouds, dense fog, or high crosswinds occur, flights are immediately held for passenger safety.',
  calloutTone: 'info',
  calloutTitle: 'Golden Rule for International Flights',
  calloutBody:
    'Always schedule at least 1 to 2 buffer days in Kathmandu at the end of your trek before your international flight home. This prevents missed flights in the rare event of weather-related mountain delays.',
};

export function normalizeTravelGuideFlightsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelGuideFlightsData {
  const c = asObj(contentJson);
  return {
    layoutStyle: 'travel_guide_flights',
    heading:
      asStr(c.heading) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_FLIGHTS_DATA.heading,
    body:
      asStr(c.body) || asStr(subheading) || DEFAULT_TRAVEL_GUIDE_FLIGHTS_DATA.body,
    calloutTone: asCalloutTone(c.calloutTone, 'info'),
    calloutTitle:
      asStr(c.calloutTitle) || DEFAULT_TRAVEL_GUIDE_FLIGHTS_DATA.calloutTitle,
    calloutBody:
      asStr(c.calloutBody) ||
      asStr(c.note) ||
      DEFAULT_TRAVEL_GUIDE_FLIGHTS_DATA.calloutBody,
  };
}

export function serializeTravelGuideFlightsContent(
  existing: Record<string, unknown>,
  data: TravelGuideFlightsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_flights',
    heading: data.heading,
    body: data.body,
    calloutTone: data.calloutTone,
    calloutTitle: data.calloutTitle,
    calloutBody: data.calloutBody,
    note: `${data.calloutTitle}: ${data.calloutBody}`,
  };
}

// ============================================================================
// 8. FREQUENTLY ASKED TRAVEL GUIDE QUESTIONS (#faqs)
// ============================================================================

export interface TravelGuideFaqItem {
  question: string;
  answer: string;
  linkLabel?: string;
  linkUrl?: string;
}

export interface TravelGuideFaqsData {
  layoutStyle: 'travel_guide_faqs';
  heading: string;
  items: TravelGuideFaqItem[];
}

export const DEFAULT_TRAVEL_GUIDE_FAQS_DATA: TravelGuideFaqsData = {
  layoutStyle: 'travel_guide_faqs',
  heading: 'Frequently Asked Travel Guide Questions',
  items: [
    {
      question: 'Do I need to hire a licensed guide for trekking in Nepal?',
      answer:
        'Yes. Under Nepal Tourism Board regulations enacted in April 2023, solo/independent trekking without a government-licensed guide is restricted in national parks and conservation areas across Nepal. Booking with Namaste Hiking Trek ensures you have a certified, insured, and wilderness-first-aid trained local Sherpa or mountain guide.',
    },
    {
      question: 'Can I get a Nepal tourist visa on arrival at Kathmandu Airport?',
      answer:
        'Yes! Citizens of almost all countries (USA, UK, Canada, Australia, EU, Singapore, etc.) can easily obtain a visa on arrival at Tribhuvan International Airport (KTM). Fees are USD $30 for 15 days, $50 for 30 days, or $125 for 90 days. Read our full Nepal Visa Guide for exact arrival procedures.',
      linkLabel: 'Nepal Visa Guide',
      linkUrl: 'nepal-visa',
    },
    {
      question: 'What is a typical daily routine while on the trek?',
      answer:
        'A normal trekking day starts with breakfast around 7:00 AM, hitting the trail by 7:45 AM. You hike for 3 to 4 hours in the morning, stop at a scenic teahouse village for a hot cooked lunch, then walk another 2 to 3 hours in the afternoon. Evenings are spent in the cozy heated dining hall enjoying dinner, briefing with your lead guide, reading, or playing cards.',
    },
    {
      question: 'Can I charge my phone, camera, and power bank in teahouses?',
      answer:
        'Yes, teahouses offer device charging stations in the main dining hall for a modest fee (approx. NPR 300 to 600 depending on elevation). Because high-altitude cold temperatures drain lithium batteries faster, we strongly recommend bringing a 20,000mAh portable power bank.',
    },
    {
      question: 'What happens if I get sick or injured in the mountains?',
      answer:
        'Your lead guide is trained in wilderness first aid and carries a medical kit with a pulse oximeter. For acute altitude sickness (HAPE/HACE) or serious injury, immediate emergency helicopter evacuation is dispatched via our 24/7 Kathmandu operations desk directly to CIWEC Hospital in Kathmandu. Valid emergency helicopter insurance up to 6,000m is strictly mandatory.',
    },
  ],
};

export function normalizeTravelGuideFaqsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): TravelGuideFaqsData {
  const c = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(c.items)
    .map((item) => ({
      question: asStr(item.question),
      answer: asStr(item.answer),
      linkLabel: asStr(item.linkLabel),
      linkUrl: asStr(item.linkUrl),
    }))
    .filter((item) => item.question || item.answer);

  return {
    layoutStyle: 'travel_guide_faqs',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_FAQS_DATA.heading,
    items:
      rawItems.length > 0
        ? rawItems
        : DEFAULT_TRAVEL_GUIDE_FAQS_DATA.items.map((item) => ({ ...item })),
  };
}

export function serializeTravelGuideFaqsContent(
  existing: Record<string, unknown>,
  data: TravelGuideFaqsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_faqs',
    heading: data.heading,
    items: data.items,
  };
}

// ============================================================================
// 9. STICKY GUIDE SIDEBAR NAVIGATION (aside .guide-sidebar-nav)
// ============================================================================

export interface TravelGuideTocLink {
  icon: TravelGuideIconKey;
  label: string;
  anchor: string;
}

export interface TravelGuideSubGuideLink {
  label: string;
  url: string;
}

export interface TravelGuideSidebarData {
  layoutStyle: 'travel_guide_sidebar';
  tocTitle: string;
  tocLinks: TravelGuideTocLink[];
  dedicatedTitle: string;
  dedicatedLinks: TravelGuideSubGuideLink[];
  expertBoxTitle: string;
  expertBoxDesc: string;
  expertButtonLabel: string;
  expertButtonOpensInquiry: boolean;
  expertButtonUrl: string;
}

export const DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA: TravelGuideSidebarData = {
  layoutStyle: 'travel_guide_sidebar',
  tocTitle: 'Guide Table of Contents',
  tocLinks: [
    { icon: 'mountain', label: 'Best Trekking Seasons', anchor: '#seasons' },
    { icon: 'activity', label: 'AMS & Altitude Safety', anchor: '#ams' },
    { icon: 'banknote', label: 'Currency, ATMs & Budget', anchor: '#currency' },
    { icon: 'handshake', label: 'Local Customs & Etiquette', anchor: '#etiquette' },
    { icon: 'plane', label: 'Domestic Flights & Delays', anchor: '#flights' },
    { icon: 'help_circle', label: 'Frequently Asked Questions', anchor: '#faqs' },
  ],
  dedicatedTitle: 'Explore Dedicated Guides',
  dedicatedLinks: [
    { label: 'Nepal Tourist Visa Guide', url: 'nepal-visa' },
    { label: 'Equipment Packing Checklist', url: 'equipment-checklist' },
    { label: 'Heli & Travel Insurance', url: 'travel-insurance' },
    { label: 'Recommended Medical Kit', url: 'recommended-medical-kit' },
  ],
  expertBoxTitle: 'Have Specific Questions?',
  expertBoxDesc: 'Talk directly with our Kathmandu expedition experts.',
  expertButtonLabel: 'Ask an Expert',
  expertButtonOpensInquiry: true,
  expertButtonUrl: '/contact',
};

export function normalizeTravelGuideSidebarData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): TravelGuideSidebarData {
  const c = asObj(contentJson);
  const rawToc = asArr<Record<string, unknown>>(c.tocLinks)
    .map((lnk, idx) => ({
      icon: (asStr(lnk.icon) ||
        DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.tocLinks[idx % 6].icon) as TravelGuideIconKey,
      label: asStr(lnk.label),
      anchor: asStr(lnk.anchor) || '#seasons',
    }))
    .filter((lnk) => lnk.label);

  const rawDedicated = asArr<Record<string, unknown>>(c.dedicatedLinks)
    .map((lnk) => ({
      label: asStr(lnk.label),
      url: asStr(lnk.url),
    }))
    .filter((lnk) => lnk.label || lnk.url);

  return {
    layoutStyle: 'travel_guide_sidebar',
    tocTitle:
      asStr(c.tocTitle) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.tocTitle,
    tocLinks:
      rawToc.length > 0
        ? rawToc
        : DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.tocLinks.map((l) => ({ ...l })),
    dedicatedTitle:
      asStr(c.dedicatedTitle) || DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.dedicatedTitle,
    dedicatedLinks:
      rawDedicated.length > 0
        ? rawDedicated
        : DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.dedicatedLinks.map((l) => ({ ...l })),
    expertBoxTitle:
      asStr(c.expertBoxTitle) || DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.expertBoxTitle,
    expertBoxDesc:
      asStr(c.expertBoxDesc) || DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.expertBoxDesc,
    expertButtonLabel:
      asStr(c.expertButtonLabel) || DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.expertButtonLabel,
    expertButtonOpensInquiry: asBool(c.expertButtonOpensInquiry, true),
    expertButtonUrl:
      asStr(c.expertButtonUrl) || DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.expertButtonUrl,
  };
}

export function serializeTravelGuideSidebarContent(
  existing: Record<string, unknown>,
  data: TravelGuideSidebarData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_sidebar',
    tocTitle: data.tocTitle,
    tocLinks: data.tocLinks,
    dedicatedTitle: data.dedicatedTitle,
    dedicatedLinks: data.dedicatedLinks,
    expertBoxTitle: data.expertBoxTitle,
    expertBoxDesc: data.expertBoxDesc,
    expertButtonLabel: data.expertButtonLabel,
    expertButtonOpensInquiry: data.expertButtonOpensInquiry,
    expertButtonUrl: data.expertButtonUrl,
  };
}

// ============================================================================
// 10. CUSTOM PLAN BANNER CTA (#cta)
// ============================================================================

export interface TravelGuideCtaData {
  layoutStyle: 'travel_guide_cta';
  heading: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaOpensInquiry: boolean;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
}

export const DEFAULT_TRAVEL_GUIDE_CTA_DATA: TravelGuideCtaData = {
  layoutStyle: 'travel_guide_cta',
  heading: 'Ready to Plan Your Himalayan Adventure?',
  description:
    'Contact our local team for tailor-made itineraries, visa clarifications, and gear recommendations.',
  primaryCtaLabel: 'Talk to a Trek Planner ↗',
  primaryCtaOpensInquiry: true,
  primaryCtaUrl: 'custom-plan',
  secondaryCtaLabel: 'Explore All Treks',
  secondaryCtaUrl: 'nepal-trekking-packages',
};

export function normalizeTravelGuideCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelGuideCtaData {
  const c = asObj(contentJson);
  return {
    layoutStyle: 'travel_guide_cta',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_TRAVEL_GUIDE_CTA_DATA.heading,
    description:
      asStr(c.description) ||
      asStr(c.body) ||
      asStr(subheading) ||
      DEFAULT_TRAVEL_GUIDE_CTA_DATA.description,
    primaryCtaLabel:
      asStr(c.primaryCtaLabel) ||
      asStr(c.ctaLabel) ||
      DEFAULT_TRAVEL_GUIDE_CTA_DATA.primaryCtaLabel,
    primaryCtaOpensInquiry: asBool(c.primaryCtaOpensInquiry, true),
    primaryCtaUrl:
      asStr(c.primaryCtaUrl) ||
      asStr(c.ctaUrl) ||
      DEFAULT_TRAVEL_GUIDE_CTA_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(c.secondaryCtaLabel) || DEFAULT_TRAVEL_GUIDE_CTA_DATA.secondaryCtaLabel,
    secondaryCtaUrl:
      asStr(c.secondaryCtaUrl) || DEFAULT_TRAVEL_GUIDE_CTA_DATA.secondaryCtaUrl,
  };
}

export function serializeTravelGuideCtaContent(
  existing: Record<string, unknown>,
  data: TravelGuideCtaData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_guide_cta',
    heading: data.heading,
    description: data.description,
    body: data.description,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaOpensInquiry: data.primaryCtaOpensInquiry,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
  };
}

// ============================================================================
// STARTER BUILDER FOR ALL 10 /nepal-travel-guide SECTIONS
// ============================================================================

export function buildDefaultTravelGuideSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_TRAVEL_GUIDE_HERO_DATA.title,
      subheading: DEFAULT_TRAVEL_GUIDE_HERO_DATA.description,
      contentJson: serializeTravelGuideHeroContent({}, DEFAULT_TRAVEL_GUIDE_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'pillars',
      blockType: 'feature_grid',
      heading: DEFAULT_TRAVEL_GUIDE_PILLARS_DATA.heading,
      subheading: DEFAULT_TRAVEL_GUIDE_PILLARS_DATA.subheading,
      contentJson: serializeTravelGuidePillarsContent({}, DEFAULT_TRAVEL_GUIDE_PILLARS_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'seasons',
      blockType: 'feature_grid',
      heading: DEFAULT_TRAVEL_GUIDE_SEASONS_DATA.heading,
      subheading: DEFAULT_TRAVEL_GUIDE_SEASONS_DATA.intro,
      contentJson: serializeTravelGuideSeasonsContent({}, DEFAULT_TRAVEL_GUIDE_SEASONS_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'ams',
      blockType: 'timeline_steps',
      heading: DEFAULT_TRAVEL_GUIDE_AMS_DATA.heading,
      subheading: DEFAULT_TRAVEL_GUIDE_AMS_DATA.intro,
      contentJson: serializeTravelGuideAmsContent({}, DEFAULT_TRAVEL_GUIDE_AMS_DATA),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'currency',
      blockType: 'comparison_table',
      heading: DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.heading,
      subheading: DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA.intro,
      contentJson: serializeTravelGuideCurrencyContent({}, DEFAULT_TRAVEL_GUIDE_CURRENCY_DATA),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'etiquette',
      blockType: 'feature_grid',
      heading: DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA.heading,
      subheading: DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA.intro,
      contentJson: serializeTravelGuideEtiquetteContent({}, DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'flights',
      blockType: 'text_block',
      heading: DEFAULT_TRAVEL_GUIDE_FLIGHTS_DATA.heading,
      subheading: null,
      contentJson: serializeTravelGuideFlightsContent({}, DEFAULT_TRAVEL_GUIDE_FLIGHTS_DATA),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'faqs',
      blockType: 'faq_list',
      heading: DEFAULT_TRAVEL_GUIDE_FAQS_DATA.heading,
      subheading: null,
      contentJson: serializeTravelGuideFaqsContent({}, DEFAULT_TRAVEL_GUIDE_FAQS_DATA),
      sortOrder: 7,
      isVisible: true,
    },
    {
      sectionKey: 'sidebar',
      blockType: 'feature_grid',
      heading: DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.tocTitle,
      subheading: DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA.expertBoxDesc,
      contentJson: serializeTravelGuideSidebarContent({}, DEFAULT_TRAVEL_GUIDE_SIDEBAR_DATA),
      sortOrder: 8,
      isVisible: true,
    },
    {
      sectionKey: 'cta',
      blockType: 'cta_banner',
      heading: DEFAULT_TRAVEL_GUIDE_CTA_DATA.heading,
      subheading: DEFAULT_TRAVEL_GUIDE_CTA_DATA.description,
      contentJson: serializeTravelGuideCtaContent({}, DEFAULT_TRAVEL_GUIDE_CTA_DATA),
      sortOrder: 9,
      isVisible: true,
    },
  ];
}
