/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 9 sections of the Namaste Hiking Trek `/trekking-regions-nepal` hub page
 * (`trekking-regions-nepal.html`).
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type TrekkingRegionsSectionKind =
  | 'regions_hub_hero'
  | 'regions_hub_range_explorer'
  | 'regions_hub_quick_finder'
  | 'regions_hub_comparison_table'
  | 'regions_hub_profiles'
  | 'regions_hub_style_seasons'
  | 'regions_hub_directory_versus'
  | 'regions_hub_guide_perspectives'
  | 'regions_hub_faq_cta';

export const TREKKING_REGIONS_SECTION_LABELS: Record<TrekkingRegionsSectionKind, string> = {
  regions_hub_hero: 'Regions Hero Banner',
  regions_hub_range_explorer: 'Himalayan Range Explorer',
  regions_hub_quick_finder: 'Quick Region Finder',
  regions_hub_comparison_table: 'Regions Comparison Table',
  regions_hub_profiles: '12 Region Profiles Showcase',
  regions_hub_style_seasons: 'Trekking Styles & Seasons',
  regions_hub_directory_versus: 'Routes Directory & Everest vs Annapurna',
  regions_hub_guide_perspectives: 'Guide Perspectives',
  regions_hub_faq_cta: 'Regions FAQ & Specialist CTA',
};

export type RegionHubIconKey =
  | 'mountain_snow'
  | 'mountain'
  | 'trees'
  | 'shield'
  | 'sun'
  | 'tent'
  | 'leaf'
  | 'compass'
  | 'snowflake'
  | 'waves'
  | 'gem'
  | 'flag'
  | 'footprints'
  | 'landmark'
  | 'trending_up'
  | 'shield_check'
  | 'calendar'
  | 'home'
  | 'plane'
  | 'car'
  | 'map'
  | 'map_pin'
  | 'star';

export type RegionDifficultyLevel =
  | 'easy_challenging'
  | 'moderate'
  | 'moderate_challenging'
  | 'challenging'
  | 'technical';

export type RegionAccessType = 'flight' | 'road';
export type RegionCrowdLevel = 'high' | 'moderate' | 'low';
export type RegionSeasonTone = 'spring' | 'monsoon' | 'autumn' | 'winter';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveRegionsHubPreviewUrl(src: string): string {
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
 * one of the 9 dedicated `/trekking-regions-nepal` Studio editors.
 */
export function resolveTrekkingRegionsSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): TrekkingRegionsSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in TREKKING_REGIONS_SECTION_LABELS) {
    return explicitStyle as TrekkingRegionsSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (
    slug !== 'trekking-regions-nepal' &&
    slug !== 'trekking_regions_nepal' &&
    slug !== 'regions'
  ) {
    return null;
  }

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('hero')) {
    return 'regions_hub_hero';
  }
  if (
    key === 'range-explorer' ||
    key === 'range_explorer' ||
    key === 'regions-map' ||
    key === 'regions_map' ||
    /trekking regions map|range explorer/i.test(h)
  ) {
    return 'regions_hub_range_explorer';
  }
  if (
    key === 'quick-finder' ||
    key === 'quick_finder' ||
    /which trekking region.*right for you/i.test(h)
  ) {
    return 'regions_hub_quick_finder';
  }
  if (
    key === 'region-comparison' ||
    key === 'region_comparison' ||
    /compare nepal'?s trekking regions/i.test(h)
  ) {
    return 'regions_hub_comparison_table';
  }
  if (
    key === 'explore-regions' ||
    key === 'explore_regions' ||
    key === 'region-profiles' ||
    key === 'region_profiles' ||
    /explore the trekking regions of nepal/i.test(h)
  ) {
    return 'regions_hub_profiles';
  }
  if (
    key === 'style-and-seasons' ||
    key === 'style_and_seasons' ||
    key === 'trekking-style' ||
    /which part of nepal should you trek|best trekking regions.*by season/i.test(h)
  ) {
    return 'regions_hub_style_seasons';
  }
  if (
    key === 'routes-directory' ||
    key === 'routes_directory' ||
    key === 'directory-versus' ||
    /trekking routes directory|everest vs annapurna/i.test(h)
  ) {
    return 'regions_hub_directory_versus';
  }
  if (
    key === 'guide-perspectives' ||
    key === 'guide_perspectives' ||
    /what our guides say/i.test(h)
  ) {
    return 'regions_hub_guide_perspectives';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'regions-faq' ||
    key === 'faq' ||
    /frequently asked questions/i.test(h)
  ) {
    return 'regions_hub_faq_cta';
  }

  return null;
}

// ============================================================================
// 1. HERO SECTION (section.regions-hero-section.regions-hero-fullscreen)
// ============================================================================

export interface RegionsHubHeroData {
  layoutStyle: 'regions_hub_hero';
  showEyebrowPill: boolean;
  eyebrowPill: string;
  title: string;
  description: string;
  subDescription: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaAction: 'inquiry' | 'link';
  secondaryCtaUrl: string;
}

export const DEFAULT_REGIONS_HUB_HERO_DATA: RegionsHubHeroData = {
  layoutStyle: 'regions_hub_hero',
  showEyebrowPill: false,
  eyebrowPill: 'Complete Nepal Regions Guide',
  title: 'Trekking Regions in Nepal',
  description:
    "Nepal is home to some of the world's most diverse trekking landscapes, ranging from the high valleys of Everest and the Annapurna Himalaya to the remote wilderness of Dolpo, Kanchenjunga and the far western mountains. Each region has its own landscapes, cultures, altitude profiles, trekking seasons, access conditions and levels of infrastructure.",
  subDescription:
    'Explore Nepal by trekking region and discover the routes that best match your experience, time, interests and travel style.',
  backgroundImageUrl: 'images/hero-himalayas.jpg',
  primaryCtaLabel: 'Explore Trekking Regions ↓',
  primaryCtaUrl: '#explore-regions',
  secondaryCtaLabel: 'Talk to a Trekking Expert ↗',
  secondaryCtaAction: 'inquiry',
  secondaryCtaUrl: '/custom-plan',
};

export function normalizeRegionsHubHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RegionsHubHeroData {
  const raw = asObj(contentJson);
  const action = asStr(raw.secondaryCtaAction);
  return {
    layoutStyle: 'regions_hub_hero',
    showEyebrowPill: asBool(raw.showEyebrowPill, false),
    eyebrowPill:
      asStr(raw.eyebrowPill) || asStr(raw.badge) || DEFAULT_REGIONS_HUB_HERO_DATA.eyebrowPill,
    title: asStr(raw.title) || asStr(heading) || DEFAULT_REGIONS_HUB_HERO_DATA.title,
    description:
      asStr(raw.description) || asStr(subheading) || DEFAULT_REGIONS_HUB_HERO_DATA.description,
    subDescription:
      raw.subDescription !== undefined
        ? asStr(raw.subDescription)
        : DEFAULT_REGIONS_HUB_HERO_DATA.subDescription,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_REGIONS_HUB_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) ||
      asStr(raw.ctaLabel) ||
      DEFAULT_REGIONS_HUB_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) ||
      asStr(raw.ctaUrl) ||
      DEFAULT_REGIONS_HUB_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(raw.secondaryCtaLabel) || DEFAULT_REGIONS_HUB_HERO_DATA.secondaryCtaLabel,
    secondaryCtaAction: action === 'link' || action === 'inquiry' ? action : 'inquiry',
    secondaryCtaUrl: asStr(raw.secondaryCtaUrl) || DEFAULT_REGIONS_HUB_HERO_DATA.secondaryCtaUrl,
  };
}

export function serializeRegionsHubHeroContent(
  existing: Record<string, unknown>,
  data: RegionsHubHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'regions_hub_hero',
    heroStyle: 'regions_hub_hero',
    showEyebrowPill: data.showEyebrowPill,
    eyebrowPill: data.eyebrowPill,
    badge: data.showEyebrowPill ? data.eyebrowPill : '',
    title: data.title,
    description: data.description,
    subDescription: data.subDescription,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaAction: data.secondaryCtaAction,
    secondaryCtaUrl: data.secondaryCtaUrl,
  };
}

// ============================================================================
// 2. NEPAL TREKKING REGIONS RANGE EXPLORER (section.regions-map-section)
// ============================================================================

export interface RangeExplorerPin {
  label: string;
  href: string;
}

export interface RangeExplorerZone {
  title: string;
  pins: RangeExplorerPin[];
}

export interface RegionsHubRangeExplorerData {
  layoutStyle: 'regions_hub_range_explorer';
  heading: string;
  subheading: string;
  zones: RangeExplorerZone[];
  axisLabels: [string, string, string];
}

export const DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA: RegionsHubRangeExplorerData = {
  layoutStyle: 'regions_hub_range_explorer',
  heading: 'Nepal Trekking Regions Map',
  subheading:
    "Nepal's mountain geography stretches 800 km across the Great Himalayan Range. Select any region below to jump directly to its detailed profile.",
  zones: [
    {
      title: 'Western & Far-West Himalayas',
      pins: [
        { label: 'Rara Lake & Far West', href: '#rara' },
        { label: 'Upper & Lower Dolpo', href: '#dolpo' },
        { label: 'Dhaulagiri Circuit', href: '#dhaulagiri' },
      ],
    },
    {
      title: 'Central Himalayan Corridors',
      pins: [
        { label: 'Annapurna', href: '#annapurna' },
        { label: 'Upper Mustang', href: '#mustang' },
        { label: 'Manaslu Circuit', href: '#manaslu' },
        { label: 'Ganesh Himal', href: '#ganesh-himal' },
        { label: 'Langtang', href: '#langtang' },
      ],
    },
    {
      title: 'Eastern Himalayas',
      pins: [
        { label: 'Rolwaling', href: '#rolwaling' },
        { label: 'Everest (Khumbu)', href: '#everest' },
        { label: 'Makalu', href: '#makalu' },
        { label: 'Kanchenjunga', href: '#kanchenjunga' },
      ],
    },
  ],
  axisLabels: [
    '← Far-Western Himalayas',
    'Central Himalayan Ranges',
    'Eastern Himalayas →',
  ],
};

export function normalizeRegionsHubRangeExplorerData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RegionsHubRangeExplorerData {
  const raw = asObj(contentJson);
  const rawZones = asArr<Record<string, unknown>>(raw.zones).map((z) => ({
    title: asStr(z.title),
    pins: asArr<Record<string, unknown>>(z.pins).map((p) => ({
      label: asStr(p.label),
      href: asStr(p.href) || '#',
    })),
  }));
  const rawAxis = Array.isArray(raw.axisLabels)
    ? raw.axisLabels.map((a) => asStr(a))
    : [];

  return {
    layoutStyle: 'regions_hub_range_explorer',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.subheading,
    zones:
      rawZones.length > 0
        ? rawZones
        : DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.zones.map((z) => ({
            ...z,
            pins: z.pins.map((p) => ({ ...p })),
          })),
    axisLabels: [
      rawAxis[0] || DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.axisLabels[0],
      rawAxis[1] || DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.axisLabels[1],
      rawAxis[2] || DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.axisLabels[2],
    ],
  };
}

export function serializeRegionsHubRangeExplorerContent(
  existing: Record<string, unknown>,
  data: RegionsHubRangeExplorerData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'regions_hub_range_explorer',
    heading: data.heading,
    subheading: data.subheading,
    zones: data.zones,
    axisLabels: data.axisLabels,
  };
}

// ============================================================================
// 3. QUICK REGION FINDER (section > .quick-finder-grid)
// ============================================================================

export interface QuickFinderOption {
  subLabel: string;
  title: string;
  targetLabel: string;
  href: string;
}

export interface RegionsHubQuickFinderData {
  layoutStyle: 'regions_hub_quick_finder';
  heading: string;
  subheading: string;
  options: QuickFinderOption[];
}

export const DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA: RegionsHubQuickFinderData = {
  layoutStyle: 'regions_hub_quick_finder',
  heading: 'Which Trekking Region in Nepal Is Right for You?',
  subheading:
    "Instead of searching through dozens of routes, filter Nepal's main Himalayan regions by your top trip priority.",
  options: [
    { subLabel: 'Looking for...', title: 'Iconic Himalayan Views', targetLabel: '→ Everest', href: '#everest' },
    { subLabel: 'Looking for...', title: 'Diverse Landscapes & Trails', targetLabel: '→ Annapurna', href: '#annapurna' },
    { subLabel: 'Looking for...', title: 'Shorter Trek from Kathmandu', targetLabel: '→ Langtang', href: '#langtang' },
    { subLabel: 'Looking for...', title: 'Remote & Quieter Trails', targetLabel: '→ Manaslu', href: '#manaslu' },
    { subLabel: 'Looking for...', title: 'Tibetan Rain-Shadow Desert', targetLabel: '→ Mustang', href: '#mustang' },
    { subLabel: 'Looking for...', title: 'Extreme Wilderness & Trans-Himalaya', targetLabel: '→ Dolpo', href: '#dolpo' },
    { subLabel: 'Looking for...', title: 'Long Expedition-Style Trekking', targetLabel: '→ Kanchenjunga', href: '#kanchenjunga' },
    { subLabel: 'Looking for...', title: 'High-Altitude Alpine Adventure', targetLabel: '→ Makalu', href: '#makalu' },
    { subLabel: 'Looking for...', title: 'Very Remote Western Frontier', targetLabel: '→ Far West / Rara', href: '#rara' },
  ],
};

export function normalizeRegionsHubQuickFinderData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RegionsHubQuickFinderData {
  const raw = asObj(contentJson);
  const rawOpts = asArr<Record<string, unknown>>(raw.options).map((o) => ({
    subLabel: asStr(o.subLabel) || 'Looking for...',
    title: asStr(o.title),
    targetLabel: asStr(o.targetLabel),
    href: asStr(o.href) || '#',
  }));

  return {
    layoutStyle: 'regions_hub_quick_finder',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA.subheading,
    options:
      rawOpts.length > 0
        ? rawOpts
        : DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA.options.map((o) => ({ ...o })),
  };
}

export function serializeRegionsHubQuickFinderContent(
  existing: Record<string, unknown>,
  data: RegionsHubQuickFinderData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'regions_hub_quick_finder',
    heading: data.heading,
    subheading: data.subheading,
    options: data.options,
    items: data.options.map((o) => ({
      badge: o.subLabel,
      title: o.title,
      description: '',
      linkLabel: o.targetLabel,
      linkUrl: o.href,
    })),
  };
}

// ============================================================================
// 4. REGION COMPARISON TABLE (section > .region-comp-table)
// ============================================================================

export interface RegionComparisonRow {
  regionName: string;
  regionIcon: RegionHubIconKey;
  famousTreks: string;
  difficultyLabel: string;
  difficultyLevel: RegionDifficultyLevel;
  bestFor: string;
  accessLabel: string;
  accessIcon: RegionAccessType;
  crowdLabel: string;
  crowdLevel: RegionCrowdLevel;
}

export interface RegionsHubComparisonTableData {
  layoutStyle: 'regions_hub_comparison_table';
  heading: string;
  subheading: string;
  columns: [string, string, string, string, string, string];
  rows: RegionComparisonRow[];
}

export const DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA: RegionsHubComparisonTableData = {
  layoutStyle: 'regions_hub_comparison_table',
  heading: "Compare Nepal's Trekking Regions",
  subheading:
    'Compare difficulty levels, access methods, trail crowd density, and key highlights across all major regions.',
  columns: ['Region', 'Famous Treks', 'Typical Difficulty', 'Best For', 'Access', 'Crowds'],
  rows: [
    {
      regionName: 'Everest (Khumbu)',
      regionIcon: 'mountain_snow',
      famousTreks: 'EBC, Gokyo Lakes, Three Passes, Everest View',
      difficultyLabel: 'Moderate – Challenging',
      difficultyLevel: 'moderate_challenging',
      bestFor: 'Iconic high mountain scenery & Sherpa culture',
      accessLabel: 'Flight (Lukla) / Overland Drive',
      accessIcon: 'flight',
      crowdLabel: 'High',
      crowdLevel: 'high',
    },
    {
      regionName: 'Annapurna Massif',
      regionIcon: 'mountain',
      famousTreks: 'Circuit, ABC, Mardi Himal, Khopra Ridge, Poon Hill',
      difficultyLabel: 'Easy – Challenging',
      difficultyLevel: 'easy_challenging',
      bestFor: 'Landscape diversity & strong lodge infrastructure',
      accessLabel: 'Road Access / Pokhara Flight',
      accessIcon: 'flight',
      crowdLabel: 'High',
      crowdLevel: 'high',
    },
    {
      regionName: 'Langtang Valley',
      regionIcon: 'trees',
      famousTreks: 'Langtang Valley, Gosaikunda, Tamang Heritage',
      difficultyLabel: 'Moderate',
      difficultyLevel: 'moderate',
      bestFor: 'Shorter Himalayan trips close to Kathmandu',
      accessLabel: 'Direct Overland Road (Syabrubesi)',
      accessIcon: 'road',
      crowdLabel: 'Moderate',
      crowdLevel: 'moderate',
    },
    {
      regionName: 'Manaslu Zone',
      regionIcon: 'shield',
      famousTreks: 'Manaslu Circuit, Tsum Valley',
      difficultyLabel: 'Challenging',
      difficultyLevel: 'challenging',
      bestFor: 'Unspoiled restricted circle & Tibetan villages',
      accessLabel: 'Overland Jeep / Bus',
      accessIcon: 'road',
      crowdLabel: 'Lower',
      crowdLevel: 'low',
    },
    {
      regionName: 'Mustang (Lo)',
      regionIcon: 'sun',
      famousTreks: 'Upper Mustang, Lower Mustang, Muktinath',
      difficultyLabel: 'Moderate',
      difficultyLevel: 'moderate',
      bestFor: 'Ancient Tibetan kingdom, arid canyons, monsoon trek',
      accessLabel: 'Road / Jomsom Flight',
      accessIcon: 'flight',
      crowdLabel: 'Moderate',
      crowdLevel: 'moderate',
    },
    {
      regionName: 'Kanchenjunga',
      regionIcon: 'tent',
      famousTreks: 'North & South Base Camp Circuit',
      difficultyLabel: 'Challenging',
      difficultyLevel: 'challenging',
      bestFor: 'Wilderness expedition & 3rd highest peak views',
      accessLabel: 'Flight (Bhadrapur) + Jeep Drive',
      accessIcon: 'flight',
      crowdLabel: 'Low',
      crowdLevel: 'low',
    },
    {
      regionName: 'Makalu Barun',
      regionIcon: 'leaf',
      famousTreks: 'Makalu Base Camp Trek',
      difficultyLabel: 'Challenging',
      difficultyLevel: 'challenging',
      bestFor: 'Strenuous alpine sanctuary & bio-diversity',
      accessLabel: 'Flight (Tumlingtar) + Jeep',
      accessIcon: 'flight',
      crowdLabel: 'Low',
      crowdLevel: 'low',
    },
    {
      regionName: 'Dolpo Plateau',
      regionIcon: 'compass',
      famousTreks: 'Upper Dolpo, Lower Dolpo, Shey Phoksundo Lake',
      difficultyLabel: 'Challenging',
      difficultyLevel: 'challenging',
      bestFor: 'Trans-Himalayan desert & ancient Bon culture',
      accessLabel: 'Flight (Juphal via Nepalgunj)',
      accessIcon: 'flight',
      crowdLabel: 'Very Low',
      crowdLevel: 'low',
    },
    {
      regionName: 'Rolwaling Valley',
      regionIcon: 'snowflake',
      famousTreks: 'Rolwaling Valley, Tashi Lapcha Pass',
      difficultyLabel: 'Challenging / Technical',
      difficultyLevel: 'technical',
      bestFor: 'Glacial pass crossing & mountaineering routes',
      accessLabel: 'Overland Road Drive',
      accessIcon: 'road',
      crowdLabel: 'Low',
      crowdLevel: 'low',
    },
    {
      regionName: 'Rara & Far West',
      regionIcon: 'waves',
      famousTreks: 'Rara Lake Trek, Khaptad National Park, Api Base Camp',
      difficultyLabel: 'Moderate – Challenging',
      difficultyLevel: 'moderate_challenging',
      bestFor: 'Alpine lakes, untouched forests & total solitude',
      accessLabel: 'Flight (Talcha/Simikot) / Long Drive',
      accessIcon: 'flight',
      crowdLabel: 'Very Low',
      crowdLevel: 'low',
    },
  ],
};

function inferDifficultyLevel(label: string): RegionDifficultyLevel {
  const s = label.toLowerCase();
  if (s.includes('technical')) return 'technical';
  if (s.includes('easy')) return 'easy_challenging';
  if (s.includes('moderate') && s.includes('challenging')) return 'moderate_challenging';
  if (s.includes('challenging')) return 'challenging';
  return 'moderate';
}

function inferCrowdLevel(label: string): RegionCrowdLevel {
  const s = label.toLowerCase();
  if (s.includes('high')) return 'high';
  if (s.includes('moderate')) return 'moderate';
  return 'low';
}

export function normalizeRegionsHubComparisonTableData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RegionsHubComparisonTableData {
  const raw = asObj(contentJson);
  const rawCols = Array.isArray(raw.columns) ? raw.columns.map((c) => asStr(c).trim()) : [];
  const columns: [string, string, string, string, string, string] = [
    rawCols[0] || DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.columns[0],
    rawCols[1] || DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.columns[1],
    rawCols[2] || DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.columns[2],
    rawCols[3] || DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.columns[3],
    rawCols[4] || DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.columns[4],
    rawCols[5] || DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.columns[5],
  ];

  let rows: RegionComparisonRow[] = [];
  if (Array.isArray(raw.comparisonRows) && raw.comparisonRows.length > 0) {
    rows = raw.comparisonRows.map((item, idx) => {
      const r = asObj(item);
      const fb =
        DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.rows[
          idx % DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.rows.length
        ];
      const diffLabel = asStr(r.difficultyLabel) || fb.difficultyLabel;
      const crowdLabel = asStr(r.crowdLabel) || fb.crowdLabel;
      const accessLabel = asStr(r.accessLabel) || fb.accessLabel;
      return {
        regionName: asStr(r.regionName),
        regionIcon: (asStr(r.regionIcon) || fb.regionIcon) as RegionHubIconKey,
        famousTreks: asStr(r.famousTreks),
        difficultyLabel: diffLabel,
        difficultyLevel: (asStr(r.difficultyLevel) ||
          inferDifficultyLevel(diffLabel)) as RegionDifficultyLevel,
        bestFor: asStr(r.bestFor),
        accessLabel,
        accessIcon: (asStr(r.accessIcon) ||
          (/flight/i.test(accessLabel) ? 'flight' : 'road')) as RegionAccessType,
        crowdLabel,
        crowdLevel: (asStr(r.crowdLevel) || inferCrowdLevel(crowdLabel)) as RegionCrowdLevel,
      };
    });
  } else if (Array.isArray(raw.rows) && raw.rows.length > 0 && Array.isArray(raw.rows[0])) {
    rows = (raw.rows as unknown[][]).map((cells, idx) => {
      const fb =
        DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.rows[
          idx % DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.rows.length
        ];
      const diffLabel = asStr(cells[2]) || fb.difficultyLabel;
      const accessLabel = asStr(cells[4]) || fb.accessLabel;
      const crowdLabel = asStr(cells[5]) || fb.crowdLabel;
      return {
        regionName: asStr(cells[0]) || fb.regionName,
        regionIcon: fb.regionIcon,
        famousTreks: asStr(cells[1]) || fb.famousTreks,
        difficultyLabel: diffLabel,
        difficultyLevel: inferDifficultyLevel(diffLabel),
        bestFor: asStr(cells[3]) || fb.bestFor,
        accessLabel,
        accessIcon: /flight/i.test(accessLabel) ? 'flight' : 'road',
        crowdLabel,
        crowdLevel: inferCrowdLevel(crowdLabel),
      };
    });
  }

  return {
    layoutStyle: 'regions_hub_comparison_table',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.subheading,
    columns,
    rows:
      rows.length > 0
        ? rows
        : DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.rows.map((r) => ({ ...r })),
  };
}

export function serializeRegionsHubComparisonTableContent(
  existing: Record<string, unknown>,
  data: RegionsHubComparisonTableData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'regions_hub_comparison_table',
    heading: data.heading,
    subheading: data.subheading,
    columns: data.columns,
    comparisonRows: data.rows,
    rows: data.rows.map((r) => [
      r.regionName,
      r.famousTreks,
      r.difficultyLabel,
      r.bestFor,
      r.accessLabel,
      r.crowdLabel,
    ]),
  };
}

// ============================================================================
// 5. MAIN REGION PROFILES — 12 SPLIT CARDS (#explore-regions)
// ============================================================================

export interface RegionProfileSpec {
  icon: RegionHubIconKey;
  label: string;
  value: string;
}

export interface RegionProfileTrekPill {
  label: string;
  href: string;
}

export interface RegionProfileAction {
  label: string;
  href: string;
  variant: 'primary' | 'secondary';
}

export interface RegionProfileCard {
  anchorId: string;
  title: string;
  icon: RegionHubIconKey;
  mediaPosition: 'left' | 'right';
  imageUrl: string;
  imageAlt: string;
  description: string;
  specs: RegionProfileSpec[];
  treksLabel: string;
  treks: RegionProfileTrekPill[];
  actions: RegionProfileAction[];
}

export interface RegionsHubProfilesData {
  layoutStyle: 'regions_hub_profiles';
  heading: string;
  subheading: string;
  regions: RegionProfileCard[];
}

export const DEFAULT_REGIONS_HUB_PROFILES_DATA: RegionsHubProfilesData = {
  layoutStyle: 'regions_hub_profiles',
  heading: 'Explore the Trekking Regions of Nepal',
  subheading:
    "Each trekking region in Nepal offers a different Himalayan experience. Some are known for iconic 8,000m peaks and established teahouse trails, while others offer remote villages, restricted-area permits, Tibetan-influenced cultures, and deep wilderness far from the country's busiest routes.",
  regions: [
    {
      anchorId: 'everest',
      title: '1. Everest (Khumbu) Region',
      icon: 'mountain_snow',
      mediaPosition: 'left',
      imageUrl: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
      imageAlt: 'Everest Khumbu Region',
      description:
        "The Everest Region, also known as the Khumbu, is Nepal's most internationally recognized trekking area and home to the world's highest mountain, Mount Everest (8,848.86m). The region combines high-altitude Himalayan scenery with authentic Sherpa villages, ancient Buddhist monasteries, established teahouse trails, and classic routes leading toward Everest Base Camp, Gokyo Lakes, and the high mountain passes.",
      specs: [
        { icon: 'trending_up', label: 'Highest Point', value: 'Kala Patthar (5,545 m)' },
        { icon: 'mountain', label: 'Major Peaks', value: 'Everest, Lhotse, Ama Dablam' },
        { icon: 'shield_check', label: 'Permits Required', value: 'Sagarmatha NP + Khumbu Permit' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Mar–May & Sep–Nov' },
        { icon: 'home', label: 'Infrastructure', value: 'Excellent Teahouses & Wi-Fi' },
        { icon: 'plane', label: 'Access Method', value: 'Flight to Lukla / Drive via Salleri' },
      ],
      treksLabel: 'Popular Treks in Everest:',
      treks: [
        { label: 'Everest Base Camp (14 Days)', href: 'treks/everest-base-camp-trek' },
        { label: 'Gokyo Lakes (15 Days)', href: 'treks/gokyo-lakes-trek' },
        { label: 'Three Passes Trek (19 Days)', href: 'treks/everest-three-high-passes-trek' },
        { label: 'Everest View Trek (7 Days)', href: 'treks/everest-view-trek' },
      ],
      actions: [{ label: 'Explore Everest Region Hub →', href: 'everest-region-treks', variant: 'primary' }],
    },
    {
      anchorId: 'annapurna',
      title: '2. Annapurna Massif Region',
      icon: 'mountain',
      mediaPosition: 'right',
      imageUrl: 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-tilicho-lake-11.jpg',
      imageAlt: 'Annapurna Region',
      description:
        'The Annapurna Region is famous for offering the greatest geographical diversity in Nepal within a single trekking area. From subtropical banana groves and dense rhododendron forests to the high-altitude glacial basin of Annapurna Sanctuary and the dry Tibetan-style rain-shadow of Manang, Annapurna caters to both first-time hikers and veteran mountaineers.',
      specs: [
        { icon: 'trending_up', label: 'Highest Point', value: 'Thorong La Pass (5,416 m)' },
        { icon: 'mountain', label: 'Major Peaks', value: 'Annapurna I, Machhapuchhre, Dhaulagiri' },
        { icon: 'shield_check', label: 'Permits Required', value: 'ACAP Permit + TIMS Card' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Mar–May & Sep–Dec' },
        { icon: 'home', label: 'Infrastructure', value: 'Highly Developed Teahouses' },
        { icon: 'plane', label: 'Access Method', value: 'Road / Flight via Pokhara' },
      ],
      treksLabel: 'Popular Treks in Annapurna:',
      treks: [
        { label: 'Annapurna Circuit (13 Days)', href: 'treks/annapurna-circuit-trek' },
        { label: 'Annapurna Base Camp (9 Days)', href: 'treks/annapurna-base-camp-trek' },
        { label: 'Mardi Himal Ridge (6 Days)', href: 'treks/mardi-himal-trek' },
        { label: 'Poon Hill Trek (4 Days)', href: 'treks/ghorepani-poon-hill-trek' },
      ],
      actions: [{ label: 'Explore Annapurna Region Hub →', href: 'annapurna-region-treks', variant: 'primary' }],
    },
    {
      anchorId: 'langtang',
      title: '3. Langtang Valley Region',
      icon: 'trees',
      mediaPosition: 'left',
      imageUrl: 'images/treks/langtang-valley/langtang-trek-snowy-mountain-landscape-05.jpg',
      imageAlt: 'Langtang Valley',
      description:
        'Located directly north of Kathmandu, Langtang is Nepal\'s most accessible high-altitude Himalayan region. Known as the "Valley of Glaciers", it combines rich Tamang Buddhist culture, alpine meadows, pristine yak pastures, and sacred high-altitude alpine lakes like Gosaikunda without requiring domestic flights.',
      specs: [
        { icon: 'trending_up', label: 'Highest Point', value: 'Tserko Ri Viewpoint (4,984 m)' },
        { icon: 'mountain', label: 'Major Peaks', value: 'Langtang Lirung (7,234 m)' },
        { icon: 'shield_check', label: 'Permits Required', value: 'Langtang NP Permit + TIMS Card' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Mar–May & Sep–Nov' },
        { icon: 'home', label: 'Infrastructure', value: 'Cozy Local Teahouses' },
        { icon: 'car', label: 'Access Method', value: 'Direct Bus/Jeep Drive from Kathmandu' },
      ],
      treksLabel: 'Popular Treks in Langtang:',
      treks: [
        { label: 'Langtang Valley (8 Days)', href: 'treks/langtang-valley-trek' },
        { label: 'Gosaikunda Sacred Lake (7 Days)', href: 'treks/gosaikunda-lake-trek' },
        { label: 'Tamang Heritage Trail (11 Days)', href: 'treks/tamang-heritage-trail-trek' },
      ],
      actions: [{ label: 'Explore Langtang Region Hub →', href: 'langtang-region-treks', variant: 'primary' }],
    },
    {
      anchorId: 'manaslu',
      title: '4. Manaslu Circuit Region',
      icon: 'shield',
      mediaPosition: 'right',
      imageUrl: 'images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-04.jpg',
      imageAlt: 'Manaslu Circuit Region',
      description:
        "The Manaslu Region offers a pristine restricted-area alternative to the crowded Annapurna Circuit. Circumnavigating Mount Manaslu (8,163m)—the world's 8th highest mountain—this region preserves ancient Tibetan Buddhist culture, dramatic gorge scenery, authentic stone-house villages, and the high Larkya La pass.",
      specs: [
        { icon: 'trending_up', label: 'Highest Point', value: 'Larkya La Pass (5,106 m)' },
        { icon: 'mountain', label: 'Major Peaks', value: 'Mount Manaslu (8,163 m)' },
        { icon: 'shield_check', label: 'Permits Required', value: 'Restricted Area + MCAP + ACAP' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Mar–May & Sep–Nov' },
        { icon: 'home', label: 'Infrastructure', value: 'Authentic Local Lodges' },
        { icon: 'car', label: 'Access Method', value: 'Overland Jeep Drive to Soti Khola' },
      ],
      treksLabel: 'Popular Treks in Manaslu:',
      treks: [
        { label: 'Manaslu Circuit (13 Days)', href: 'treks/manaslu-circuit-trek' },
        { label: 'Manaslu & Tsum Combo (18 Days)', href: 'treks/manaslu-tsum-valley-trek' },
        { label: 'Tsum Hidden Valley (14 Days)', href: 'treks/tsum-valley-trek' },
      ],
      actions: [{ label: 'Explore Manaslu Region Hub →', href: 'manaslu-region-treks', variant: 'primary' }],
    },
    {
      anchorId: 'mustang',
      title: '5. Mustang Region (Upper & Lower)',
      icon: 'sun',
      mediaPosition: 'left',
      imageUrl: 'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
      imageAlt: 'Upper Mustang Region',
      description:
        'Located in the rain shadow of the Annapurna and Dhaulagiri massifs, Mustang is a dry Himalayan desert region resembling the Tibetan plateau. It is divided into Lower Mustang (pilgrimage site of Muktinath & Jomsom) and Upper Mustang—a restricted former Buddhist kingdom centered around the walled city of Lo Manthang.',
      specs: [
        { icon: 'trending_up', label: 'Highest Point', value: 'Lo La Pass (3,950 m)' },
        { icon: 'map', label: 'Landscape', value: 'Red Sandstone Canyons & Caves' },
        { icon: 'shield_check', label: 'Permits Required', value: 'Upper Mustang RAP ($500) + ACAP' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Mar–Nov (Great Monsoon Option)' },
        { icon: 'home', label: 'Infrastructure', value: 'Comfortable Teahouses & Hotels' },
        { icon: 'plane', label: 'Access Method', value: 'Flight to Jomsom / 4WD Overland Jeep' },
      ],
      treksLabel: 'Popular Treks in Mustang:',
      treks: [
        { label: 'Upper Mustang Trek (14 Days)', href: 'treks/upper-mustang-trek' },
        { label: 'Lower Mustang & Muktinath (7 Days)', href: 'treks/lower-mustang-trek' },
      ],
      actions: [{ label: 'Explore Mustang Region Hub →', href: 'mustang-region-treks', variant: 'primary' }],
    },
    {
      anchorId: 'kanchenjunga',
      title: '6. Kanchenjunga Region',
      icon: 'tent',
      mediaPosition: 'right',
      imageUrl: 'images/treks/pikey-peak/pikey-peak-everest-range-panorama-08.jpg',
      imageAlt: 'Kanchenjunga Region',
      description:
        "Dominating the far eastern border of Nepal, Kanchenjunga is the world's 3rd highest mountain (8,586m). This region offers a long, remote wilderness experience leading to both North (Pangpema) and South (Yalung) Base Camps, surrounded by ancient rhododendron forests and quiet Limbu villages.",
      specs: [
        { icon: 'trending_up', label: 'Highest Point', value: 'Pangpema North BC (5,143 m)' },
        { icon: 'mountain', label: 'Major Peak', value: 'Mount Kanchenjunga (8,586 m)' },
        { icon: 'shield_check', label: 'Permits Required', value: 'Restricted Area Permit + KCA' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Mar–May & Oct–Nov' },
        { icon: 'home', label: 'Infrastructure', value: 'Basic Homestays & Teahouses' },
        { icon: 'plane', label: 'Access Method', value: 'Flight to Bhadrapur + 4WD Jeep' },
      ],
      treksLabel: 'Popular Treks in Kanchenjunga:',
      treks: [
        { label: 'Kanchenjunga Base Camp Trek (26 Days)', href: 'treks/kanchenjunga-base-camp-trek' },
        { label: 'Kanchenjunga North & South', href: 'kanchenjunga-region-treks' },
      ],
      actions: [{ label: 'Explore Kanchenjunga Hub →', href: 'kanchenjunga-region-treks', variant: 'primary' }],
    },
    {
      anchorId: 'makalu',
      title: '7. Makalu Region',
      icon: 'leaf',
      mediaPosition: 'left',
      imageUrl: 'images/treks/mera-peak/mera-peak-climbers-sunrise-snowfield-10.jpg',
      imageAlt: 'Makalu Barun Region',
      description:
        "The Makalu Region encompasses the pristine Arun Valley and Barun River Gorge leading up to Mount Makalu (8,485m)—the world's 5th highest peak. Renowned for its rare flora, snow leopards, and steep granite cliffs, Makalu Base Camp is a demanding expedition for experienced trekkers.",
      specs: [
        { icon: 'trending_up', label: 'Highest Point', value: 'Makalu Base Camp (4,870 m)' },
        { icon: 'mountain', label: 'Major Peak', value: 'Mount Makalu (8,485 m)' },
        { icon: 'shield_check', label: 'Permits Required', value: 'Makalu Barun NP + Local Permit' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Apr–May & Sep–Nov' },
        { icon: 'home', label: 'Infrastructure', value: 'Basic Teahouses & Camping' },
        { icon: 'plane', label: 'Access Method', value: 'Flight to Tumlingtar + Jeep' },
      ],
      treksLabel: 'Popular Treks in Makalu:',
      treks: [{ label: 'Makalu Base Camp Trek (18 Days)', href: 'treks/makalu-base-camp-trek' }],
      actions: [{ label: 'Explore Makalu Region Hub →', href: 'makalu-region-treks', variant: 'primary' }],
    },
    {
      anchorId: 'dolpo',
      title: '8. Dolpo Region (Upper & Lower)',
      icon: 'compass',
      mediaPosition: 'right',
      imageUrl: 'images/treks/gokyo-lakes/gokyo-trek-turquoise-lake-panorama-13.jpg',
      imageAlt: 'Dolpo Region',
      description:
        'Immortally documented in Peter Matthiessen\'s "The Snow Leopard", Dolpo is Nepal\'s ultimate trans-Himalayan wilderness. Featuring deep turquoise Lake Phoksundo, ancient Bon monasteries, high alpine passes, and authentic Tibetan caravan routes.',
      specs: [
        { icon: 'trending_up', label: 'Highest Point', value: 'Kang La Pass (5,360 m)' },
        { icon: 'map_pin', label: 'Key Landmark', value: 'Shey Phoksundo Lake' },
        { icon: 'shield_check', label: 'Permits Required', value: 'Upper Dolpo RAP ($500) + SPNP' },
        { icon: 'calendar', label: 'Best Seasons', value: 'May–Oct (Rain Shadow Area)' },
        { icon: 'home', label: 'Infrastructure', value: 'Camping & Basic Homestays' },
        { icon: 'plane', label: 'Access Method', value: 'Flight to Juphal via Nepalgunj' },
      ],
      treksLabel: 'Popular Treks in Dolpo:',
      treks: [
        { label: 'Upper Dolpo & Shey Gompa (24 Days)', href: 'dolpo-region-treks' },
        { label: 'Lower Dolpo & Phoksundo Lake (15 Days)', href: 'dolpo-region-treks' },
      ],
      actions: [{ label: 'Explore Dolpo Region Hub →', href: 'dolpo-region-treks', variant: 'primary' }],
    },
    {
      anchorId: 'rolwaling',
      title: '9. Rolwaling Region',
      icon: 'snowflake',
      mediaPosition: 'left',
      imageUrl: 'images/treks/everest-cho-la-pass/everest-cho-la-pass-trekkers-icy-trail-07.jpg',
      imageAlt: 'Rolwaling Valley',
      description:
        'Nestled west of Everest under the shadow of holy Mount Gaurishankar (7,134m), Rolwaling is a steep alpine valley rich in Sherpa folklore. Crossing Tso Rolpa glacial lake and technical Tashi Lapcha Pass (5,755m) connects Rolwaling directly into the Khumbu region.',
      specs: [
        { icon: 'trending_up', label: 'Highest Point', value: 'Tashi Lapcha Pass (5,755 m)' },
        { icon: 'map_pin', label: 'Key Landmark', value: 'Tso Rolpa Glacial Lake' },
        { icon: 'shield_check', label: 'Permits Required', value: 'GCA Permit + TIMS / Sagarmatha' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Apr–May & Oct–Nov' },
        { icon: 'home', label: 'Infrastructure', value: 'Camping & Simple Teahouses' },
        { icon: 'car', label: 'Access Method', value: 'Drive to Gonggar Khola / Jagat' },
      ],
      treksLabel: 'Popular Treks in Rolwaling:',
      treks: [{ label: 'Rolwaling Valley Trek (19 Days)', href: 'treks/rolwaling-valley-trek' }],
      actions: [{ label: 'Explore Rolwaling Region Hub →', href: 'rolwaling-region-treks', variant: 'primary' }],
    },
    {
      anchorId: 'rara',
      title: '10. Rara Lake & Far-Western Nepal',
      icon: 'waves',
      mediaPosition: 'right',
      imageUrl: 'images/treks/gosaikunda-lake/gosaikunda-lake-trek-mountain-panorama-prayer-flags-09.jpg',
      imageAlt: 'Rara Lake Wilderness',
      description:
        "Far-Western Nepal is the country's most pristine wilderness frontier. Centered around Rara Lake—Nepal's largest freshwater lake at 2,990m—and extending to Khaptad plateau and Api/Saipal base camps, this area offers pine-forested solitude far removed from commercial trails.",
      specs: [
        { icon: 'trending_up', label: 'Highest Altitude', value: 'Rara Lake Rim (3,050 m)' },
        { icon: 'star', label: 'Key Highlights', value: 'Deep Blue Lake & Pine Forests' },
        { icon: 'shield_check', label: 'Permits Required', value: 'Rara National Park Permit' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Mar–May & Sep–Dec' },
        { icon: 'home', label: 'Infrastructure', value: 'Lakeside Lodges & Camping' },
        { icon: 'plane', label: 'Access Method', value: 'Flight to Talcha (Mugu) via Nepalgunj' },
      ],
      treksLabel: 'Popular Treks in Far West:',
      treks: [{ label: 'Rara Lake Trek (10 Days)', href: 'treks/rara-lake-trek' }],
      actions: [{ label: 'Explore Rara Lake Trek →', href: 'treks/rara-lake-trek', variant: 'primary' }],
    },
    {
      anchorId: 'ganesh-himal',
      title: '11. Ganesh Himal & Ruby Valley',
      icon: 'gem',
      mediaPosition: 'right',
      imageUrl: 'images/treks/langtang-valley/langtang-trek-trekkers-mountain-view-01.jpg',
      imageAlt: 'Ganesh Himal and Ruby Valley Trek',
      description:
        'Tucked between Langtang and Manaslu, the Ganesh Himal and Ruby Valley corridor offers uncrowded Tamang and Gurung homestay trails, hot springs, alpine meadows, and sweeping panoramas across Pangsang Pass (3,842m).',
      specs: [
        { icon: 'trending_up', label: 'Highest Altitude', value: 'Pangsang Pass (3,842 m)' },
        { icon: 'calendar', label: 'Best Seasons', value: 'Mar–May & Sep–Nov' },
      ],
      treksLabel: 'Popular Treks in Ganesh Himal:',
      treks: [{ label: 'Ruby Valley Trek (10 Days)', href: 'treks/ruby-valley-trek' }],
      actions: [
        { label: 'Explore Ganesh Himal Hub →', href: 'ganesh-himal-region-treks', variant: 'primary' },
        { label: 'Ruby Valley Trek →', href: 'treks/ruby-valley-trek', variant: 'secondary' },
      ],
    },
    {
      anchorId: 'dhaulagiri',
      title: '12. Dhaulagiri Circuit, Restricted Areas & Peak Climbing',
      icon: 'flag',
      mediaPosition: 'right',
      imageUrl: 'images/treks/dhaulagiri-circuit/dhaulagiri-circuit-mountain-massif-snowfield-01.jpg',
      imageAlt: 'Dhaulagiri and High Himalayan Expeditions',
      description:
        'Beyond the 11 main geographic valleys, experienced trekkers tackle the remote Dhaulagiri Circuit across French Pass (5,360m), permit-controlled Tibetan frontier trails like Humla and Mount Kailash, or step onto 6,000m+ trekking peaks.',
      specs: [],
      treksLabel: 'Popular Treks & Expeditions:',
      treks: [
        { label: 'Dhaulagiri Circuit Trek (20 Days)', href: 'treks/dhaulagiri-circuit-trek' },
        { label: 'Nar Phu Valley Trek (16 Days)', href: 'treks/nar-phu-valley-trek' },
        { label: 'Mera Peak Climbing (18 Days)', href: 'treks/mera-peak-climbing' },
      ],
      actions: [
        { label: 'Dhaulagiri Circuit Trek →', href: 'treks/dhaulagiri-circuit-trek', variant: 'primary' },
        { label: 'Restricted Area Treks →', href: 'restricted-area-treks-nepal', variant: 'secondary' },
        { label: 'Peak Climbing Hub →', href: 'peak-climbing-nepal', variant: 'secondary' },
      ],
    },
  ],
};

export function normalizeRegionsHubProfilesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RegionsHubProfilesData {
  const raw = asObj(contentJson);
  const rawRegions = asArr<Record<string, unknown>>(raw.regions);

  const regions: RegionProfileCard[] =
    rawRegions.length > 0
      ? rawRegions.map((item, idx) => {
          const fb =
            DEFAULT_REGIONS_HUB_PROFILES_DATA.regions[
              idx % DEFAULT_REGIONS_HUB_PROFILES_DATA.regions.length
            ];
          const pos = asStr(item.mediaPosition);
          return {
            anchorId: asStr(item.anchorId) || fb.anchorId,
            title: asStr(item.title) || fb.title,
            icon: (asStr(item.icon) || fb.icon) as RegionHubIconKey,
            mediaPosition: pos === 'left' || pos === 'right' ? pos : idx % 2 === 0 ? 'left' : 'right',
            imageUrl: asStr(item.imageUrl),
            imageAlt: asStr(item.imageAlt) || asStr(item.title),
            description: asStr(item.description),
            specs: Array.isArray(item.specs)
              ? asArr<Record<string, unknown>>(item.specs).map((s) => ({
                  icon: (asStr(s.icon) || 'trending_up') as RegionHubIconKey,
                  label: asStr(s.label),
                  value: asStr(s.value),
                }))
              : fb.specs.map((s) => ({ ...s })),
            treksLabel: asStr(item.treksLabel) || 'Popular Treks:',
            treks: asArr<Record<string, unknown>>(item.treks).map((t) => ({
              label: asStr(t.label),
              href: asStr(t.href),
            })),
            actions: asArr<Record<string, unknown>>(item.actions).map((a, aIdx) => ({
              label: asStr(a.label),
              href: asStr(a.href),
              variant:
                a.variant === 'secondary' || a.variant === 'primary'
                  ? a.variant
                  : aIdx === 0
                    ? 'primary'
                    : 'secondary',
            })),
          };
        })
      : DEFAULT_REGIONS_HUB_PROFILES_DATA.regions.map((r) => ({
          ...r,
          specs: r.specs.map((s) => ({ ...s })),
          treks: r.treks.map((t) => ({ ...t })),
          actions: r.actions.map((a) => ({ ...a })),
        }));

  return {
    layoutStyle: 'regions_hub_profiles',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_REGIONS_HUB_PROFILES_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_REGIONS_HUB_PROFILES_DATA.subheading,
    regions,
  };
}

export function serializeRegionsHubProfilesContent(
  existing: Record<string, unknown>,
  data: RegionsHubProfilesData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'regions_hub_profiles',
    heading: data.heading,
    subheading: data.subheading,
    regions: data.regions,
    items: data.regions.map((r) => ({
      badge: r.anchorId,
      title: r.title,
      description: r.description,
      linkLabel: r.actions[0]?.label || '',
      linkUrl: r.actions[0]?.href || '',
    })),
  };
}

// ============================================================================
// 6. DECISION-MAKING: BY STYLE & BY SEASON (section 6)
// ============================================================================

export interface RegionsHubStyleCard {
  icon: RegionHubIconKey;
  title: string;
  description: string;
  recommendedPrefix: string;
  recommendedText: string;
}

export interface RegionsHubSeasonRow {
  season: string;
  seasonTone: RegionSeasonTone;
  months: string;
  conditions: string;
  recommendedRegions: string;
  highlightRecommended: boolean;
}

export interface RegionsHubStyleSeasonsData {
  layoutStyle: 'regions_hub_style_seasons';
  styleHeading: string;
  styleCards: RegionsHubStyleCard[];
  seasonHeading: string;
  seasonColumns: [string, string, string, string];
  seasonRows: RegionsHubSeasonRow[];
}

export const DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA: RegionsHubStyleSeasonsData = {
  layoutStyle: 'regions_hub_style_seasons',
  styleHeading: 'Which Part of Nepal Should You Trek? (By Style)',
  styleCards: [
    {
      icon: 'footprints',
      title: 'For First-Time Trekkers',
      description:
        'Regions with reliable teahouses, clear trail markers, and manageable altitude progression.',
      recommendedPrefix: 'Recommended:',
      recommendedText: 'Annapurna Foothills, Everest View, Langtang Valley.',
    },
    {
      icon: 'mountain_snow',
      title: 'For Experienced Adventurers',
      description:
        'High-pass crossings over 5,000 meters requiring endurance and mountain safety skills.',
      recommendedPrefix: 'Recommended:',
      recommendedText: 'Everest Three Passes, Manaslu Circuit, Kanchenjunga.',
    },
    {
      icon: 'landmark',
      title: 'For Rich Cultural Immersion',
      description:
        'Deep immersion in Sherpa, Tamang, Gurung, and ancient Tibetan Buddhist heritage.',
      recommendedPrefix: 'Recommended:',
      recommendedText: 'Upper Mustang, Tsum Valley, Tamang Heritage Trail.',
    },
    {
      icon: 'tent',
      title: 'For Remote Untouched Wilderness',
      description: 'Minimal commercial foot traffic, camping logistics, and total mountain solitude.',
      recommendedPrefix: 'Recommended:',
      recommendedText: 'Upper Dolpo, Makalu Base Camp, Rolwaling Valley.',
    },
  ],
  seasonHeading: 'Best Trekking Regions in Nepal by Season',
  seasonColumns: ['Season', 'Months', 'Weather & Trail Conditions', 'Recommended Regions'],
  seasonRows: [
    {
      season: 'Spring',
      seasonTone: 'spring',
      months: 'March – May',
      conditions: 'Rhododendron blossoms, warming temps, crystal clear morning views',
      recommendedRegions: 'Everest, Annapurna, Langtang, Manaslu, Kanchenjunga',
      highlightRecommended: false,
    },
    {
      season: 'Summer / Monsoon',
      seasonTone: 'monsoon',
      months: 'June – August',
      conditions: 'Rain in main valleys; arid rain-shadow regions remain dry and clear',
      recommendedRegions: 'Upper Mustang & Upper Dolpo',
      highlightRecommended: true,
    },
    {
      season: 'Autumn',
      seasonTone: 'autumn',
      months: 'September – November',
      conditions: 'Peak season; sharp mountain visibility, stable dry weather',
      recommendedRegions: 'All Trekking Regions across Nepal',
      highlightRecommended: false,
    },
    {
      season: 'Winter',
      seasonTone: 'winter',
      months: 'December – February',
      conditions: 'Crisp clear skies; heavy snow on high passes over 5,000m',
      recommendedRegions: 'Lower Annapurna, Ghorepani, Everest Short Treks, Langtang',
      highlightRecommended: false,
    },
  ],
};

export function normalizeRegionsHubStyleSeasonsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): RegionsHubStyleSeasonsData {
  const raw = asObj(contentJson);
  const rawStyleCards = asArr<Record<string, unknown>>(raw.styleCards).map((c, idx) => {
    const fb =
      DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.styleCards[
        idx % DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.styleCards.length
      ];
    return {
      icon: (asStr(c.icon) || fb.icon) as RegionHubIconKey,
      title: asStr(c.title),
      description: asStr(c.description),
      recommendedPrefix: asStr(c.recommendedPrefix) || 'Recommended:',
      recommendedText: asStr(c.recommendedText),
    };
  });

  const rawCols = Array.isArray(raw.seasonColumns)
    ? raw.seasonColumns.map((c) => asStr(c).trim())
    : [];
  const seasonColumns: [string, string, string, string] = [
    rawCols[0] || DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonColumns[0],
    rawCols[1] || DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonColumns[1],
    rawCols[2] || DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonColumns[2],
    rawCols[3] || DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonColumns[3],
  ];

  const rawSeasonRows = asArr<Record<string, unknown>>(raw.seasonRows).map((r, idx) => {
    const fb =
      DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonRows[
        idx % DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonRows.length
      ];
    const tone = asStr(r.seasonTone);
    return {
      season: asStr(r.season),
      seasonTone: (tone === 'spring' ||
      tone === 'monsoon' ||
      tone === 'autumn' ||
      tone === 'winter'
        ? tone
        : fb.seasonTone) as RegionSeasonTone,
      months: asStr(r.months),
      conditions: asStr(r.conditions),
      recommendedRegions: asStr(r.recommendedRegions),
      highlightRecommended: asBool(r.highlightRecommended, fb.highlightRecommended),
    };
  });

  return {
    layoutStyle: 'regions_hub_style_seasons',
    styleHeading:
      asStr(raw.styleHeading) ||
      asStr(heading) ||
      DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.styleHeading,
    styleCards:
      rawStyleCards.length > 0
        ? rawStyleCards
        : DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.styleCards.map((c) => ({ ...c })),
    seasonHeading:
      asStr(raw.seasonHeading) || DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonHeading,
    seasonColumns,
    seasonRows:
      rawSeasonRows.length > 0
        ? rawSeasonRows
        : DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.seasonRows.map((r) => ({ ...r })),
  };
}

export function serializeRegionsHubStyleSeasonsContent(
  existing: Record<string, unknown>,
  data: RegionsHubStyleSeasonsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'regions_hub_style_seasons',
    styleHeading: data.styleHeading,
    styleCards: data.styleCards,
    seasonHeading: data.seasonHeading,
    seasonColumns: data.seasonColumns,
    seasonRows: data.seasonRows,
    columns: data.seasonColumns,
    rows: data.seasonRows.map((r) => [r.season, r.months, r.conditions, r.recommendedRegions]),
  };
}

// ============================================================================
// 7. ROUTES DIRECTORY & EVEREST VS ANNAPURNA (section 7)
// ============================================================================

export interface DirectoryRouteLink {
  label: string;
  href: string;
}

export interface DirectoryRegionColumn {
  title: string;
  links: DirectoryRouteLink[];
}

export interface VersusSideCard {
  title: string;
  points: string[];
}

export interface RegionsHubDirectoryVersusData {
  layoutStyle: 'regions_hub_directory_versus';
  directoryHeading: string;
  directoryColumns: DirectoryRegionColumn[];
  versusHeading: string;
  versusIntro: string;
  versusSides: VersusSideCard[];
}

export const DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA: RegionsHubDirectoryVersusData = {
  layoutStyle: 'regions_hub_directory_versus',
  directoryHeading: 'Trekking Routes Directory by Region',
  directoryColumns: [
    {
      title: 'Everest Region',
      links: [
        { label: 'Everest Base Camp Trek (14D)', href: 'treks/everest-base-camp-trek' },
        { label: 'Gokyo Lakes Trek (15D)', href: 'treks/gokyo-lakes-trek' },
        { label: 'Three Passes Trek (19D)', href: 'treks/everest-three-high-passes-trek' },
        { label: 'Everest View Trek (7D)', href: 'treks/everest-view-trek' },
        { label: 'Pikey Peak Panorama (9D)', href: 'treks/pikey-peak-trek' },
      ],
    },
    {
      title: 'Annapurna Region',
      links: [
        { label: 'Annapurna Circuit Trek (13D)', href: 'treks/annapurna-circuit-trek' },
        { label: 'Annapurna Base Camp (9D)', href: 'treks/annapurna-base-camp-trek' },
        { label: 'Mardi Himal Ridge Trek (6D)', href: 'treks/mardi-himal-trek' },
        { label: 'Khopra Ridge & Mohare (9D)', href: 'treks/khopra-ridge-trek' },
        { label: 'Ghorepani Poon Hill (4D)', href: 'treks/ghorepani-poon-hill-trek' },
      ],
    },
    {
      title: 'Manaslu & Langtang',
      links: [
        { label: 'Manaslu Circuit Trek (13D)', href: 'treks/manaslu-circuit-trek' },
        { label: 'Manaslu & Tsum Combo (18D)', href: 'treks/manaslu-tsum-valley-trek' },
        { label: 'Langtang Valley Trek (8D)', href: 'treks/langtang-valley-trek' },
        { label: 'Sacred Gosaikunda Lake (7D)', href: 'treks/gosaikunda-lake-trek' },
      ],
    },
    {
      title: 'Remote & Restricted',
      links: [
        { label: 'Upper Mustang Kingdom (14D)', href: 'treks/upper-mustang-trek' },
        { label: 'Kanchenjunga Base Camp Trek (26D)', href: 'treks/kanchenjunga-base-camp-trek' },
        { label: 'Upper Dolpo Circuit (24D)', href: 'dolpo-region-treks' },
        { label: 'Makalu Base Camp (16D)', href: 'treks/makalu-base-camp-trek' },
        { label: 'Rolwaling & Tashi Lapcha (19D)', href: 'treks/rolwaling-valley-trek' },
      ],
    },
  ],
  versusHeading: 'Everest vs Annapurna: Which Region Should You Choose?',
  versusIntro:
    'The two most famous trekking regions in Nepal offer distinct advantages depending on your travel goals:',
  versusSides: [
    {
      title: 'Choose Everest If:',
      points: [
        'Your lifelong dream is seeing Mount Everest in person',
        'You want pure, high-altitude alpine terrain over 4,000m',
        'You wish to experience traditional Sherpa hospitality & monasteries',
        'You are comfortable taking a mountain flight to Lukla',
      ],
    },
    {
      title: 'Choose Annapurna If:',
      points: [
        'You want maximum landscape variety (forests to arid passes)',
        'You prefer flexible overland transport without domestic flights',
        'You want options ranging from 3-day hikes to 2-week circuits',
        'You want highly comfortable teahouses & varied menus',
      ],
    },
  ],
};

export function normalizeRegionsHubDirectoryVersusData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): RegionsHubDirectoryVersusData {
  const raw = asObj(contentJson);
  const rawCols = asArr<Record<string, unknown>>(raw.directoryColumns).map((col) => ({
    title: asStr(col.title),
    links: asArr<Record<string, unknown>>(col.links).map((l) => ({
      label: asStr(l.label).replace(/^[•·\-–]\s*/, ''),
      href: asStr(l.href),
    })),
  }));

  const rawSides = asArr<Record<string, unknown>>(raw.versusSides).map((s) => ({
    title: asStr(s.title),
    points: Array.isArray(s.points) ? s.points.map((p) => asStr(p)) : [],
  }));

  return {
    layoutStyle: 'regions_hub_directory_versus',
    directoryHeading:
      asStr(raw.directoryHeading) ||
      asStr(heading) ||
      DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA.directoryHeading,
    directoryColumns:
      rawCols.length > 0
        ? rawCols
        : DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA.directoryColumns.map((c) => ({
            ...c,
            links: c.links.map((l) => ({ ...l })),
          })),
    versusHeading:
      asStr(raw.versusHeading) || DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA.versusHeading,
    versusIntro:
      asStr(raw.versusIntro) || DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA.versusIntro,
    versusSides:
      rawSides.length > 0
        ? rawSides
        : DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA.versusSides.map((s) => ({
            ...s,
            points: [...s.points],
          })),
  };
}

export function serializeRegionsHubDirectoryVersusContent(
  existing: Record<string, unknown>,
  data: RegionsHubDirectoryVersusData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'regions_hub_directory_versus',
    directoryHeading: data.directoryHeading,
    directoryColumns: data.directoryColumns,
    versusHeading: data.versusHeading,
    versusIntro: data.versusIntro,
    versusSides: data.versusSides,
  };
}

// ============================================================================
// 8. AUTHENTIC LEADERSHIP & GUIDE PERSPECTIVES (section 8)
// ============================================================================

export interface GuidePerspectiveCard {
  name: string;
  role: string;
  avatarUrl: string;
  avatarAlt: string;
  quote: string;
}

export interface RegionsHubGuidesData {
  layoutStyle: 'regions_hub_guide_perspectives';
  heading: string;
  subheading: string;
  guides: GuidePerspectiveCard[];
}

export const DEFAULT_REGIONS_HUB_GUIDES_DATA: RegionsHubGuidesData = {
  layoutStyle: 'regions_hub_guide_perspectives',
  heading: 'What Our Guides Say About Each Region',
  subheading: '',
  guides: [
    {
      name: 'Lal Gurung',
      role: 'Founder & Head of Operations (20+ Years)',
      avatarUrl: 'images/team/lal-gurung.avif',
      avatarAlt: 'Lal Gurung',
      quote:
        '"After leading 100+ Everest expeditions and 80+ Mustang journeys, I always remind guests that branching toward Gokyo Lakes or stepping into Upper Mustang delivers pure Himalayan silence beyond the main trail."',
    },
    {
      name: 'Bhagawan Kumal',
      role: 'Senior Trekking Guide & Team Leader (22 Years)',
      avatarUrl: 'images/team/bhagawan-kumal.avif',
      avatarAlt: 'Bhagawan Kumal',
      quote:
        '"With over 200 Annapurna and 30 Manaslu crossings, Manaslu still gives trekkers what the Annapurna Circuit offered two decades ago—authentic stone villages, quiet forest gorges, and the sweeping Larkya La crossing."',
    },
    {
      name: 'Bir Gurung (Prince)',
      role: 'Trekking & Mountain Guide (12+ Years)',
      avatarUrl: 'images/team/bir-gurung.avif',
      avatarAlt: 'Bir Gurung',
      quote:
        '"Every Himalayan valley rewards steady pacing and local weather awareness. Whether trekking Annapurna, Everest, or Kanchenjunga, thoughtful acclimatization turns a hard climb into an unforgettable journey."',
    },
  ],
};

export function normalizeRegionsHubGuidesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RegionsHubGuidesData {
  const raw = asObj(contentJson);
  const rawGuides = asArr<Record<string, unknown>>(raw.guides).map((g) => ({
    name: asStr(g.name),
    role: asStr(g.role),
    avatarUrl: asStr(g.avatarUrl),
    avatarAlt: asStr(g.avatarAlt) || asStr(g.name),
    quote: asStr(g.quote),
  }));

  return {
    layoutStyle: 'regions_hub_guide_perspectives',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_REGIONS_HUB_GUIDES_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || '',
    guides:
      rawGuides.length > 0
        ? rawGuides
        : DEFAULT_REGIONS_HUB_GUIDES_DATA.guides.map((g) => ({ ...g })),
  };
}

export function serializeRegionsHubGuidesContent(
  existing: Record<string, unknown>,
  data: RegionsHubGuidesData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'regions_hub_guide_perspectives',
    heading: data.heading,
    subheading: data.subheading,
    guides: data.guides,
    members: data.guides.map((g) => ({
      name: g.name,
      role: g.role,
      photoUrl: g.avatarUrl,
      bio: g.quote,
    })),
  };
}

// ============================================================================
// 9. FAQ ACCORDION & SPECIALIST CTA (section 9)
// ============================================================================

export interface RegionsHubFaqItem {
  question: string;
  answer: string;
}

export interface RegionsHubFaqCtaData {
  layoutStyle: 'regions_hub_faq_cta';
  heading: string;
  subheading: string;
  faqs: RegionsHubFaqItem[];
  ctaHeading: string;
  ctaDescription: string;
  ctaPrimaryLabel: string;
  ctaPrimaryAction: 'inquiry' | 'link';
  ctaPrimaryUrl: string;
  ctaSecondaryLabel: string;
  ctaSecondaryUrl: string;
}

export const DEFAULT_REGIONS_HUB_FAQ_CTA_DATA: RegionsHubFaqCtaData = {
  layoutStyle: 'regions_hub_faq_cta',
  heading: 'Frequently Asked Questions About Trekking Regions in Nepal',
  subheading: '',
  faqs: [
    {
      question: 'What are the main trekking regions in Nepal?',
      answer:
        'The major trekking regions in Nepal are Everest (Khumbu), Annapurna, Langtang, Manaslu, Mustang, Kanchenjunga, Makalu, Dolpo, Rolwaling, and Rara/Far-Western Nepal. Each region varies significantly in altitude, culture, accessibility, and trail infrastructure.',
    },
    {
      question: 'Which trekking region is best for first-time trekkers?',
      answer:
        'The Annapurna Region (Ghorepani Poon Hill, Mardi Himal) and Langtang Valley are ideal for first-time trekkers due to lower risk of severe altitude sickness, well-established teahouses, and direct road access from Kathmandu or Pokhara.',
    },
    {
      question: 'Which region can I trek during the monsoon season (June to August)?',
      answer:
        'Upper Mustang and Upper Dolpo lie in the rain shadow of the main Himalayan range and receive minimal rainfall during summer monsoon months, making them perfect for summer trekking.',
    },
    {
      question: 'Which Nepal trekking regions require restricted area permits?',
      answer:
        'Restricted trekking zones requiring special government permits and mandatory licensed guides include Manaslu Circuit, Tsum Valley, Upper Mustang, Upper & Lower Dolpo, Kanchenjunga, Nar Phu Valley, and Humla.',
    },
    {
      question: 'How do I choose between the Everest and Annapurna regions?',
      answer:
        'Choose Everest if your top priority is standing near Mount Everest, high-altitude alpine views, and traditional Sherpa culture. Choose Annapurna if you prefer diverse landscapes, easier road access, lower altitude options, and varied scenery.',
    },
  ],
  ctaHeading: 'Not Sure Which Nepal Trekking Region Is Right for You?',
  ctaDescription:
    'Tell us how many days you have, your preferred scenery, fitness level, and travel dates. Our Kathmandu-based trekking specialists will help you compare regions and customize an itinerary that fits your trip.',
  ctaPrimaryLabel: 'Help Me Choose a Trek',
  ctaPrimaryAction: 'inquiry',
  ctaPrimaryUrl: '/custom-plan',
  ctaSecondaryLabel: 'Explore All Treks',
  ctaSecondaryUrl: 'nepal-trekking-packages',
};

export function normalizeRegionsHubFaqCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): RegionsHubFaqCtaData {
  const raw = asObj(contentJson);
  const rawFaqs = (
    Array.isArray(raw.faqs) ? raw.faqs : Array.isArray(raw.items) ? raw.items : []
  )
    .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === 'object'))
    .map((f) => ({
      question: asStr(f.question),
      answer: asStr(f.answer),
    }))
    .filter((f) => f.question || f.answer);

  const action = asStr(raw.ctaPrimaryAction);

  return {
    layoutStyle: 'regions_hub_faq_cta',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || '',
    faqs:
      rawFaqs.length > 0
        ? rawFaqs
        : DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.faqs.map((f) => ({ ...f })),
    ctaHeading: asStr(raw.ctaHeading) || DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.ctaHeading,
    ctaDescription:
      asStr(raw.ctaDescription) || DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.ctaDescription,
    ctaPrimaryLabel:
      asStr(raw.ctaPrimaryLabel) || DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.ctaPrimaryLabel,
    ctaPrimaryAction: action === 'link' || action === 'inquiry' ? action : 'inquiry',
    ctaPrimaryUrl: asStr(raw.ctaPrimaryUrl) || DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.ctaPrimaryUrl,
    ctaSecondaryLabel:
      asStr(raw.ctaSecondaryLabel) || DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.ctaSecondaryLabel,
    ctaSecondaryUrl:
      asStr(raw.ctaSecondaryUrl) || DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.ctaSecondaryUrl,
  };
}

export function serializeRegionsHubFaqCtaContent(
  existing: Record<string, unknown>,
  data: RegionsHubFaqCtaData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'regions_hub_faq_cta',
    heading: data.heading,
    subheading: data.subheading,
    faqs: data.faqs,
    items: data.faqs,
    ctaHeading: data.ctaHeading,
    ctaDescription: data.ctaDescription,
    ctaPrimaryLabel: data.ctaPrimaryLabel,
    ctaPrimaryAction: data.ctaPrimaryAction,
    ctaPrimaryUrl: data.ctaPrimaryUrl,
    ctaSecondaryLabel: data.ctaSecondaryLabel,
    ctaSecondaryUrl: data.ctaSecondaryUrl,
  };
}

// ============================================================================
// FULL STARTER LAYOUT BUILDER (9 SECTIONS)
// ============================================================================

export function buildTrekkingRegionsStarterSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_REGIONS_HUB_HERO_DATA.title,
      subheading: DEFAULT_REGIONS_HUB_HERO_DATA.description,
      contentJson: serializeRegionsHubHeroContent({}, DEFAULT_REGIONS_HUB_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'range-explorer',
      blockType: 'feature_grid',
      heading: DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.heading,
      subheading: DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.subheading,
      contentJson: serializeRegionsHubRangeExplorerContent(
        {},
        DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA
      ),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'quick-finder',
      blockType: 'feature_grid',
      heading: DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA.heading,
      subheading: DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA.subheading,
      contentJson: serializeRegionsHubQuickFinderContent(
        {},
        DEFAULT_REGIONS_HUB_QUICK_FINDER_DATA
      ),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'region-comparison',
      blockType: 'comparison_table',
      heading: DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.heading,
      subheading: DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.subheading,
      contentJson: serializeRegionsHubComparisonTableContent(
        {},
        DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA
      ),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'explore-regions',
      blockType: 'feature_grid',
      heading: DEFAULT_REGIONS_HUB_PROFILES_DATA.heading,
      subheading: DEFAULT_REGIONS_HUB_PROFILES_DATA.subheading,
      contentJson: serializeRegionsHubProfilesContent({}, DEFAULT_REGIONS_HUB_PROFILES_DATA),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'style-and-seasons',
      blockType: 'comparison_table',
      heading: DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA.styleHeading,
      subheading: null,
      contentJson: serializeRegionsHubStyleSeasonsContent(
        {},
        DEFAULT_REGIONS_HUB_STYLE_SEASONS_DATA
      ),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'routes-directory',
      blockType: 'feature_grid',
      heading: DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA.directoryHeading,
      subheading: null,
      contentJson: serializeRegionsHubDirectoryVersusContent(
        {},
        DEFAULT_REGIONS_HUB_DIRECTORY_VERSUS_DATA
      ),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'guide-perspectives',
      blockType: 'team_list',
      heading: DEFAULT_REGIONS_HUB_GUIDES_DATA.heading,
      subheading: null,
      contentJson: serializeRegionsHubGuidesContent({}, DEFAULT_REGIONS_HUB_GUIDES_DATA),
      sortOrder: 7,
      isVisible: true,
    },
    {
      sectionKey: 'regions-faq',
      blockType: 'faq_list',
      heading: DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.heading,
      subheading: null,
      contentJson: serializeRegionsHubFaqCtaContent({}, DEFAULT_REGIONS_HUB_FAQ_CTA_DATA),
      sortOrder: 8,
      isVisible: true,
    },
  ];
}
