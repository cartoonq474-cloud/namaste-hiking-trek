/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 9 sections of the Namaste Hiking Trek `/nepal-trekking-packages` page
 * (`nepal-trekking-packages.html`).
 *
 * Sections on /nepal-trekking-packages:
 *  1. Page Header Banner (Hero + Breadcrumb)          (`treks_hub_hero`)
 *  2. Regional Hub Quick Links & Filter Widget        (`treks_hub_filter`)
 *  3. Treks Grid Listing (#treks-container)           (`treks_hub_listing`)
 *  4. Regional Comparison Guide Table                 (`treks_hub_comparison`)
 *  5. Best Seasons for Trekking (4-Season Grid)       (`treks_hub_seasons`)
 *  6. Essential Preparation & Logistics Highlights    (`treks_hub_preparation`)
 *  7. Why Book With Namaste Hiking Trek (4 Pillars)   (`treks_hub_why_book`)
 *  8. Categorized Nepal Trekking FAQs (6 Categories)  (`treks_hub_faq`)
 *  9. Custom Itinerary Dark CTA Banner                (`treks_hub_custom_cta`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type TreksHubSectionKind =
  | 'treks_hub_hero'
  | 'treks_hub_filter'
  | 'treks_hub_listing'
  | 'treks_hub_comparison'
  | 'treks_hub_seasons'
  | 'treks_hub_preparation'
  | 'treks_hub_why_book'
  | 'treks_hub_faq'
  | 'treks_hub_custom_cta';

export const TREKS_HUB_SECTION_LABELS: Record<TreksHubSectionKind, string> = {
  treks_hub_hero: 'Treks Hub Hero Banner',
  treks_hub_filter: 'Hub Quick Links & Filters',
  treks_hub_listing: 'Treks Grid Listing',
  treks_hub_comparison: 'Regional Comparison Table',
  treks_hub_seasons: 'Best Trekking Seasons',
  treks_hub_preparation: 'Preparation & Logistics',
  treks_hub_why_book: 'Why Book Treks Grid',
  treks_hub_faq: 'Categorized Trek FAQs',
  treks_hub_custom_cta: 'Custom Itinerary CTA',
};

export type TreksHubToneKey =
  | 'emerald'
  | 'amber'
  | 'teal'
  | 'blue'
  | 'rose'
  | 'violet';

export type TreksHubIconKey =
  | 'mountain'
  | 'sunrise'
  | 'trees'
  | 'compass'
  | 'sun'
  | 'peaks'
  | 'leaf'
  | 'flower'
  | 'snowflake'
  | 'cloud_rain'
  | 'file_text'
  | 'activity'
  | 'package'
  | 'users'
  | 'shield'
  | 'credit_card'
  | 'clock'
  | 'star'
  | 'map_pin'
  | 'calendar'
  | 'map';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveTreksHubPreviewUrl(src: string): string {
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

const VALID_TONES = new Set<TreksHubToneKey>([
  'emerald',
  'amber',
  'teal',
  'blue',
  'rose',
  'violet',
]);

function asTone(val: unknown, fallback: TreksHubToneKey): TreksHubToneKey {
  const s = asStr(val).trim().toLowerCase() as TreksHubToneKey;
  return VALID_TONES.has(s) ? s : fallback;
}

const VALID_ICONS = new Set<TreksHubIconKey>([
  'mountain',
  'sunrise',
  'trees',
  'compass',
  'sun',
  'peaks',
  'leaf',
  'flower',
  'snowflake',
  'cloud_rain',
  'file_text',
  'activity',
  'package',
  'users',
  'shield',
  'credit_card',
  'clock',
  'star',
  'map_pin',
  'calendar',
  'map',
]);

function asIcon(val: unknown, fallback: TreksHubIconKey): TreksHubIconKey {
  const s = asStr(val).trim().toLowerCase() as TreksHubIconKey;
  return VALID_ICONS.has(s) ? s : fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should render
 * one of the 9 dedicated `/nepal-trekking-packages` visual studio editors.
 */
export function resolveTreksHubSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): TreksHubSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in TREKS_HUB_SECTION_LABELS) {
    return explicitStyle as TreksHubSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'nepal-trekking-packages' && slug !== 'treks') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (
    sec.blockType === 'hero_banner' ||
    key === 'hero' ||
    key.includes('treks_hub_hero')
  ) {
    return 'treks_hub_hero';
  }
  if (
    key === 'hub_links_filter' ||
    key === 'filter_trekking_packages' ||
    key.includes('filter') ||
    /filter trekking packages|regional & topical hub/i.test(h)
  ) {
    return 'treks_hub_filter';
  }
  if (
    key === 'treks_listing' ||
    key === 'treks_grid' ||
    key.includes('showing_all_available_treks') ||
    /showing all available treks/i.test(h)
  ) {
    return 'treks_hub_listing';
  }
  if (
    sec.blockType === 'comparison_table' ||
    key === 'regional_comparison' ||
    key.includes('choose_the_right') ||
    /how to choose the right himalayan trek/i.test(h)
  ) {
    return 'treks_hub_comparison';
  }
  if (
    key === 'best_seasons' ||
    key.includes('season') ||
    /best seasons for trekking/i.test(h)
  ) {
    return 'treks_hub_seasons';
  }
  if (
    key === 'preparation_logistics' ||
    key.includes('preparation') ||
    key.includes('logistics') ||
    /essential nepal trekking preparation/i.test(h)
  ) {
    return 'treks_hub_preparation';
  }
  if (
    key === 'why_book_treks' ||
    key.includes('why_book') ||
    /why book your nepal trek/i.test(h)
  ) {
    return 'treks_hub_why_book';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'faqs' ||
    key === 'section-faqs' ||
    key.includes('faq') ||
    /frequently asked questions/i.test(h)
  ) {
    return 'treks_hub_faq';
  }
  if (
    sec.blockType === 'cta_banner' ||
    key === 'custom_itinerary_cta' ||
    key.includes('dream_trekking') ||
    key.includes('custom_itinerary') ||
    /don't see your dream trekking route/i.test(h)
  ) {
    return 'treks_hub_custom_cta';
  }

  return null;
}

// ============================================================================
// 1. PAGE HEADER BANNER (`treks_hub_hero`)
// ============================================================================

export interface TreksHubHeroData {
  layoutStyle: 'treks_hub_hero';
  breadcrumbHomeLabel: string;
  breadcrumbHomeUrl: string;
  breadcrumbCurrentLabel: string;
  showBreadcrumb: boolean;
  title: string;
  description: string;
  backgroundImageUrl: string;
  overlayOpacity: number;
}

export const DEFAULT_TREKS_HUB_HERO_DATA: TreksHubHeroData = {
  layoutStyle: 'treks_hub_hero',
  breadcrumbHomeLabel: 'Home',
  breadcrumbHomeUrl: 'https://www.namastehikingtrek.com/',
  breadcrumbCurrentLabel: 'Nepal Trekking Packages',
  showBreadcrumb: true,
  title: 'Explore All Nepal Trekking Packages',
  description:
    "Handcrafted itineraries, licensed Sherpa guide leadership, and 100% safety commitment across Nepal's classic and off-the-beaten-path trails.",
  backgroundImageUrl: 'images/hero-himalayas.jpg',
  overlayOpacity: 85,
};

export function normalizeTreksHubHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TreksHubHeroData {
  const c = asObj(contentJson);
  const rawOpacity = Number(c.overlayOpacity);
  return {
    layoutStyle: 'treks_hub_hero',
    breadcrumbHomeLabel:
      asStr(c.breadcrumbHomeLabel) || DEFAULT_TREKS_HUB_HERO_DATA.breadcrumbHomeLabel,
    breadcrumbHomeUrl:
      asStr(c.breadcrumbHomeUrl) || DEFAULT_TREKS_HUB_HERO_DATA.breadcrumbHomeUrl,
    breadcrumbCurrentLabel:
      asStr(c.breadcrumbCurrentLabel) ||
      DEFAULT_TREKS_HUB_HERO_DATA.breadcrumbCurrentLabel,
    showBreadcrumb: asBool(c.showBreadcrumb, true),
    title: asStr(c.title) || asStr(heading) || DEFAULT_TREKS_HUB_HERO_DATA.title,
    description:
      asStr(c.description) ||
      asStr(subheading) ||
      DEFAULT_TREKS_HUB_HERO_DATA.description,
    backgroundImageUrl:
      asStr(c.backgroundImageUrl) ||
      asStr(c.imageUrl) ||
      DEFAULT_TREKS_HUB_HERO_DATA.backgroundImageUrl,
    overlayOpacity:
      Number.isFinite(rawOpacity) && rawOpacity >= 40 && rawOpacity <= 96
        ? rawOpacity
        : DEFAULT_TREKS_HUB_HERO_DATA.overlayOpacity,
  };
}

export function serializeTreksHubHeroContent(
  existing: Record<string, unknown> | null | undefined,
  data: TreksHubHeroData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'treks_hub_hero',
    heroStyle: 'treks_hub_hero',
    breadcrumbHomeLabel: data.breadcrumbHomeLabel,
    breadcrumbHomeUrl: data.breadcrumbHomeUrl,
    breadcrumbCurrentLabel: data.breadcrumbCurrentLabel,
    showBreadcrumb: data.showBreadcrumb,
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    overlayOpacity: data.overlayOpacity,
  };
}

// ============================================================================
// 2. REGIONAL HUB QUICK LINKS & FILTER WIDGET (`treks_hub_filter`)
// ============================================================================

export interface TreksHubQuickLink {
  id: string;
  label: string;
  href: string;
}

export interface TreksHubFilterOption {
  value: string;
  label: string;
}

export interface TreksHubFilterData {
  layoutStyle: 'treks_hub_filter';
  showQuickLinks: boolean;
  quickLinksTitle: string;
  quickLinks: TreksHubQuickLink[];
  showFilterBar: boolean;
  filterTitle: string;
  regionLabel: string;
  regionOptions: TreksHubFilterOption[];
  durationLabel: string;
  durationOptions: TreksHubFilterOption[];
  difficultyLabel: string;
  difficultyOptions: TreksHubFilterOption[];
  seasonLabel: string;
  seasonOptions: TreksHubFilterOption[];
  resetButtonLabel: string;
}

export const DEFAULT_TREKS_HUB_QUICK_LINKS: TreksHubQuickLink[] = [
  { id: 'ql-everest', label: 'Everest Hub', href: 'everest-region-treks' },
  { id: 'ql-annapurna', label: 'Annapurna Hub', href: 'annapurna-region-treks' },
  { id: 'ql-langtang', label: 'Langtang Hub', href: 'langtang-region-treks' },
  { id: 'ql-manaslu', label: 'Manaslu Hub', href: 'manaslu-region-treks' },
  { id: 'ql-mustang', label: 'Mustang Hub', href: 'mustang-region-treks' },
  { id: 'ql-dolpo', label: 'Dolpo Hub', href: 'dolpo-region-treks' },
  { id: 'ql-kanchenjunga', label: 'Kanchenjunga Hub', href: 'kanchenjunga-region-treks' },
  { id: 'ql-ganesh', label: 'Ganesh Himal Hub', href: 'ganesh-himal-region-treks' },
  { id: 'ql-makalu', label: 'Makalu Hub', href: 'makalu-region-treks' },
  { id: 'ql-rolwaling', label: 'Rolwaling Hub', href: 'rolwaling-region-treks' },
  { id: 'ql-restricted', label: 'Restricted Area Treks', href: 'restricted-area-treks-nepal' },
  { id: 'ql-peaks', label: 'Peak Climbing in Nepal', href: 'peak-climbing-nepal' },
];

export const DEFAULT_TREKS_HUB_FILTER_DATA: TreksHubFilterData = {
  layoutStyle: 'treks_hub_filter',
  showQuickLinks: true,
  quickLinksTitle: 'Explore Regional & Topical Hub Guides:',
  quickLinks: DEFAULT_TREKS_HUB_QUICK_LINKS,
  showFilterBar: true,
  filterTitle: 'Filter Trekking Packages',
  regionLabel: 'Region',
  regionOptions: [
    { value: 'all', label: 'All Regions' },
    { value: 'everest', label: 'Everest Region' },
    { value: 'annapurna', label: 'Annapurna Region' },
    { value: 'langtang', label: 'Langtang Region' },
    { value: 'manaslu', label: 'Manaslu Region' },
    { value: 'mustang', label: 'Mustang Region' },
  ],
  durationLabel: 'Duration',
  durationOptions: [
    { value: 'all', label: 'All Durations' },
    { value: 'short', label: '1 - 7 Days' },
    { value: 'medium', label: '8 - 12 Days' },
    { value: 'long', label: '13+ Days' },
  ],
  difficultyLabel: 'Difficulty',
  difficultyOptions: [
    { value: 'all', label: 'All Levels' },
    { value: 'easy-moderate', label: 'Easy to Moderate' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'challenging', label: 'Challenging' },
  ],
  seasonLabel: 'Best Season',
  seasonOptions: [
    { value: 'all', label: 'All Seasons' },
    { value: 'spring', label: 'Spring (Mar-May)' },
    { value: 'autumn', label: 'Autumn (Sep-Nov)' },
    { value: 'winter', label: 'Winter (Dec-Feb)' },
  ],
  resetButtonLabel: 'Reset Filters',
};

function normalizeFilterOptions(
  raw: unknown,
  fallback: TreksHubFilterOption[]
): TreksHubFilterOption[] {
  const arr = asArr<Record<string, unknown>>(raw)
    .map((o) => ({
      value: asStr(o.value).trim(),
      label: asStr(o.label).trim(),
    }))
    .filter((o) => o.value || o.label);
  return arr.length > 0 ? arr : fallback.map((o) => ({ ...o }));
}

export function normalizeTreksHubFilterData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): TreksHubFilterData {
  const c = asObj(contentJson);
  const rawLinks = asArr<Record<string, unknown>>(c.quickLinks);
  const quickLinks: TreksHubQuickLink[] =
    rawLinks.length > 0
      ? rawLinks.map((ql, idx) => ({
          id: asStr(ql.id) || `ql-${idx + 1}`,
          label: asStr(ql.label || ql.title),
          href: asStr(ql.href || ql.url),
        }))
      : DEFAULT_TREKS_HUB_QUICK_LINKS.map((ql) => ({ ...ql }));

  return {
    layoutStyle: 'treks_hub_filter',
    showQuickLinks: asBool(c.showQuickLinks, true),
    quickLinksTitle:
      asStr(c.quickLinksTitle) || DEFAULT_TREKS_HUB_FILTER_DATA.quickLinksTitle,
    quickLinks,
    showFilterBar: asBool(c.showFilterBar, true),
    filterTitle:
      asStr(c.filterTitle) ||
      asStr(heading) ||
      DEFAULT_TREKS_HUB_FILTER_DATA.filterTitle,
    regionLabel: asStr(c.regionLabel) || DEFAULT_TREKS_HUB_FILTER_DATA.regionLabel,
    regionOptions: normalizeFilterOptions(
      c.regionOptions,
      DEFAULT_TREKS_HUB_FILTER_DATA.regionOptions
    ),
    durationLabel:
      asStr(c.durationLabel) || DEFAULT_TREKS_HUB_FILTER_DATA.durationLabel,
    durationOptions: normalizeFilterOptions(
      c.durationOptions,
      DEFAULT_TREKS_HUB_FILTER_DATA.durationOptions
    ),
    difficultyLabel:
      asStr(c.difficultyLabel) || DEFAULT_TREKS_HUB_FILTER_DATA.difficultyLabel,
    difficultyOptions: normalizeFilterOptions(
      c.difficultyOptions,
      DEFAULT_TREKS_HUB_FILTER_DATA.difficultyOptions
    ),
    seasonLabel: asStr(c.seasonLabel) || DEFAULT_TREKS_HUB_FILTER_DATA.seasonLabel,
    seasonOptions: normalizeFilterOptions(
      c.seasonOptions,
      DEFAULT_TREKS_HUB_FILTER_DATA.seasonOptions
    ),
    resetButtonLabel:
      asStr(c.resetButtonLabel) || DEFAULT_TREKS_HUB_FILTER_DATA.resetButtonLabel,
  };
}

export function serializeTreksHubFilterContent(
  existing: Record<string, unknown> | null | undefined,
  data: TreksHubFilterData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'treks_hub_filter',
    showQuickLinks: data.showQuickLinks,
    quickLinksTitle: data.quickLinksTitle,
    quickLinks: data.quickLinks,
    showFilterBar: data.showFilterBar,
    filterTitle: data.filterTitle,
    regionLabel: data.regionLabel,
    regionOptions: data.regionOptions,
    durationLabel: data.durationLabel,
    durationOptions: data.durationOptions,
    difficultyLabel: data.difficultyLabel,
    difficultyOptions: data.difficultyOptions,
    seasonLabel: data.seasonLabel,
    seasonOptions: data.seasonOptions,
    resetButtonLabel: data.resetButtonLabel,
    items: data.quickLinks.map((ql) => ({
      badge: 'Hub Guide',
      title: ql.label,
      description: '',
      linkLabel: ql.label,
      linkUrl: ql.href,
    })),
  };
}

// ============================================================================
// 3. TREKS GRID LISTING (`treks_hub_listing`)
// ============================================================================

export interface TreksHubListingData {
  layoutStyle: 'treks_hub_listing';
  headingPrefix: string;
  totalCountOverride: number | null;
  sortLabel: string;
  columns: 2 | 3;
  enableCmsLiveSync: boolean;
  cardCtaLabel: string;
  cardTriggerLabel: string;
  cardTrustNote: string;
  emptyStateTitle: string;
  emptyStateDescription: string;
  emptyStateButtonLabel: string;
}

export const DEFAULT_TREKS_HUB_LISTING_DATA: TreksHubListingData = {
  layoutStyle: 'treks_hub_listing',
  headingPrefix: 'Showing All Available Treks',
  totalCountOverride: 39,
  sortLabel: 'Sorted by Popularity',
  columns: 3,
  enableCmsLiveSync: true,
  cardCtaLabel: 'Inquire Now',
  cardTriggerLabel: 'Trip highlights & details',
  cardTrustNote: '✓ Licensed Local Operator',
  emptyStateTitle: 'No exact treks matched those filters',
  emptyStateDescription:
    'Try resetting filters or contact our team for a custom route.',
  emptyStateButtonLabel: 'Show All Treks',
};

export function normalizeTreksHubListingData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): TreksHubListingData {
  const c = asObj(contentJson);
  const rawHeading = asStr(heading).trim();
  const countMatch = rawHeading.match(/\((\d+)\)\s*$/);
  const cleanedPrefix = rawHeading.replace(/\s*\(\d+\)\s*$/, '').trim();
  const rawOverride =
    c.totalCountOverride !== undefined && c.totalCountOverride !== null && c.totalCountOverride !== ''
      ? Number(c.totalCountOverride)
      : countMatch
        ? Number(countMatch[1])
        : DEFAULT_TREKS_HUB_LISTING_DATA.totalCountOverride;

  return {
    layoutStyle: 'treks_hub_listing',
    headingPrefix:
      asStr(c.headingPrefix) ||
      cleanedPrefix ||
      DEFAULT_TREKS_HUB_LISTING_DATA.headingPrefix,
    totalCountOverride:
      rawOverride !== null && Number.isFinite(rawOverride) && rawOverride > 0
        ? rawOverride
        : null,
    sortLabel: asStr(c.sortLabel) || DEFAULT_TREKS_HUB_LISTING_DATA.sortLabel,
    columns: c.columns === 2 || c.columns === '2' ? 2 : 3,
    enableCmsLiveSync: asBool(c.enableCmsLiveSync, true),
    cardCtaLabel:
      asStr(c.cardCtaLabel) || DEFAULT_TREKS_HUB_LISTING_DATA.cardCtaLabel,
    cardTriggerLabel:
      asStr(c.cardTriggerLabel) || DEFAULT_TREKS_HUB_LISTING_DATA.cardTriggerLabel,
    cardTrustNote:
      asStr(c.cardTrustNote) || DEFAULT_TREKS_HUB_LISTING_DATA.cardTrustNote,
    emptyStateTitle:
      asStr(c.emptyStateTitle) || DEFAULT_TREKS_HUB_LISTING_DATA.emptyStateTitle,
    emptyStateDescription:
      asStr(c.emptyStateDescription) ||
      DEFAULT_TREKS_HUB_LISTING_DATA.emptyStateDescription,
    emptyStateButtonLabel:
      asStr(c.emptyStateButtonLabel) ||
      DEFAULT_TREKS_HUB_LISTING_DATA.emptyStateButtonLabel,
  };
}

export function serializeTreksHubListingContent(
  existing: Record<string, unknown> | null | undefined,
  data: TreksHubListingData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'treks_hub_listing',
    headingPrefix: data.headingPrefix,
    totalCountOverride: data.totalCountOverride,
    sortLabel: data.sortLabel,
    columns: data.columns,
    enableCmsLiveSync: data.enableCmsLiveSync,
    cardCtaLabel: data.cardCtaLabel,
    cardTriggerLabel: data.cardTriggerLabel,
    cardTrustNote: data.cardTrustNote,
    emptyStateTitle: data.emptyStateTitle,
    emptyStateDescription: data.emptyStateDescription,
    emptyStateButtonLabel: data.emptyStateButtonLabel,
  };
}

// ============================================================================
// 4. REGIONAL COMPARISON GUIDE TABLE (`treks_hub_comparison`)
// ============================================================================

export interface TreksHubComparisonRow {
  id: string;
  regionName: string;
  icon: TreksHubIconKey;
  tone: TreksHubToneKey;
  durationRange: string;
  maxAltitude: string;
  keyHighlights: string;
  trailAccess: string;
  guideLabel: string;
  guideUrl: string;
}

export interface TreksHubComparisonData {
  layoutStyle: 'treks_hub_comparison';
  heading: string;
  intro: string;
  columns: [string, string, string, string, string, string];
  rows: TreksHubComparisonRow[];
}

export const DEFAULT_TREKS_HUB_COMPARISON_ROWS: TreksHubComparisonRow[] = [
  {
    id: 'cmp-everest',
    regionName: 'Everest / Khumbu',
    icon: 'mountain',
    tone: 'emerald',
    durationRange: '7 – 22 Days',
    maxAltitude: '5,545 m – 6,476 m',
    keyHighlights: 'Mt. Everest views, Sherpa monasteries, Gokyo Lakes & Cho La',
    trailAccess: 'Lukla flight or Phaplu drive; comfort teahouses',
    guideLabel: 'Explore Everest',
    guideUrl: 'everest-region-treks',
  },
  {
    id: 'cmp-annapurna',
    regionName: 'Annapurna Region',
    icon: 'sunrise',
    tone: 'amber',
    durationRange: '4 – 18 Days',
    maxAltitude: '3,210 m – 5,416 m',
    keyHighlights: 'Annapurna Sanctuary, Thorong La Pass, Tilicho Lake, Poon Hill',
    trailAccess: 'Pokhara highway or 25-min flight; varied lodges',
    guideLabel: 'Explore Annapurna',
    guideUrl: 'annapurna-region-treks',
  },
  {
    id: 'cmp-langtang',
    regionName: 'Langtang & Helambu',
    icon: 'trees',
    tone: 'teal',
    durationRange: '6 – 16 Days',
    maxAltitude: '3,870 m – 4,984 m',
    keyHighlights: 'Tamang heritage, alpine glacier valleys, sacred Gosaikunda Lake',
    trailAccess: 'Overland drive north of Kathmandu (no domestic flight)',
    guideLabel: 'Explore Langtang',
    guideUrl: 'langtang-region-treks',
  },
  {
    id: 'cmp-manaslu',
    regionName: 'Manaslu & Tsum Valley',
    icon: 'compass',
    tone: 'blue',
    durationRange: '12 – 22 Days',
    maxAltitude: '5,106 m (Larke La)',
    keyHighlights: 'Tibetan-border monasteries, quiet trails, 8th highest peak circuit',
    trailAccess: 'Restricted Area Permit (min 2 trekkers) + private jeep',
    guideLabel: 'Explore Manaslu',
    guideUrl: 'manaslu-region-treks',
  },
  {
    id: 'cmp-mustang',
    regionName: 'Upper & Lower Mustang',
    icon: 'sun',
    tone: 'rose',
    durationRange: '8 – 14 Days',
    maxAltitude: '3,840 m – 4,230 m',
    keyHighlights: 'Walled kingdom Lo Manthang, red canyons, sky caves, monsoon-dry',
    trailAccess: 'Jomsom flight or Kali Gandaki jeep; rain-shadow climate',
    guideLabel: 'Explore Mustang',
    guideUrl: 'mustang-region-treks',
  },
  {
    id: 'cmp-remote',
    regionName: 'Eastern & Far-West Wilds',
    icon: 'peaks',
    tone: 'violet',
    durationRange: '15 – 24 Days',
    maxAltitude: '4,039 m – 5,755 m',
    keyHighlights: 'Kanchenjunga, Makalu, Dhaulagiri & Rara alpine wilderness',
    trailAccess: 'Teahouse & supported camping expeditions',
    guideLabel: 'Remote Hubs',
    guideUrl: 'kanchenjunga-region-treks',
  },
];

export const DEFAULT_TREKS_HUB_COMPARISON_DATA: TreksHubComparisonData = {
  layoutStyle: 'treks_hub_comparison',
  heading: 'How to Choose the Right Himalayan Trek in Nepal',
  intro:
    "With 39 established itineraries across Nepal's highest massifs, matching the right region to your timeline, altitude tolerance, and cultural interests makes all the difference. Compare our primary trekking corridors side by side below:",
  columns: [
    'Trekking Region',
    'Duration Range',
    'Max Altitude',
    'Key Highlights',
    'Trail & Access',
    'Region Guide',
  ],
  rows: DEFAULT_TREKS_HUB_COMPARISON_ROWS,
};

export function normalizeTreksHubComparisonData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TreksHubComparisonData {
  const c = asObj(contentJson);
  const rawCols = Array.isArray(c.columns) ? c.columns.map(asStr) : [];
  const columns: [string, string, string, string, string, string] = [
    rawCols[0] || DEFAULT_TREKS_HUB_COMPARISON_DATA.columns[0],
    rawCols[1] || DEFAULT_TREKS_HUB_COMPARISON_DATA.columns[1],
    rawCols[2] || DEFAULT_TREKS_HUB_COMPARISON_DATA.columns[2],
    rawCols[3] || DEFAULT_TREKS_HUB_COMPARISON_DATA.columns[3],
    rawCols[4] || DEFAULT_TREKS_HUB_COMPARISON_DATA.columns[4],
    rawCols[5] || DEFAULT_TREKS_HUB_COMPARISON_DATA.columns[5],
  ];

  const structuredRows = asArr<Record<string, unknown>>(c.regionRows);
  let rows: TreksHubComparisonRow[] = [];

  if (structuredRows.length > 0) {
    rows = structuredRows.map((r, idx) => {
      const def =
        DEFAULT_TREKS_HUB_COMPARISON_ROWS[idx] ||
        DEFAULT_TREKS_HUB_COMPARISON_ROWS[0];
      return {
        id: asStr(r.id) || `cmp-row-${idx + 1}`,
        regionName: asStr(r.regionName),
        icon: asIcon(r.icon, def.icon),
        tone: asTone(r.tone, def.tone),
        durationRange: asStr(r.durationRange),
        maxAltitude: asStr(r.maxAltitude),
        keyHighlights: asStr(r.keyHighlights),
        trailAccess: asStr(r.trailAccess),
        guideLabel: asStr(r.guideLabel),
        guideUrl: asStr(r.guideUrl),
      };
    });
  } else if (Array.isArray(c.rows) && c.rows.length > 0) {
    // Support upgrading from generic comparison_table rows[][]
    rows = (c.rows as unknown[]).map((rawRow, idx) => {
      const cells = Array.isArray(rawRow) ? rawRow.map(asStr) : [];
      const def =
        DEFAULT_TREKS_HUB_COMPARISON_ROWS[idx] ||
        DEFAULT_TREKS_HUB_COMPARISON_ROWS[0];
      return {
        id: `cmp-row-${idx + 1}`,
        regionName: cells[0] || def.regionName,
        icon: def.icon,
        tone: def.tone,
        durationRange: cells[1] || def.durationRange,
        maxAltitude: cells[2] || def.maxAltitude,
        keyHighlights: cells[3] || def.keyHighlights,
        trailAccess: cells[4] || def.trailAccess,
        guideLabel: cells[5] || def.guideLabel,
        guideUrl: def.guideUrl,
      };
    });
  } else {
    rows = DEFAULT_TREKS_HUB_COMPARISON_ROWS.map((r) => ({ ...r }));
  }

  return {
    layoutStyle: 'treks_hub_comparison',
    heading:
      asStr(c.heading) ||
      asStr(heading) ||
      DEFAULT_TREKS_HUB_COMPARISON_DATA.heading,
    intro:
      asStr(c.intro) ||
      asStr(subheading) ||
      DEFAULT_TREKS_HUB_COMPARISON_DATA.intro,
    columns,
    rows,
  };
}

export function serializeTreksHubComparisonContent(
  existing: Record<string, unknown> | null | undefined,
  data: TreksHubComparisonData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'treks_hub_comparison',
    heading: data.heading,
    intro: data.intro,
    columns: data.columns,
    regionRows: data.rows,
    // Keep generic comparison_table rows[][] synchronized for fallback compatibility
    rows: data.rows.map((r) => [
      r.regionName,
      r.durationRange,
      r.maxAltitude,
      r.keyHighlights,
      r.trailAccess,
      r.guideLabel,
    ]),
  };
}

// ============================================================================
// 5. BEST SEASONS FOR TREKKING (`treks_hub_seasons`)
// ============================================================================

export interface TreksHubSeasonCard {
  id: string;
  badge: string;
  title: string;
  description: string;
  icon: TreksHubIconKey;
  tone: TreksHubToneKey;
}

export interface TreksHubSeasonsData {
  layoutStyle: 'treks_hub_seasons';
  heading: string;
  intro: string;
  seasons: TreksHubSeasonCard[];
}

export const DEFAULT_TREKS_HUB_SEASONS: TreksHubSeasonCard[] = [
  {
    id: 'season-autumn',
    badge: 'Autumn (Sep – Nov)',
    title: 'Peak Crisp Clarity',
    description:
      'Post-monsoon crystal skies bring stable mountain weather across Everest, Annapurna, Manaslu, and Kanchenjunga alongside lively Dashain & Tihar festivals.',
    icon: 'leaf',
    tone: 'emerald',
  },
  {
    id: 'season-spring',
    badge: 'Spring (Mar – May)',
    title: 'Blooming Rhododendrons',
    description:
      'Long daylight hours, warmer daytime pass crossings, glowing scarlet forests on Poon Hill & Mardi Himal, and ideal climbing windows on Mera & Island Peak.',
    icon: 'flower',
    tone: 'amber',
  },
  {
    id: 'season-winter',
    badge: 'Winter (Dec – Feb)',
    title: 'Quiet Trails & Cobalt Skies',
    description:
      'Unmatched solitude and razor-sharp morning peaks on lower-to-mid routes like Pikey Peak, Mohare Danda, Panchase, and Ghorepani with cool crisp nights.',
    icon: 'snowflake',
    tone: 'blue',
  },
  {
    id: 'season-monsoon',
    badge: 'Summer / Monsoon (Jun – Aug)',
    title: 'Rain-Shadow Kingdoms',
    description:
      'Cross the main Himalayan barrier into dry Tibetan rain-shadow corridors — Upper Mustang, Lower Mustang, and Nar Phu stay sunny while terraced valleys shine emerald green.',
    icon: 'cloud_rain',
    tone: 'violet',
  },
];

export const DEFAULT_TREKS_HUB_SEASONS_DATA: TreksHubSeasonsData = {
  layoutStyle: 'treks_hub_seasons',
  heading: 'Best Seasons for Trekking in the Nepal Himalayas',
  intro:
    'Nepal welcomes trekkers twelve months of the year when you match the elevation band and geography to the seasonal calendar:',
  seasons: DEFAULT_TREKS_HUB_SEASONS,
};

export function normalizeTreksHubSeasonsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TreksHubSeasonsData {
  const c = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(c.seasons).length > 0
      ? asArr<Record<string, unknown>>(c.seasons)
      : asArr<Record<string, unknown>>(c.items);

  const seasons: TreksHubSeasonCard[] =
    rawList.length > 0
      ? rawList.map((item, idx) => {
          const def =
            DEFAULT_TREKS_HUB_SEASONS[idx] || DEFAULT_TREKS_HUB_SEASONS[0];
          return {
            id: asStr(item.id) || `season-${idx + 1}`,
            badge: asStr(item.badge) || def.badge,
            title: asStr(item.title),
            description: asStr(item.description),
            icon: asIcon(item.icon, def.icon),
            tone: asTone(item.tone, def.tone),
          };
        })
      : DEFAULT_TREKS_HUB_SEASONS.map((s) => ({ ...s }));

  return {
    layoutStyle: 'treks_hub_seasons',
    heading:
      asStr(c.heading) || asStr(heading) || DEFAULT_TREKS_HUB_SEASONS_DATA.heading,
    intro:
      asStr(c.intro) || asStr(subheading) || DEFAULT_TREKS_HUB_SEASONS_DATA.intro,
    seasons,
  };
}

export function serializeTreksHubSeasonsContent(
  existing: Record<string, unknown> | null | undefined,
  data: TreksHubSeasonsData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'treks_hub_seasons',
    heading: data.heading,
    intro: data.intro,
    seasons: data.seasons,
    items: data.seasons.map((s) => ({
      badge: s.badge,
      title: s.title,
      description: s.description,
    })),
  };
}

// ============================================================================
// 6. PREPARATION & LOGISTICS HIGHLIGHTS (`treks_hub_preparation`)
// ============================================================================

export interface TreksHubHighlightCard {
  id: string;
  icon: TreksHubIconKey;
  title: string;
  description: string;
}

export interface TreksHubPreparationData {
  layoutStyle: 'treks_hub_preparation';
  heading: string;
  intro: string;
  cards: TreksHubHighlightCard[];
}

export const DEFAULT_TREKS_HUB_PREPARATION_CARDS: TreksHubHighlightCard[] = [
  {
    id: 'prep-permits',
    icon: 'file_text',
    title: 'All National Park & RAP Permits Included',
    description:
      'Sagarmatha, Annapurna (ACAP), Manaslu (MCAP/RAP), Langtang, and Upper Mustang permits are prepared cleanly in Kathmandu ahead of departure — zero government office queues on your holiday.',
  },
  {
    id: 'prep-acclimatization',
    icon: 'activity',
    title: 'Conservative Acclimatization & Daily Oximetry',
    description:
      'Every itinerary crossing 3,500m prioritizes safe sleeping-altitude increments, scheduled acclimatization hikes, twice-daily pulse oximeter checks, and trained wilderness emergency evacuation support.',
  },
  {
    id: 'prep-rentals',
    icon: 'package',
    title: 'Thamel Equipment Rentals (USD $1/Day)',
    description:
      'Travel light from home — rent sub-zero sleeping bags, 800-fill down jackets, microspikes, and trekking poles directly from our Thamel gear store, plus receive complimentary waterproof trek duffels.',
  },
  {
    id: 'prep-guides',
    icon: 'users',
    title: 'Salaried Local Sherpa & Mountain Guides',
    description:
      'Our government-licensed guides and insured porters work year-round on fair living wages, bringing deep regional storytelling, weather judgment, and priority bookings at cozy family teahouses.',
  },
];

export const DEFAULT_TREKS_HUB_PREPARATION_DATA: TreksHubPreparationData = {
  layoutStyle: 'treks_hub_preparation',
  heading: 'Essential Nepal Trekking Preparation & Logistics',
  intro:
    'From government permit paperwork to altitude safety monitoring and Kathmandu equipment rentals, every logistical layer is managed locally before your boots touch the trail:',
  cards: DEFAULT_TREKS_HUB_PREPARATION_CARDS,
};

export function normalizeTreksHubPreparationData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TreksHubPreparationData {
  const c = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(c.cards).length > 0
      ? asArr<Record<string, unknown>>(c.cards)
      : asArr<Record<string, unknown>>(c.items);

  const cards: TreksHubHighlightCard[] =
    rawList.length > 0
      ? rawList.map((item, idx) => {
          const def =
            DEFAULT_TREKS_HUB_PREPARATION_CARDS[idx] ||
            DEFAULT_TREKS_HUB_PREPARATION_CARDS[0];
          return {
            id: asStr(item.id) || `prep-${idx + 1}`,
            icon: asIcon(item.icon, def.icon),
            title: asStr(item.title),
            description: asStr(item.description),
          };
        })
      : DEFAULT_TREKS_HUB_PREPARATION_CARDS.map((card) => ({ ...card }));

  return {
    layoutStyle: 'treks_hub_preparation',
    heading:
      asStr(c.heading) ||
      asStr(heading) ||
      DEFAULT_TREKS_HUB_PREPARATION_DATA.heading,
    intro:
      asStr(c.intro) ||
      asStr(subheading) ||
      DEFAULT_TREKS_HUB_PREPARATION_DATA.intro,
    cards,
  };
}

export function serializeTreksHubPreparationContent(
  existing: Record<string, unknown> | null | undefined,
  data: TreksHubPreparationData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'treks_hub_preparation',
    heading: data.heading,
    intro: data.intro,
    cards: data.cards,
    items: data.cards.map((card) => ({
      badge: 'Logistics',
      title: card.title,
      description: card.description,
    })),
  };
}

// ============================================================================
// 7. WHY BOOK YOUR NEPAL TREK WITH US (`treks_hub_why_book`)
// ============================================================================

export interface TreksHubWhyBookData {
  layoutStyle: 'treks_hub_why_book';
  heading: string;
  intro: string;
  cards: TreksHubHighlightCard[];
}

export const DEFAULT_TREKS_HUB_WHY_BOOK_CARDS: TreksHubHighlightCard[] = [
  {
    id: 'why-licensed',
    icon: 'shield',
    title: 'Government Licensed & TAAN / NMA Registered',
    description:
      'Officially accredited with Nepal Tourism Board, TAAN, NMA, and KEEP so permits, flights, and rescue protocols stay legally compliant at every checkpoint.',
  },
  {
    id: 'why-pricing',
    icon: 'credit_card',
    title: 'Transparent Direct Local Pricing & Group Discounts',
    description:
      'Tiered per-person rates automatically drop as your group grows, with zero hidden agency fees or surprise trailhead surcharges.',
  },
  {
    id: 'why-groups',
    icon: 'clock',
    title: 'Guaranteed Small Groups & Custom Private Pacing',
    description:
      'Join scheduled 2026–2027 departures solo or depart privately any day of the year with extra acclimatization days or luxury lodge upgrades built in.',
  },
  {
    id: 'why-support',
    icon: 'star',
    title: '5.0-Rated Support From Arrival to Departure',
    description:
      'Private airport pickups, pre-trek gear briefings, real-time Lukla weather monitoring, and 24/7 Kathmandu operations WhatsApp desk throughout your trek.',
  },
];

export const DEFAULT_TREKS_HUB_WHY_BOOK_DATA: TreksHubWhyBookData = {
  layoutStyle: 'treks_hub_why_book',
  heading: 'Why Book Your Nepal Trek with Namaste Hiking Trek?',
  intro:
    'Booking directly with an accredited Kathmandu mountain operator puts real local experience on the trail beside you — without offshore middlemen or padded commissions.',
  cards: DEFAULT_TREKS_HUB_WHY_BOOK_CARDS,
};

export function normalizeTreksHubWhyBookData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TreksHubWhyBookData {
  const c = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(c.cards).length > 0
      ? asArr<Record<string, unknown>>(c.cards)
      : asArr<Record<string, unknown>>(c.items);

  const cards: TreksHubHighlightCard[] =
    rawList.length > 0
      ? rawList.map((item, idx) => {
          const def =
            DEFAULT_TREKS_HUB_WHY_BOOK_CARDS[idx] ||
            DEFAULT_TREKS_HUB_WHY_BOOK_CARDS[0];
          return {
            id: asStr(item.id) || `why-${idx + 1}`,
            icon: asIcon(item.icon, def.icon),
            title: asStr(item.title),
            description: asStr(item.description),
          };
        })
      : DEFAULT_TREKS_HUB_WHY_BOOK_CARDS.map((card) => ({ ...card }));

  return {
    layoutStyle: 'treks_hub_why_book',
    heading:
      asStr(c.heading) ||
      asStr(heading) ||
      DEFAULT_TREKS_HUB_WHY_BOOK_DATA.heading,
    intro:
      asStr(c.intro) || asStr(subheading) || DEFAULT_TREKS_HUB_WHY_BOOK_DATA.intro,
    cards,
  };
}

export function serializeTreksHubWhyBookContent(
  existing: Record<string, unknown> | null | undefined,
  data: TreksHubWhyBookData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'treks_hub_why_book',
    heading: data.heading,
    intro: data.intro,
    cards: data.cards,
    items: data.cards.map((card) => ({
      badge: 'Why Namaste',
      title: card.title,
      description: card.description,
    })),
  };
}

// ============================================================================
// 8. CATEGORIZED NEPAL TREKKING FAQS (`treks_hub_faq`)
// ============================================================================

export interface TreksHubFaqItem {
  id: string;
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

export interface TreksHubFaqCategory {
  key: string;
  label: string;
  items: TreksHubFaqItem[];
}

export interface TreksHubFaqData {
  layoutStyle: 'treks_hub_faq';
  headingLead: string;
  headingHighlight: string;
  subtitle: string;
  singleOpenPerCategory: boolean;
  categories: TreksHubFaqCategory[];
}

export const DEFAULT_TREKS_HUB_FAQ_CATEGORIES: TreksHubFaqCategory[] = [
  {
    key: 'general',
    label: 'Choosing a Trek',
    items: [
      {
        id: 'general-1',
        defaultOpen: true,
        question: 'Which Nepal trek is best for first-time Himalayan trekkers?',
        answer:
          'Annapurna Base Camp (12 days), Langtang Valley (8–11 days), and Ghorepani Poon Hill (5 days) are top beginner-friendly options with comfortable lodge spacing and gradual altitude gain. Travelers wanting the iconic high-altitude goal can also succeed comfortably on our 14–16 day Everest Base Camp itinerary with two acclimatization stops.',
      },
      {
        id: 'general-2',
        question: 'What is the difference between Everest and Annapurna treks?',
        answer:
          'Everest region treks typically fly into Lukla (2,860m), immerse you in Sherpa Buddhist villages beneath four 8,000m giants, and sit above 3,800m for several nights. Annapurna routes start closer to Pokhara by road, travel through diverse subtropical terraces and deep Kali Gandaki gorges, and finish with natural hot springs or dramatic Thorong La pass views.',
      },
      {
        id: 'general-3',
        question: 'When are the best months for clear Himalayan visibility in Nepal?',
        answer:
          'Autumn (September to November) and Spring (March to May) deliver the highest stability and crisp sunrise mountain views across Everest, Annapurna, Manaslu, and Langtang. Winter suits low-to-mid elevation routes like Poon Hill, Pikey Peak, and Helambu, while monsoon months (June to August) shift cleanly into rain-shadow trans-Himalayan trails like Upper Mustang and Dolpo.',
      },
    ],
  },
  {
    key: 'permits',
    label: 'Permits & Regulations',
    items: [
      {
        id: 'permits-1',
        defaultOpen: true,
        question: 'Are Nepal trekking permits and TIMS cards included in the package price?',
        answer:
          'Yes. Every trek package includes all required National Park or Conservation Area entry permits (such as Sagarmatha, ACAP, MCAP, or Langtang National Park) along with required municipal and restricted area permits prepared prior to departure.',
      },
      {
        id: 'permits-2',
        question: 'Which regions require a Restricted Area Permit (RAP) and a minimum of 2 trekkers?',
        answer:
          'Manaslu Circuit, Tsum Valley, Upper Mustang, Nar Phu Valley, Upper Dolpo, and Kanchenjunga require government Restricted Area Permits issued exclusively through a registered Nepali agency with a licensed guide and at least two paying trekkers.',
      },
      {
        id: 'permits-3',
        question: 'Can solo trekkers join fixed departures on restricted routes?',
        answer:
          'Yes! Solo guests frequently join our scheduled small-group departures to satisfy the two-trekker Restricted Area Permit rule cleanly while sharing guide costs at group rates.',
      },
    ],
  },
  {
    key: 'accommodation',
    label: 'Teahouses & Food',
    items: [
      {
        id: 'accommodation-1',
        defaultOpen: true,
        question: 'What are Himalayan teahouses like along Everest, Annapurna, and Manaslu?',
        answer:
          'Teahouses are family-run mountain lodges offering twin-bed timber rooms, warm quilts, heated communal dining halls around a central stove, and freshly cooked hot meals. Lower villages offer attached en-suite bathrooms, while higher stops above 4,000m prioritize insulation and shared facilities.',
      },
      {
        id: 'accommodation-2',
        question: 'Are vegetarian, vegan, or gluten-free diets supported during treks?',
        answer:
          'Yes. Dal Bhat (lentil soup, rice, seasonal curries), vegetable thukpa, porridge, buckwheat pancakes, potatoes, and fried rice are cooked fresh to order at every lodge. Actually, experienced guides recommend vegetarian dishes above 3,500m where meat has been carried up from lower valleys.',
      },
      {
        id: 'accommodation-3',
        question: 'Can luxury upgrades be arranged on teahouse treks?',
        answer:
          'Yes — on both our Everest Base Camp Luxury Trek and Annapurna Base Camp Luxury Trek, stays incorporate upgraded comfort lodges in major hubs paired with 5-star hotels in Kathmandu and Pokhara.',
      },
    ],
  },
  {
    key: 'health',
    label: 'Altitude & Safety',
    items: [
      {
        id: 'health-1',
        defaultOpen: true,
        question: 'How do your guides manage altitude sickness (AMS) above 3,500m?',
        answer:
          'Every high-altitude itinerary schedules rest and active-acclimatization days at key thresholds (such as Namche Bazaar, Dingboche, Manang, or Sama Gaon). Guides monitor blood oxygen saturation and resting heart rate twice daily with pulse oximeters and carry supplementary medical kits.',
      },
      {
        id: 'health-2',
        question: 'Is travel insurance mandatory before trekking in Nepal?',
        answer:
          'Yes. Every trekker on itineraries exceeding 3,000m must carry travel insurance explicitly covering high-altitude trekking up to your route maximum (typically 5,500m–6,500m) plus emergency helicopter evacuation.',
      },
      {
        id: 'health-3',
        question: 'What happens if Lukla domestic flights are delayed by mountain weather?',
        answer:
          'We advise building a 1–2 day buffer in Kathmandu after Khumbu treks, or upgrading the Lukla sector to a shared helicopter charter from Manthali or Kathmandu when fixed-wing cloud ceilings close temporarily.',
      },
    ],
  },
  {
    key: 'payments',
    label: 'Booking & Pricing',
    items: [
      {
        id: 'payments-1',
        defaultOpen: true,
        question: 'Do you offer group discounts or private departure customization?',
        answer:
          'Yes! Group bookings of 2+ travelers unlock automatic tiered savings listed on every trek page, and every itinerary can be booked either as a scheduled small-group departure or 100% privately customized to your exact arrival dates.',
      },
      {
        id: 'payments-2',
        question: 'Are there any hidden fees beyond the listed package price?',
        answer:
          'Never. All itemized inclusions and exclusions (like personal hot showers, Wi-Fi/charging cards at remote lodges, bar bills, and tips) are transparently documented inside each trek itinerary page prior to deposit.',
      },
      {
        id: 'payments-3',
        question: 'What deposit secures a booking, and can dates be rescheduled?',
        answer:
          'A small online booking deposit locks in your permits, domestic flights, and guide team. Guests benefit from flexible date rescheduling with zero penalty when notified in advance of flight/permit issuance.',
      },
    ],
  },
  {
    key: 'packing',
    label: 'Packing & Porters',
    items: [
      {
        id: 'packing-1',
        defaultOpen: true,
        question: 'Can I rent quality down jackets, sleeping bags, and trekking poles in Kathmandu?',
        answer:
          'Yes! Rather than buying expensive winter mountaineering equipment for one holiday, guests can rent clean sub-zero down jackets, -15°C sleeping bags, microspikes, and trekking poles from us in Thamel from USD $1/day per item.',
      },
      {
        id: 'packing-2',
        question: 'How much luggage will my porter carry during the trek?',
        answer:
          'Each porter carries a maximum safe load of 20–24 kg shared across two trekkers (up to 10–12 kg per person) packed into our complimentary waterproof duffel bags, while surplus city suitcases store free of charge at your Kathmandu hotel.',
      },
      {
        id: 'packing-3',
        question: 'Do you provide packing checklists specific to each elevation band?',
        answer:
          'Yes — every trek detail page features an interactive browser-saved Packing List tailored to that trail’s altitude, season, and technical requirements.',
      },
    ],
  },
];

export const DEFAULT_TREKS_HUB_FAQ_DATA: TreksHubFaqData = {
  layoutStyle: 'treks_hub_faq',
  headingLead: 'Frequently Asked Questions About',
  headingHighlight: 'Trekking in Nepal',
  subtitle:
    'Answers on choosing a trek, permits, teahouses, altitude safety, booking, and packing.',
  singleOpenPerCategory: true,
  categories: DEFAULT_TREKS_HUB_FAQ_CATEGORIES,
};

export function cloneDefaultTreksHubFaqData(): TreksHubFaqData {
  return {
    ...DEFAULT_TREKS_HUB_FAQ_DATA,
    categories: DEFAULT_TREKS_HUB_FAQ_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.map((it) => ({ ...it })),
    })),
  };
}

export function normalizeTreksHubFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TreksHubFaqData {
  const c = asObj(contentJson);
  const rawCats = asArr<Record<string, unknown>>(c.categories);

  let categories: TreksHubFaqCategory[] = [];
  if (rawCats.length > 0) {
    categories = rawCats.map((cat, idx) => {
      const key =
        asStr(cat.key).trim() ||
        `category-${idx + 1}`;
      const rawItems = asArr<Record<string, unknown>>(cat.items);
      return {
        key,
        label: asStr(cat.label) || `Category ${idx + 1}`,
        items: rawItems.map((it, itemIdx) => ({
          id: asStr(it.id) || `${key}-${itemIdx + 1}`,
          question: asStr(it.question),
          answer: asStr(it.answer),
          defaultOpen: asBool(it.defaultOpen, itemIdx === 0),
        })),
      };
    });
  } else if (asArr<Record<string, unknown>>(c.items).length > 0) {
    const flatItems = asArr<Record<string, unknown>>(c.items).map((it, idx) => ({
      id: `general-${idx + 1}`,
      question: asStr(it.question),
      answer: asStr(it.answer),
      defaultOpen: idx === 0,
    }));
    categories = [{ key: 'general', label: 'General Trekking FAQs', items: flatItems }];
  } else {
    categories = cloneDefaultTreksHubFaqData().categories;
  }

  const fullHeading = asStr(heading).trim();
  const hasExplicitParts =
    typeof c.headingLead === 'string' || typeof c.headingHighlight === 'string';
  let lead = asStr(c.headingLead);
  let highlight = asStr(c.headingHighlight);
  if (!hasExplicitParts) {
    if (/trekking in nepal$/i.test(fullHeading)) {
      lead = fullHeading.replace(/trekking in nepal$/i, '').trim();
      highlight = 'Trekking in Nepal';
    } else if (fullHeading) {
      lead = fullHeading;
      highlight = '';
    } else {
      lead = DEFAULT_TREKS_HUB_FAQ_DATA.headingLead;
      highlight = DEFAULT_TREKS_HUB_FAQ_DATA.headingHighlight;
    }
  }

  return {
    layoutStyle: 'treks_hub_faq',
    headingLead: lead,
    headingHighlight: highlight,
    subtitle:
      asStr(c.subtitle) ||
      asStr(subheading) ||
      DEFAULT_TREKS_HUB_FAQ_DATA.subtitle,
    singleOpenPerCategory: asBool(c.singleOpenPerCategory, true),
    categories,
  };
}

export function serializeTreksHubFaqContent(
  existing: Record<string, unknown> | null | undefined,
  data: TreksHubFaqData
): Record<string, unknown> {
  const flatItems = data.categories.flatMap((cat) =>
    cat.items
      .filter((it) => it.question.trim() || it.answer.trim())
      .map((it) => ({
        category: cat.label,
        question: it.question,
        answer: it.answer,
      }))
  );
  return {
    ...asObj(existing),
    layoutStyle: 'treks_hub_faq',
    headingLead: data.headingLead,
    headingHighlight: data.headingHighlight,
    subtitle: data.subtitle,
    singleOpenPerCategory: data.singleOpenPerCategory,
    categories: data.categories,
    items: flatItems,
  };
}

// ============================================================================
// 9. CUSTOM ITINERARY DARK CTA BANNER (`treks_hub_custom_cta`)
// ============================================================================

export type TreksHubCtaTheme = 'dark_navy' | 'midnight_gradient' | 'emerald_deep';

export interface TreksHubCustomCtaData {
  layoutStyle: 'treks_hub_custom_cta';
  heading: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  theme: TreksHubCtaTheme;
}

export const DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA: TreksHubCustomCtaData = {
  layoutStyle: 'treks_hub_custom_cta',
  heading: "Don't see your dream trekking route?",
  description:
    'We specialize in tailor-made Himalayan itineraries, private departures, custom side-trips, and luxury helicopter returns.',
  primaryCtaLabel: 'Plan A Custom Itinerary',
  primaryCtaUrl: 'custom-plan',
  secondaryCtaLabel: '',
  secondaryCtaUrl: '',
  theme: 'dark_navy',
};

export function normalizeTreksHubCustomCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TreksHubCustomCtaData {
  const c = asObj(contentJson);
  const rawTheme = asStr(c.theme).trim();
  const theme: TreksHubCtaTheme =
    rawTheme === 'midnight_gradient' || rawTheme === 'emerald_deep'
      ? rawTheme
      : 'dark_navy';

  return {
    layoutStyle: 'treks_hub_custom_cta',
    heading:
      asStr(c.heading) ||
      asStr(heading) ||
      DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA.heading,
    description:
      asStr(c.description) ||
      asStr(c.body) ||
      asStr(subheading) ||
      DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA.description,
    primaryCtaLabel:
      asStr(c.primaryCtaLabel) ||
      asStr(c.ctaLabel) ||
      DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(c.primaryCtaUrl) ||
      asStr(c.ctaUrl) ||
      DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      typeof c.secondaryCtaLabel === 'string' ? c.secondaryCtaLabel : '',
    secondaryCtaUrl:
      typeof c.secondaryCtaUrl === 'string' ? c.secondaryCtaUrl : '',
    theme,
  };
}

export function serializeTreksHubCustomCtaContent(
  existing: Record<string, unknown> | null | undefined,
  data: TreksHubCustomCtaData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'treks_hub_custom_cta',
    heading: data.heading,
    description: data.description,
    body: data.description,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
    theme: data.theme,
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER (All 9 Sections for /nepal-trekking-packages)
// ============================================================================

export function buildDefaultTreksHubSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_TREKS_HUB_HERO_DATA.title,
      subheading: DEFAULT_TREKS_HUB_HERO_DATA.description,
      contentJson: serializeTreksHubHeroContent({}, DEFAULT_TREKS_HUB_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'hub_links_filter',
      blockType: 'feature_grid',
      heading: DEFAULT_TREKS_HUB_FILTER_DATA.filterTitle,
      subheading: DEFAULT_TREKS_HUB_FILTER_DATA.quickLinksTitle,
      contentJson: serializeTreksHubFilterContent({}, DEFAULT_TREKS_HUB_FILTER_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'treks_listing',
      blockType: 'feature_grid',
      heading: `${DEFAULT_TREKS_HUB_LISTING_DATA.headingPrefix} (${DEFAULT_TREKS_HUB_LISTING_DATA.totalCountOverride})`,
      subheading: DEFAULT_TREKS_HUB_LISTING_DATA.sortLabel,
      contentJson: serializeTreksHubListingContent({}, DEFAULT_TREKS_HUB_LISTING_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'regional_comparison',
      blockType: 'comparison_table',
      heading: DEFAULT_TREKS_HUB_COMPARISON_DATA.heading,
      subheading: DEFAULT_TREKS_HUB_COMPARISON_DATA.intro,
      contentJson: serializeTreksHubComparisonContent(
        {},
        DEFAULT_TREKS_HUB_COMPARISON_DATA
      ),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'best_seasons',
      blockType: 'feature_grid',
      heading: DEFAULT_TREKS_HUB_SEASONS_DATA.heading,
      subheading: DEFAULT_TREKS_HUB_SEASONS_DATA.intro,
      contentJson: serializeTreksHubSeasonsContent(
        {},
        DEFAULT_TREKS_HUB_SEASONS_DATA
      ),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'preparation_logistics',
      blockType: 'feature_grid',
      heading: DEFAULT_TREKS_HUB_PREPARATION_DATA.heading,
      subheading: DEFAULT_TREKS_HUB_PREPARATION_DATA.intro,
      contentJson: serializeTreksHubPreparationContent(
        {},
        DEFAULT_TREKS_HUB_PREPARATION_DATA
      ),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'why_book_treks',
      blockType: 'feature_grid',
      heading: DEFAULT_TREKS_HUB_WHY_BOOK_DATA.heading,
      subheading: DEFAULT_TREKS_HUB_WHY_BOOK_DATA.intro,
      contentJson: serializeTreksHubWhyBookContent(
        {},
        DEFAULT_TREKS_HUB_WHY_BOOK_DATA
      ),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'faqs',
      blockType: 'faq_list',
      heading: `${DEFAULT_TREKS_HUB_FAQ_DATA.headingLead} ${DEFAULT_TREKS_HUB_FAQ_DATA.headingHighlight}`,
      subheading: DEFAULT_TREKS_HUB_FAQ_DATA.subtitle,
      contentJson: serializeTreksHubFaqContent({}, cloneDefaultTreksHubFaqData()),
      sortOrder: 7,
      isVisible: true,
    },
    {
      sectionKey: 'custom_itinerary_cta',
      blockType: 'cta_banner',
      heading: DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA.heading,
      subheading: DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA.description,
      contentJson: serializeTreksHubCustomCtaContent(
        {},
        DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA
      ),
      sortOrder: 8,
      isVisible: true,
    },
  ];
}
