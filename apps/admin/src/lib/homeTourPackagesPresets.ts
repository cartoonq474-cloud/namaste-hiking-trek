export interface HomeTourPackageCard {
  id: string;
  title: string;
  subregion: string;
  duration: string;
  imageUrl: string;
  imageAlt: string;
  ratingScore: number;
  ratingText: string;
  priceLabel: string;
  priceValue: string;
  ctaLabel: string;
  detailsTriggerLabel: string;
  tags: string[];
  location: string;
  level: string;
  summary: string;
  highlights: string[];
  trustNote: string;
  itineraryLinkLabel: string;
  href: string;
}

export interface HomeTourPackagesData {
  layoutStyle: 'home_tour_packages_showcase';
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  showCarouselArrows: boolean;
  showPaginationDots: boolean;
  bottomCtaLabel: string;
  bottomCtaUrl: string;
  cards: HomeTourPackageCard[];
}

export const DEFAULT_HOME_TOUR_PACKAGES_HEADING = 'Best Tour Packages in Nepal';

export const DEFAULT_HOME_TOUR_PACKAGES_SUBHEADING =
  "Explore Nepal's rich culture, ancient temples, wildlife sanctuaries, and scenic landscapes with our expertly curated tour packages designed for unforgettable experiences.";

export const TOUR_PACKAGE_ROUTE_SUGGESTIONS = [
  'tour/kathmandu-cultural-heritage-tour',
  'tour/chitwan-national-park-safari',
  'tour/pokhara-valley-nature-tour',
  'tour/lumbini-birthplace-of-buddha-tour',
  'tour/nagarkot-sunrise-bhaktapur-tour',
  'tour/kathmandu-pokhara-chitwan-tour',
  'tour/nepal-luxury-helicopter-tour',
  'nepal-tour-packages',
];

export const TOUR_LEVEL_OPTIONS = ['Easy', 'Easy to Moderate', 'Moderate', 'Family Friendly', 'Luxury'] as const;

export const DEFAULT_HOME_TOUR_PACKAGES_DATA: HomeTourPackagesData = {
  layoutStyle: 'home_tour_packages_showcase',
  headingPrefix: 'Best',
  headingHighlight: 'Tour Packages',
  headingSuffix: 'in Nepal',
  showCarouselArrows: true,
  showPaginationDots: true,
  bottomCtaLabel: 'Explore All Nepal Tour Packages →',
  bottomCtaUrl: 'nepal-tour-packages',
  cards: [
    {
      id: 'kathmandu-valley-heritage-tour',
      title: 'Kathmandu Valley Heritage Tour',
      subregion: 'Kathmandu, Patan & Bhaktapur',
      duration: '5 Days',
      imageUrl: 'images/tours/kathmandu-cultural-heritage-tour/boudhanath-stupa-golden-hour.jpg',
      imageAlt: 'Kathmandu Valley Heritage Tour',
      ratingScore: 5,
      ratingText: '5.0 · 92 reviews',
      priceLabel: 'Starting from',
      priceValue: '$450',
      ctaLabel: 'Inquire Now',
      detailsTriggerLabel: 'Trip highlights & details',
      tags: ['UNESCO SITES', 'CULTURAL TOUR', 'HERITAGE WALK'],
      location: 'Kathmandu Valley',
      level: 'Easy',
      summary:
        'Explore seven UNESCO World Heritage Sites including Pashupatinath, Boudhanath, Swayambhunath, and the ancient Durbar Squares of Kathmandu, Patan & Bhaktapur.',
      highlights: ['7 UNESCO Heritage Sites', 'Expert Cultural Guide', 'Boutique Hotel Stay'],
      trustNote: '✓ Best Seller Tour',
      itineraryLinkLabel: 'View Tour Itinerary →',
      href: 'tour/kathmandu-cultural-heritage-tour',
    },
    {
      id: 'chitwan-jungle-safari',
      title: 'Chitwan Jungle Safari',
      subregion: 'Chitwan National Park, Terai',
      duration: '4 Days',
      imageUrl: 'https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?auto=format&fit=crop&w=800&q=80',
      imageAlt: 'Chitwan Jungle Safari',
      ratingScore: 5,
      ratingText: '5.0 · 68 reviews',
      priceLabel: 'Starting from',
      priceValue: '$350',
      ctaLabel: 'Inquire Now',
      detailsTriggerLabel: 'Trip highlights & details',
      tags: ['WILDLIFE SAFARI', 'NATIONAL PARK', 'JUNGLE TOUR'],
      location: 'Chitwan, Terai',
      level: 'Easy',
      summary:
        'Spot one-horned rhinoceros, Bengal tigers, and exotic birds in Chitwan National Park. Includes jeep safari, canoe ride, and Tharu cultural show.',
      highlights: ['Jeep & Elephant Safari', 'Canoe Ride & Bird Watch', 'Tharu Cultural Show'],
      trustNote: '✓ Top Wildlife Experience',
      itineraryLinkLabel: 'View Tour Itinerary →',
      href: 'tour/chitwan-national-park-safari',
    },
    {
      id: 'pokhara-lakeside-adventure',
      title: 'Pokhara Lakeside Adventure',
      subregion: 'Pokhara, Kaski District',
      duration: '6 Days',
      imageUrl: 'images/treks/mardi-himal/mardi-himal-village-mountain-sunrise-28.jpg',
      imageAlt: 'Pokhara Lakeside Adventure',
      ratingScore: 5,
      ratingText: '5.0 · 85 reviews',
      priceLabel: 'Starting from',
      priceValue: '$520',
      ctaLabel: 'Inquire Now',
      detailsTriggerLabel: 'Trip highlights & details',
      tags: ['LAKESIDE CITY', 'PARAGLIDING', 'ADVENTURE'],
      location: 'Pokhara, Kaski',
      level: 'Moderate',
      summary:
        "Experience the jewel of Nepal's lakeside city with paragliding over Phewa Lake, boating beneath Annapurna, Sarangkot sunrise, and vibrant Lakeside nightlife.",
      highlights: ['Paragliding Over Phewa Lake', 'Sarangkot Sunrise View', 'Davis Falls & Caves Tour'],
      trustNote: '✓ Most Popular Adventure',
      itineraryLinkLabel: 'View Tour Itinerary →',
      href: 'tour/pokhara-valley-nature-tour',
    },
    {
      id: 'lumbini-spiritual-pilgrimage',
      title: 'Lumbini Spiritual Pilgrimage',
      subregion: 'Lumbini, Rupandehi District',
      duration: '3 Days',
      imageUrl: 'images/treks/pikey-peak/pikey-peak-thupten-chholing-monastery-02.jpg',
      imageAlt: 'Lumbini Spiritual Pilgrimage',
      ratingScore: 5,
      ratingText: '5.0 · 54 reviews',
      priceLabel: 'Starting from',
      priceValue: '$280',
      ctaLabel: 'Inquire Now',
      detailsTriggerLabel: 'Trip highlights & details',
      tags: ['BIRTHPLACE OF BUDDHA', 'SPIRITUAL TOUR', 'UNESCO SITE'],
      location: 'Lumbini, Rupandehi',
      level: 'Easy',
      summary:
        'Visit the birthplace of Lord Buddha — a UNESCO World Heritage Site. Explore the sacred Maya Devi Temple, Ashoka Pillar, and international monasteries from 25+ countries.',
      highlights: ['Maya Devi Temple Visit', 'Ashoka Pillar & Monasteries', 'Meditation & Yoga Session'],
      trustNote: '✓ Sacred Pilgrimage Site',
      itineraryLinkLabel: 'View Tour Itinerary →',
      href: 'tour/lumbini-birthplace-of-buddha-tour',
    },
    {
      id: 'nagarkot-sunrise-village-tour',
      title: 'Nagarkot Sunrise & Village Tour',
      subregion: 'Nagarkot, Bhaktapur District',
      duration: '3 Days',
      imageUrl: 'images/treks/pikey-peak/pikey-peak-himalayan-sunrise-01.jpg',
      imageAlt: 'Nagarkot Sunrise & Village Tour',
      ratingScore: 5,
      ratingText: '5.0 · 63 reviews',
      priceLabel: 'Starting from',
      priceValue: '$220',
      ctaLabel: 'Inquire Now',
      detailsTriggerLabel: 'Trip highlights & details',
      tags: ['SUNRISE VIEW', 'VILLAGE TOUR', 'PANORAMIC HIMALAYAS'],
      location: 'Nagarkot, Bhaktapur',
      level: 'Easy',
      summary:
        'Wake up to the most spectacular Himalayan sunrise panorama from Nagarkot hilltop, then explore traditional Newari villages and terraced farmlands of Bhaktapur.',
      highlights: ['Himalayan Sunrise Viewpoint', 'Newari Village Walk', 'Local Farm-to-Table Dining'],
      trustNote: '✓ Best Sunrise Spot in Nepal',
      itineraryLinkLabel: 'View Tour Itinerary →',
      href: 'tour/nagarkot-sunrise-bhaktapur-tour',
    },
  ],
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : {};
}

export function composeTourPackagesHeading(
  prefix: string,
  highlight: string,
  suffix: string
): string {
  return [prefix.trim(), highlight.trim(), suffix.trim()].filter(Boolean).join(' ') || DEFAULT_HOME_TOUR_PACKAGES_HEADING;
}

function normalizeTourCard(raw: unknown, idx: number): HomeTourPackageCard {
  const o = asObj(raw);
  const title = asStr(o.title).trim();
  const subregion = asStr(o.subregion || o.location);
  const tags = Array.isArray(o.tags)
    ? o.tags.map((t) => asStr(t).trim()).filter(Boolean)
    : [];
  const highlights = Array.isArray(o.highlights)
    ? o.highlights.map((h) => asStr(h).trim()).filter(Boolean)
    : [];
  const parsedRating = Number(o.ratingScore);
  const ratingScore = Number.isFinite(parsedRating)
    ? Math.min(5, Math.max(1, Math.round(parsedRating)))
    : 5;

  return {
    id: asStr(o.id).trim() || `tour-card-${idx + 1}`,
    title,
    subregion,
    duration: asStr(o.duration) || '4 Days',
    imageUrl: asStr(o.imageUrl || o.image),
    imageAlt: asStr(o.imageAlt) || title,
    ratingScore,
    ratingText: asStr(o.ratingText) || '5.0 · 48 reviews',
    priceLabel: asStr(o.priceLabel) || 'Starting from',
    priceValue: asStr(o.priceValue || o.price) || '$390',
    ctaLabel: asStr(o.ctaLabel) || 'Inquire Now',
    detailsTriggerLabel: asStr(o.detailsTriggerLabel) || 'Trip highlights & details',
    tags,
    location: asStr(o.location) || subregion,
    level: asStr(o.level) || 'Easy',
    summary: asStr(o.summary || o.description),
    highlights,
    trustNote: asStr(o.trustNote) || '✓ Curated Local Tour',
    itineraryLinkLabel: asStr(o.itineraryLinkLabel || o.linkLabel) || 'View Tour Itinerary →',
    href: asStr(o.href || o.linkUrl),
  };
}

export function cloneDefaultHomeTourPackagesData(): HomeTourPackagesData {
  return {
    ...DEFAULT_HOME_TOUR_PACKAGES_DATA,
    cards: DEFAULT_HOME_TOUR_PACKAGES_DATA.cards.map((c) => ({
      ...c,
      tags: [...c.tags],
      highlights: [...c.highlights],
    })),
  };
}

export function createBlankTourPackageCard(index: number): HomeTourPackageCard {
  return {
    id: `tour-pkg-${Date.now()}-${index}`,
    title: 'New Nepal Tour Package',
    subregion: 'Kathmandu & Pokhara, Nepal',
    duration: '4 Days',
    imageUrl: 'images/tours/kathmandu-cultural-heritage-tour/boudhanath-stupa-golden-hour.jpg',
    imageAlt: 'Nepal Cultural Tour Package',
    ratingScore: 5,
    ratingText: '5.0 · 24 reviews',
    priceLabel: 'Starting from',
    priceValue: '$390',
    ctaLabel: 'Inquire Now',
    detailsTriggerLabel: 'Trip highlights & details',
    tags: ['CULTURAL TOUR', 'GUIDED', 'PRIVATE'],
    location: 'Kathmandu, Nepal',
    level: 'Easy',
    summary: 'Describe the cultural sites, landscapes, and signature moments travelers will experience on this tour.',
    highlights: ['Private AC Transport', 'Licensed Cultural Guide', 'Boutique Hotel Stay'],
    trustNote: '✓ Curated Local Tour',
    itineraryLinkLabel: 'View Tour Itinerary →',
    href: 'nepal-tour-packages',
  };
}

export function normalizeHomeTourPackagesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): HomeTourPackagesData {
  const raw = asObj(contentJson);
  const hasRichCards =
    raw.layoutStyle === 'home_tour_packages_showcase' || Array.isArray(raw.cards);

  if (!hasRichCards) {
    return cloneDefaultHomeTourPackagesData();
  }

  const cards = Array.isArray(raw.cards)
    ? raw.cards.map((c, idx) => normalizeTourCard(c, idx))
    : DEFAULT_HOME_TOUR_PACKAGES_DATA.cards.map((c) => ({
        ...c,
        tags: [...c.tags],
        highlights: [...c.highlights],
      }));

  const fallbackTitle = (heading || '').trim();
  const hasSplitHeading =
    raw.headingPrefix !== undefined ||
    raw.headingHighlight !== undefined ||
    raw.headingSuffix !== undefined;

  return {
    layoutStyle: 'home_tour_packages_showcase',
    headingPrefix: hasSplitHeading
      ? asStr(raw.headingPrefix)
      : fallbackTitle && !/tour packages/i.test(fallbackTitle)
        ? fallbackTitle
        : DEFAULT_HOME_TOUR_PACKAGES_DATA.headingPrefix,
    headingHighlight: hasSplitHeading
      ? asStr(raw.headingHighlight)
      : fallbackTitle && !/tour packages/i.test(fallbackTitle)
        ? ''
        : DEFAULT_HOME_TOUR_PACKAGES_DATA.headingHighlight,
    headingSuffix: hasSplitHeading
      ? asStr(raw.headingSuffix)
      : fallbackTitle && !/tour packages/i.test(fallbackTitle)
        ? ''
        : DEFAULT_HOME_TOUR_PACKAGES_DATA.headingSuffix,
    showCarouselArrows: raw.showCarouselArrows !== false,
    showPaginationDots: raw.showPaginationDots !== false,
    bottomCtaLabel:
      raw.bottomCtaLabel !== undefined
        ? asStr(raw.bottomCtaLabel)
        : DEFAULT_HOME_TOUR_PACKAGES_DATA.bottomCtaLabel,
    bottomCtaUrl:
      raw.bottomCtaUrl !== undefined
        ? asStr(raw.bottomCtaUrl)
        : DEFAULT_HOME_TOUR_PACKAGES_DATA.bottomCtaUrl,
    cards,
  };
}

export function serializeHomeTourPackagesContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeTourPackagesData
): Record<string, unknown> {
  return {
    ...(existing || {}),
    layoutStyle: 'home_tour_packages_showcase',
    headingPrefix: data.headingPrefix,
    headingHighlight: data.headingHighlight,
    headingSuffix: data.headingSuffix,
    showCarouselArrows: data.showCarouselArrows,
    showPaginationDots: data.showPaginationDots,
    bottomCtaLabel: data.bottomCtaLabel,
    bottomCtaUrl: data.bottomCtaUrl,
    cards: data.cards,
    // Keep flat `items` synced for generic feature_grid fallback compatibility
    items: data.cards.map((c) => ({
      badge: `${c.duration} · ${c.priceValue}`,
      title: c.title,
      description: c.summary || c.subregion,
      linkLabel: c.itineraryLinkLabel || 'View Tour Itinerary →',
      linkUrl: c.href,
    })),
  };
}
