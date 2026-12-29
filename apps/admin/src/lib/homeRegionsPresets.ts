export interface HomeRegionCard {
  id: string;
  title: string;
  subregion: string;
  badge: string;
  imageUrl: string;
  imageAlt: string;
  tags: string[];
  maxAltitude: string;
  packageCount: string;
  summary: string;
  hoverHint: string;
  ctaLabel: string;
  href: string;
}

export interface HomeRegionsData {
  layoutStyle: 'home_regions_showcase';
  row1Direction: 'left' | 'right';
  row2Direction: 'left' | 'right';
  bottomCtaLabel: string;
  bottomCtaUrl: string;
  row1Cards: HomeRegionCard[];
  row2Cards: HomeRegionCard[];
}

export const DEFAULT_HOME_REGIONS_HEADING = 'Explore Nepal by Trekking Region';

export const DEFAULT_HOME_REGIONS_SUBHEADING =
  'Each region offers unique cultural landscapes, high-altitude mountain ranges, and sacred lakes.';

export const REGION_HUB_ROUTE_SUGGESTIONS = [
  'everest-region-treks',
  'annapurna-region-treks',
  'langtang-region-treks',
  'manaslu-region-treks',
  'kanchenjunga-region-treks',
  'mustang-region-treks',
  'dolpo-region-treks',
  'rolwaling-region-treks',
  'makalu-region-treks',
  'ganesh-himal-region-treks',
  'trekking-regions-nepal',
];

export const DEFAULT_HOME_REGIONS_DATA: HomeRegionsData = {
  layoutStyle: 'home_regions_showcase',
  row1Direction: 'left',
  row2Direction: 'right',
  bottomCtaLabel: 'Explore All 12 Trekking Regions →',
  bottomCtaUrl: 'trekking-regions-nepal',
  row1Cards: [
    {
      id: 'everest-khumbu',
      title: 'Everest (Khumbu) Region',
      subregion: 'Solukhumbu District, Nepal',
      badge: 'KHUMBU VALLEY',
      imageUrl: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
      imageAlt: 'Everest Khumbu Region Trek with Namaste Hiking Trek',
      tags: ['CLASSIC', 'HIGH ALTITUDE', 'SHERPA CULTURE'],
      maxAltitude: '5545 m',
      packageCount: '14 Packages',
      summary:
        'Home to Mt. Everest (8,848.86m), Sherpa heritage, Tengboche Monastery, and turquoise Gokyo Lakes.',
      hoverHint: 'Explore Everest Region →',
      ctaLabel: 'Explore Region →',
      href: 'everest-region-treks',
    },
    {
      id: 'annapurna-massif',
      title: 'Annapurna Massif',
      subregion: 'Gandaki Province, Nepal',
      badge: 'ANNAPURNA MASSIF',
      imageUrl: 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-manang-gate-15.jpg',
      imageAlt: 'Annapurna Massif Trek with Namaste Hiking Trek',
      tags: ['SCENIC', 'PASS CROSSING', 'LODGE'],
      maxAltitude: '5416 m',
      packageCount: '18 Packages',
      summary:
        'Diverse landscapes from sub-tropical rhododendron forests to Thorong La Pass high-altitude desert.',
      hoverHint: 'Explore Annapurna Region →',
      ctaLabel: 'Explore Region →',
      href: 'annapurna-region-treks',
    },
    {
      id: 'langtang-valley',
      title: 'Langtang Valley',
      subregion: 'Rasuwa District, Nepal',
      badge: 'TAMANG HERITAGE',
      imageUrl: 'images/treks/langtang-valley/langtang-trek-snowy-mountain-landscape-05.jpg',
      imageAlt: 'Langtang Valley Sacred Mountain Vista',
      tags: ['CULTURE', 'VALLEY', 'GLACIER'],
      maxAltitude: '4984 m',
      packageCount: '10 Packages',
      summary:
        'Closest high-altitude valley to Kathmandu featuring Tamang culture, Kyanjin Gompa, and Langtang Lirung view.',
      hoverHint: 'Explore Langtang Region →',
      ctaLabel: 'Explore Region →',
      href: 'langtang-region-treks',
    },
    {
      id: 'manaslu-circuit',
      title: 'Manaslu Circuit',
      subregion: 'Gorkha Region, Nepal',
      badge: 'RESTRICTED AREA',
      imageUrl: 'images/treks/manaslu-circuit/manaslu-circuit-village-prayer-flags-13.jpg',
      imageAlt: 'Manaslu Circuit Mountain Village & Prayer Flags',
      tags: ['RESTRICTED', 'REMOTE', 'TIBETAN'],
      maxAltitude: '5106 m',
      packageCount: '8 Packages',
      summary:
        'Unspoiled Buddhist culture around Mt. Manaslu (8,163m) with crossing of snow-bound Larke La Pass.',
      hoverHint: 'Explore Manaslu Region →',
      ctaLabel: 'Explore Region →',
      href: 'manaslu-region-treks',
    },
    {
      id: 'kanchenjunga-sanctuary',
      title: 'Kanchenjunga Sanctuary',
      subregion: 'Taplejung District, Nepal',
      badge: 'EASTERN WILDERNESS',
      imageUrl: 'images/treks/pikey-peak/pikey-peak-everest-range-panorama-08.jpg',
      imageAlt: 'Kanchenjunga Sanctuary',
      tags: ['WILDERNESS', '8000M PEAK', 'UNTOUCHED'],
      maxAltitude: '5143 m',
      packageCount: '6 Packages',
      summary:
        "Remote alpine valleys surrounding the world's 3rd highest peak (8,586m) in far-eastern Nepal.",
      hoverHint: 'Explore Kanchenjunga Region →',
      ctaLabel: 'Explore Region →',
      href: 'kanchenjunga-region-treks',
    },
  ],
  row2Cards: [
    {
      id: 'upper-mustang',
      title: 'Upper Mustang Kingdom',
      subregion: 'Mustang District, Nepal',
      badge: 'FORBIDDEN KINGDOM',
      imageUrl: 'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
      imageAlt: 'Upper Mustang Kingdom',
      tags: ['DESERT', 'PALACE', 'RAIN SHADOW'],
      maxAltitude: '3840 m',
      packageCount: '7 Packages',
      summary:
        'Walled city of Lo Manthang, ancient sky caves, and Tibetan high-desert landscapes north of Annapurna.',
      hoverHint: 'Explore Mustang Region →',
      ctaLabel: 'Explore Region →',
      href: 'mustang-region-treks',
    },
    {
      id: 'dolpo-phoksundo',
      title: 'Dolpo & Phoksundo Lake',
      subregion: 'Dolpa District, Nepal',
      badge: 'TURQUOISE SACRED LAKE',
      imageUrl: 'images/treks/gokyo-lakes/gokyo-trek-turquoise-alpine-lake-03.jpg',
      imageAlt: 'Dolpo & Phoksundo Lake',
      tags: ['TURQUOISE LAKE', 'BON CULTURE', 'REMOTE'],
      maxAltitude: '5360 m',
      packageCount: '5 Packages',
      summary:
        'Deepest turquoise alpine lake in Nepal, Shey Gompa monastery, and trans-Himalayan Bon culture.',
      hoverHint: 'Explore Dolpo Region →',
      ctaLabel: 'Explore Region →',
      href: 'dolpo-region-treks',
    },
    {
      id: 'rolwaling-valley',
      title: 'Rolwaling Valley Expedition',
      subregion: 'Dolakha Region, Nepal',
      badge: 'ALPINE ADVENTURE',
      imageUrl: 'images/treks/everest-cho-la-pass/everest-cho-la-pass-trekking-group-high-pass-14.jpg',
      imageAlt: 'Rolwaling Valley Expedition',
      tags: ['GLACIAL LAKE', 'HIGH PASS', 'CHALLENGING'],
      maxAltitude: '5755 m',
      packageCount: '4 Packages',
      summary:
        'Tsho Rolpa glacial lake and technical high-altitude Tashi Lapcha Pass crossing directly into Khumbu.',
      hoverHint: 'Explore Rolwaling Region →',
      ctaLabel: 'Explore Region →',
      href: 'rolwaling-region-treks',
    },
    {
      id: 'makalu-barun',
      title: 'Makalu Barun Sanctuary',
      subregion: 'Sankhuwasabha District, Nepal',
      badge: 'BIODIVERSITY HUB',
      imageUrl: 'images/treks/mera-peak/mera-peak-glacial-lake-mountain-09.jpg',
      imageAlt: 'Makalu Barun Sanctuary',
      tags: ['CLOUD FOREST', 'GRANITE CLIFFS', 'ISOLATED'],
      maxAltitude: '5250 m',
      packageCount: '5 Packages',
      summary:
        'Mt. Makalu (8,485m) granite cliffs, lush cloud forests, and deep Arun river gorge biodiversity.',
      hoverHint: 'Explore Makalu Region →',
      ctaLabel: 'Explore Region →',
      href: 'makalu-region-treks',
    },
    {
      id: 'humla-kailash',
      title: 'Humla & Mount Kailash Trail',
      subregion: 'Humla District, Nepal',
      badge: 'WESTERN FRONTIER',
      imageUrl: 'images/treks/upper-mustang/upper-mustang-drakmar-red-cliffs-02.jpg',
      imageAlt: 'Humla & Mount Kailash Trail',
      tags: ['PILGRIMAGE', 'TRADE ROUTE', 'FRONTIER'],
      maxAltitude: '4600 m',
      packageCount: '4 Packages',
      summary:
        'Ancient salt trade route through Simikot leading towards sacred Mount Kailash in Tibet.',
      hoverHint: 'Explore Trekking Regions →',
      ctaLabel: 'Explore Region →',
      href: 'trekking-regions-nepal',
    },
  ],
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : {};
}

function normalizeCard(raw: unknown, idx: number, rowTag: string): HomeRegionCard {
  const o = asObj(raw);
  const tagsRaw = Array.isArray(o.tags)
    ? o.tags.map((t) => asStr(t).trim()).filter(Boolean)
    : [];
  const title = asStr(o.title).trim();
  return {
    id: asStr(o.id).trim() || `${rowTag}-card-${idx + 1}`,
    title,
    subregion: asStr(o.subregion || o.district),
    badge: asStr(o.badge),
    imageUrl: asStr(o.imageUrl || o.image),
    imageAlt: asStr(o.imageAlt) || title,
    tags: tagsRaw,
    maxAltitude: asStr(o.maxAltitude),
    packageCount: asStr(o.packageCount),
    summary: asStr(o.summary || o.description),
    hoverHint: asStr(o.hoverHint) || (title ? `Explore ${title} →` : 'Explore Region →'),
    ctaLabel: asStr(o.ctaLabel || o.linkLabel) || 'Explore Region →',
    href: asStr(o.href || o.linkUrl),
  };
}

export function cloneDefaultHomeRegionsData(): HomeRegionsData {
  return {
    ...DEFAULT_HOME_REGIONS_DATA,
    row1Cards: DEFAULT_HOME_REGIONS_DATA.row1Cards.map((c) => ({ ...c, tags: [...c.tags] })),
    row2Cards: DEFAULT_HOME_REGIONS_DATA.row2Cards.map((c) => ({ ...c, tags: [...c.tags] })),
  };
}

export function createBlankRegionCard(index: number): HomeRegionCard {
  return {
    id: `region-${Date.now()}-${index}`,
    title: 'New Trekking Region',
    subregion: 'District, Nepal',
    badge: 'HIMALAYAN REGION',
    imageUrl: 'images/hero-himalayas.jpg',
    imageAlt: 'Himalayan Trekking Region',
    tags: ['SCENIC', 'CULTURE', 'HIGH ALTITUDE'],
    maxAltitude: '4800 m',
    packageCount: '5 Packages',
    summary: 'Describe the terrain, mountain peaks, and cultural highlights of this trekking region.',
    hoverHint: 'Explore Region →',
    ctaLabel: 'Explore Region →',
    href: 'trekking-regions-nepal',
  };
}

export function normalizeHomeRegionsData(
  contentJson: Record<string, unknown> | null | undefined
): HomeRegionsData {
  const raw = asObj(contentJson);
  const hasRichRows =
    raw.layoutStyle === 'home_regions_showcase' ||
    Array.isArray(raw.row1Cards) ||
    Array.isArray(raw.row2Cards);

  if (!hasRichRows) {
    return cloneDefaultHomeRegionsData();
  }

  const row1Cards = Array.isArray(raw.row1Cards)
    ? raw.row1Cards.map((c, idx) => normalizeCard(c, idx, 'r1'))
    : DEFAULT_HOME_REGIONS_DATA.row1Cards.map((c) => ({ ...c, tags: [...c.tags] }));

  const row2Cards = Array.isArray(raw.row2Cards)
    ? raw.row2Cards.map((c, idx) => normalizeCard(c, idx, 'r2'))
    : DEFAULT_HOME_REGIONS_DATA.row2Cards.map((c) => ({ ...c, tags: [...c.tags] }));

  return {
    layoutStyle: 'home_regions_showcase',
    row1Direction: raw.row1Direction === 'right' ? 'right' : 'left',
    row2Direction: raw.row2Direction === 'left' ? 'left' : 'right',
    bottomCtaLabel:
      raw.bottomCtaLabel !== undefined
        ? asStr(raw.bottomCtaLabel)
        : DEFAULT_HOME_REGIONS_DATA.bottomCtaLabel,
    bottomCtaUrl:
      raw.bottomCtaUrl !== undefined
        ? asStr(raw.bottomCtaUrl)
        : DEFAULT_HOME_REGIONS_DATA.bottomCtaUrl,
    row1Cards,
    row2Cards,
  };
}

export function serializeHomeRegionsContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeRegionsData
): Record<string, unknown> {
  const allCards = [...data.row1Cards, ...data.row2Cards];
  return {
    ...(existing || {}),
    layoutStyle: 'home_regions_showcase',
    row1Direction: data.row1Direction,
    row2Direction: data.row2Direction,
    bottomCtaLabel: data.bottomCtaLabel,
    bottomCtaUrl: data.bottomCtaUrl,
    row1Cards: data.row1Cards,
    row2Cards: data.row2Cards,
    // Keep flat `items` synced for generic feature_grid fallback compatibility
    items: allCards.map((c) => ({
      badge: c.badge,
      title: c.title,
      description: c.summary || c.subregion,
      linkLabel: c.ctaLabel || 'Explore Region →',
      linkUrl: c.href,
    })),
  };
}
