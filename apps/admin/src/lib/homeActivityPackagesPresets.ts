export type ActivityCategoryIcon =
  | 'mountain'
  | 'flag'
  | 'landmark'
  | 'sun'
  | 'helicopter'
  | 'compass';

export type ActivityPackageDifficulty = 'easy' | 'moderate' | 'challenging' | 'strenuous';

export interface HomeActivityPackageCard {
  id: string;
  name: string;
  region: string;
  duration: string;
  price: string;
  reviews: number;
  rating: string;
  altitude: string;
  difficulty: ActivityPackageDifficulty;
  tags: string[];
  summary: string;
  imageUrl: string;
  imageAlt: string;
  url: string;
  badge: string;
  ctaLabel: string;
  detailsLinkLabel: string;
}

export interface HomeActivityCategory {
  key: string;
  label: string;
  icon: ActivityCategoryIcon;
  packages: HomeActivityPackageCard[];
}

export interface HomeActivityPackagesData {
  layoutStyle: 'home_activity_packages';
  headingLead: string;
  headingHighlight: string;
  showProgressDots: boolean;
  categories: HomeActivityCategory[];
}

export const DEFAULT_ACTIVITY_HEADING_LEAD = 'Nepal Trekking Packages &';
export const DEFAULT_ACTIVITY_HEADING_HIGHLIGHT = 'Himalayan Adventures';
export const DEFAULT_ACTIVITY_HEADING =
  `${DEFAULT_ACTIVITY_HEADING_LEAD} ${DEFAULT_ACTIVITY_HEADING_HIGHLIGHT}`;
export const DEFAULT_ACTIVITY_SUBHEADING =
  'Choose from our curated Himalayan trekking, peak climbing, cultural tours, day hikes, and helicopter activities. Namaste Hiking Trek provides fast booking, licensed local guides, and direct operator rates.';

export const ACTIVITY_ICON_OPTIONS: Array<{ value: ActivityCategoryIcon; label: string }> = [
  { value: 'mountain', label: 'Mountain (Trekking)' },
  { value: 'flag', label: 'Summit Flag (Peak Climbing)' },
  { value: 'landmark', label: 'Temple / Heritage (Tours)' },
  { value: 'sun', label: 'Sunrise Trail (Day Hikes)' },
  { value: 'helicopter', label: 'Helicopter (Heli Tours)' },
  { value: 'compass', label: 'Compass (Custom Activity)' },
];

export const ACTIVITY_DIFFICULTY_OPTIONS: Array<{
  value: ActivityPackageDifficulty;
  label: string;
}> = [
  { value: 'easy', label: 'Easy' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'challenging', label: 'Challenging' },
  { value: 'strenuous', label: 'Strenuous' },
];

export const ACTIVITY_PACKAGE_ROUTE_SUGGESTIONS = [
  'treks/everest-base-camp-trek',
  'treks/annapurna-circuit-trek',
  'treks/manaslu-circuit-trek',
  'treks/mera-peak-climbing',
  'treks/langtang-valley-trek',
  'treks/annapurna-base-camp-trek',
  'treks/mardi-himal-trek',
  'treks/gokyo-lakes-trek',
  'peak-climbing-nepal',
  'nepal-trekking-packages',
  'nepal-tour-packages',
  'tour/kathmandu-pokhara-chitwan-tour',
  'tour/lumbini-birthplace-of-buddha-tour',
  'tour/nagarkot-sunrise-bhaktapur-tour',
  'tour/nepal-luxury-helicopter-tour',
];

export const DEFAULT_HOME_ACTIVITY_PACKAGES_DATA: HomeActivityPackagesData = {
  layoutStyle: 'home_activity_packages',
  headingLead: DEFAULT_ACTIVITY_HEADING_LEAD,
  headingHighlight: DEFAULT_ACTIVITY_HEADING_HIGHLIGHT,
  showProgressDots: true,
  categories: [
    {
      key: 'trekking',
      label: 'Himalayan Trekking',
      icon: 'mountain',
      packages: [
        {
          id: 'ebc-trek',
          name: 'Everest Base Camp Trek',
          region: 'Khumbu Region, Nepal',
          duration: '16 Days',
          price: '$1,345',
          reviews: 142,
          rating: '5.0',
          altitude: '5545 m',
          difficulty: 'challenging',
          tags: ['CLASSIC', 'HIGH ALTITUDE', 'TEAHOUSE'],
          summary:
            'Trek to the foot of Mt. Everest through Sherpa villages, Tengboche Monastery, and Kala Patthar viewpoint.',
          imageUrl:
            'images/treks/everest-base-camp/everest-base-camp-trekkers-team-circle-02.jpg',
          imageAlt: 'Everest Base Camp Trek Team Celebration with Namaste Hiking Trek',
          url: 'treks/everest-base-camp-trek',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'annapurna-circuit-expedition',
          name: 'Annapurna Circuit Expedition',
          region: 'Annapurna Massif, Nepal',
          duration: '16 Days',
          price: '$1,160',
          reviews: 118,
          rating: '5.0',
          altitude: '5416 m',
          difficulty: 'moderate',
          tags: ['SCENIC', 'PASS CROSSING', 'LODGE'],
          summary:
            'Traverse diverse eco-zones from lush rhododendron forests to the dramatic Thorong La Pass high-altitude desert.',
          imageUrl:
            'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-tilicho-lake-11.jpg',
          imageAlt: 'Annapurna Circuit & Tilicho Lake Trekking Expedition',
          url: 'treks/annapurna-circuit-trek',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'manaslu-circuit-larke-pass',
          name: 'Manaslu Circuit & Larke Pass',
          region: 'Manaslu Conservation Area',
          duration: '15 Days',
          price: '$1,130',
          reviews: 64,
          rating: '5.0',
          altitude: '5106 m',
          difficulty: 'challenging',
          tags: ['RESTRICTED', 'REMOTE', 'CULTURE'],
          summary:
            'Unspoiled Tibetan Buddhist culture around Mt. Manaslu (8,163m) with crossing of snow-bound Larke La Pass.',
          imageUrl: 'images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-04.jpg',
          imageAlt: 'Manaslu Circuit & Larke Pass Sunrise Vista',
          url: 'treks/manaslu-circuit-trek',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
      ],
    },
    {
      key: 'climbing',
      label: 'Peak Climbing',
      icon: 'flag',
      packages: [
        {
          id: 'island-peak-climbing',
          name: 'Island Peak Climbing (6,189m)',
          region: 'Imja Valley, Everest Region',
          duration: '20 Days',
          price: '$2,420',
          reviews: 112,
          rating: '5.0',
          altitude: '6189 m',
          difficulty: 'strenuous',
          tags: ['GLACIER', 'SUMMIT', 'TECHNICAL'],
          summary:
            'Combine Everest Base Camp trekking with a thrilling 6,000m+ Himalayan summit climb using crampons and fixed ropes.',
          imageUrl:
            'images/treks/everest-base-camp/everest-base-camp-island-peak-view-dingboche-32.jpg',
          imageAlt: 'Island Peak Climbing (6,189m)',
          url: 'peak-climbing-nepal',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'mera-peak-expedition',
          name: 'Mera Peak Expedition (6,476m)',
          region: 'Hinku Valley, Nepal',
          duration: '18 Days',
          price: '$2,280',
          reviews: 74,
          rating: '5.0',
          altitude: '6476 m',
          difficulty: 'challenging',
          tags: ['TREKKING PEAK', 'HIGH PASS', 'EXPEDITION'],
          summary:
            "Nepal's highest non-technical trekking peak offering panoramic summit views of 5 of the world's 14 8,000m peaks.",
          imageUrl: 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg',
          imageAlt: 'Mera Peak Expedition (6,476m)',
          url: 'treks/mera-peak-climbing',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'lobuche-east-peak',
          name: 'Lobuche East Peak (6,119m)',
          region: 'Khumbu Valley, Nepal',
          duration: '21 Days',
          price: '$2,350',
          reviews: 56,
          rating: '5.0',
          altitude: '6119 m',
          difficulty: 'strenuous',
          tags: ['EVEREST REGION', 'ICE CLIMB', 'ALPINE'],
          summary:
            'Technical alpine ridge climbing overlooking Everest, Lhotse, Nuptse, and Ama Dablam from the Lobuche High Camp.',
          imageUrl:
            'images/treks/everest-base-camp/everest-base-camp-trail-to-lobuche-22.jpg',
          imageAlt: 'Lobuche East Peak (6,119m)',
          url: 'peak-climbing-nepal',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
      ],
    },
    {
      key: 'tours',
      label: 'Cultural Tours',
      icon: 'landmark',
      packages: [
        {
          id: 'kathmandu-pokhara-heritage',
          name: 'Kathmandu & Pokhara Heritage',
          region: 'Kathmandu & Pokhara Valley',
          duration: '7 Days',
          price: '$699',
          reviews: 92,
          rating: '5.0',
          altitude: '1400 m',
          difficulty: 'easy',
          tags: ['HERITAGE', 'TEMPLE', 'EASY'],
          summary:
            'Discover UNESCO World Heritage durbar squares, ancient stupas, Fewa Lake boating, and Himalayan sunrise views.',
          imageUrl: 'images/treks/pikey-peak/pikey-peak-jhapre-stupa-village-03.jpg',
          imageAlt: 'Kathmandu & Pokhara Heritage',
          url: 'tour/kathmandu-pokhara-chitwan-tour',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'nepal-wildlife-lumbini',
          name: 'Nepal Wildlife & Lumbini Tour',
          region: 'Chitwan & Lumbini, Nepal',
          duration: '10 Days',
          price: '$899',
          reviews: 106,
          rating: '5.0',
          altitude: '820 m',
          difficulty: 'easy',
          tags: ['SAFARI', 'PILGRIMAGE', 'NATURE'],
          summary:
            "Jungle safari with rhinos & tigers in Chitwan National Park followed by spiritual pilgrimage to Lord Buddha's birthplace.",
          imageUrl:
            'images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
          imageAlt: 'Nepal Wildlife & Lumbini Tour',
          url: 'tour/lumbini-birthplace-of-buddha-tour',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'bhutan-nepal-combined',
          name: 'Bhutan & Nepal Combined Tour',
          region: 'Kathmandu & Paro/Thimphu',
          duration: '5 Days',
          price: '$1,185',
          reviews: 52,
          rating: '5.0',
          altitude: '2320 m',
          difficulty: 'moderate',
          tags: ['CROSS BORDER', 'DRAGON KINGDOM', 'CULTURE'],
          summary:
            "Experience Kathmandu's historic temples and fly into Bhutan to hike Tiger's Nest Monastery in the Land of the Thunder Dragon.",
          imageUrl:
            'images/treks/everest-cho-la-pass/everest-cho-la-pass-snowy-trail-stupa-03.jpg',
          imageAlt: 'Bhutan & Nepal Combined Tour',
          url: 'nepal-tour-packages',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
      ],
    },
    {
      key: 'hikes',
      label: 'Day Hikes',
      icon: 'sun',
      packages: [
        {
          id: 'nagarkot-sunrise-changunarayan',
          name: 'Nagarkot Sunrise & Changunarayan',
          region: 'Kathmandu Rim, Nepal',
          duration: '1 Day',
          price: '$89',
          reviews: 68,
          rating: '5.0',
          altitude: '2175 m',
          difficulty: 'easy',
          tags: ['SUNRISE', 'VALLEY VIEW', 'DAY TRIP'],
          summary:
            "Early morning mountain panorama from Nagarkot tower followed by a scenic downhill walk to Nepal's oldest temple.",
          imageUrl: 'images/treks/pikey-peak/pikey-peak-himalayan-sunrise-01.jpg',
          imageAlt: 'Nagarkot Sunrise & Changunarayan',
          url: 'tour/nagarkot-sunrise-bhaktapur-tour',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'champadevi-ridge-trail',
          name: 'Champadevi Ridge & Monastery Trail',
          region: 'Southern Kathmandu Valley',
          duration: '1 Day',
          price: '$79',
          reviews: 34,
          rating: '5.0',
          altitude: '2280 m',
          difficulty: 'moderate',
          tags: ['MONASTERY', 'RIDGE WALK', 'FOREST'],
          summary:
            'Peaceful forest trail passing Buddhist stupas and pine ridges with panoramic views of Langtang and Ganesh Himal.',
          imageUrl: 'images/treks/pikey-peak/pikey-peak-ridge-trail-view-05.jpg',
          imageAlt: 'Champadevi Ridge & Monastery Trail',
          url: 'nepal-tour-packages',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'shivapuri-peak-chisapani',
          name: 'Shivapuri Peak & Chisapani Hike',
          region: 'Shivapuri National Park',
          duration: '2 Days',
          price: '$169',
          reviews: 46,
          rating: '5.0',
          altitude: '2732 m',
          difficulty: 'moderate',
          tags: ['NATIONAL PARK', 'OVERNIGHT', 'FLORA'],
          summary:
            'Overnight trek through pristine oak watershed forests to Chisapani for breathtaking Himalayan sunset and sunrise vistas.',
          imageUrl:
            'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-forest-trail-02.jpg',
          imageAlt: 'Shivapuri Peak & Chisapani Hike',
          url: 'nepal-tour-packages',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
      ],
    },
    {
      key: 'heli',
      label: 'Helicopter Activities',
      icon: 'helicopter',
      packages: [
        {
          id: 'ebc-heli-flyover',
          name: 'Everest Base Camp Heli Flyover',
          region: 'Khumbu Valley, Nepal',
          duration: '1 Day',
          price: '$1,700',
          reviews: 118,
          rating: '5.0',
          altitude: '5364 m',
          difficulty: 'easy',
          tags: ['HELI TOUR', 'EVEREST', 'LUXURY'],
          summary:
            'Fly directly over Everest Base Camp & Khumbu Icefall with breakfast landing at Hotel Everest View (3,880m).',
          imageUrl:
            'images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg',
          imageAlt: 'Everest Base Camp Heli Flyover',
          url: 'tour/nepal-luxury-helicopter-tour',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'abc-heli-sightseeing',
          name: 'Annapurna Base Camp Heli Sightseeing',
          region: 'Annapurna Sanctuary',
          duration: '1 Day',
          price: '$1,700',
          reviews: 42,
          rating: '5.0',
          altitude: '4130 m',
          difficulty: 'easy',
          tags: ['ANNAPURNA', 'PANORAMA', 'EXPRESS'],
          summary:
            'Direct morning helicopter shuttle from Pokhara into the heart of the 360-degree Annapurna mountain amphitheater.',
          imageUrl:
            'images/treks/annapurna-base-camp/annapurna-base-camp-trekkers-mountain-viewpoint-05.jpg',
          imageAlt: 'Annapurna Base Camp Heli Sightseeing',
          url: 'tour/nepal-luxury-helicopter-tour',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
        {
          id: 'langtang-gosainkunda-heli',
          name: 'Langtang Gosainkunda Heli Charter',
          region: 'Langtang National Park',
          duration: '1 Day',
          price: '$649',
          reviews: 28,
          rating: '5.0',
          altitude: '4380 m',
          difficulty: 'easy',
          tags: ['SACRED LAKE', 'LANGTANG', 'CHARTER'],
          summary:
            'Scenic flight over Kathmandu Valley landing at sacred alpine Gosainkunda Lake for holy dip and Himalayan photography.',
          imageUrl:
            'images/treks/gosaikunda-lake/gosaikunda-lake-trek-mountain-panorama-prayer-flags-09.jpg',
          imageAlt: 'Langtang Gosainkunda Heli Charter',
          url: 'tour/nepal-luxury-helicopter-tour',
          badge: 'Licensed Local Operator',
          ctaLabel: 'Inquire Now',
          detailsLinkLabel: 'View Details →',
        },
      ],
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

function normalizeIcon(raw: unknown, keyHint?: string): ActivityCategoryIcon {
  const s = asStr(raw).trim().toLowerCase();
  if (
    s === 'mountain' ||
    s === 'flag' ||
    s === 'landmark' ||
    s === 'sun' ||
    s === 'helicopter' ||
    s === 'compass'
  ) {
    return s;
  }
  const k = (keyHint || '').toLowerCase();
  if (k.includes('climb') || k.includes('peak')) return 'flag';
  if (k.includes('tour') || k.includes('cultur')) return 'landmark';
  if (k.includes('hike') || k.includes('day')) return 'sun';
  if (k.includes('heli') || k.includes('flight')) return 'helicopter';
  if (k.includes('trek')) return 'mountain';
  return 'compass';
}

function normalizeDifficulty(raw: unknown): ActivityPackageDifficulty {
  const s = asStr(raw).trim().toLowerCase();
  if (s === 'easy' || s === 'moderate' || s === 'challenging' || s === 'strenuous') {
    return s;
  }
  if (s.includes('stren')) return 'strenuous';
  if (s.includes('challeng')) return 'challenging';
  if (s.includes('easy')) return 'easy';
  return 'moderate';
}

function normalizeDurationLabel(raw: unknown): string {
  const str = asStr(raw).trim();
  const m = str.match(/^(\d+)\s*(days?|day)$/i);
  if (m) {
    const n = Number(m[1]);
    return `${n} ${n === 1 ? 'Day' : 'Days'}`;
  }
  return str;
}

export function composeActivityHeading(lead: string, highlight: string): string {
  const a = lead.trim();
  const b = highlight.trim();
  if (a && b) return `${a} ${b}`;
  return a || b;
}

export function splitActivityHeading(
  heading: string | null | undefined,
  existingLead?: string,
  existingHighlight?: string
): { headingLead: string; headingHighlight: string } {
  if (existingLead !== undefined || existingHighlight !== undefined) {
    return {
      headingLead: existingLead ?? '',
      headingHighlight: existingHighlight ?? '',
    };
  }
  const full = (heading || '').trim();
  if (!full) {
    return {
      headingLead: DEFAULT_ACTIVITY_HEADING_LEAD,
      headingHighlight: DEFAULT_ACTIVITY_HEADING_HIGHLIGHT,
    };
  }
  const ampIdx = full.indexOf('&');
  if (ampIdx > 2 && ampIdx < full.length - 2) {
    return {
      headingLead: full.slice(0, ampIdx + 1).trim(),
      headingHighlight: full.slice(ampIdx + 1).trim(),
    };
  }
  return {
    headingLead: full,
    headingHighlight: '',
  };
}

function normalizePackageCard(
  raw: unknown,
  idx: number,
  catKey: string
): HomeActivityPackageCard {
  const o = asObj(raw);
  const name = asStr(o.name || o.title).trim();
  const tagsRaw = Array.isArray(o.tags)
    ? o.tags.map((t) => asStr(t).trim()).filter(Boolean)
    : [];
  const revNum = Number(o.reviews);
  return {
    id: asStr(o.id).trim() || `${catKey}-pkg-${idx + 1}`,
    name,
    region: asStr(o.region || o.subregion),
    duration: normalizeDurationLabel(o.duration) || '7 Days',
    price: asStr(o.price) || '$990',
    reviews: Number.isFinite(revNum) && revNum >= 0 ? Math.round(revNum) : 0,
    rating: asStr(o.rating) || '5.0',
    altitude: asStr(o.altitude),
    difficulty: normalizeDifficulty(o.difficulty),
    tags: tagsRaw,
    summary: asStr(o.summary || o.description),
    imageUrl: asStr(o.imageUrl || o.image),
    imageAlt: asStr(o.imageAlt || o.alt) || name,
    url: asStr(o.url || o.linkUrl),
    badge: asStr(o.badge) || 'Licensed Local Operator',
    ctaLabel: asStr(o.ctaLabel) || 'Inquire Now',
    detailsLinkLabel: asStr(o.detailsLinkLabel || o.linkLabel) || 'View Details →',
  };
}

export function cloneDefaultHomeActivityPackagesData(): HomeActivityPackagesData {
  return {
    ...DEFAULT_HOME_ACTIVITY_PACKAGES_DATA,
    categories: DEFAULT_HOME_ACTIVITY_PACKAGES_DATA.categories.map((cat) => ({
      ...cat,
      packages: cat.packages.map((p) => ({ ...p, tags: [...p.tags] })),
    })),
  };
}

export function createBlankActivityPackageCard(
  catKey: string,
  index: number
): HomeActivityPackageCard {
  return {
    id: `${catKey}-pkg-${Date.now()}-${index}`,
    name: 'New Himalayan Package',
    region: 'Nepal Himalaya',
    duration: '10 Days',
    price: '$995',
    reviews: 24,
    rating: '5.0',
    altitude: '4200 m',
    difficulty: 'moderate',
    tags: ['SCENIC', 'GUIDED', 'LOCAL OPERATOR'],
    summary:
      'Curated Himalayan adventure led by licensed local guides with transparent direct operator rates.',
    imageUrl: 'images/hero-himalayas.jpg',
    imageAlt: 'Himalayan Package',
    url: 'nepal-trekking-packages',
    badge: 'Licensed Local Operator',
    ctaLabel: 'Inquire Now',
    detailsLinkLabel: 'View Details →',
  };
}

export function createBlankActivityCategory(index: number): HomeActivityCategory {
  const key = `activity-${index}`;
  return {
    key,
    label: `New Category ${index}`,
    icon: 'compass',
    packages: [createBlankActivityPackageCard(key, 1)],
  };
}

export function normalizeHomeActivityPackagesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): HomeActivityPackagesData {
  const raw = asObj(contentJson);
  const hasRichStructure =
    raw.layoutStyle === 'home_activity_packages' || Array.isArray(raw.categories);

  const { headingLead, headingHighlight } = splitActivityHeading(
    heading,
    raw.headingLead !== undefined ? asStr(raw.headingLead) : undefined,
    raw.headingHighlight !== undefined ? asStr(raw.headingHighlight) : undefined
  );

  if (!hasRichStructure) {
    const defaults = cloneDefaultHomeActivityPackagesData();
    return {
      ...defaults,
      headingLead,
      headingHighlight,
    };
  }

  const categoriesRaw = Array.isArray(raw.categories) ? raw.categories : [];
  const categories: HomeActivityCategory[] = categoriesRaw.map((cat, cIdx) => {
    const co = asObj(cat);
    const key =
      asStr(co.key || co.id)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-') || `category-${cIdx + 1}`;
    const pkgsRaw = Array.isArray(co.packages) ? co.packages : [];
    return {
      key,
      label: asStr(co.label || co.name) || `Category ${cIdx + 1}`,
      icon: normalizeIcon(co.icon, key),
      packages: pkgsRaw.map((p, pIdx) => normalizePackageCard(p, pIdx, key)),
    };
  });

  return {
    layoutStyle: 'home_activity_packages',
    headingLead,
    headingHighlight,
    showProgressDots:
      typeof raw.showProgressDots === 'boolean' ? raw.showProgressDots : true,
    categories,
  };
}

export function serializeHomeActivityPackagesContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeActivityPackagesData
): Record<string, unknown> {
  const allPackages = data.categories.flatMap((cat) =>
    cat.packages.map((pkg) => ({
      badge: `${cat.label} · ${pkg.duration}`,
      title: pkg.name,
      description: pkg.summary || `${pkg.region} · Starting from ${pkg.price}`,
      linkLabel: pkg.detailsLinkLabel || 'View Details →',
      linkUrl: pkg.url,
    }))
  );

  return {
    ...(existing || {}),
    layoutStyle: 'home_activity_packages',
    headingLead: data.headingLead,
    headingHighlight: data.headingHighlight,
    showProgressDots: data.showProgressDots,
    categories: data.categories,
    // Keep flat `items` synced for generic feature_grid fallback compatibility
    items: allPackages,
  };
}
