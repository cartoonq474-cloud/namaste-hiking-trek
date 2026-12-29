export interface HomePeakCard {
  id: string;
  title: string;
  subregion: string;
  duration: string;
  imageUrl: string;
  imageAlt: string;
  ratingText: string;
  starCount: number;
  priceLabel: string;
  priceValue: string;
  ctaLabel: string;
  inquiryTitle: string;
  href: string;
  itineraryLinkLabel: string;
  maxAltitude: string;
  difficulty: string;
  tags: string[];
  summary: string;
  highlights: string[];
  trustNote: string;
}

export interface HomePeakClimbingData {
  layoutStyle: 'home_peak_climbing_showcase';
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  showCarouselArrows: boolean;
  showCarouselDots: boolean;
  bottomCtaLabel: string;
  bottomCtaUrl: string;
  cards: HomePeakCard[];
}

export const DEFAULT_HOME_PEAK_HEADING = 'Nepal Peak Climbing & Himalayan Expeditions';

export const DEFAULT_HOME_PEAK_SUBHEADING =
  'Experience high-altitude mountaineering summits with licensed IFMGA Sherpa guides, full climbing gear support, and 100% safety protocols.';

export const PEAK_ROUTE_SUGGESTIONS = [
  'peak-climbing-nepal',
  'treks/mera-peak-climbing',
  'treks/everest-base-camp-trek',
  'treks/everest-three-high-passes-trek',
  'treks/langtang-valley-trek',
  'treks/annapurna-circuit-trek',
  'nepal-trekking-packages',
];

export const PEAK_DIFFICULTY_OPTIONS = [
  'Moderate',
  'Challenging',
  'Strenuous',
  'Technical',
  'Expedition',
];

export const DEFAULT_HOME_PEAK_DATA: HomePeakClimbingData = {
  layoutStyle: 'home_peak_climbing_showcase',
  headingPrefix: 'Nepal',
  headingHighlight: 'Peak Climbing',
  headingSuffix: '& Himalayan Expeditions',
  showCarouselArrows: true,
  showCarouselDots: true,
  bottomCtaLabel: 'View All Peak Climbing Expeditions →',
  bottomCtaUrl: 'peak-climbing-nepal',
  cards: [
    {
      id: 'island-peak-climbing',
      title: 'Island Peak Climbing',
      subregion: 'Solukhumbu, Everest Region',
      duration: '20 Days',
      imageUrl: 'images/treks/everest-base-camp/everest-base-camp-island-peak-view-dingboche-32.jpg',
      imageAlt: 'Island Peak Climbing',
      ratingText: '5.0 · 58 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceValue: '$2,420',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Island Peak Climbing',
      href: 'peak-climbing-nepal',
      itineraryLinkLabel: 'Explore Peak Climbing →',
      maxAltitude: '6189 m',
      difficulty: 'Challenging',
      tags: ['6,189m SUMMIT', 'EVEREST REGION', 'IFMGA GUIDE'],
      summary:
        'Iconic trekking peak in Solukhumbu with breathtaking views of Lhotse and Ama Dablam. Full high camp tent support included.',
      highlights: [
        'IFMGA Lead Sherpa Guide',
        'Fixed Ropes & Gear Included',
        'High Camp Meals & Tents',
      ],
      trustNote: '✓ 100% Summit Success Rate',
    },
    {
      id: 'mera-peak-climbing',
      title: 'Mera Peak Climbing',
      subregion: 'Hinku Valley, Everest Region',
      duration: '18 Days',
      imageUrl: 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg',
      imageAlt: 'Mera Peak 6,476m Summit Climbing Expedition',
      ratingText: '5.0 · 74 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceValue: '$2,280',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Mera Peak Climbing',
      href: 'treks/mera-peak-climbing',
      itineraryLinkLabel: 'View Itinerary →',
      maxAltitude: '6476 m',
      difficulty: 'Strenuous',
      tags: ['6,476m SUMMIT', 'HIGHEST PEAK', '360° VIEWS'],
      summary:
        'Highest trekking peak in Nepal offering panoramic vistas of 5 eight-thousanders: Everest, Lhotse, Makalu, Cho Oyu, and Kanchenjunga.',
      highlights: [
        'Acclimatization Schedule',
        'Satellite Phone & First Aid',
        'Pre-Climbing Skill Clinic',
      ],
      trustNote: '✓ IFMGA Master Guide',
    },
    {
      id: 'lobuche-east-peak',
      title: 'Lobuche East Peak',
      subregion: 'Khumbu Glacier, Everest Region',
      duration: '21 Days',
      imageUrl: 'images/treks/everest-base-camp/everest-base-camp-trail-to-lobuche-22.jpg',
      imageAlt: 'Lobuche East Peak Climbing',
      ratingText: '5.0 · 42 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceValue: '$2,350',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Lobuche East Peak Climbing',
      href: 'peak-climbing-nepal',
      itineraryLinkLabel: 'Explore Peak Climbing →',
      maxAltitude: '6119 m',
      difficulty: 'Technical',
      tags: ['6,119m SUMMIT', 'EBC COMBINED', 'TECHNICAL RIDGE'],
      summary:
        'Combine Everest Base Camp trek with an exhilarating technical climb of Lobuche East peak overlooking the Khumbu Glacier.',
      highlights: [
        'EBC & Kala Patthar Included',
        'Personal Climbing Sherpa',
        'Full Technical Gear Pack',
      ],
      trustNote: '✓ 1:1 Sherpa Ratio Available',
    },
    {
      id: 'yala-peak-climbing',
      title: 'Yala Peak Climbing',
      subregion: 'Kyanjin, Langtang Region',
      duration: '12 Days',
      imageUrl: 'images/treks/langtang-valley/langtang-trek-hiker-rocky-viewpoint-06.jpg',
      imageAlt: 'Yala Peak Climbing',
      ratingText: '5.0 · 36 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceValue: '$1,290',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Yala Peak Climbing',
      href: 'peak-climbing-nepal',
      itineraryLinkLabel: 'Explore Peak Climbing →',
      maxAltitude: '5520 m',
      difficulty: 'Moderate',
      tags: ['5,520m SUMMIT', 'BEGINNER FRIENDLY', 'LANGTANG VALLEY'],
      summary:
        'Perfect non-technical introduction to Himalayan peak climbing with pristine Kyanjin Gompa scenery and Tamang culture.',
      highlights: [
        'Non-Technical Ascent',
        'Rhododendron Forest Trail',
        'Local Tamang Culture',
      ],
      trustNote: '✓ Perfect Starter Peak',
    },
    {
      id: 'pisang-peak-climbing',
      title: 'Pisang Peak Climbing',
      subregion: 'Manang Valley, Annapurna Region',
      duration: '19 Days',
      imageUrl: 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekkers-high-altitude-trail-08.jpg',
      imageAlt: 'Pisang Peak Climbing',
      ratingText: '5.0 · 48 reviews',
      starCount: 5,
      priceLabel: 'Starting from',
      priceValue: '$2,300',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Pisang Peak Climbing',
      href: 'peak-climbing-nepal',
      itineraryLinkLabel: 'Explore Peak Climbing →',
      maxAltitude: '6091 m',
      difficulty: 'Challenging',
      tags: ['6,091m SUMMIT', 'ANNAPURNA REGION', 'MANANG VALLEY'],
      summary:
        'Pyramid-shaped trekking peak above Pisang village offering dramatic views of Annapurna II, IV, Gangapurna, and Tilicho Peak.',
      highlights: [
        'Annapurna Circuit Route',
        'High Camp Glacier Ascent',
        'IFMGA Lead Guide & Gear',
      ],
      trustNote: '✓ Technical Ridge Climb',
    },
  ],
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : {};
}

function clampStars(val: unknown): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return 5;
  return Math.max(1, Math.min(5, Math.round(n)));
}

function normalizePeakCard(raw: unknown, idx: number): HomePeakCard {
  const o = asObj(raw);
  const title = asStr(o.title).trim();
  const tags = Array.isArray(o.tags)
    ? o.tags.map((t) => asStr(t).trim()).filter(Boolean)
    : [];
  const highlights = Array.isArray(o.highlights)
    ? o.highlights.map((h) => asStr(h).trim()).filter(Boolean)
    : [];

  return {
    id: asStr(o.id).trim() || `peak-card-${idx + 1}`,
    title,
    subregion: asStr(o.subregion || o.location),
    duration: asStr(o.duration || o.durationLabel) || '18 Days',
    imageUrl: asStr(o.imageUrl || o.image),
    imageAlt: asStr(o.imageAlt) || title,
    ratingText: asStr(o.ratingText) || '5.0 · Verified',
    starCount: clampStars(o.starCount ?? 5),
    priceLabel: asStr(o.priceLabel) || 'Starting from',
    priceValue: asStr(o.priceValue || o.price) || '$2,200',
    ctaLabel: asStr(o.ctaLabel) || 'Inquire Now',
    inquiryTitle: asStr(o.inquiryTitle) || title,
    href: asStr(o.href || o.linkUrl) || 'peak-climbing-nepal',
    itineraryLinkLabel: asStr(o.itineraryLinkLabel || o.linkLabel) || 'Explore Peak Climbing →',
    maxAltitude: asStr(o.maxAltitude || o.altitude),
    difficulty: asStr(o.difficulty || o.level) || 'Challenging',
    tags,
    summary: asStr(o.summary || o.description),
    highlights,
    trustNote: asStr(o.trustNote) || '✓ IFMGA Certified Guides',
  };
}

export function cloneDefaultHomePeakData(): HomePeakClimbingData {
  return {
    ...DEFAULT_HOME_PEAK_DATA,
    cards: DEFAULT_HOME_PEAK_DATA.cards.map((c) => ({
      ...c,
      tags: [...c.tags],
      highlights: [...c.highlights],
    })),
  };
}

export function createBlankPeakCard(index: number): HomePeakCard {
  return {
    id: `peak-${Date.now()}-${index}`,
    title: 'New Peak Expedition',
    subregion: 'Solukhumbu, Everest Region',
    duration: '18 Days',
    imageUrl: 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg',
    imageAlt: 'Himalayan Peak Climbing Expedition',
    ratingText: '5.0 · 24 reviews',
    starCount: 5,
    priceLabel: 'Starting from',
    priceValue: '$2,150',
    ctaLabel: 'Inquire Now',
    inquiryTitle: 'New Peak Expedition',
    href: 'peak-climbing-nepal',
    itineraryLinkLabel: 'Explore Peak Climbing →',
    maxAltitude: '6000 m',
    difficulty: 'Challenging',
    tags: ['6,000m SUMMIT', 'HIMALAYAN PEAK', 'IFMGA GUIDE'],
    summary:
      'High-altitude Himalayan peak climbing expedition led by licensed IFMGA Sherpa guides with complete base and high camp support.',
    highlights: [
      'IFMGA Lead Sherpa Guide',
      'Climbing Permits & Gear Support',
      'Full Acclimatization Schedule',
    ],
    trustNote: '✓ Licensed Local Operator',
  };
}

export function composePeakHeading(data: Pick<HomePeakClimbingData, 'headingPrefix' | 'headingHighlight' | 'headingSuffix'>): string {
  return [data.headingPrefix.trim(), data.headingHighlight.trim(), data.headingSuffix.trim()]
    .filter(Boolean)
    .join(' ');
}

export function normalizeHomePeakClimbingData(
  contentJson: Record<string, unknown> | null | undefined
): HomePeakClimbingData {
  const raw = asObj(contentJson);
  const hasRichCards =
    raw.layoutStyle === 'home_peak_climbing_showcase' || Array.isArray(raw.cards);

  if (!hasRichCards) {
    return cloneDefaultHomePeakData();
  }

  const cards = Array.isArray(raw.cards)
    ? raw.cards.map((c, idx) => normalizePeakCard(c, idx))
    : cloneDefaultHomePeakData().cards;

  return {
    layoutStyle: 'home_peak_climbing_showcase',
    headingPrefix:
      raw.headingPrefix !== undefined
        ? asStr(raw.headingPrefix)
        : DEFAULT_HOME_PEAK_DATA.headingPrefix,
    headingHighlight:
      raw.headingHighlight !== undefined
        ? asStr(raw.headingHighlight)
        : DEFAULT_HOME_PEAK_DATA.headingHighlight,
    headingSuffix:
      raw.headingSuffix !== undefined
        ? asStr(raw.headingSuffix)
        : DEFAULT_HOME_PEAK_DATA.headingSuffix,
    showCarouselArrows: raw.showCarouselArrows !== false,
    showCarouselDots: raw.showCarouselDots !== false,
    bottomCtaLabel:
      raw.bottomCtaLabel !== undefined
        ? asStr(raw.bottomCtaLabel)
        : DEFAULT_HOME_PEAK_DATA.bottomCtaLabel,
    bottomCtaUrl:
      raw.bottomCtaUrl !== undefined
        ? asStr(raw.bottomCtaUrl)
        : DEFAULT_HOME_PEAK_DATA.bottomCtaUrl,
    cards,
  };
}

export function serializeHomePeakClimbingContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomePeakClimbingData
): Record<string, unknown> {
  return {
    ...(existing || {}),
    layoutStyle: 'home_peak_climbing_showcase',
    headingPrefix: data.headingPrefix,
    headingHighlight: data.headingHighlight,
    headingSuffix: data.headingSuffix,
    showCarouselArrows: data.showCarouselArrows,
    showCarouselDots: data.showCarouselDots,
    bottomCtaLabel: data.bottomCtaLabel,
    bottomCtaUrl: data.bottomCtaUrl,
    cards: data.cards,
    // Keep flat `items` synced for generic feature_grid fallback compatibility
    items: data.cards.map((c) => ({
      badge: c.maxAltitude ? `${c.maxAltitude} · ${c.duration}` : c.duration,
      title: c.title,
      description: c.summary || c.subregion,
      linkLabel: c.itineraryLinkLabel || 'Explore Peak Climbing →',
      linkUrl: c.href,
    })),
  };
}
