/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for every section of the Namaste Hiking Trek Travel & Helicopter Insurance page
 * (`travel-insurance.html`).
 *
 * Sections covered 1-to-1:
 *  1. `travel_insurance_hero`            — Full-Screen Split Editorial Hero + Mandatory Insurance Standard Card (.ins-hero-fullscreen)
 *  2. `travel_insurance_callout`         — Critical 6,000m Altitude Clause Emergency Callout (.guide-callout-emergency)
 *  3. `travel_insurance_coverage`        — Mandatory Policy Coverage Checklist: Featured Card + 2×2 Grid (#coverage)
 *  4. `travel_insurance_altitude_table`  — Match Your Policy to Your Trek's Altitude Reference Table (#altitude-guide)
 *  5. `travel_insurance_providers`       — Recommended High-Altitude Travel Insurers 2×2 Grid (#providers)
 *  6. `travel_insurance_rescue_protocol` — 4-Step Helicopter Evacuation Protocol Timeline (#rescue-protocol)
 *  7. `travel_insurance_faqs`            — Insurance FAQs Accordion (#faqs)
 *  8. `travel_insurance_sidebar`         — Sticky Sidebar: Quick Nav, More Guides & Verify Policy Dark CTA Card (aside > .guide-sidebar-nav)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type TravelInsuranceSectionKind =
  | 'travel_insurance_hero'
  | 'travel_insurance_callout'
  | 'travel_insurance_coverage'
  | 'travel_insurance_altitude_table'
  | 'travel_insurance_providers'
  | 'travel_insurance_rescue_protocol'
  | 'travel_insurance_faqs'
  | 'travel_insurance_sidebar';

export const TRAVEL_INSURANCE_SECTION_LABELS: Record<
  TravelInsuranceSectionKind,
  string
> = {
  travel_insurance_hero: 'Insurance Full-Screen Hero',
  travel_insurance_callout: '6,000m Emergency Callout',
  travel_insurance_coverage: 'Mandatory Coverage Checklist',
  travel_insurance_altitude_table: 'Altitude Cover Table',
  travel_insurance_providers: 'Recommended Insurers',
  travel_insurance_rescue_protocol: 'Rescue Protocol Timeline',
  travel_insurance_faqs: 'Insurance FAQ Accordion',
  travel_insurance_sidebar: 'Sticky Sidebar & Verify CTA',
};

export type TravelInsuranceIconKey =
  | 'shield_check'
  | 'shield_plus'
  | 'shield'
  | 'mountain'
  | 'mountain_snow'
  | 'trees'
  | 'dollar_circle'
  | 'hospital'
  | 'file_check'
  | 'alert_triangle'
  | 'check_square'
  | 'message_square'
  | 'compass'
  | 'activity'
  | 'globe'
  | 'help_circle'
  | 'info';

export type TravelInsuranceCalloutTone = 'emergency' | 'warning' | 'info' | 'success';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveTravelInsurancePreviewUrl(src: string): string {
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

const VALID_ICONS = new Set<TravelInsuranceIconKey>([
  'shield_check',
  'shield_plus',
  'shield',
  'mountain',
  'mountain_snow',
  'trees',
  'dollar_circle',
  'hospital',
  'file_check',
  'alert_triangle',
  'check_square',
  'message_square',
  'compass',
  'activity',
  'globe',
  'help_circle',
  'info',
]);

export function asTravelInsuranceIcon(
  val: unknown,
  fallback: TravelInsuranceIconKey
): TravelInsuranceIconKey {
  const s = asStr(val).trim() as TravelInsuranceIconKey;
  return VALID_ICONS.has(s) ? s : fallback;
}

export function asTravelInsuranceCalloutTone(
  val: unknown,
  fallback: TravelInsuranceCalloutTone = 'emergency'
): TravelInsuranceCalloutTone {
  const s = asStr(val).trim().toLowerCase();
  if (s === 'emergency' || s === 'warning' || s === 'info' || s === 'success') {
    return s;
  }
  return fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 8 dedicated Travel Insurance Visual Studio editors.
 */
export function resolveTravelInsuranceSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): TravelInsuranceSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in TRAVEL_INSURANCE_SECTION_LABELS) {
    return explicitStyle as TravelInsuranceSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'travel-insurance' && slug !== 'travel_insurance') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' && (key === 'hero' || key.includes('hero'))) {
    return 'travel_insurance_hero';
  }
  if (
    key === 'altitude_clause_callout' ||
    key === 'emergency_callout' ||
    key === 'altitude_callout' ||
    /non-negotiable.*6,000m|altitude clause/i.test(h)
  ) {
    return 'travel_insurance_callout';
  }
  if (
    key === 'coverage' ||
    key.includes('policy_must_include') ||
    key.includes('coverage_checklist') ||
    /what your policy must include|mandatory coverage/i.test(h)
  ) {
    return 'travel_insurance_coverage';
  }
  if (
    sec.blockType === 'comparison_table' ||
    key === 'altitude-guide' ||
    key === 'altitude_guide' ||
    key.includes('trek_s_altitude') ||
    /match your policy.*altitude|altitude cover/i.test(h)
  ) {
    return 'travel_insurance_altitude_table';
  }
  if (
    key === 'providers' ||
    key.includes('travel_insurers') ||
    key.includes('recommended_insurers') ||
    /recommended.*insurer|approved insurer/i.test(h)
  ) {
    return 'travel_insurance_providers';
  }
  if (
    sec.blockType === 'timeline_steps' ||
    key === 'rescue-protocol' ||
    key === 'rescue_protocol' ||
    key.includes('helicopter_evacuation') ||
    /how helicopter evacuation works|rescue protocol/i.test(h)
  ) {
    return 'travel_insurance_rescue_protocol';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'faqs' ||
    key === 'insurance_faqs' ||
    /insurance faq/i.test(h)
  ) {
    return 'travel_insurance_faqs';
  }
  if (
    key === 'sidebar_nav' ||
    key === 'sidebar-nav' ||
    key === 'insurance_sidebar' ||
    /insurance guide.*sidebar|sticky sidebar/i.test(h)
  ) {
    return 'travel_insurance_sidebar';
  }

  return null;
}

// ============================================================================
// 1. FULL-SCREEN EDITORIAL HERO + POLICY STANDARD CARD (.ins-hero-fullscreen)
// ============================================================================

export interface InsuranceHeroSpecItem {
  label: string;
  value: string;
  icon: TravelInsuranceIconKey;
  fullSpan?: boolean;
}

export interface TravelInsuranceHeroData {
  layoutStyle: 'travel_insurance_hero';
  title: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaAction: 'inquiry' | 'link';
  secondaryCtaUrl: string;
  cardTitle: string;
  specs: InsuranceHeroSpecItem[];
  alertStrong: string;
  alertBody: string;
}

export const DEFAULT_TRAVEL_INSURANCE_HERO_DATA: TravelInsuranceHeroData = {
  layoutStyle: 'travel_insurance_hero',
  title: 'Nepal Trekking Travel & Helicopter Insurance',
  description:
    'Why comprehensive high-altitude travel insurance is mandatory, what your policy must cover up to 6,000 meters, vetted insurers, and how emergency rescue coordination works in Nepal.',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  primaryCtaLabel: 'Check Policy Requirements',
  primaryCtaUrl: '#coverage',
  secondaryCtaLabel: 'Verify My Policy With Our Team',
  secondaryCtaAction: 'inquiry',
  secondaryCtaUrl: '/contact',
  cardTitle: 'Mandatory Trekking Insurance Standard',
  specs: [
    {
      label: 'Minimum Altitude Cover',
      value: 'Up to 6,000m',
      icon: 'mountain',
    },
    {
      label: 'Charter Cost Avoided',
      value: '$3,000 to $5,000 USD',
      icon: 'dollar_circle',
    },
    {
      label: 'Kathmandu Partner Hospitals',
      value: 'CIWEC & Era Hospital',
      icon: 'hospital',
    },
    {
      label: 'Pre-Trek Policy Check',
      value: 'Verified at Briefing',
      icon: 'file_check',
    },
  ],
  alertStrong: 'Watch for altitude caps:',
  alertBody:
    'Standard travel and credit-card policies typically cap coverage at 2,500m to 3,000m. Helicopter operators will not dispatch without explicit 6,000m evacuation cover or an upfront cash guarantee.',
};

export function normalizeTravelInsuranceHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelInsuranceHeroData {
  const raw = asObj(contentJson);
  const rawSpecs = asArr<Record<string, unknown>>(raw.specs);
  const specs: InsuranceHeroSpecItem[] =
    rawSpecs.length > 0
      ? rawSpecs.map((s, idx) => ({
          label:
            asStr(s.label) ||
            DEFAULT_TRAVEL_INSURANCE_HERO_DATA.specs[idx]?.label ||
            'Policy Spec',
          value:
            asStr(s.value) ||
            DEFAULT_TRAVEL_INSURANCE_HERO_DATA.specs[idx]?.value ||
            '',
          icon: asTravelInsuranceIcon(
            s.icon,
            DEFAULT_TRAVEL_INSURANCE_HERO_DATA.specs[idx]?.icon || 'shield_check'
          ),
          fullSpan: Boolean(s.fullSpan),
        }))
      : DEFAULT_TRAVEL_INSURANCE_HERO_DATA.specs.map((s) => ({ ...s }));

  return {
    layoutStyle: 'travel_insurance_hero',
    title:
      asStr(raw.title) ||
      asStr(heading) ||
      DEFAULT_TRAVEL_INSURANCE_HERO_DATA.title,
    description:
      asStr(raw.description) ||
      asStr(subheading) ||
      DEFAULT_TRAVEL_INSURANCE_HERO_DATA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_TRAVEL_INSURANCE_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) ||
      asStr(raw.ctaLabel) ||
      DEFAULT_TRAVEL_INSURANCE_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) ||
      asStr(raw.ctaUrl) ||
      DEFAULT_TRAVEL_INSURANCE_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(raw.secondaryCtaLabel) ||
      DEFAULT_TRAVEL_INSURANCE_HERO_DATA.secondaryCtaLabel,
    secondaryCtaAction:
      asStr(raw.secondaryCtaAction) === 'link' ? 'link' : 'inquiry',
    secondaryCtaUrl:
      asStr(raw.secondaryCtaUrl) ||
      DEFAULT_TRAVEL_INSURANCE_HERO_DATA.secondaryCtaUrl,
    cardTitle:
      asStr(raw.cardTitle) || DEFAULT_TRAVEL_INSURANCE_HERO_DATA.cardTitle,
    specs,
    alertStrong:
      raw.alertStrong !== undefined
        ? asStr(raw.alertStrong)
        : DEFAULT_TRAVEL_INSURANCE_HERO_DATA.alertStrong,
    alertBody:
      raw.alertBody !== undefined
        ? asStr(raw.alertBody)
        : DEFAULT_TRAVEL_INSURANCE_HERO_DATA.alertBody,
  };
}

export function serializeTravelInsuranceHeroContent(
  existing: Record<string, unknown>,
  data: TravelInsuranceHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_insurance_hero',
    heroStyle: 'travel_insurance_hero',
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaAction: data.secondaryCtaAction,
    secondaryCtaUrl: data.secondaryCtaUrl,
    cardTitle: data.cardTitle,
    specs: data.specs,
    alertStrong: data.alertStrong,
    alertBody: data.alertBody,
  };
}

// ============================================================================
// 2. CRITICAL 6,000m ALTITUDE CLAUSE EMERGENCY CALLOUT (.guide-callout-emergency)
// ============================================================================

export interface TravelInsuranceCalloutData {
  layoutStyle: 'travel_insurance_callout';
  tone: TravelInsuranceCalloutTone;
  title: string;
  leadText: string;
  highlightClause: string;
  trailingText: string;
}

export const DEFAULT_TRAVEL_INSURANCE_CALLOUT_DATA: TravelInsuranceCalloutData = {
  layoutStyle: 'travel_insurance_callout',
  tone: 'emergency',
  title: 'The Non-Negotiable 6,000m Altitude Clause',
  leadText:
    'Standard travel insurance policies (credit card coverage, ordinary holiday insurance) almost always contain strict altitude exclusions capped at 2,500m or 3,000m.',
  highlightClause:
    'Your policy must explicitly state emergency medical helicopter search & rescue evacuation up to 6,000 meters (or the highest altitude of your trek).',
  trailingText:
    'Without this, helicopter operators will not fly without upfront cash guarantees exceeding $3,000 to $5,000 USD.',
};

export function normalizeTravelInsuranceCalloutData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): TravelInsuranceCalloutData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'travel_insurance_callout',
    tone: asTravelInsuranceCalloutTone(raw.tone, 'emergency'),
    title:
      asStr(raw.title) ||
      asStr(heading) ||
      DEFAULT_TRAVEL_INSURANCE_CALLOUT_DATA.title,
    leadText:
      raw.leadText !== undefined
        ? asStr(raw.leadText)
        : asStr(raw.body) || DEFAULT_TRAVEL_INSURANCE_CALLOUT_DATA.leadText,
    highlightClause:
      raw.highlightClause !== undefined
        ? asStr(raw.highlightClause)
        : DEFAULT_TRAVEL_INSURANCE_CALLOUT_DATA.highlightClause,
    trailingText:
      raw.trailingText !== undefined
        ? asStr(raw.trailingText)
        : DEFAULT_TRAVEL_INSURANCE_CALLOUT_DATA.trailingText,
  };
}

export function serializeTravelInsuranceCalloutContent(
  existing: Record<string, unknown>,
  data: TravelInsuranceCalloutData
): Record<string, unknown> {
  const combinedBody = [data.leadText, data.highlightClause, data.trailingText]
    .filter(Boolean)
    .join(' ');
  return {
    ...existing,
    layoutStyle: 'travel_insurance_callout',
    tone: data.tone,
    title: data.title,
    leadText: data.leadText,
    highlightClause: data.highlightClause,
    trailingText: data.trailingText,
    body: combinedBody,
    note: data.highlightClause,
  };
}

// ============================================================================
// 3. MANDATORY POLICY COVERAGE CHECKLIST (#coverage)
// ============================================================================

export interface InsuranceCoverageItem {
  title: string;
  description: string;
  featured: boolean;
}

export interface TravelInsuranceCoverageData {
  layoutStyle: 'travel_insurance_coverage';
  anchorId: string;
  heading: string;
  lead: string;
  items: InsuranceCoverageItem[];
}

export const DEFAULT_TRAVEL_INSURANCE_COVERAGE_DATA: TravelInsuranceCoverageData = {
  layoutStyle: 'travel_insurance_coverage',
  anchorId: 'coverage',
  heading: 'Checklist: What Your Policy Must Include',
  lead: 'Before finalizing your insurance policy, verify with your underwriter that the following 5 provisions are explicitly documented in your schedule of benefits:',
  items: [
    {
      title: 'Emergency Helicopter Evacuation up to 6,000m',
      description:
        "Direct airlift from remote mountain airstrips or village helipads directly to an accredited hospital in Kathmandu. Ensure there is no wording limiting trekking altitude below your route's highest pass.",
      featured: true,
    },
    {
      title: 'Inpatient Hospitalization & Medical Treatment',
      description:
        'Covers ICU admissions, hyperbaric oxygen therapy, specialist consultations, and intravenous treatment at Western-standard facilities in Kathmandu (CIWEC Hospital or Era International Hospital).',
      featured: false,
    },
    {
      title: 'Repatriation & Emergency Flight Home',
      description:
        'Commercial or medically supervised evacuation back to your home country if extended inpatient recovery is required, plus repatriation of remains.',
      featured: false,
    },
    {
      title: 'Trip Cancellation & Interruption',
      description:
        'Reimbursement if personal medical emergencies force you to cancel before departure, or mountain weather delays interrupt domestic flights.',
      featured: false,
    },
    {
      title: 'Delayed & Lost Baggage Coverage',
      description:
        'Financial coverage to rent replacement boots, sleeping bags, and outerwear in Kathmandu if your international airline mishandles your luggage.',
      featured: false,
    },
  ],
};

export function normalizeTravelInsuranceCoverageData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelInsuranceCoverageData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(
    Array.isArray(raw.provisions) ? raw.provisions : raw.items
  );

  let items: InsuranceCoverageItem[];
  if (rawItems.length > 0) {
    const hasExplicitFeatured = rawItems.some((it) => it.featured === true);
    items = rawItems.map((it, idx) => ({
      title: asStr(it.title || it.label),
      description: asStr(it.description ?? it.note),
      featured: hasExplicitFeatured ? Boolean(it.featured) : idx === 0,
    }));
  } else {
    items = DEFAULT_TRAVEL_INSURANCE_COVERAGE_DATA.items.map((it) => ({ ...it }));
  }

  return {
    layoutStyle: 'travel_insurance_coverage',
    anchorId: asStr(raw.anchorId).replace(/^#/, '') || 'coverage',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_TRAVEL_INSURANCE_COVERAGE_DATA.heading,
    lead:
      raw.lead !== undefined
        ? asStr(raw.lead)
        : asStr(subheading) || DEFAULT_TRAVEL_INSURANCE_COVERAGE_DATA.lead,
    items,
  };
}

export function serializeTravelInsuranceCoverageContent(
  existing: Record<string, unknown>,
  data: TravelInsuranceCoverageData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_insurance_coverage',
    anchorId: data.anchorId || 'coverage',
    heading: data.heading,
    lead: data.lead,
    provisions: data.items,
    items: data.items.map((it) => ({
      badge: it.featured ? 'Primary Requirement' : 'Required',
      title: it.title,
      description: it.description,
      featured: it.featured,
      linkLabel: '',
      linkUrl: '',
    })),
  };
}

// ============================================================================
// 4. ALTITUDE TIER REFERENCE TABLE (#altitude-guide)
// ============================================================================

export interface InsuranceAltitudeRow {
  category: string;
  routes: string;
  requiredCover: string;
  icon: TravelInsuranceIconKey;
}

export interface TravelInsuranceAltitudeTableData {
  layoutStyle: 'travel_insurance_altitude_table';
  anchorId: string;
  heading: string;
  lead: string;
  columnHeaders: [string, string, string];
  rows: InsuranceAltitudeRow[];
}

export const DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA: TravelInsuranceAltitudeTableData = {
  layoutStyle: 'travel_insurance_altitude_table',
  anchorId: 'altitude-guide',
  heading: "Match Your Policy to Your Trek's Altitude",
  lead: 'Underwriters separate standard hiking from high-altitude trekking and mountaineering. Choose an altitude limit that comfortably clears the highest point on your itinerary:',
  columnHeaders: ['Trek Category', 'Example Routes', 'Required Altitude Cover'],
  rows: [
    {
      category: 'Lower Foothill & Valley Treks',
      routes: 'Ghorepani Poon Hill, Helambu, Everest View',
      requiredCover: 'Up to 4,000m+',
      icon: 'trees',
    },
    {
      category: 'Classic High-Altitude Treks',
      routes:
        'Everest Base Camp (5,364m), Kala Patthar (5,545m), Annapurna Circuit, Manaslu',
      requiredCover: 'Up to 6,000m',
      icon: 'mountain',
    },
    {
      category: 'Trekking Peaks & Alpine Climbs',
      routes: 'Mera Peak Climbing (6,476m) & technical summits',
      requiredCover: '6,500m+ Mountaineering Rider',
      icon: 'mountain_snow',
    },
  ],
};

function inferAltitudeIcon(category: string, idx: number): TravelInsuranceIconKey {
  const s = category.toLowerCase();
  if (/foothill|valley|lower/.test(s)) return 'trees';
  if (/peak|climb|alpine|summit/.test(s)) return 'mountain_snow';
  if (/high-altitude|classic/.test(s)) return 'mountain';
  return (['trees', 'mountain', 'mountain_snow'][idx % 3] as TravelInsuranceIconKey);
}

export function normalizeTravelInsuranceAltitudeData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelInsuranceAltitudeTableData {
  const raw = asObj(contentJson);
  const rawHeaders = asArr<string>(raw.columnHeaders || raw.columns);
  const columnHeaders: [string, string, string] = [
    asStr(rawHeaders[0]) || DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA.columnHeaders[0],
    asStr(rawHeaders[1]) || DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA.columnHeaders[1],
    asStr(rawHeaders[2]) || DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA.columnHeaders[2],
  ];

  const rawTierRows = asArr<Record<string, unknown>>(raw.tierRows);
  const rawGenericRows = asArr<unknown>(raw.rows);

  let rows: InsuranceAltitudeRow[];
  if (rawTierRows.length > 0) {
    rows = rawTierRows.map((r, idx) => {
      const category = asStr(r.category);
      return {
        category,
        routes: asStr(r.routes),
        requiredCover: asStr(r.requiredCover),
        icon: asTravelInsuranceIcon(r.icon, inferAltitudeIcon(category, idx)),
      };
    });
  } else if (rawGenericRows.length > 0) {
    rows = rawGenericRows.map((r, idx) => {
      if (Array.isArray(r)) {
        const category = asStr(r[0]);
        return {
          category,
          routes: asStr(r[1]),
          requiredCover: asStr(r[2]),
          icon: inferAltitudeIcon(category, idx),
        };
      }
      const obj = asObj(r);
      const category = asStr(obj.category);
      return {
        category,
        routes: asStr(obj.routes),
        requiredCover: asStr(obj.requiredCover),
        icon: asTravelInsuranceIcon(obj.icon, inferAltitudeIcon(category, idx)),
      };
    });
  } else {
    rows = DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA.rows.map((r) => ({ ...r }));
  }

  return {
    layoutStyle: 'travel_insurance_altitude_table',
    anchorId: asStr(raw.anchorId).replace(/^#/, '') || 'altitude-guide',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA.heading,
    lead:
      raw.lead !== undefined
        ? asStr(raw.lead)
        : asStr(subheading) || DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA.lead,
    columnHeaders,
    rows,
  };
}

export function serializeTravelInsuranceAltitudeContent(
  existing: Record<string, unknown>,
  data: TravelInsuranceAltitudeTableData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_insurance_altitude_table',
    anchorId: data.anchorId || 'altitude-guide',
    heading: data.heading,
    lead: data.lead,
    columnHeaders: data.columnHeaders,
    tierRows: data.rows,
    columns: data.columnHeaders,
    rows: data.rows.map((r) => [r.category, r.routes, r.requiredCover]),
  };
}

// ============================================================================
// 5. RECOMMENDED HIGH-ALTITUDE TRAVEL INSURERS (#providers)
// ============================================================================

export interface InsuranceProviderItem {
  name: string;
  description: string;
  availabilityLabel: string;
  availabilityValue: string;
  icon: TravelInsuranceIconKey;
}

export interface TravelInsuranceProvidersData {
  layoutStyle: 'travel_insurance_providers';
  anchorId: string;
  heading: string;
  lead: string;
  providers: InsuranceProviderItem[];
}

export const DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA: TravelInsuranceProvidersData = {
  layoutStyle: 'travel_insurance_providers',
  anchorId: 'providers',
  heading: 'Recommended High-Altitude Travel Insurers',
  lead: 'Our clients regularly use the following reputable international adventure insurers. Always verify your exact tier and altitude rider before purchasing:',
  providers: [
    {
      name: 'Global Rescue',
      description:
        'Worldwide medical evacuation and field rescue membership. They deploy helicopters directly without altitude caps and maintain a dedicated rescue desk in Nepal.',
      availabilityLabel: 'Availability',
      availabilityValue: 'Worldwide',
      icon: 'shield_plus',
    },
    {
      name: 'World Nomads',
      description:
        'Under their Explorer Plan, trekking up to 6,000m is covered for most nationalities. Ensure you specifically select the Explorer tier covering high-altitude hiking.',
      availabilityLabel: 'Availability',
      availabilityValue: 'USA, UK, Europe, Australia',
      icon: 'compass',
    },
    {
      name: 'Ripcord Rescue Travel',
      description:
        'Designed by Redpoint Resolutions specifically for mountaineers and remote expeditions. Offers point-of-injury helicopter rescue and hospital treatment.',
      availabilityLabel: 'Availability',
      availabilityValue: 'Worldwide',
      icon: 'activity',
    },
    {
      name: 'Allianz Global / Cover-More',
      description:
        'Available through national travel brokers with dedicated high-altitude adventure sports add-on packs. Check regional policy wording closely for altitude caps.',
      availabilityLabel: 'Availability',
      availabilityValue: 'Europe, Australia, NZ, UK',
      icon: 'shield_check',
    },
  ],
};

function inferProviderIcon(name: string, idx: number): TravelInsuranceIconKey {
  const s = name.toLowerCase();
  if (/global rescue/.test(s)) return 'shield_plus';
  if (/world nomads/.test(s)) return 'compass';
  if (/ripcord/.test(s)) return 'activity';
  if (/allianz|cover-more/.test(s)) return 'shield_check';
  return (['shield_plus', 'compass', 'activity', 'shield_check'][idx % 4] as TravelInsuranceIconKey);
}

export function normalizeTravelInsuranceProvidersData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelInsuranceProvidersData {
  const raw = asObj(contentJson);
  const rawProviders = asArr<Record<string, unknown>>(
    Array.isArray(raw.providers) ? raw.providers : raw.items
  );

  const providers: InsuranceProviderItem[] =
    rawProviders.length > 0
      ? rawProviders.map((p, idx) => {
          const name = asStr(p.name || p.title);
          const fallback = DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA.providers[idx];
          return {
            name,
            description: asStr(p.description),
            availabilityLabel: asStr(p.availabilityLabel) || 'Availability',
            availabilityValue:
              asStr(p.availabilityValue) ||
              asStr(p.badge) ||
              fallback?.availabilityValue ||
              'Worldwide',
            icon: asTravelInsuranceIcon(p.icon, inferProviderIcon(name, idx)),
          };
        })
      : DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA.providers.map((p) => ({ ...p }));

  return {
    layoutStyle: 'travel_insurance_providers',
    anchorId: asStr(raw.anchorId).replace(/^#/, '') || 'providers',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA.heading,
    lead:
      raw.lead !== undefined
        ? asStr(raw.lead)
        : asStr(subheading) || DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA.lead,
    providers,
  };
}

export function serializeTravelInsuranceProvidersContent(
  existing: Record<string, unknown>,
  data: TravelInsuranceProvidersData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_insurance_providers',
    anchorId: data.anchorId || 'providers',
    heading: data.heading,
    lead: data.lead,
    providers: data.providers,
    items: data.providers.map((p) => ({
      badge: p.availabilityValue,
      title: p.name,
      description: p.description,
      linkLabel: '',
      linkUrl: '',
    })),
  };
}

// ============================================================================
// 6. EMERGENCY RESCUE PROTOCOL TIMELINE (#rescue-protocol)
// ============================================================================

export interface RescueProtocolStepItem {
  stepNumber: string;
  title: string;
  description: string;
}

export interface TravelInsuranceRescueProtocolData {
  layoutStyle: 'travel_insurance_rescue_protocol';
  anchorId: string;
  heading: string;
  lead: string;
  steps: RescueProtocolStepItem[];
}

export const DEFAULT_TRAVEL_INSURANCE_RESCUE_DATA: TravelInsuranceRescueProtocolData = {
  layoutStyle: 'travel_insurance_rescue_protocol',
  anchorId: 'rescue-protocol',
  heading: 'How Helicopter Evacuation Works in Nepal',
  lead: 'Namaste Hiking Trek operates a 24/7 mountain emergency response protocol with Kathmandu helicopter charter operators:',
  steps: [
    {
      stepNumber: '1',
      title: 'Clinical Assessment on Trail',
      description:
        'Your lead guide assesses your vitals (oxygen saturation, pulse rate, neurological responses). If acute mountain sickness (HAPE/HACE) or serious trauma is identified, evacuation is authorized immediately.',
    },
    {
      stepNumber: '2',
      title: 'Operations Dispatch & Insurance Clearance',
      description:
        'Your guide contacts our Kathmandu Operations Desk via satellite communicator or cell network. Our office contacts your insurance company with the medical report to obtain payment guarantees.',
    },
    {
      stepNumber: '3',
      title: 'Helicopter Dispatch & Flight to Kathmandu',
      description:
        "An Airbus H125 (formerly AS350 B3e), the world's most powerful high-altitude rescue helicopter, is dispatched to your mountain landing zone (weather permitting) and flies you to Kathmandu airport.",
    },
    {
      stepNumber: '4',
      title: 'Hospital Admission & Treatment',
      description:
        'An ambulance transfers you directly from the domestic tarmac to CIWEC Hospital or Era International Hospital, where a member of our management team meets you to handle paperwork and ensure your comfort.',
    },
  ],
};

export function normalizeTravelInsuranceRescueData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TravelInsuranceRescueProtocolData {
  const raw = asObj(contentJson);
  const rawSteps = asArr<Record<string, unknown>>(
    Array.isArray(raw.steps) ? raw.steps : raw.items
  );

  const steps: RescueProtocolStepItem[] =
    rawSteps.length > 0
      ? rawSteps.map((s, idx) => ({
          stepNumber:
            asStr(s.stepNumber || s.marker).replace(/^step\s*/i, '').trim() ||
            String(idx + 1),
          title: asStr(s.title),
          description: asStr(s.description),
        }))
      : DEFAULT_TRAVEL_INSURANCE_RESCUE_DATA.steps.map((s) => ({ ...s }));

  return {
    layoutStyle: 'travel_insurance_rescue_protocol',
    anchorId: asStr(raw.anchorId).replace(/^#/, '') || 'rescue-protocol',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_TRAVEL_INSURANCE_RESCUE_DATA.heading,
    lead:
      raw.lead !== undefined
        ? asStr(raw.lead)
        : asStr(subheading) || DEFAULT_TRAVEL_INSURANCE_RESCUE_DATA.lead,
    steps,
  };
}

export function serializeTravelInsuranceRescueContent(
  existing: Record<string, unknown>,
  data: TravelInsuranceRescueProtocolData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_insurance_rescue_protocol',
    anchorId: data.anchorId || 'rescue-protocol',
    heading: data.heading,
    lead: data.lead,
    steps: data.steps.map((s, idx) => ({
      stepNumber: s.stepNumber || String(idx + 1),
      marker: `Step ${s.stepNumber || idx + 1}`,
      title: s.title,
      description: s.description,
    })),
  };
}

// ============================================================================
// 7. INSURANCE FAQS ACCORDION (#faqs)
// ============================================================================

export interface InsuranceFaqItem {
  question: string;
  answer: string;
}

export interface TravelInsuranceFaqsData {
  layoutStyle: 'travel_insurance_faqs';
  anchorId: string;
  heading: string;
  items: InsuranceFaqItem[];
}

export const DEFAULT_TRAVEL_INSURANCE_FAQS_DATA: TravelInsuranceFaqsData = {
  layoutStyle: 'travel_insurance_faqs',
  anchorId: 'faqs',
  heading: 'Insurance FAQs',
  items: [
    {
      question: 'What happens if my insurance does not cover 6,000 meters?',
      answer:
        "If an emergency occurs above your policy's altitude ceiling, your insurance company will refuse payment for the helicopter dispatch ($3,000 to $5,000 USD) and all associated hospital bills. Namaste Hiking Trek strictly reviews and confirms your insurance policy documents during the pre-trek Kathmandu briefing.",
    },
    {
      question: 'Do I need to pay for the helicopter upfront and claim later?',
      answer:
        'If you hold a policy with an approved international provider (such as Global Rescue or World Nomads) that provides direct billing guarantees to local helicopter operators, you do not have to pay out of pocket. For secondary providers without direct billing in Nepal, an upfront credit card hold or deposit may be required before takeoff, which you later claim back with the medical discharge summary.',
    },
    {
      question: 'What documents should I carry on the trail?',
      answer:
        'Carry a printed copy of your insurance certificate (showing your full name, policy number, emergency assistance telephone number, and 6,000m altitude confirmation) in your daypack, and keep a digital screenshot saved offline on your smartphone.',
    },
  ],
};

export function normalizeTravelInsuranceFaqsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): TravelInsuranceFaqsData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items);
  const items: InsuranceFaqItem[] =
    rawItems.length > 0
      ? rawItems.map((it) => ({
          question: asStr(it.question),
          answer: asStr(it.answer),
        }))
      : DEFAULT_TRAVEL_INSURANCE_FAQS_DATA.items.map((it) => ({ ...it }));

  return {
    layoutStyle: 'travel_insurance_faqs',
    anchorId: asStr(raw.anchorId).replace(/^#/, '') || 'faqs',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_TRAVEL_INSURANCE_FAQS_DATA.heading,
    items,
  };
}

export function serializeTravelInsuranceFaqsContent(
  existing: Record<string, unknown>,
  data: TravelInsuranceFaqsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_insurance_faqs',
    anchorId: data.anchorId || 'faqs',
    heading: data.heading,
    items: data.items.map((it) => ({
      question: it.question,
      answer: it.answer,
    })),
  };
}

// ============================================================================
// 8. STICKY SIDEBAR: QUICK NAV, MORE GUIDES & VERIFY POLICY CTA (aside)
// ============================================================================

export interface InsuranceSidebarNavLink {
  label: string;
  href: string;
  icon: TravelInsuranceIconKey;
}

export interface InsuranceSidebarRelatedGuide {
  label: string;
  href: string;
}

export interface TravelInsuranceSidebarData {
  layoutStyle: 'travel_insurance_sidebar';
  title: string;
  navLinks: InsuranceSidebarNavLink[];
  relatedTitle: string;
  relatedGuides: InsuranceSidebarRelatedGuide[];
  verifyCardVisible: boolean;
  verifyTitle: string;
  verifyDescription: string;
  verifyPrimaryLabel: string;
  verifyPrimaryAction: 'inquiry' | 'link';
  verifyPrimaryUrl: string;
  verifyWhatsappLabel: string;
  verifyWhatsappUrl: string;
}

export const DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA: TravelInsuranceSidebarData = {
  layoutStyle: 'travel_insurance_sidebar',
  title: 'Insurance Guide',
  navLinks: [
    { label: 'Mandatory Coverage Items', href: '#coverage', icon: 'check_square' },
    { label: 'Altitude Cover by Trek', href: '#altitude-guide', icon: 'mountain' },
    { label: 'Approved Insurers', href: '#providers', icon: 'shield' },
    { label: 'Emergency Rescue Protocol', href: '#rescue-protocol', icon: 'activity' },
    { label: 'Insurance FAQs', href: '#faqs', icon: 'help_circle' },
  ],
  relatedTitle: 'Explore More Guides',
  relatedGuides: [
    { label: 'Recommended Medical Kit', href: 'recommended-medical-kit' },
    { label: 'Equipment Packing Checklist', href: 'equipment-checklist' },
    { label: 'Nepal Tourist Visa Guide', href: 'nepal-visa' },
  ],
  verifyCardVisible: true,
  verifyTitle: 'Unsure if your policy qualifies?',
  verifyDescription:
    'Send us your policy wording or trek itinerary and our Kathmandu operations desk will confirm coverage before you depart.',
  verifyPrimaryLabel: 'Ask Our Kathmandu Team',
  verifyPrimaryAction: 'inquiry',
  verifyPrimaryUrl: '/contact',
  verifyWhatsappLabel: 'Chat on WhatsApp',
  verifyWhatsappUrl: 'https://wa.me/9779849009919',
};

export function normalizeTravelInsuranceSidebarData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): TravelInsuranceSidebarData {
  const raw = asObj(contentJson);
  const rawLinks = asArr<Record<string, unknown>>(raw.navLinks);
  const rawRelated = asArr<Record<string, unknown>>(raw.relatedGuides);

  const navLinks: InsuranceSidebarNavLink[] =
    rawLinks.length > 0
      ? rawLinks.map((l, idx) => ({
          label: asStr(l.label),
          href: asStr(l.href) || '#',
          icon: asTravelInsuranceIcon(
            l.icon,
            DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.navLinks[idx]?.icon || 'check_square'
          ),
        }))
      : DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.navLinks.map((l) => ({ ...l }));

  const relatedGuides: InsuranceSidebarRelatedGuide[] =
    rawRelated.length > 0
      ? rawRelated.map((g) => ({
          label: asStr(g.label),
          href: asStr(g.href),
        }))
      : DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.relatedGuides.map((g) => ({ ...g }));

  return {
    layoutStyle: 'travel_insurance_sidebar',
    title:
      asStr(raw.title) ||
      asStr(heading) ||
      DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.title,
    navLinks,
    relatedTitle:
      asStr(raw.relatedTitle) ||
      DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.relatedTitle,
    relatedGuides,
    verifyCardVisible: asBool(raw.verifyCardVisible, true),
    verifyTitle:
      asStr(raw.verifyTitle) || DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.verifyTitle,
    verifyDescription:
      asStr(raw.verifyDescription) ||
      DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.verifyDescription,
    verifyPrimaryLabel:
      asStr(raw.verifyPrimaryLabel) ||
      DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.verifyPrimaryLabel,
    verifyPrimaryAction:
      asStr(raw.verifyPrimaryAction) === 'link' ? 'link' : 'inquiry',
    verifyPrimaryUrl:
      asStr(raw.verifyPrimaryUrl) ||
      DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.verifyPrimaryUrl,
    verifyWhatsappLabel:
      asStr(raw.verifyWhatsappLabel) ||
      DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.verifyWhatsappLabel,
    verifyWhatsappUrl:
      asStr(raw.verifyWhatsappUrl) ||
      DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.verifyWhatsappUrl,
  };
}

export function serializeTravelInsuranceSidebarContent(
  existing: Record<string, unknown>,
  data: TravelInsuranceSidebarData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'travel_insurance_sidebar',
    title: data.title,
    navLinks: data.navLinks,
    relatedTitle: data.relatedTitle,
    relatedGuides: data.relatedGuides,
    verifyCardVisible: data.verifyCardVisible,
    verifyTitle: data.verifyTitle,
    verifyDescription: data.verifyDescription,
    verifyPrimaryLabel: data.verifyPrimaryLabel,
    verifyPrimaryAction: data.verifyPrimaryAction,
    verifyPrimaryUrl: data.verifyPrimaryUrl,
    verifyWhatsappLabel: data.verifyWhatsappLabel,
    verifyWhatsappUrl: data.verifyWhatsappUrl,
    items: data.navLinks.map((l) => ({
      badge: l.href,
      title: l.label,
      description: '',
      linkLabel: l.label,
      linkUrl: l.href,
    })),
  };
}

// ============================================================================
// FULL STARTER LAYOUT BUILDER FOR /travel-insurance
// ============================================================================

export function buildTravelInsuranceStarterSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_TRAVEL_INSURANCE_HERO_DATA.title,
      subheading: DEFAULT_TRAVEL_INSURANCE_HERO_DATA.description,
      contentJson: serializeTravelInsuranceHeroContent(
        {},
        DEFAULT_TRAVEL_INSURANCE_HERO_DATA
      ),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'altitude_clause_callout',
      blockType: 'text_block',
      heading: DEFAULT_TRAVEL_INSURANCE_CALLOUT_DATA.title,
      subheading: null,
      contentJson: serializeTravelInsuranceCalloutContent(
        {},
        DEFAULT_TRAVEL_INSURANCE_CALLOUT_DATA
      ),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'coverage',
      blockType: 'feature_grid',
      heading: DEFAULT_TRAVEL_INSURANCE_COVERAGE_DATA.heading,
      subheading: DEFAULT_TRAVEL_INSURANCE_COVERAGE_DATA.lead,
      contentJson: serializeTravelInsuranceCoverageContent(
        {},
        DEFAULT_TRAVEL_INSURANCE_COVERAGE_DATA
      ),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'altitude_guide',
      blockType: 'comparison_table',
      heading: DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA.heading,
      subheading: DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA.lead,
      contentJson: serializeTravelInsuranceAltitudeContent(
        {},
        DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA
      ),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'providers',
      blockType: 'feature_grid',
      heading: DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA.heading,
      subheading: DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA.lead,
      contentJson: serializeTravelInsuranceProvidersContent(
        {},
        DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA
      ),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'rescue_protocol',
      blockType: 'timeline_steps',
      heading: DEFAULT_TRAVEL_INSURANCE_RESCUE_DATA.heading,
      subheading: DEFAULT_TRAVEL_INSURANCE_RESCUE_DATA.lead,
      contentJson: serializeTravelInsuranceRescueContent(
        {},
        DEFAULT_TRAVEL_INSURANCE_RESCUE_DATA
      ),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'faqs',
      blockType: 'faq_list',
      heading: DEFAULT_TRAVEL_INSURANCE_FAQS_DATA.heading,
      subheading: null,
      contentJson: serializeTravelInsuranceFaqsContent(
        {},
        DEFAULT_TRAVEL_INSURANCE_FAQS_DATA
      ),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'sidebar_nav',
      blockType: 'feature_grid',
      heading: DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.title,
      subheading: `${DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.navLinks.length} anchor links • ${DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA.relatedGuides.length} related guides • Verify CTA`,
      contentJson: serializeTravelInsuranceSidebarContent(
        {},
        DEFAULT_TRAVEL_INSURANCE_SIDEBAR_DATA
      ),
      sortOrder: 7,
      isVisible: true,
    },
  ];
}
