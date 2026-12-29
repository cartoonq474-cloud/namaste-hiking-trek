export type PopularTrekDifficulty =
  | 'easy-moderate'
  | 'moderate'
  | 'moderate-strenuous'
  | 'challenging';

export type PopularTrekSeason = 'spring' | 'autumn' | 'winter' | 'monsoon';

export interface HomePopularTrekRegionTab {
  key: string;
  label: string;
}

export interface HomePopularTrekFinderConfig {
  visible: boolean;
  title: string;
  regionLabel: string;
  durationLabel: string;
  difficultyLabel: string;
  seasonLabel: string;
  searchButtonLabel: string;
}

export interface HomePopularTrekCard {
  id: string;
  slug: string;
  title: string;
  region: string;
  subregion: string;
  durationDays: number;
  difficulty: PopularTrekDifficulty;
  maxAltitudeM: number;
  basePriceUSD: number;
  ratingScore: string;
  reviews: number;
  bestSeason: PopularTrekSeason[];
  imageUrl: string;
  imageAlt: string;
  tags: string[];
  summary: string;
  trustNote: string;
  itineraryLabel: string;
  ctaLabel: string;
}

export interface HomePopularTreksData {
  layoutStyle: 'home_popular_treks_showcase';
  finder: HomePopularTrekFinderConfig;
  regionTabs: HomePopularTrekRegionTab[];
  cards: HomePopularTrekCard[];
  bottomCtaLabel: string;
  bottomCtaUrl: string;
}

export const DEFAULT_HOME_POPULAR_TREKS_HEADING = 'Explore Nepal Trekking Regions & Routes';

export const DEFAULT_HOME_POPULAR_TREKS_SUBHEADING =
  'Embark on a journey to far-flung mountain trails of the globe. From the iconic Sherpa villages of Everest to the serene lakes of Gokyo, our curated selection of Himalayan expeditions offers unforgettable adventure.';

export const DIFFICULTY_OPTIONS: Array<{ value: PopularTrekDifficulty; label: string }> = [
  { value: 'easy-moderate', label: 'Easy to Moderate' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'moderate-strenuous', label: 'Moderate-Strenuous' },
  { value: 'challenging', label: 'Challenging' },
];

export const SEASON_OPTIONS: Array<{ value: PopularTrekSeason; label: string; shortLabel: string }> = [
  { value: 'spring', label: 'Spring (Mar - May)', shortLabel: 'Spring' },
  { value: 'autumn', label: 'Autumn (Sep - Nov)', shortLabel: 'Autumn' },
  { value: 'winter', label: 'Winter (Dec - Feb)', shortLabel: 'Winter' },
  { value: 'monsoon', label: 'Monsoon (Jun - Aug)', shortLabel: 'Monsoon' },
];

export const DURATION_FILTER_OPTIONS = [
  { value: 'all', label: 'All Durations' },
  { value: 'short', label: 'Short (1 - 7 Days)' },
  { value: 'medium', label: 'Medium (8 - 12 Days)' },
  { value: 'long', label: 'Long (13+ Days)' },
] as const;

export const DEFAULT_POPULAR_TREK_REGION_TABS: HomePopularTrekRegionTab[] = [
  { key: 'all', label: 'All Treks' },
  { key: 'everest', label: 'Everest' },
  { key: 'annapurna', label: 'Annapurna' },
  { key: 'langtang', label: 'Langtang' },
  { key: 'manaslu', label: 'Manaslu' },
  { key: 'dhaulagiri', label: 'Dhaulagiri' },
];

export const DEFAULT_POPULAR_TREK_FINDER: HomePopularTrekFinderConfig = {
  visible: false,
  title: 'Find Your Perfect Nepal Trek',
  regionLabel: 'Select Region',
  durationLabel: 'Duration',
  difficultyLabel: 'Difficulty Level',
  seasonLabel: 'Season',
  searchButtonLabel: 'Search Treks',
};

export const DEFAULT_HOME_POPULAR_TREKS_DATA: HomePopularTreksData = {
  layoutStyle: 'home_popular_treks_showcase',
  finder: { ...DEFAULT_POPULAR_TREK_FINDER },
  regionTabs: DEFAULT_POPULAR_TREK_REGION_TABS.map((t) => ({ ...t })),
  bottomCtaLabel: 'Browse All 39 Nepal Trekking Packages →',
  bottomCtaUrl: 'nepal-trekking-packages',
  cards: [
    {
      id: 'ebc-trek',
      slug: 'everest-base-camp-trek',
      title: 'Everest Base Camp Trek',
      region: 'everest',
      subregion: 'Solukhumbu, Everest Region',
      durationDays: 16,
      difficulty: 'challenging',
      maxAltitudeM: 5545,
      basePriceUSD: 1345,
      ratingScore: '5.0',
      reviews: 142,
      bestSeason: ['spring', 'autumn'],
      imageUrl:
        'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
      imageAlt: 'Everest Base Camp Trek Panoramic View',
      tags: ['CLASSIC', 'HIGH ALTITUDE', 'TEAHOUSE'],
      summary:
        'Full teahouse trek to Everest Base Camp (5,364m) and Kala Patthar (5,545m) via Namche Bazaar & Tengboche monastery.',
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    },
    {
      id: 'abc-trek',
      slug: 'annapurna-base-camp-trek',
      title: 'Annapurna Base Camp Trek',
      region: 'annapurna',
      subregion: 'Gandaki, Annapurna Region',
      durationDays: 12,
      difficulty: 'moderate',
      maxAltitudeM: 4130,
      basePriceUSD: 765,
      ratingScore: '5.0',
      reviews: 98,
      bestSeason: ['spring', 'autumn', 'winter'],
      imageUrl:
        'images/treks/annapurna-base-camp/annapurna-base-camp-annapurna-range-sunrise-03.jpg',
      imageAlt: 'Annapurna Base Camp Sanctuary Sunrise Panorama',
      tags: ['HOT SPRINGS', 'SANCTUARY', 'POPULAR'],
      summary:
        'Spectacular journey through rhododendron forests into the heart of Annapurna Sanctuary and natural Jhinu hot springs.',
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    },
    {
      id: 'manaslu-circuit',
      slug: 'manaslu-circuit-trek',
      title: 'Manaslu Circuit Trek',
      region: 'manaslu',
      subregion: 'Gorkha, Manaslu Region',
      durationDays: 15,
      difficulty: 'challenging',
      maxAltitudeM: 5106,
      basePriceUSD: 1130,
      ratingScore: '5.0',
      reviews: 64,
      bestSeason: ['spring', 'autumn'],
      imageUrl:
        'images/treks/manaslu-circuit/manaslu-circuit-suspension-bridge-mountain-view-03.jpg',
      imageAlt: 'Manaslu Circuit Suspension Bridge & Gorge',
      tags: ['RESTRICTED AREA', 'CULTURE', 'REMOTE'],
      summary:
        'Pristine restricted circuit around Mount Manaslu (8,163m) crossing snow-covered Larke La Pass.',
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    },
    {
      id: 'mardi-himal',
      slug: 'mardi-himal-trek',
      title: 'Mardi Himal Ridge Trek',
      region: 'annapurna',
      subregion: 'Kaski, Annapurna Region',
      durationDays: 8,
      difficulty: 'moderate',
      maxAltitudeM: 4500,
      basePriceUSD: 585,
      ratingScore: '5.0',
      reviews: 48,
      bestSeason: ['spring', 'autumn', 'winter'],
      imageUrl:
        'images/treks/mardi-himal/mardi-himal-machhapuchhre-snowy-panorama-15.jpg',
      imageAlt: 'Mardi Himal Ridge Trek with Machhapuchhre Fishtail View',
      tags: ['SHORT TREK', 'RIDGE VIEW', 'BEGINNER'],
      summary:
        'Hidden gem ridge trail offering face-to-face vistas of Mount Fishtail (Machhapuchhre) and Annapurna South.',
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    },
    {
      id: 'gokyo-lakes',
      slug: 'everest-base-camp-with-cho-la-pass-trek',
      title: 'Everest Base Camp with Cho La Pass',
      region: 'everest',
      subregion: 'Solukhumbu, Everest Region',
      durationDays: 19,
      difficulty: 'challenging',
      maxAltitudeM: 5360,
      basePriceUSD: 1535,
      ratingScore: '5.0',
      reviews: 76,
      bestSeason: ['spring', 'autumn'],
      imageUrl:
        'images/treks/everest-cho-la-pass/everest-cho-la-pass-ama-dablam-mountain-view-08.jpg',
      imageAlt: 'Gokyo Lakes & Cho La Pass View of Ama Dablam',
      tags: ['TURQUOISE LAKES', 'HIGH PASS', 'GLACIER'],
      summary:
        'Breathtaking turquoise high-altitude lakes, Ngozumpa glacier, and technical Cho La pass crossing.',
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    },
    {
      id: 'langtang-valley',
      slug: 'langtang-valley-trek',
      title: 'Langtang Valley Trek',
      region: 'langtang',
      subregion: 'Rasuwa, Langtang Region',
      durationDays: 11,
      difficulty: 'moderate',
      maxAltitudeM: 3870,
      basePriceUSD: 590,
      ratingScore: '5.0',
      reviews: 84,
      bestSeason: ['spring', 'autumn'],
      imageUrl:
        'images/treks/langtang-valley/langtang-trek-trekkers-mountain-view-01.jpg',
      imageAlt: 'Langtang Valley Trek with Panoramic Mountain View',
      tags: ['TAMANG CULTURE', 'VALLEY', 'SCENIC'],
      summary:
        'Valley of glaciers close to Kathmandu featuring rich Tamang heritage, yak cheese factories, and Kyanjin Gompa.',
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    },
    {
      id: 'dhaulagiri-circuit-trek',
      slug: 'dhaulagiri-circuit-trek',
      title: 'Dhaulagiri Circuit Trek',
      region: 'dhaulagiri',
      subregion: 'Myagdi & Kali Gandaki Valley',
      durationDays: 20,
      difficulty: 'challenging',
      maxAltitudeM: 5360,
      basePriceUSD: 1950,
      ratingScore: '5.0',
      reviews: 42,
      bestSeason: ['spring', 'autumn'],
      imageUrl:
        'images/treks/dhaulagiri-circuit/dhaulagiri-circuit-mountain-massif-snowfield-01.jpg',
      imageAlt: 'Dhaulagiri Circuit Trek Mountain Massif',
      tags: ['EXPEDITION CAMPING', 'HIGH PASSES', 'REMOTE WILDERNESS'],
      summary:
        'Wilderness high-altitude expedition circuit crossing French Pass (5,360m) and Dhampus Pass (5,250m) with supported camping at Dhaulagiri Base Camp and Hidden Valley.',
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    },
    {
      id: 'pikey-peak-trek',
      slug: 'pikey-peak-trek',
      title: 'Pikey Peak Trek',
      region: 'everest',
      subregion: 'Lower Everest / Solukhumbu',
      durationDays: 9,
      difficulty: 'moderate',
      maxAltitudeM: 4065,
      basePriceUSD: 700,
      ratingScore: '5.0',
      reviews: 68,
      bestSeason: ['spring', 'autumn'],
      imageUrl: 'images/treks/pikey-peak/pikey-peak-himalayan-sunrise-01.jpg',
      imageAlt: 'Pikey Peak Trek Himalayan Sunrise',
      tags: ['PANORAMA', 'SHERPA CULTURE', 'OVERLAND'],
      summary:
        'Overland Himalayan trek via Dhap to Pikey Peak (4,065m) for sunrise views of Everest, Kanchenjunga & Makalu, visiting ancient Sherpa villages & monasteries.',
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    },
    {
      id: 'langtang-gosaikunda',
      slug: 'langtang-gosaikunda-trek',
      title: 'Langtang Gosaikunda Trek',
      region: 'langtang',
      subregion: 'Rasuwa, Langtang Region',
      durationDays: 15,
      difficulty: 'moderate-strenuous',
      maxAltitudeM: 4610,
      basePriceUSD: 705,
      ratingScore: '5.0',
      reviews: 142,
      bestSeason: ['spring', 'autumn'],
      imageUrl:
        'images/treks/gosaikunda-lake/gosaikunda-lake-trek-mountain-panorama-prayer-flags-09.jpg',
      imageAlt: 'Langtang Gosaikunda Trek Mountain Panorama',
      tags: ['HOLY LAKES', 'HIGH PASS', 'TAMANG CULTURE'],
      summary:
        'Combines the glacial valley of Langtang, sacred alpine lakes at Gosaikunda (4,380m), and scenic Laurebina Pass (4,610m).',
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    },
  ],
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function asNum(val: unknown, fallback: number): number {
  const n = Number(String(val ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
}

export function normalizeDifficulty(raw: unknown): PopularTrekDifficulty {
  const s = asStr(raw).trim().toLowerCase().replace(/[_\s]+/g, '-');
  if (s === 'easy' || s === 'easy-moderate' || s === 'easy-to-moderate') return 'easy-moderate';
  if (s === 'moderate-strenuous' || s === 'strenuous') return 'moderate-strenuous';
  if (s === 'challenging' || s === 'hard' || s === 'difficult') return 'challenging';
  return 'moderate';
}

export function formatDifficultyLabel(diff: PopularTrekDifficulty | string): string {
  const normalized = normalizeDifficulty(diff);
  return DIFFICULTY_OPTIONS.find((o) => o.value === normalized)?.label || 'Moderate';
}

export function normalizeRegionKey(raw: unknown): string {
  const s = asStr(raw).trim().toLowerCase();
  if (!s) return 'everest';
  if (s.includes('everest') || s.includes('khumbu')) return 'everest';
  if (s.includes('annapurna')) return 'annapurna';
  if (s.includes('langtang')) return 'langtang';
  if (s.includes('manaslu')) return 'manaslu';
  if (s.includes('dhaulagiri')) return 'dhaulagiri';
  if (s.includes('mustang')) return 'mustang';
  if (s.includes('dolpo')) return 'dolpo';
  if (s.includes('kanchenjunga')) return 'kanchenjunga';
  if (s.includes('makalu')) return 'makalu';
  return s.replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'everest';
}

function normalizeSeasons(raw: unknown): PopularTrekSeason[] {
  if (!Array.isArray(raw)) return ['spring', 'autumn'];
  const valid = new Set<PopularTrekSeason>(['spring', 'autumn', 'winter', 'monsoon']);
  const out = raw
    .map((s) => asStr(s).trim().toLowerCase() as PopularTrekSeason)
    .filter((s) => valid.has(s));
  return out.length > 0 ? Array.from(new Set(out)) : ['spring', 'autumn'];
}

function normalizeCard(raw: unknown, idx: number): HomePopularTrekCard {
  const o = asObj(raw);
  const title = asStr(o.title).trim();
  const slugFromHref = asStr(o.slug || o.href || o.linkUrl)
    .replace(/^(\.\.\/)+/, '')
    .replace(/^\/+/, '')
    .replace(/^treks\//i, '')
    .replace(/\.html$/i, '')
    .trim();
  const slug =
    slugFromHref ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') ||
    `popular-trek-${idx + 1}`;

  const tags = Array.isArray(o.tags)
    ? o.tags.map((t) => asStr(t).trim().toUpperCase()).filter(Boolean)
    : [];

  return {
    id: asStr(o.id).trim() || slug,
    slug,
    title: title || `Trek Package #${idx + 1}`,
    region: normalizeRegionKey(o.region || o.subregion),
    subregion: asStr(o.subregion) || 'Nepal Himalaya',
    durationDays: asNum(o.durationDays ?? o.duration, 12),
    difficulty: normalizeDifficulty(o.difficulty),
    maxAltitudeM: asNum(o.maxAltitudeM ?? o.maxAltitude, 4500),
    basePriceUSD: asNum(o.basePriceUSD ?? o.price, 950),
    ratingScore: asStr(o.ratingScore).trim() || '5.0',
    reviews: asNum(o.reviews, 48),
    bestSeason: normalizeSeasons(o.bestSeason),
    imageUrl: asStr(o.imageUrl || o.image),
    imageAlt: asStr(o.imageAlt) || title || 'Nepal Trekking Package',
    tags: tags.length > 0 ? tags : ['HIMALAYAN TREK', 'TEAHOUSE'],
    summary: asStr(o.summary || o.description),
    trustNote: asStr(o.trustNote).trim() || 'Licensed Local Operator',
    itineraryLabel: asStr(o.itineraryLabel).trim() || 'View Itinerary →',
    ctaLabel: asStr(o.ctaLabel).trim() || 'Inquire Now',
  };
}

export function cloneDefaultHomePopularTreksData(): HomePopularTreksData {
  return {
    layoutStyle: 'home_popular_treks_showcase',
    finder: { ...DEFAULT_HOME_POPULAR_TREKS_DATA.finder },
    regionTabs: DEFAULT_HOME_POPULAR_TREKS_DATA.regionTabs.map((t) => ({ ...t })),
    cards: DEFAULT_HOME_POPULAR_TREKS_DATA.cards.map((c) => ({
      ...c,
      tags: [...c.tags],
      bestSeason: [...c.bestSeason],
    })),
    bottomCtaLabel: DEFAULT_HOME_POPULAR_TREKS_DATA.bottomCtaLabel,
    bottomCtaUrl: DEFAULT_HOME_POPULAR_TREKS_DATA.bottomCtaUrl,
  };
}

export function createBlankPopularTrekCard(index: number, defaultRegion = 'everest'): HomePopularTrekCard {
  return {
    id: `popular-trek-${Date.now()}-${index}`,
    slug: `new-nepal-trek-${index}`,
    title: 'New Himalayan Trek',
    region: defaultRegion === 'all' ? 'everest' : defaultRegion,
    subregion: 'Solukhumbu, Everest Region',
    durationDays: 12,
    difficulty: 'moderate',
    maxAltitudeM: 4500,
    basePriceUSD: 890,
    ratingScore: '5.0',
    reviews: 32,
    bestSeason: ['spring', 'autumn'],
    imageUrl: 'images/hero-himalayas.jpg',
    imageAlt: 'Himalayan Trekking Route',
    tags: ['CLASSIC', 'SCENIC', 'TEAHOUSE'],
    summary:
      'Describe the trail highlights, mountain panoramas, and cultural villages featured on this trek.',
    trustNote: 'Licensed Local Operator',
    itineraryLabel: 'View Itinerary →',
    ctaLabel: 'Inquire Now',
  };
}

export function normalizeHomePopularTreksData(
  contentJson: Record<string, unknown> | null | undefined
): HomePopularTreksData {
  const raw = asObj(contentJson);
  const hasRichStructure =
    raw.layoutStyle === 'home_popular_treks_showcase' ||
    Array.isArray(raw.cards) ||
    Array.isArray(raw.regionTabs) ||
    (raw.finder !== undefined && typeof raw.finder === 'object');

  if (!hasRichStructure) {
    return cloneDefaultHomePopularTreksData();
  }

  const rawFinder = asObj(raw.finder);
  const finder: HomePopularTrekFinderConfig = {
    visible: false,
    title: asStr(rawFinder.title).trim() || DEFAULT_POPULAR_TREK_FINDER.title,
    regionLabel: asStr(rawFinder.regionLabel).trim() || DEFAULT_POPULAR_TREK_FINDER.regionLabel,
    durationLabel:
      asStr(rawFinder.durationLabel).trim() || DEFAULT_POPULAR_TREK_FINDER.durationLabel,
    difficultyLabel:
      asStr(rawFinder.difficultyLabel).trim() || DEFAULT_POPULAR_TREK_FINDER.difficultyLabel,
    seasonLabel: asStr(rawFinder.seasonLabel).trim() || DEFAULT_POPULAR_TREK_FINDER.seasonLabel,
    searchButtonLabel:
      asStr(rawFinder.searchButtonLabel).trim() || DEFAULT_POPULAR_TREK_FINDER.searchButtonLabel,
  };

  const regionTabs: HomePopularTrekRegionTab[] = Array.isArray(raw.regionTabs)
    ? raw.regionTabs
        .map((t) => {
          const o = asObj(t);
          const key = asStr(o.key).trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
          const label = asStr(o.label).trim();
          return key && label ? { key, label } : null;
        })
        .filter((x): x is HomePopularTrekRegionTab => Boolean(x))
    : DEFAULT_POPULAR_TREK_REGION_TABS.map((t) => ({ ...t }));

  const cards: HomePopularTrekCard[] = Array.isArray(raw.cards)
    ? raw.cards.map((c, idx) => normalizeCard(c, idx))
    : cloneDefaultHomePopularTreksData().cards;

  return {
    layoutStyle: 'home_popular_treks_showcase',
    finder,
    regionTabs: regionTabs.length > 0 ? regionTabs : DEFAULT_POPULAR_TREK_REGION_TABS.map((t) => ({ ...t })),
    cards,
    bottomCtaLabel:
      raw.bottomCtaLabel !== undefined
        ? asStr(raw.bottomCtaLabel)
        : DEFAULT_HOME_POPULAR_TREKS_DATA.bottomCtaLabel,
    bottomCtaUrl:
      raw.bottomCtaUrl !== undefined
        ? asStr(raw.bottomCtaUrl)
        : DEFAULT_HOME_POPULAR_TREKS_DATA.bottomCtaUrl,
  };
}

export function serializeHomePopularTreksContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomePopularTreksData
): Record<string, unknown> {
  return {
    ...(existing || {}),
    layoutStyle: 'home_popular_treks_showcase',
    finder: { ...data.finder, visible: false },
    regionTabs: data.regionTabs,
    cards: data.cards,
    bottomCtaLabel: data.bottomCtaLabel,
    bottomCtaUrl: data.bottomCtaUrl,
    // Keep flat `items` synced for generic feature_grid fallback compatibility
    items: data.cards.map((c) => ({
      badge: `${c.durationDays} Days`,
      title: c.title,
      description: c.summary || c.subregion,
      linkLabel: c.itineraryLabel || 'View Itinerary →',
      linkUrl: c.slug ? `treks/${c.slug}` : '',
    })),
  };
}
