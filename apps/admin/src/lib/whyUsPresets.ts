/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 11 sections of the Namaste Hiking Trek Why Us page (why-us.html).
 */

export type WhyUsSectionKind =
  | 'why_us_hero_showcase'
  | 'why_us_founder_message'
  | 'why_us_comparison_matrix'
  | 'why_us_twelve_pillars'
  | 'why_us_safety_system'
  | 'why_us_porter_charter'
  | 'why_us_gear_pack'
  | 'why_us_mountain_leaders'
  | 'why_us_reviews_hub'
  | 'why_us_certifications_hub'
  | 'why_us_faq_showcase';

export const WHY_US_SECTION_LABELS: Record<WhyUsSectionKind, string> = {
  why_us_hero_showcase: 'Why Us Hero & 5 Metrics',
  why_us_founder_message: "Founder's Editorial Message",
  why_us_comparison_matrix: 'Comparison Matrix Table',
  why_us_twelve_pillars: '12 Himalayan Pillars Grid',
  why_us_safety_system: 'Namaste 360° Safety System',
  why_us_porter_charter: 'Ethical Porter Charter',
  why_us_gear_pack: '4-Season Expedition Gear',
  why_us_mountain_leaders: 'Mountain Leaders Spotlight',
  why_us_reviews_hub: 'Interactive Reviews Hub',
  why_us_certifications_hub: 'Certifications & Bonded Security',
  why_us_faq_showcase: 'Why Us FAQ Accordion',
};

export type WhyUsTone = 'emerald' | 'alpine';

export type WhyUsIconKey =
  | 'award'
  | 'mountain'
  | 'scale'
  | 'shield_check'
  | 'calendar_check'
  | 'compass'
  | 'map_pin'
  | 'activity'
  | 'graduation_cap'
  | 'shield'
  | 'credit_card'
  | 'life_buoy'
  | 'shopping_bag'
  | 'droplet'
  | 'plane'
  | 'heart'
  | 'trending_up'
  | 'clipboard_check'
  | 'helicopter'
  | 'shirt'
  | 'bed'
  | 'briefcase'
  | 'gift'
  | 'globe'
  | 'cloud'
  | 'users'
  | 'volume_x'
  | 'package';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveWhyUsPreviewUrl(src: string): string {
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

function asTone(val: unknown, fallback: WhyUsTone = 'emerald'): WhyUsTone {
  return val === 'alpine' || val === 'emerald' ? val : fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 11 dedicated Why Us Studio editors (used by WebsitePageStudio and PageSectionBuilder).
 */
export function resolveWhyUsSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): WhyUsSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in WHY_US_SECTION_LABELS) {
    return explicitStyle as WhyUsSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'why-us' && slug !== 'why_us') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('hero')) {
    return 'why_us_hero_showcase';
  }
  if (
    key === 'founder-message' ||
    key === 'founder_message' ||
    /founder'?s?\s*message|lal gurung/i.test(h)
  ) {
    return 'why_us_founder_message';
  }
  if (
    key === 'comparison' ||
    key === 'comparison-matrix' ||
    sec.blockType === 'comparison_table' ||
    /how we compare|comparison/i.test(h)
  ) {
    return 'why_us_comparison_matrix';
  }
  if (key === 'pillars' || /12 reasons|himalayan pillars/i.test(h)) {
    return 'why_us_twelve_pillars';
  }
  if (
    key === 'safety-care' ||
    key === 'safety_care' ||
    sec.blockType === 'timeline_steps' ||
    /namaste 360|daily safety/i.test(h)
  ) {
    return 'why_us_safety_system';
  }
  if (
    key === 'porter-charter' ||
    key === 'porter_charter' ||
    /porter welfare|porter charter/i.test(h)
  ) {
    return 'why_us_porter_charter';
  }
  if (
    key === 'gear-kit' ||
    key === 'gear_kit' ||
    /4-season|expedition gear|gear pack/i.test(h)
  ) {
    return 'why_us_gear_pack';
  }
  if (
    key === 'our-guides' ||
    key === 'our_guides' ||
    sec.blockType === 'team_list' ||
    /mountain leaders|senior mountain guides/i.test(h)
  ) {
    return 'why_us_mountain_leaders';
  }
  if (
    key === 'reviews' ||
    sec.blockType === 'testimonial_showcase' ||
    /what real trekkers say|tripadvisor & google/i.test(h)
  ) {
    return 'why_us_reviews_hub';
  }
  if (
    key === 'legal-bonded' ||
    key === 'legal_bonded' ||
    sec.blockType === 'document_gallery' ||
    /certifications & bonded|government-authorized/i.test(h)
  ) {
    return 'why_us_certifications_hub';
  }
  if (sec.blockType === 'faq_list' || key === 'faq' || /frequently asked questions/i.test(h)) {
    return 'why_us_faq_showcase';
  }

  return null;
}

// ============================================================================
// 1. HERO SECTION (section.why-hero)
// ============================================================================

export interface WhyUsHeroMetric {
  icon: WhyUsIconKey;
  value: string;
  label: string;
  highlight: boolean;
}

export interface WhyUsHeroData {
  layoutStyle: 'why_us_hero_showcase';
  titleLead: string;
  titleAccent: string;
  leadText: string;
  backgroundImage: string;
  metrics: WhyUsHeroMetric[];
}

export const DEFAULT_WHY_US_HERO_DATA: WhyUsHeroData = {
  layoutStyle: 'why_us_hero_showcase',
  titleLead: 'Why Namaste Hiking Trek?',
  titleAccent: 'Direct Local Expertise in the Himalayas',
  leadText:
    'Led from Kathmandu by founder Lal Gurung and our permanent team of licensed mountain guides, we combine 20+ years of trail leadership, strict high-altitude medical monitoring, and fair porter welfare on every departure.',
  backgroundImage: 'images/hero-himalayas.jpg',
  metrics: [
    { icon: 'award', value: '2024 & 2025', label: 'TripAdvisor Best of Best', highlight: true },
    { icon: 'mountain', value: '20+ Years', label: 'Founder Trail Experience', highlight: false },
    { icon: 'scale', value: '20–22 kg', label: 'Strict Porter Load Cap', highlight: true },
    { icon: 'shield_check', value: '100%', label: 'Guaranteed Departures', highlight: false },
    { icon: 'calendar_check', value: '10% Only', label: 'Flexible Booking Deposit', highlight: true },
  ],
};

export function normalizeWhyUsHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsHeroData {
  const raw = asObj(contentJson);
  const rawMetrics = asArr<Record<string, unknown>>(raw.metrics)
    .map((m, idx) => ({
      icon: (asStr(m.icon) || DEFAULT_WHY_US_HERO_DATA.metrics[idx % 5].icon) as WhyUsIconKey,
      value: asStr(m.value),
      label: asStr(m.label),
      highlight: asBool(m.highlight, idx % 2 === 0),
    }))
    .filter((m) => m.value || m.label);

  const fallbackHeading = asStr(heading).trim();
  const titleLead =
    asStr(raw.titleLead) ||
    (fallbackHeading.includes('?')
      ? `${fallbackHeading.split('?')[0]}?`
      : DEFAULT_WHY_US_HERO_DATA.titleLead);
  const titleAccent =
    asStr(raw.titleAccent) ||
    (fallbackHeading.includes('?') && fallbackHeading.split('?')[1]?.trim()
      ? fallbackHeading.split('?')[1].trim()
      : DEFAULT_WHY_US_HERO_DATA.titleAccent);

  return {
    layoutStyle: 'why_us_hero_showcase',
    titleLead,
    titleAccent,
    leadText: asStr(raw.leadText) || asStr(subheading) || DEFAULT_WHY_US_HERO_DATA.leadText,
    backgroundImage:
      asStr(raw.backgroundImage) ||
      asStr(raw.imageUrl) ||
      DEFAULT_WHY_US_HERO_DATA.backgroundImage,
    metrics:
      rawMetrics.length > 0
        ? rawMetrics
        : DEFAULT_WHY_US_HERO_DATA.metrics.map((m) => ({ ...m })),
  };
}

export function serializeWhyUsHeroContent(
  existing: Record<string, unknown>,
  data: WhyUsHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_hero_showcase',
    heroStyle: 'why_us_hero_showcase',
    titleLead: data.titleLead,
    titleAccent: data.titleAccent,
    leadText: data.leadText,
    backgroundImage: data.backgroundImage,
    imageUrl: data.backgroundImage,
    metrics: data.metrics,
  };
}

// ============================================================================
// 2. FOUNDER'S MESSAGE EDITORIAL BOX (.founder-message-box)
// ============================================================================

export interface WhyUsFounderMetaItem {
  icon: WhyUsIconKey;
  label: string;
}

export interface WhyUsFounderMessageData {
  layoutStyle: 'why_us_founder_message';
  photoUrl: string;
  photoAlt: string;
  quote: string;
  founderName: string;
  metaItems: WhyUsFounderMetaItem[];
}

export const DEFAULT_WHY_US_FOUNDER_DATA: WhyUsFounderMessageData = {
  layoutStyle: 'why_us_founder_message',
  photoUrl: 'team images/lal-gurunng.avif',
  photoAlt: 'Lal Gurung - Founder of Namaste Hiking Trek',
  quote:
    '"Trekking in Nepal has grown crowded with middleman platforms and budget brokers who cut corners on high-altitude medical checks, rush acclimatization, and overload porters. We built Namaste Hiking Trek on a clear promise: treat every guest as family, protect every porter with fair limits and proper gear, and run every high-altitude itinerary with disciplined safety."',
  founderName: 'Lal Gurung',
  metaItems: [
    { icon: 'compass', label: 'Founder & Head of Trekking Operations' },
    { icon: 'map_pin', label: 'Dhading Native' },
    { icon: 'mountain', label: '20+ Years Himalayan Guiding' },
  ],
};

export function normalizeWhyUsFounderData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsFounderMessageData {
  const raw = asObj(contentJson);
  const rawMeta = asArr<Record<string, unknown>>(raw.metaItems)
    .map((m, idx) => ({
      icon: (asStr(m.icon) || DEFAULT_WHY_US_FOUNDER_DATA.metaItems[idx % 3].icon) as WhyUsIconKey,
      label: asStr(m.label),
    }))
    .filter((m) => m.label);

  return {
    layoutStyle: 'why_us_founder_message',
    photoUrl:
      asStr(raw.photoUrl) || asStr(raw.imageUrl) || DEFAULT_WHY_US_FOUNDER_DATA.photoUrl,
    photoAlt: asStr(raw.photoAlt) || DEFAULT_WHY_US_FOUNDER_DATA.photoAlt,
    quote:
      asStr(raw.quote) ||
      asStr(raw.body) ||
      asStr(subheading) ||
      DEFAULT_WHY_US_FOUNDER_DATA.quote,
    founderName:
      asStr(raw.founderName) ||
      (heading && !/founder/i.test(heading) ? heading : DEFAULT_WHY_US_FOUNDER_DATA.founderName),
    metaItems:
      rawMeta.length > 0
        ? rawMeta
        : DEFAULT_WHY_US_FOUNDER_DATA.metaItems.map((m) => ({ ...m })),
  };
}

export function serializeWhyUsFounderContent(
  existing: Record<string, unknown>,
  data: WhyUsFounderMessageData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_founder_message',
    photoUrl: data.photoUrl,
    photoAlt: data.photoAlt,
    quote: data.quote,
    body: data.quote,
    founderName: data.founderName,
    metaItems: data.metaItems,
  };
}

// ============================================================================
// 3. HEAD-TO-HEAD COMPARISON MATRIX (#comparison)
// ============================================================================

export type ComparisonStatus = 'yes' | 'warn' | 'no';

export interface WhyUsComparisonRow {
  icon: WhyUsIconKey;
  factor: string;
  overseasStatus: ComparisonStatus;
  overseasText: string;
  budgetStatus: ComparisonStatus;
  budgetText: string;
  brandStatus: ComparisonStatus;
  brandText: string;
}

export interface WhyUsComparisonData {
  layoutStyle: 'why_us_comparison_matrix';
  heading: string;
  subheading: string;
  columns: [string, string, string, string];
  rows: WhyUsComparisonRow[];
}

export const DEFAULT_WHY_US_COMPARISON_DATA: WhyUsComparisonData = {
  layoutStyle: 'why_us_comparison_matrix',
  heading: 'How We Compare Across Nepal',
  subheading:
    'Not all trekking agencies operate the same way. See how booking directly with Namaste Hiking Trek compares with overseas travel brokers and low-cost budget operators.',
  columns: [
    'Key Decision Factor',
    'Overseas Booking Agencies (US / UK / AUS)',
    'Low-Cost Budget Operators',
    'Namaste Hiking Trek',
  ],
  rows: [
    {
      icon: 'map_pin',
      factor: 'Direct Local Operator',
      overseasStatus: 'no',
      overseasText: 'No. Adds 30–40% markup and subcontracts to third parties.',
      budgetStatus: 'warn',
      budgetText: 'Local broker; cuts corners on food, lodges & guides.',
      brandStatus: 'yes',
      brandText: '100% Direct Kathmandu Operator. Zero middleman markups.',
    },
    {
      icon: 'compass',
      factor: 'Founder Leadership',
      overseasStatus: 'no',
      overseasText: 'Overseas sales team with no daily presence on Nepal trails.',
      budgetStatus: 'no',
      budgetText: 'Office manager with limited high-altitude technical knowledge.',
      brandStatus: 'yes',
      brandText:
        'Founder Lal Gurung (20+ yrs on trail, Mera Peak summit) directs operations daily.',
    },
    {
      icon: 'activity',
      factor: 'High-Altitude Safety',
      overseasStatus: 'warn',
      overseasText: 'Distant emergency protocols; slower ground escalation.',
      budgetStatus: 'no',
      budgetText: 'Often carries no pulse oximeter or high-altitude first-aid kit.',
      brandStatus: 'yes',
      brandText: 'Twice-daily SpO2 logs, NMA rescue certified, 24/7 direct heli dispatch.',
    },
    {
      icon: 'scale',
      factor: 'Ethical Porter Welfare',
      overseasStatus: 'warn',
      overseasText: 'Unmonitored subcontractor standards; loads often exceed 30 kg.',
      budgetStatus: 'no',
      budgetText: 'Overloads porters (30–35 kg) to reduce staff costs.',
      brandStatus: 'yes',
      brandText:
        'Strict 20–22 kg Cap (10–11 kg per client). Full 4-season gear & insurance.',
    },
    {
      icon: 'award',
      factor: 'TripAdvisor Standing',
      overseasStatus: 'warn',
      overseasText: 'Mixed reviews averaged across unrelated global destinations.',
      budgetStatus: 'warn',
      budgetText: 'Inconsistent feedback or short operational track record.',
      brandStatus: 'yes',
      brandText: 'TripAdvisor Best of the Best 2024 & 2025 (Top 1% Worldwide).',
    },
    {
      icon: 'package',
      factor: 'Complimentary Gear Loan',
      overseasStatus: 'no',
      overseasText: 'Daily rental charges ($5–$10/day for jackets and bags).',
      budgetStatus: 'no',
      budgetText: 'Worn-out gear or none provided.',
      brandStatus: 'yes',
      brandText:
        'Free 800-fill down jacket, -15°C bag, 70L duffel & microspikes ($350+ value).',
    },
    {
      icon: 'droplet',
      factor: 'Hydration & Plastic Waste',
      overseasStatus: 'no',
      overseasText: 'Trekkers buy bottled water ($100–$200 extra on trail).',
      budgetStatus: 'no',
      budgetText: 'Reliance on single-use plastic bottles along trails.',
      brandStatus: 'yes',
      brandText:
        'Complimentary Katadyn micro-filtration & purification. Zero plastic waste.',
    },
    {
      icon: 'volume_x',
      factor: 'Trail Soundscape Ethics',
      overseasStatus: 'no',
      overseasText: 'No policy on trail noise or wildlife disturbance.',
      budgetStatus: 'no',
      budgetText: 'Allows disruptive Bluetooth speakers on quiet paths.',
      brandStatus: 'yes',
      brandText: 'Strict Silent Trail Policy. No loud speakers to preserve mountain quiet.',
    },
    {
      icon: 'credit_card',
      factor: 'Booking Deposit',
      overseasStatus: 'no',
      overseasText: '25% to 50% non-refundable upfront deposit.',
      budgetStatus: 'warn',
      budgetText: 'Unsecured cash or wire transfers with strict forfeit terms.',
      brandStatus: 'yes',
      brandText:
        'Only 10% flexible deposit. Balance in Kathmandu. Free 30-day rescheduling.',
    },
    {
      icon: 'calendar_check',
      factor: 'Departure Guarantee',
      overseasStatus: 'no',
      overseasText: 'Cancels or merges groups if minimum quotas are missed.',
      budgetStatus: 'no',
      budgetText: 'Cancels solo travelers last-minute without compensation.',
      brandStatus: 'yes',
      brandText: '100% Guaranteed Departures. Never cancelled due to group size.',
    },
  ],
};

function asCompStatus(val: unknown, fallback: ComparisonStatus): ComparisonStatus {
  return val === 'yes' || val === 'warn' || val === 'no' ? val : fallback;
}

export function normalizeWhyUsComparisonData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsComparisonData {
  const raw = asObj(contentJson);
  const rawCols = Array.isArray(raw.columns)
    ? raw.columns.map((c) => asStr(c).trim()).filter(Boolean)
    : [];
  const columns: [string, string, string, string] = [
    rawCols[0] || DEFAULT_WHY_US_COMPARISON_DATA.columns[0],
    rawCols[1] || DEFAULT_WHY_US_COMPARISON_DATA.columns[1],
    rawCols[2] || DEFAULT_WHY_US_COMPARISON_DATA.columns[2],
    rawCols[3] || DEFAULT_WHY_US_COMPARISON_DATA.columns[3],
  ];

  let rows: WhyUsComparisonRow[] = [];
  if (Array.isArray(raw.comparisonRows) && raw.comparisonRows.length > 0) {
    rows = raw.comparisonRows.map((r, idx) => {
      const obj = asObj(r);
      const def =
        DEFAULT_WHY_US_COMPARISON_DATA.rows[idx % DEFAULT_WHY_US_COMPARISON_DATA.rows.length];
      return {
        icon: (asStr(obj.icon) || def.icon) as WhyUsIconKey,
        factor: asStr(obj.factor),
        overseasStatus: asCompStatus(obj.overseasStatus, 'no'),
        overseasText: asStr(obj.overseasText),
        budgetStatus: asCompStatus(obj.budgetStatus, 'no'),
        budgetText: asStr(obj.budgetText),
        brandStatus: asCompStatus(obj.brandStatus, 'yes'),
        brandText: asStr(obj.brandText),
      };
    });
  } else if (Array.isArray(raw.rows) && raw.rows.length > 0) {
    rows = raw.rows
      .map((r, idx) => {
        const arr = Array.isArray(r) ? r.map((x) => asStr(x)) : [];
        const def =
          DEFAULT_WHY_US_COMPARISON_DATA.rows[idx % DEFAULT_WHY_US_COMPARISON_DATA.rows.length];
        if (!arr[0] && !arr[3]) return null;
        return {
          icon: def.icon,
          factor: arr[0] || def.factor,
          overseasStatus: def.overseasStatus,
          overseasText: arr[1] || '',
          budgetStatus: def.budgetStatus,
          budgetText: arr[2] || '',
          brandStatus: 'yes' as ComparisonStatus,
          brandText: arr[3] || '',
        };
      })
      .filter((r): r is WhyUsComparisonRow => Boolean(r));
  }

  return {
    layoutStyle: 'why_us_comparison_matrix',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_WHY_US_COMPARISON_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_WHY_US_COMPARISON_DATA.subheading,
    columns,
    rows:
      rows.length > 0 ? rows : DEFAULT_WHY_US_COMPARISON_DATA.rows.map((r) => ({ ...r })),
  };
}

export function serializeWhyUsComparisonContent(
  existing: Record<string, unknown>,
  data: WhyUsComparisonData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_comparison_matrix',
    heading: data.heading,
    subheading: data.subheading,
    columns: data.columns,
    comparisonRows: data.rows,
    rows: data.rows.map((r) => [r.factor, r.overseasText, r.budgetText, r.brandText]),
  };
}

// ============================================================================
// 4. THE 12 HIMALAYAN PILLARS (#pillars)
// ============================================================================

export interface WhyUsPillarCard {
  icon: WhyUsIconKey;
  tone: WhyUsTone;
  title: string;
  description: string;
  bullets: string[];
}

export interface WhyUsTwelvePillarsData {
  layoutStyle: 'why_us_twelve_pillars';
  heading: string;
  subheading: string;
  pillars: WhyUsPillarCard[];
}

export const DEFAULT_WHY_US_PILLARS_DATA: WhyUsTwelvePillarsData = {
  layoutStyle: 'why_us_twelve_pillars',
  heading: '12 Reasons Trekkers Choose Namaste Hiking Trek',
  subheading:
    'Every part of how we operate is built around safe high-altitude leadership, ethical crew standards, and transparent trip planning.',
  pillars: [
    {
      icon: 'mountain',
      tone: 'emerald',
      title: 'Founder-Led Alpine Pedigree',
      description:
        'Founded and directed by Lal Gurung, a native of Dhading who spent over 20 years guiding across the Himalayas. Having summited Mera Peak and led 100+ Everest, 80+ Annapurna, and 70+ Manaslu expeditions, Lal personally oversees every itinerary and mentors our guides.',
      bullets: [
        'Hands-on trail leadership rather than remote corporate management.',
        'Continuous route scouting and safety inspections.',
      ],
    },
    {
      icon: 'award',
      tone: 'alpine',
      title: 'TripAdvisor Best of the Best',
      description:
        "Awarded TripAdvisor's Travelers' Choice Best of the Best in 2024 and 2025, placing Namaste Hiking Trek among the top 1% of travel listings worldwide across 8 million companies.",
      bullets: [
        "5 consecutive years of TripAdvisor Travelers' Choice honors.",
        '5.0-star rating across Google, TripAdvisor, and Trustpilot.',
      ],
    },
    {
      icon: 'activity',
      tone: 'emerald',
      title: 'Namaste 360° Clinical Safety',
      description:
        'High-altitude safety relies on disciplined monitoring, not guesswork. Our guides record your blood oxygen saturation (SpO2) and pulse twice daily, apply the Lake Louise AMS scorecard, and carry wilderness medical kits.',
      bullets: [
        'Twice-daily pulse oximetry logs in personal health charts.',
        'Direct 24/7 Kathmandu helicopter rescue standby.',
      ],
    },
    {
      icon: 'graduation_cap',
      tone: 'alpine',
      title: 'University-Degreed Guides',
      description:
        "Our permanent team includes mountain leaders holding Bachelor's Degrees in Tourism, Humanities, and Management (such as Bhagawan Kumal, 22 yrs exp, and David Gurung), fluent in English, Nepali, Hindi, and Korean.",
      bullets: [
        'Permanent staff guides rather than unvetted casual freelancers.',
        'NATHM licensed, wilderness first aid, and rescue certified.',
      ],
    },
    {
      icon: 'shield',
      tone: 'emerald',
      title: 'Ethical Porter Charter (20–22 kg)',
      description:
        'While many operators allow porters to haul 25 to 30 kg, Namaste Hiking Trek strictly caps loads at 20–22 kg maximum. We provide full 4-season alpine jackets, boots, sunglasses, fair wages, and full emergency medical insurance.',
      bullets: [
        'Strict weight cap (10–11 kg per client bag split between two).',
        'Porter-to-Guide sponsorship career ladder.',
      ],
    },
    {
      icon: 'calendar_check',
      tone: 'alpine',
      title: '100% Guaranteed Departures',
      description:
        'Once your deposit is confirmed, your trek is guaranteed to run. We never cancel departures due to minimum group quotas. Solo travelers receive a dedicated private guide and porter at locked rates without surprise surcharges.',
      bullets: [
        'Confirmed holiday dates stay locked in.',
        'Zero risk of last-minute group cancellations.',
      ],
    },
    {
      icon: 'credit_card',
      tone: 'emerald',
      title: 'Low 10% Flexible Deposit',
      description:
        'Lock in your permits, domestic flights, and guide reservation with a 10% advance deposit. Settle the remaining 90% balance upon arrival in Kathmandu, with free date rescheduling up to 30 days before departure.',
      bullets: [
        'Pay the remaining balance in Kathmandu by card, cash, or wire.',
        'Clear refund and rebooking policy in writing.',
      ],
    },
    {
      icon: 'life_buoy',
      tone: 'alpine',
      title: '100% Direct Local Operator',
      description:
        'No foreign booking agencies taking 30%–40% broker markups. You communicate directly with the Nepali team that secures your permits, arranges your teahouse rooms, and guides you on the trail.',
      bullets: [
        'Direct value passed to you and fair wages paid to staff.',
        'Transparent group tier pricing published openly.',
      ],
    },
    {
      icon: 'shopping_bag',
      tone: 'emerald',
      title: 'Free 4-Season Expedition Gear',
      description:
        'Save $350+ on rental shops. We loan a complimentary high-altitude gear kit: 800-fill goose down jacket, -15°C to -20°C sleeping bag, 70L waterproof duffel, and microspikes, plus a keepsake shirt, sun cap, and route map.',
      bullets: [
        'Cleaned, sanitized, and inspected before every trek.',
        'Travel lighter without packing bulky winter bags on flights.',
      ],
    },
    {
      icon: 'droplet',
      tone: 'alpine',
      title: 'Pure Hydration & Silent Trails',
      description:
        'We supply Katadyn and Sawyer micro-filtration on all trails, saving you $100–$200 in bottled water while keeping 40+ plastic bottles per trekker out of the mountains. Our Silent Trail Policy bans loud Bluetooth speakers.',
      bullets: [
        'Safe, purified drinking water without single-use plastics.',
        'Respect for monastery routes, wildlife, and trail tranquility.',
      ],
    },
    {
      icon: 'plane',
      tone: 'emerald',
      title: 'Flight & Weather Command Desk',
      description:
        'Mountain weather shifts quickly. We book priority early-morning Lukla flights months ahead, coordinate private AC vehicle transfers via Ramechhap during peak-season diversions, and maintain helicopter charter standby.',
      bullets: [
        'Continuous Lukla and Jomsom runway weather tracking.',
        'Immediate contingency rerouting to protect your trek days.',
      ],
    },
    {
      icon: 'heart',
      tone: 'alpine',
      title: 'Direct Dhading Community Care',
      description:
        'Tourism should strengthen the communities that host every trek. Ten percent of our net profits fund the Dhading & Remote Trail Heritage Fund, providing winter coats, school supplies, and clean water filtration to village schools.',
      bullets: [
        '100% local sourcing from family-run mountain teahouses.',
        'Direct grassroots outreach across Dhading and Ruby Valley.',
      ],
    },
  ],
};

export function normalizeWhyUsPillarsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsTwelvePillarsData {
  const raw = asObj(contentJson);
  const src =
    Array.isArray(raw.pillars) && raw.pillars.length > 0
      ? raw.pillars
      : Array.isArray(raw.items) && raw.items.length > 0
        ? raw.items
        : [];
  const pillars: WhyUsPillarCard[] = src
    .map((p, idx) => {
      const obj = asObj(p);
      const def = DEFAULT_WHY_US_PILLARS_DATA.pillars[idx % DEFAULT_WHY_US_PILLARS_DATA.pillars.length];
      const bullets = Array.isArray(obj.bullets)
        ? obj.bullets.map((b) => asStr(b).trim()).filter(Boolean)
        : [];
      return {
        icon: (asStr(obj.icon) || def.icon) as WhyUsIconKey,
        tone: asTone(obj.tone, idx % 2 === 0 ? 'emerald' : 'alpine'),
        title: asStr(obj.title),
        description: asStr(obj.description),
        bullets,
      };
    })
    .filter((p) => p.title || p.description);

  return {
    layoutStyle: 'why_us_twelve_pillars',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_WHY_US_PILLARS_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_WHY_US_PILLARS_DATA.subheading,
    pillars:
      pillars.length > 0
        ? pillars
        : DEFAULT_WHY_US_PILLARS_DATA.pillars.map((p) => ({
            ...p,
            bullets: [...p.bullets],
          })),
  };
}

export function serializeWhyUsPillarsContent(
  existing: Record<string, unknown>,
  data: WhyUsTwelvePillarsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_twelve_pillars',
    heading: data.heading,
    subheading: data.subheading,
    pillars: data.pillars,
    items: data.pillars.map((p) => ({
      title: p.title,
      description: p.description,
      bullets: p.bullets,
    })),
  };
}

// ============================================================================
// 5. DEEP-DIVE 1: "NAMASTE 360°" DAILY SAFETY SYSTEM (#safety-care)
// ============================================================================

export interface WhyUsSafetyStep {
  icon: WhyUsIconKey;
  tone: WhyUsTone;
  timeLabel: string;
  title: string;
  description: string;
}

export interface WhyUsSafetySystemData {
  layoutStyle: 'why_us_safety_system';
  heading: string;
  subheading: string;
  steps: WhyUsSafetyStep[];
  calloutIcon: WhyUsIconKey;
  calloutTitle: string;
  calloutDescription: string;
}

export const DEFAULT_WHY_US_SAFETY_DATA: WhyUsSafetySystemData = {
  layoutStyle: 'why_us_safety_system',
  heading: 'The "Namaste 360°" Daily Safety System',
  subheading:
    'We actively track key physiological indicators throughout every trek day rather than leaving altitude health to chance.',
  steps: [
    {
      icon: 'activity',
      tone: 'emerald',
      timeLabel: '07:00 AM • Morning',
      title: 'Vitals & SpO2 Check',
      description:
        'Your lead guide uses a calibrated digital pulse oximeter to check your blood oxygen saturation (SpO2) and resting pulse rate, logging readings in your health chart to monitor overnight acclimatization.',
    },
    {
      icon: 'trending_up',
      tone: 'alpine',
      timeLabel: 'During Trek • Pacing',
      title: 'Controlled Ascent Pacing',
      description:
        'We maintain a steady "Bistari, Bistari" (slowly, slowly) pace, capping sleeping elevation gains to safe physiological limits and scheduling acclimatization days in Namche Bazaar and Dingboche.',
    },
    {
      icon: 'droplet',
      tone: 'emerald',
      timeLabel: 'Midday • Nutrition',
      title: 'Kitchen & Water Audit',
      description:
        'Guides inspect teahouse kitchens for food hygiene and ensure meals are cooked fresh to order. Purified or Katadyn micro-filtered drinking water supports 3–4 liters of daily hydration.',
    },
    {
      icon: 'clipboard_check',
      tone: 'alpine',
      timeLabel: '07:00 PM • Evening',
      title: 'Lake Louise Scorecard',
      description:
        'A second oximetry check is completed before bed alongside a Lake Louise AMS symptom check (headache, nausea, fatigue). Kathmandu operations receives nightly updates via satellite or cellular link.',
    },
  ],
  calloutIcon: 'helicopter',
  calloutTitle: 'Zero-Delay Emergency Airborne Rescue Protocol',
  calloutDescription:
    "In the unlikely event of severe altitude illness or injury, our Kathmandu headquarters maintains direct dispatch lines with Nepal's helicopter operators so evacuations start immediately without insurance paperwork delays.",
};

export function normalizeWhyUsSafetyData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsSafetySystemData {
  const raw = asObj(contentJson);
  const rawSteps = asArr<Record<string, unknown>>(raw.steps)
    .map((s, idx) => {
      const def = DEFAULT_WHY_US_SAFETY_DATA.steps[idx % DEFAULT_WHY_US_SAFETY_DATA.steps.length];
      return {
        icon: (asStr(s.icon) || def.icon) as WhyUsIconKey,
        tone: asTone(s.tone, idx % 2 === 0 ? 'emerald' : 'alpine'),
        timeLabel: asStr(s.timeLabel) || asStr(s.marker) || def.timeLabel,
        title: asStr(s.title),
        description: asStr(s.description),
      };
    })
    .filter((s) => s.title || s.description);

  return {
    layoutStyle: 'why_us_safety_system',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_WHY_US_SAFETY_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_WHY_US_SAFETY_DATA.subheading,
    steps:
      rawSteps.length > 0
        ? rawSteps
        : DEFAULT_WHY_US_SAFETY_DATA.steps.map((s) => ({ ...s })),
    calloutIcon: (asStr(raw.calloutIcon) || DEFAULT_WHY_US_SAFETY_DATA.calloutIcon) as WhyUsIconKey,
    calloutTitle: asStr(raw.calloutTitle) || DEFAULT_WHY_US_SAFETY_DATA.calloutTitle,
    calloutDescription:
      asStr(raw.calloutDescription) || DEFAULT_WHY_US_SAFETY_DATA.calloutDescription,
  };
}

export function serializeWhyUsSafetyContent(
  existing: Record<string, unknown>,
  data: WhyUsSafetySystemData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_safety_system',
    heading: data.heading,
    subheading: data.subheading,
    steps: data.steps.map((s) => ({
      icon: s.icon,
      tone: s.tone,
      timeLabel: s.timeLabel,
      marker: s.timeLabel,
      title: s.title,
      description: s.description,
    })),
    calloutIcon: data.calloutIcon,
    calloutTitle: data.calloutTitle,
    calloutDescription: data.calloutDescription,
  };
}

// ============================================================================
// 6. DEEP-DIVE 2: ETHICAL PORTER WELFARE CHARTER (#porter-charter)
// ============================================================================

export type WeightBarTone = 'emerald' | 'alpine' | 'slate' | 'danger';

export interface WhyUsPorterCommitment {
  title: string;
  description: string;
}

export interface WhyUsWeightBarItem {
  label: string;
  valueLabel: string;
  percent: number;
  tone: WeightBarTone;
  highlight: boolean;
}

export interface WhyUsPorterCharterData {
  layoutStyle: 'why_us_porter_charter';
  heading: string;
  intro: string;
  commitments: WhyUsPorterCommitment[];
  panelTitle: string;
  bars: WhyUsWeightBarItem[];
  footnote: string;
}

export const DEFAULT_WHY_US_PORTER_DATA: WhyUsPorterCharterData = {
  layoutStyle: 'why_us_porter_charter',
  heading: 'Our Ethical Porter Welfare Charter: 20–22 kg Strict Cap',
  intro:
    'Porters carry the weight of every Himalayan expedition, yet many companies treat them as disposable labor. We strictly reject the common 30 kg industry load limit as unsafe and unfair.',
  commitments: [
    {
      title: '20–22 kg Strict Load Limit',
      description:
        'Split evenly between two trekkers (10–11 kg per client bag). Every duffel is weighed before departing Kathmandu.',
    },
    {
      title: 'Full 4-Season Alpine Clothing & Footwear',
      description:
        'Thermal jackets, wind pants, warm fleece, high-traction mountain boots, woolen gloves, and UV alpine sunglasses.',
    },
    {
      title: 'Comprehensive Emergency & Medical Insurance',
      description:
        'Full coverage for accidental medical care and emergency high-altitude helicopter rescue, identical to our lead guides.',
    },
    {
      title: 'Porter-to-Guide Apprenticeship Program',
      description:
        'We sponsor English courses, wilderness first aid training, and NATHM licensing so porters can advance into licensed guides (such as Jiban Gurung).',
    },
  ],
  panelTitle: 'Weight Limit Comparison Across Operators',
  bars: [
    {
      label: 'Namaste Hiking Trek Standard',
      valueLabel: '20–22 kg (Safe & Fair)',
      percent: 63,
      tone: 'emerald',
      highlight: true,
    },
    {
      label: 'Mid-Tier Local Agencies',
      valueLabel: '25 kg',
      percent: 74,
      tone: 'alpine',
      highlight: false,
    },
    {
      label: 'Large Volume Tour Operators',
      valueLabel: '30 kg (Heavy)',
      percent: 88,
      tone: 'slate',
      highlight: false,
    },
    {
      label: 'Unregulated Budget Brokers',
      valueLabel: '30–35+ kg (Overload)',
      percent: 100,
      tone: 'danger',
      highlight: false,
    },
  ],
  footnote:
    '*Aligned with the International Porter Protection Group (IPPG) and Kathmandu Environmental Education Project (KEEP) ethical guidelines.',
};

function asBarTone(val: unknown, fallback: WeightBarTone): WeightBarTone {
  return val === 'emerald' || val === 'alpine' || val === 'slate' || val === 'danger'
    ? val
    : fallback;
}

export function normalizeWhyUsPorterData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsPorterCharterData {
  const raw = asObj(contentJson);
  const rawCommitments = asArr<Record<string, unknown>>(raw.commitments)
    .map((c) => ({ title: asStr(c.title), description: asStr(c.description) }))
    .filter((c) => c.title || c.description);
  const rawBars = asArr<Record<string, unknown>>(raw.bars)
    .map((b, idx) => {
      const def = DEFAULT_WHY_US_PORTER_DATA.bars[idx % DEFAULT_WHY_US_PORTER_DATA.bars.length];
      return {
        label: asStr(b.label),
        valueLabel: asStr(b.valueLabel),
        percent: Math.min(100, Math.max(10, asNum(b.percent, def.percent))),
        tone: asBarTone(b.tone, def.tone),
        highlight: asBool(b.highlight, idx === 0),
      };
    })
    .filter((b) => b.label || b.valueLabel);

  return {
    layoutStyle: 'why_us_porter_charter',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_WHY_US_PORTER_DATA.heading,
    intro: asStr(raw.intro) || asStr(subheading) || DEFAULT_WHY_US_PORTER_DATA.intro,
    commitments:
      rawCommitments.length > 0
        ? rawCommitments
        : DEFAULT_WHY_US_PORTER_DATA.commitments.map((c) => ({ ...c })),
    panelTitle: asStr(raw.panelTitle) || DEFAULT_WHY_US_PORTER_DATA.panelTitle,
    bars:
      rawBars.length > 0
        ? rawBars
        : DEFAULT_WHY_US_PORTER_DATA.bars.map((b) => ({ ...b })),
    footnote: asStr(raw.footnote) || DEFAULT_WHY_US_PORTER_DATA.footnote,
  };
}

export function serializeWhyUsPorterContent(
  existing: Record<string, unknown>,
  data: WhyUsPorterCharterData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_porter_charter',
    heading: data.heading,
    intro: data.intro,
    commitments: data.commitments,
    panelTitle: data.panelTitle,
    bars: data.bars,
    footnote: data.footnote,
    items: data.commitments.map((c) => ({ title: c.title, description: c.description })),
  };
}

// ============================================================================
// 7. DEEP-DIVE 3: COMPLIMENTARY 4-SEASON GEAR PACK (#gear-kit)
// ============================================================================

export interface WhyUsGearCard {
  icon: WhyUsIconKey;
  tone: WhyUsTone;
  title: string;
  statusLabel: string;
  description: string;
}

export interface WhyUsGearPackData {
  layoutStyle: 'why_us_gear_pack';
  heading: string;
  subheading: string;
  cards: WhyUsGearCard[];
}

export const DEFAULT_WHY_US_GEAR_DATA: WhyUsGearPackData = {
  layoutStyle: 'why_us_gear_pack',
  heading: 'Complimentary 4-Season Expedition Gear Pack',
  subheading:
    'Save $350+ on rental fees and avoid packing bulky winter layers for international flights. We loan sanitized high-altitude equipment free of charge on every trek.',
  cards: [
    {
      icon: 'shirt',
      tone: 'emerald',
      title: '800-Fill Goose Down Jacket',
      statusLabel: 'Complimentary trek loan',
      description:
        'Heavy-duty alpine down jacket engineered for sub-zero Himalayan evenings and wind-chill above 4,000m. Cleaned and sanitized after each use.',
    },
    {
      icon: 'bed',
      tone: 'alpine',
      title: '-15°C to -20°C Sleeping Bag',
      statusLabel: 'Complimentary trek loan',
      description:
        'Four-season down sleeping bag with a fresh fleece inner liner for warm sleep even in unheated high-altitude tea houses at Gorakshep or Larkya Phedi.',
    },
    {
      icon: 'briefcase',
      tone: 'emerald',
      title: '70L Waterproof Duffel Bag',
      statusLabel: 'Complimentary trek loan',
      description:
        'Durable, weather-resistant expedition duffel bag carried by your porter while your personal travel luggage stays stored safely in our Kathmandu office.',
    },
    {
      icon: 'gift',
      tone: 'alpine',
      title: 'Keepsake Kit & Certificate',
      statusLabel: 'Included to keep',
      description:
        'Moisture-wicking Namaste Hiking Trek technical shirt, quick-dry sun cap, printed route map, and an official framed Trek Completion Certificate.',
    },
  ],
};

export function normalizeWhyUsGearData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsGearPackData {
  const raw = asObj(contentJson);
  const src =
    Array.isArray(raw.cards) && raw.cards.length > 0
      ? raw.cards
      : Array.isArray(raw.items) && raw.items.length > 0
        ? raw.items
        : [];
  const cards: WhyUsGearCard[] = src
    .map((c, idx) => {
      const obj = asObj(c);
      const def = DEFAULT_WHY_US_GEAR_DATA.cards[idx % DEFAULT_WHY_US_GEAR_DATA.cards.length];
      return {
        icon: (asStr(obj.icon) || def.icon) as WhyUsIconKey,
        tone: asTone(obj.tone, idx % 2 === 0 ? 'emerald' : 'alpine'),
        title: asStr(obj.title),
        statusLabel: asStr(obj.statusLabel) || asStr(obj.badge) || def.statusLabel,
        description: asStr(obj.description),
      };
    })
    .filter((c) => c.title || c.description);

  return {
    layoutStyle: 'why_us_gear_pack',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_WHY_US_GEAR_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_WHY_US_GEAR_DATA.subheading,
    cards:
      cards.length > 0 ? cards : DEFAULT_WHY_US_GEAR_DATA.cards.map((c) => ({ ...c })),
  };
}

export function serializeWhyUsGearContent(
  existing: Record<string, unknown>,
  data: WhyUsGearPackData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_gear_pack',
    heading: data.heading,
    subheading: data.subheading,
    cards: data.cards,
    items: data.cards.map((c) => ({
      badge: c.statusLabel,
      title: c.title,
      description: c.description,
    })),
  };
}

// ============================================================================
// 8. MEET YOUR MOUNTAIN LEADERS (#our-guides)
// ============================================================================

export interface WhyUsGuideCard {
  name: string;
  role: string;
  roleIcon: WhyUsIconKey;
  photoUrl: string;
  photoAlt: string;
  bio: string;
  specialtyIcon: WhyUsIconKey;
  specialties: string;
}

export interface WhyUsMountainLeadersData {
  layoutStyle: 'why_us_mountain_leaders';
  heading: string;
  subheading: string;
  guides: WhyUsGuideCard[];
  ctaLabel: string;
  ctaUrl: string;
}

export const DEFAULT_WHY_US_LEADERS_DATA: WhyUsMountainLeadersData = {
  layoutStyle: 'why_us_mountain_leaders',
  heading: 'Meet Your Mountain Leaders',
  subheading:
    'Our permanent team members hold university degrees, multilingual skills, and hundreds of high-pass crossings across Nepal.',
  guides: [
    {
      name: 'Lal Gurung',
      role: 'Founder & Head of Trekking Operations',
      roleIcon: 'compass',
      photoUrl: 'team images/lal-gurunng.avif',
      photoAlt: 'Lal Gurung',
      bio: '20+ years of high-altitude guiding. Mera Peak summit certificate; 100+ Everest, 80+ Annapurna, 80+ Mustang, and 70+ Manaslu trips.',
      specialtyIcon: 'shield_check',
      specialties: 'High-altitude risk logistics, expedition planning & remote passes.',
    },
    {
      name: 'Bhagawan Kumal',
      role: 'Senior Trekking Leader',
      roleIcon: 'award',
      photoUrl: 'team images/bhagawan-kumal.avif',
      photoAlt: 'Bhagawan Kumal',
      bio: "22 years on trail. Bachelor's degree holder. Fluent in English, Nepali, Hindi, and Korean. 150+ Everest and 200+ Annapurna expeditions.",
      specialtyIcon: 'globe',
      specialties: 'High-altitude navigation, client pacing & cultural interpretation.',
    },
    {
      name: 'Bir Gurung (Prince)',
      role: 'Trekking & Mountain Guide',
      roleIcon: 'mountain',
      photoUrl: 'team images/bir-gurung-prince.avif',
      photoAlt: 'Bir Gurung',
      bio: "12+ years experience. Bachelor's degree holder. 100+ Everest, 200+ Annapurna, 30+ Manaslu, and 5 Kanchenjunga expeditions.",
      specialtyIcon: 'cloud',
      specialties: 'Weather forecasting, client wellness & remote high passes.',
    },
    {
      name: 'David Gurung',
      role: 'Adventure Trekking Guide',
      roleIcon: 'map_pin',
      photoUrl: 'team images/david-gurung.avif',
      photoAlt: 'David Gurung',
      bio: "7 years on trail. Bachelor's in Tourism Studies. Everest Base Camp, Annapurna Circuit, and Ghorepani Poon Hill specialist.",
      specialtyIcon: 'users',
      specialties: 'First-time trekkers, solo travelers & gentle acclimatization.',
    },
  ],
  ctaLabel: 'Meet All 15 Licensed Mountain Guides',
  ctaUrl: 'team',
};

export function normalizeWhyUsLeadersData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsMountainLeadersData {
  const raw = asObj(contentJson);
  const src =
    Array.isArray(raw.guides) && raw.guides.length > 0
      ? raw.guides
      : Array.isArray(raw.members) && raw.members.length > 0
        ? raw.members
        : [];
  const guides: WhyUsGuideCard[] = src
    .map((g, idx) => {
      const obj = asObj(g);
      const def =
        DEFAULT_WHY_US_LEADERS_DATA.guides[idx % DEFAULT_WHY_US_LEADERS_DATA.guides.length];
      return {
        name: asStr(obj.name),
        role: asStr(obj.role),
        roleIcon: (asStr(obj.roleIcon) || def.roleIcon) as WhyUsIconKey,
        photoUrl: asStr(obj.photoUrl) || def.photoUrl,
        photoAlt: asStr(obj.photoAlt) || asStr(obj.name) || def.photoAlt,
        bio: asStr(obj.bio),
        specialtyIcon: (asStr(obj.specialtyIcon) || def.specialtyIcon) as WhyUsIconKey,
        specialties: asStr(obj.specialties),
      };
    })
    .filter((g) => g.name || g.bio);

  return {
    layoutStyle: 'why_us_mountain_leaders',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_WHY_US_LEADERS_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_WHY_US_LEADERS_DATA.subheading,
    guides:
      guides.length > 0
        ? guides
        : DEFAULT_WHY_US_LEADERS_DATA.guides.map((g) => ({ ...g })),
    ctaLabel: asStr(raw.ctaLabel) || DEFAULT_WHY_US_LEADERS_DATA.ctaLabel,
    ctaUrl: asStr(raw.ctaUrl) || DEFAULT_WHY_US_LEADERS_DATA.ctaUrl,
  };
}

export function serializeWhyUsLeadersContent(
  existing: Record<string, unknown>,
  data: WhyUsMountainLeadersData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_mountain_leaders',
    heading: data.heading,
    subheading: data.subheading,
    guides: data.guides,
    members: data.guides.map((g) => ({
      name: g.name,
      role: g.role,
      bio: g.bio,
      photoUrl: g.photoUrl,
      specialties: g.specialties,
    })),
    ctaLabel: data.ctaLabel,
    ctaUrl: data.ctaUrl,
  };
}

// ============================================================================
// 9. INTERACTIVE REVIEWS HUB (#reviews)
// ============================================================================

export type WhyUsReviewPlatform = 'tripadvisor' | 'google' | 'trustpilot';

export interface WhyUsReviewPlatformTab {
  key: 'all' | WhyUsReviewPlatform;
  label: string;
  ratingText: string;
}

export interface WhyUsReviewRoutePill {
  key: string;
  label: string;
}

export interface WhyUsReviewCard {
  platform: WhyUsReviewPlatform;
  platformBadge: string;
  trekKey: string;
  rating: number;
  title: string;
  text: string;
  initials: string;
  authorName: string;
  authorMeta: string;
}

export interface WhyUsReviewsHubData {
  layoutStyle: 'why_us_reviews_hub';
  heading: string;
  subheading: string;
  routeFilterLabel: string;
  platformTabs: WhyUsReviewPlatformTab[];
  routePills: WhyUsReviewRoutePill[];
  reviews: WhyUsReviewCard[];
  emptyMessage: string;
  resetButtonLabel: string;
  ctaLabel: string;
  ctaUrl: string;
}

export const DEFAULT_WHY_US_REVIEWS_DATA: WhyUsReviewsHubData = {
  layoutStyle: 'why_us_reviews_hub',
  heading: 'What Real Trekkers Say on TripAdvisor & Google',
  subheading:
    'Read verified reviews from independent travelers across 25+ countries. Filter by review platform or Himalayan route.',
  routeFilterLabel: 'Filter by Route:',
  platformTabs: [
    { key: 'all', label: 'All Platforms (123+)', ratingText: '' },
    { key: 'tripadvisor', label: 'TripAdvisor Best of the Best', ratingText: '5.0' },
    { key: 'google', label: 'Google Reviews', ratingText: '5.0' },
    { key: 'trustpilot', label: 'Trustpilot', ratingText: '' },
  ],
  routePills: [
    { key: 'all', label: 'All Trails' },
    { key: 'everest', label: 'Everest Base Camp' },
    { key: 'annapurna', label: 'Annapurna Circuit' },
    { key: 'manaslu', label: 'Manaslu Circuit' },
    { key: 'langtang', label: 'Langtang Valley' },
  ],
  reviews: [
    {
      platform: 'tripadvisor',
      platformBadge: 'TripAdvisor Verified',
      trekKey: 'everest',
      rating: 5,
      title: '"Unmatched Care and Mountain Professionalism"',
      text: '"Lal Gurung and his team made our Everest Base Camp trek the trip of a lifetime. The twice-daily oximeter checks gave our entire group complete confidence. When Lukla flights were backed up due to cloud cover, Lal arranged alternative helicopter connections within an hour."',
      initials: 'JM',
      authorName: 'James & Danielle Miller',
      authorMeta: 'Australia • Everest Base Camp Trek',
    },
    {
      platform: 'google',
      platformBadge: 'Google Review',
      trekKey: 'annapurna',
      rating: 5,
      title: '"The Porters Were Treated Like True Family"',
      text: '"Before booking, ethical porter treatment was our #1 criteria. Seeing our porters equipped with warm down jackets, proper boots, and carrying strictly weighed 20kg bags was so heartening. Our guide Bhagawan was brilliant: fluent, patient, and knowledgeable about every pass."',
      initials: 'SW',
      authorName: 'Sophie & Klaus Weber',
      authorMeta: 'Germany • Annapurna Circuit Trek',
    },
    {
      platform: 'tripadvisor',
      platformBadge: 'TripAdvisor Verified',
      trekKey: 'langtang',
      rating: 5,
      title: '"Solo Female Trekker Felt 100% Safe"',
      text: '"As a solo female traveler traveling to Nepal for the first time, I was nervous. Lal and my guide David treated me with the utmost respect, warmth, and care from the moment I landed at Kathmandu airport. The free down jacket and sleeping bag saved me hundreds of dollars!"',
      initials: 'EL',
      authorName: 'Elena Larsson',
      authorMeta: 'Sweden • Langtang Valley Trek',
    },
    {
      platform: 'trustpilot',
      platformBadge: 'Trustpilot Verified',
      trekKey: 'manaslu',
      rating: 5,
      title: '"Flawless Restricted Area Logistics"',
      text: '"Organizing the Manaslu Circuit and Tsum Valley permit process can be daunting, but Namaste Hiking Trek handled everything with total perfection. Our guide Bir was an encyclopedia of Tibetan Buddhism and mountain weather. Truly five stars."',
      initials: 'MC',
      authorName: 'Mark & Claire Davies',
      authorMeta: 'United Kingdom • Manaslu Circuit Trek',
    },
    {
      platform: 'google',
      platformBadge: 'Google Review',
      trekKey: 'everest',
      rating: 5,
      title: '"No Hidden Costs — Exactly as Promised"',
      text: '"Every expense was transparent. Having the Katadyn water filter provided saved us around $150 on plastic bottles and kept our water clean. The accommodation was clean, the food was delicious, and the team treated us like brothers."',
      initials: 'RT',
      authorName: 'Ryan Taylor',
      authorMeta: 'United States • Everest Three Passes Trek',
    },
    {
      platform: 'tripadvisor',
      platformBadge: 'TripAdvisor Verified',
      trekKey: 'annapurna',
      rating: 5,
      title: '"Exceptional Guides with Heart"',
      text: '"Crossing Thorong La Pass was a dream come true. Our lead guide monitored our pulse and oxygen morning and night, never rushing us. When I had mild altitude headache at Yak Kharka, they had hot ginger tea and extra blankets ready immediately."',
      initials: 'AL',
      authorName: 'Annette Leclerc',
      authorMeta: 'France • Annapurna Base Camp Trek',
    },
    {
      platform: 'google',
      platformBadge: 'Google Review',
      trekKey: 'langtang',
      rating: 5,
      title: '"Flawless Planning & Mountain Knowledge"',
      text: '"As an avid trekker from Tokyo, safety and acclimatization pacing were my top priorities. Lal and our guide planned the ascent to Kyanjin Ri with scientific precision. The twice-daily pulse oximeter checks gave me total peace of mind."',
      initials: 'KS',
      authorName: 'Kenji Sato',
      authorMeta: 'Japan • Langtang Valley & Kyanjin Ri',
    },
    {
      platform: 'trustpilot',
      platformBadge: 'Trustpilot Verified',
      trekKey: 'everest',
      rating: 5,
      title: '"Best Decision We Made in Nepal"',
      text: '"Booking directly with a local company was 100% the right choice. Not paying middlemen meant we had top-tier expedition gear (the -20°C sleeping bag kept us toasty at Gorak Shep), generous food, and porters who were treated like family."',
      initials: 'SL',
      authorName: 'Sophie & Liam Taylor',
      authorMeta: 'Australia • Everest Base Camp Trek',
    },
  ],
  emptyMessage: 'No traveler reviews match both selected filters simultaneously.',
  resetButtonLabel: 'Show All 123+ Verified Reviews',
  ctaLabel: 'Read All 123+ Traveler Reviews',
  ctaUrl: 'reviews',
};

function asPlatform(val: unknown): WhyUsReviewPlatform {
  return val === 'google' || val === 'trustpilot' || val === 'tripadvisor'
    ? val
    : 'tripadvisor';
}

export function normalizeWhyUsReviewsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsReviewsHubData {
  const raw = asObj(contentJson);
  const rawTabs = asArr<Record<string, unknown>>(raw.platformTabs)
    .map((t) => ({
      key: (['all', 'tripadvisor', 'google', 'trustpilot'].includes(asStr(t.key))
        ? asStr(t.key)
        : 'all') as 'all' | WhyUsReviewPlatform,
      label: asStr(t.label),
      ratingText: asStr(t.ratingText),
    }))
    .filter((t) => t.label);

  const rawPills = asArr<Record<string, unknown>>(raw.routePills)
    .map((p) => ({ key: asStr(p.key) || 'all', label: asStr(p.label) }))
    .filter((p) => p.label);

  const srcReviews =
    Array.isArray(raw.reviews) && raw.reviews.length > 0
      ? raw.reviews
      : Array.isArray(raw.items) && raw.items.length > 0
        ? raw.items
        : [];
  const reviews: WhyUsReviewCard[] = srcReviews
    .map((r) => {
      const obj = asObj(r);
      const platform = asPlatform(obj.platform);
      const authorName = asStr(obj.authorName) || asStr(obj.author);
      const fallbackInitials = authorName
        .split(/\s+/)
        .filter((w) => w && w !== '&')
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('');
      return {
        platform,
        platformBadge:
          asStr(obj.platformBadge) ||
          (platform === 'google'
            ? 'Google Review'
            : platform === 'trustpilot'
              ? 'Trustpilot Verified'
              : 'TripAdvisor Verified'),
        trekKey: asStr(obj.trekKey) || 'everest',
        rating: Math.min(5, Math.max(1, asNum(obj.rating, 5))),
        title: asStr(obj.title),
        text: asStr(obj.text) || asStr(obj.quote),
        initials: asStr(obj.initials) || fallbackInitials || 'TR',
        authorName,
        authorMeta:
          asStr(obj.authorMeta) ||
          [asStr(obj.country), asStr(obj.trip)].filter(Boolean).join(' • '),
      };
    })
    .filter((r) => r.title || r.text || r.authorName);

  return {
    layoutStyle: 'why_us_reviews_hub',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_WHY_US_REVIEWS_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_WHY_US_REVIEWS_DATA.subheading,
    routeFilterLabel:
      asStr(raw.routeFilterLabel) || DEFAULT_WHY_US_REVIEWS_DATA.routeFilterLabel,
    platformTabs:
      rawTabs.length > 0
        ? rawTabs
        : DEFAULT_WHY_US_REVIEWS_DATA.platformTabs.map((t) => ({ ...t })),
    routePills:
      rawPills.length > 0
        ? rawPills
        : DEFAULT_WHY_US_REVIEWS_DATA.routePills.map((p) => ({ ...p })),
    reviews:
      reviews.length > 0
        ? reviews
        : DEFAULT_WHY_US_REVIEWS_DATA.reviews.map((r) => ({ ...r })),
    emptyMessage: asStr(raw.emptyMessage) || DEFAULT_WHY_US_REVIEWS_DATA.emptyMessage,
    resetButtonLabel:
      asStr(raw.resetButtonLabel) || DEFAULT_WHY_US_REVIEWS_DATA.resetButtonLabel,
    ctaLabel: asStr(raw.ctaLabel) || DEFAULT_WHY_US_REVIEWS_DATA.ctaLabel,
    ctaUrl: asStr(raw.ctaUrl) || DEFAULT_WHY_US_REVIEWS_DATA.ctaUrl,
  };
}

export function serializeWhyUsReviewsContent(
  existing: Record<string, unknown>,
  data: WhyUsReviewsHubData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_reviews_hub',
    heading: data.heading,
    subheading: data.subheading,
    routeFilterLabel: data.routeFilterLabel,
    platformTabs: data.platformTabs,
    routePills: data.routePills,
    reviews: data.reviews,
    items: data.reviews.map((r) => ({
      author: r.authorName,
      trip: r.authorMeta,
      rating: r.rating,
      quote: r.text,
    })),
    emptyMessage: data.emptyMessage,
    resetButtonLabel: data.resetButtonLabel,
    ctaLabel: data.ctaLabel,
    ctaUrl: data.ctaUrl,
  };
}

// ============================================================================
// 10. GOVERNMENT CERTIFICATIONS & BONDED SECURITY HUB (#legal-bonded)
// ============================================================================

export interface WhyUsAuthorityCard {
  typeLabel: string;
  logoUrl: string;
  logoAlt: string;
  title: string;
  description: string;
}

export interface WhyUsCertificationsData {
  layoutStyle: 'why_us_certifications_hub';
  heading: string;
  subheading: string;
  authorities: WhyUsAuthorityCard[];
  bondedTitle: string;
  bondedDescription: string;
  bondedCtaLabel: string;
  bondedCtaUrl: string;
}

export const DEFAULT_WHY_US_CERTIFICATIONS_DATA: WhyUsCertificationsData = {
  layoutStyle: 'why_us_certifications_hub',
  heading: 'Government-Authorized Certifications & Bonded Security',
  subheading:
    'Under Nepalese law, mountain expeditions, national park permits, and foreign currency transactions require strict statutory registration. Namaste Hiking Trek holds full authorization and permanent financial bonding across all national bodies.',
  authorities: [
    {
      typeLabel: 'Tourism License',
      logoUrl: 'images/associations/logo-nepal-gov.svg',
      logoAlt: 'Government of Nepal',
      title: 'Department of Tourism (DoT)',
      description:
        'Licensed adventure and trekking agency under the Ministry of Culture, Tourism & Civil Aviation, authorizing operations across all Nepalese mountain trails.',
    },
    {
      typeLabel: 'National Board',
      logoUrl: 'images/associations/logo-ntb.svg',
      logoAlt: 'Nepal Tourism Board',
      title: 'Nepal Tourism Board (NTB)',
      description:
        'Certified national tourism operator complying with safety frameworks, environmental standards, and TIMS card management.',
    },
    {
      typeLabel: 'Corporate Member',
      logoUrl: 'images/associations/logo-taan.png',
      logoAlt: 'TAAN',
      title: "Trekking Agencies' Association of Nepal (TAAN)",
      description:
        'Active corporate member maintaining ethical porter standards, trail conservation, and standardized guide wages across all routes.',
    },
    {
      typeLabel: 'Mountaineering Body',
      logoUrl: 'images/associations/logo-nma.png',
      logoAlt: 'NMA',
      title: 'Nepal Mountaineering Association (NMA)',
      description:
        'Authorized peak climbing operator managing expedition permits, alpine gear standards, and high-altitude rescue logistics for technical peaks.',
    },
    {
      typeLabel: 'FX Authorization',
      logoUrl: 'images/associations/logo-nepal-gov.svg',
      logoAlt: 'Nepal Rastra Bank',
      title: 'Nepal Rastra Bank (Central Bank)',
      description:
        'Fully authorized to accept, process, and secure foreign currency transactions (USD, EUR, AUD, GBP) under state banking protection.',
    },
    {
      typeLabel: 'Eco Stewardship',
      logoUrl: 'images/associations/logo-keep.svg',
      logoAlt: 'KEEP',
      title: 'Kathmandu Environmental Education (KEEP)',
      description:
        'Aligned with Leave No Trace (LNT) codes, environmental awareness, and porter clothing welfare standards across high mountain passes.',
    },
  ],
  bondedTitle: '100% Bonded Financial Protection for International Bookings',
  bondedDescription:
    'Namaste Hiking Trek maintains statutory cash security deposits and bank guarantees lodged with the Government of Nepal and Nepal Rastra Bank. Your advance funds are legally bonded and protected against insolvency or trip disruption.',
  bondedCtaLabel: 'View Stamped Documents',
  bondedCtaUrl: 'legal-documents',
};

export function normalizeWhyUsCertificationsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsCertificationsData {
  const raw = asObj(contentJson);
  const src =
    Array.isArray(raw.authorities) && raw.authorities.length > 0
      ? raw.authorities
      : Array.isArray(raw.items) && raw.items.length > 0
        ? raw.items
        : [];
  const authorities: WhyUsAuthorityCard[] = src
    .map((a, idx) => {
      const obj = asObj(a);
      const def =
        DEFAULT_WHY_US_CERTIFICATIONS_DATA.authorities[
          idx % DEFAULT_WHY_US_CERTIFICATIONS_DATA.authorities.length
        ];
      return {
        typeLabel: asStr(obj.typeLabel) || asStr(obj.authority) || def.typeLabel,
        logoUrl: asStr(obj.logoUrl) || asStr(obj.imageUrl) || def.logoUrl,
        logoAlt: asStr(obj.logoAlt) || asStr(obj.title) || def.logoAlt,
        title: asStr(obj.title),
        description: asStr(obj.description) || asStr(obj.caption),
      };
    })
    .filter((a) => a.title || a.description);

  return {
    layoutStyle: 'why_us_certifications_hub',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_WHY_US_CERTIFICATIONS_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_WHY_US_CERTIFICATIONS_DATA.subheading,
    authorities:
      authorities.length > 0
        ? authorities
        : DEFAULT_WHY_US_CERTIFICATIONS_DATA.authorities.map((a) => ({ ...a })),
    bondedTitle:
      asStr(raw.bondedTitle) || DEFAULT_WHY_US_CERTIFICATIONS_DATA.bondedTitle,
    bondedDescription:
      asStr(raw.bondedDescription) || DEFAULT_WHY_US_CERTIFICATIONS_DATA.bondedDescription,
    bondedCtaLabel:
      asStr(raw.bondedCtaLabel) || DEFAULT_WHY_US_CERTIFICATIONS_DATA.bondedCtaLabel,
    bondedCtaUrl:
      asStr(raw.bondedCtaUrl) || DEFAULT_WHY_US_CERTIFICATIONS_DATA.bondedCtaUrl,
  };
}

export function serializeWhyUsCertificationsContent(
  existing: Record<string, unknown>,
  data: WhyUsCertificationsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_certifications_hub',
    heading: data.heading,
    subheading: data.subheading,
    authorities: data.authorities,
    items: data.authorities.map((a) => ({
      title: a.title,
      authority: a.typeLabel,
      imageUrl: a.logoUrl,
      caption: a.description,
    })),
    bondedTitle: data.bondedTitle,
    bondedDescription: data.bondedDescription,
    bondedCtaLabel: data.bondedCtaLabel,
    bondedCtaUrl: data.bondedCtaUrl,
  };
}

// ============================================================================
// 11. 8 CRITICAL TREKKER FAQS (#faq)
// ============================================================================

export interface WhyUsFaqItem {
  question: string;
  answer: string;
}

export interface WhyUsFaqData {
  layoutStyle: 'why_us_faq_showcase';
  heading: string;
  subheading: string;
  items: WhyUsFaqItem[];
}

export const DEFAULT_WHY_US_FAQ_DATA: WhyUsFaqData = {
  layoutStyle: 'why_us_faq_showcase',
  heading: 'Frequently Asked Questions',
  subheading:
    'Key details on booking terms, high-altitude medical safety, and trail logistics with Namaste Hiking Trek.',
  items: [
    {
      question: 'How does Namaste Hiking Trek handle Acute Mountain Sickness (AMS)?',
      answer:
        'Our lead guides hold advanced wilderness medical certifications from NATHM and NMA. We carry digital pulse oximeters to check your blood oxygen (SpO2) and pulse rates twice daily, logging readings in your personal mountain chart. We adhere strictly to conservative ascent profiles ("climb high, sleep low"), encourage 3–4 liters of daily hydration, and carry comprehensive medical kits. If symptoms persist, immediate escorted descent is executed, backed by 24/7 Kathmandu operations and helicopter evacuation standby.',
    },
    {
      question: 'What if domestic flights to Lukla or Jomsom are delayed or canceled?',
      answer:
        'Lukla weather can be volatile. We book priority early-morning flights months in advance when skies are clearest. In the event of weather cancellations, our Kathmandu operations team actively coordinates alternative logistics: priority rebooking on the next available flight, private AC vehicle transfers via Ramechhap/Manthali, or group-shared helicopter standby to keep your itinerary on track.',
    },
    {
      question: 'What makes your porter welfare policy different from other agencies?',
      answer:
        'While standard operators permit loads up to 30 kg, Namaste Hiking Trek strictly enforces a 20–22 kg maximum load cap (split between 2 trekkers, leaving 10–11 kg each). We provide full 4-season alpine jackets, boots, sunglasses, fair living wages, and comprehensive medical and helicopter rescue insurance. Through our apprenticeship initiative, we also sponsor porters to advance into licensed guides.',
    },
    {
      question: 'Is my booking deposit safe if I need to postpone or cancel?',
      answer:
        'Yes. We require only a 10% advance deposit to secure your permits, logistics, and domestic flight slots. If you need to postpone due to unforeseen circumstances, you can transfer your deposit to any future departure date free of charge up to 30 days before your trip. The remaining 90% balance is payable only after you arrive safely in Kathmandu.',
    },
    {
      question: 'Can I trek as a solo traveler? Will my trip still run?',
      answer:
        'Yes! 100% of our departures are guaranteed. If you are the only trekker booked on a given date, we will still operate your trip with a dedicated private guide and porter at no extra last-minute surcharge. You will never arrive in Kathmandu only to find your trek canceled due to low numbers.',
    },
    {
      question: 'What gear do I need to bring, and what do you provide for free?',
      answer:
        'We provide a complimentary loan of an 800-fill down jacket, a -15°C to -20°C sleeping bag, a 70L waterproof duffel bag, and microspikes ($350+ rental value). You also receive a keepsake Namaste trekking shirt, sun cap, and route map. You only need to bring personal items: broken-in trekking boots, thermal base layers, moisture-wicking socks, daypack, and personal toiletries.',
    },
    {
      question: 'Can you cater to dietary requirements (Vegetarian, Vegan, Gluten-Free)?',
      answer:
        'Yes. Mountain tea houses offer plentiful fresh vegetarian, vegan, and gluten-free choices, such as traditional Dal Bhat, vegetable curries, fried rice, porridge, soups, and potatoes. Our guides inspect kitchens daily for freshness and hygiene.',
    },
    {
      question:
        'Why should I book directly with Namaste Hiking Trek instead of a Western booking agency?',
      answer:
        'Western travel agencies do not operate in Nepal; they mark up trek prices by 30% to 40% and subcontract your trip to a local operator. Booking directly with Namaste Hiking Trek eliminates middlemen markups, gives you direct communication with founder Lal Gurung, and ensures 100% of your investment supports local guides, porters, and mountain communities.',
    },
  ],
};

export function normalizeWhyUsFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): WhyUsFaqData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items)
    .map((it) => ({ question: asStr(it.question), answer: asStr(it.answer) }))
    .filter((it) => it.question || it.answer);

  return {
    layoutStyle: 'why_us_faq_showcase',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_WHY_US_FAQ_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_WHY_US_FAQ_DATA.subheading,
    items:
      rawItems.length > 0
        ? rawItems
        : DEFAULT_WHY_US_FAQ_DATA.items.map((it) => ({ ...it })),
  };
}

export function serializeWhyUsFaqContent(
  existing: Record<string, unknown>,
  data: WhyUsFaqData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'why_us_faq_showcase',
    heading: data.heading,
    subheading: data.subheading,
    items: data.items,
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER (ALL 11 SECTIONS)
// ============================================================================

export function buildDefaultWhyUsSections() {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: `${DEFAULT_WHY_US_HERO_DATA.titleLead} ${DEFAULT_WHY_US_HERO_DATA.titleAccent}`,
      subheading: DEFAULT_WHY_US_HERO_DATA.leadText,
      contentJson: serializeWhyUsHeroContent({}, DEFAULT_WHY_US_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'founder-message',
      blockType: 'text_block',
      heading: "Founder's Message — Lal Gurung",
      subheading: null,
      contentJson: serializeWhyUsFounderContent({}, DEFAULT_WHY_US_FOUNDER_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'comparison',
      blockType: 'comparison_table',
      heading: DEFAULT_WHY_US_COMPARISON_DATA.heading,
      subheading: DEFAULT_WHY_US_COMPARISON_DATA.subheading,
      contentJson: serializeWhyUsComparisonContent({}, DEFAULT_WHY_US_COMPARISON_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'pillars',
      blockType: 'feature_grid',
      heading: DEFAULT_WHY_US_PILLARS_DATA.heading,
      subheading: DEFAULT_WHY_US_PILLARS_DATA.subheading,
      contentJson: serializeWhyUsPillarsContent({}, DEFAULT_WHY_US_PILLARS_DATA),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'safety-care',
      blockType: 'timeline_steps',
      heading: DEFAULT_WHY_US_SAFETY_DATA.heading,
      subheading: DEFAULT_WHY_US_SAFETY_DATA.subheading,
      contentJson: serializeWhyUsSafetyContent({}, DEFAULT_WHY_US_SAFETY_DATA),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'porter-charter',
      blockType: 'feature_grid',
      heading: DEFAULT_WHY_US_PORTER_DATA.heading,
      subheading: DEFAULT_WHY_US_PORTER_DATA.intro,
      contentJson: serializeWhyUsPorterContent({}, DEFAULT_WHY_US_PORTER_DATA),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'gear-kit',
      blockType: 'feature_grid',
      heading: DEFAULT_WHY_US_GEAR_DATA.heading,
      subheading: DEFAULT_WHY_US_GEAR_DATA.subheading,
      contentJson: serializeWhyUsGearContent({}, DEFAULT_WHY_US_GEAR_DATA),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'our-guides',
      blockType: 'team_list',
      heading: DEFAULT_WHY_US_LEADERS_DATA.heading,
      subheading: DEFAULT_WHY_US_LEADERS_DATA.subheading,
      contentJson: serializeWhyUsLeadersContent({}, DEFAULT_WHY_US_LEADERS_DATA),
      sortOrder: 7,
      isVisible: true,
    },
    {
      sectionKey: 'reviews',
      blockType: 'testimonial_showcase',
      heading: DEFAULT_WHY_US_REVIEWS_DATA.heading,
      subheading: DEFAULT_WHY_US_REVIEWS_DATA.subheading,
      contentJson: serializeWhyUsReviewsContent({}, DEFAULT_WHY_US_REVIEWS_DATA),
      sortOrder: 8,
      isVisible: true,
    },
    {
      sectionKey: 'legal-bonded',
      blockType: 'document_gallery',
      heading: DEFAULT_WHY_US_CERTIFICATIONS_DATA.heading,
      subheading: DEFAULT_WHY_US_CERTIFICATIONS_DATA.subheading,
      contentJson: serializeWhyUsCertificationsContent({}, DEFAULT_WHY_US_CERTIFICATIONS_DATA),
      sortOrder: 9,
      isVisible: true,
    },
    {
      sectionKey: 'faq',
      blockType: 'faq_list',
      heading: DEFAULT_WHY_US_FAQ_DATA.heading,
      subheading: DEFAULT_WHY_US_FAQ_DATA.subheading,
      contentJson: serializeWhyUsFaqContent({}, DEFAULT_WHY_US_FAQ_DATA),
      sortOrder: 10,
      isVisible: true,
    },
  ];
}
