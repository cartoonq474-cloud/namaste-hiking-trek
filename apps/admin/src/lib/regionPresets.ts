export type ComparisonIconKey =
  | 'mountain'
  | 'waves'
  | 'peaks'
  | 'snowflake'
  | 'clock'
  | 'gem'
  | 'map'
  | 'flag';

export type SeasonBadgeTone = 'excellent' | 'good' | 'rainy';

export type LogisticsIconKey = 'permit' | 'lodge' | 'flight' | 'peak' | 'compass' | 'shield';

export type TrustIconKey = 'guides' | 'safe' | 'emergency' | 'authentic';

export interface RegionFeaturedTrekCard {
  title: string;
  url: string;
  imageSrc: string;
  imageAlt: string;
  durationLabel: string;
  subregionLabel: string;
  ratingText: string;
  starCount?: number;
  priceLabel?: string;
  priceText: string;
  maxAltitude: string;
  difficultyLabel: string;
  tags: string[];
  summary: string;
  detailsTriggerLabel?: string;
  ctaLabel: string;
  inquiryTitle?: string;
  trustNote: string;
  itineraryLinkLabel?: string;
}

export interface RegionComparisonColumns {
  trek?: string;
  experience?: string;
  challenge?: string;
  highlights?: string;
}

export interface RegionComparisonRow {
  trekName: string;
  trekUrl?: string;
  icon: ComparisonIconKey;
  experience: string;
  challengeLevel: 1 | 2 | 3 | 4;
  challengeLabel: string;
  highlights: string;
}

export interface RegionExperienceCard {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  linkLabel: string;
  linkUrl: string;
}

export interface RegionSeasonRow {
  label: string;
  note: string;
  badgeText: string;
  badgeTone: SeasonBadgeTone;
}

export interface RegionLogisticsCard {
  icon: LogisticsIconKey;
  title: string;
  items: string[];
  linkLabel: string;
  linkUrl: string;
}

export interface RegionTrustPillar {
  icon: TrustIconKey;
  title: string;
  description: string;
}

export interface RegionFaqItem {
  question: string;
  answer: string;
}

export interface RegionSectionsData {
  hero?: {
    title?: string;
    description?: string;
    backgroundImageUrl?: string;
    primaryCtaLabel?: string;
    primaryCtaHref?: string;
    secondaryCtaLabel?: string;
    secondaryCtaHref?: string;
    secondaryCtaInquiryTitle?: string;
  };
  bestTreks?: {
    visible?: boolean;
    heading?: string;
    subtitle?: string;
    cards?: RegionFeaturedTrekCard[];
  };
  comparison?: {
    visible?: boolean;
    heading?: string;
    subtitle?: string;
    columns?: RegionComparisonColumns;
    rows?: RegionComparisonRow[];
  };
  experiences?: {
    visible?: boolean;
    heading?: string;
    subtitle?: string;
    cards?: RegionExperienceCard[];
  };
  guide?: {
    visible?: boolean;
    whyHeading?: string;
    whyItems?: string[];
    whyLinkLabel?: string;
    whyLinkUrl?: string;
    seasonsHeading?: string;
    seasons?: RegionSeasonRow[];
    seasonsLinkLabel?: string;
    seasonsLinkUrl?: string;
    altitudeHeading?: string;
    altitudeItems?: string[];
    altitudeLinkLabel?: string;
    altitudeLinkUrl?: string;
  };
  logistics?: {
    visible?: boolean;
    heading?: string;
    subtitle?: string;
    cards?: RegionLogisticsCard[];
  };
  trustBand?: {
    visible?: boolean;
    title?: string;
    description?: string;
    ctaLabel?: string;
    ctaHref?: string;
    pillars?: RegionTrustPillar[];
  };
  faq?: {
    visible?: boolean;
    heading?: string;
    subtitle?: string;
    items?: RegionFaqItem[];
    plannerTitle?: string;
    plannerDescription?: string;
    plannerCtaLabel?: string;
    plannerCtaHref?: string;
  };
  seoExtra?: {
    ogImageUrl?: string;
    twitterTitle?: string;
    twitterDescription?: string;
    breadcrumbLabel?: string;
    schemaName?: string;
    schemaDescription?: string;
  };
}

export interface RegionSeoData {
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  robotsDirective?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageId?: string | null;
  ogType?: string | null;
  includeInSitemap?: boolean;
  sitemapPriority?: number | string;
}

export const COMPARISON_ICON_OPTIONS: Array<{ value: ComparisonIconKey; label: string }> = [
  { value: 'mountain', label: 'Mountain (Classic Peak)' },
  { value: 'waves', label: 'Lakes / Waves' },
  { value: 'peaks', label: 'Multi-Peak / Passes' },
  { value: 'snowflake', label: 'Snow / High Pass' },
  { value: 'clock', label: 'Clock (Short / Fast)' },
  { value: 'gem', label: 'Gem (Luxury)' },
  { value: 'map', label: 'Map (Historic Trail)' },
  { value: 'flag', label: 'Flag (Summit / Peak)' },
];

export const LOGISTICS_ICON_OPTIONS: Array<{ value: LogisticsIconKey; label: string }> = [
  { value: 'permit', label: 'Permits & Regulations' },
  { value: 'lodge', label: 'Accommodation & Food' },
  { value: 'flight', label: 'Transport & Access' },
  { value: 'peak', label: 'Peak Climbing' },
  { value: 'compass', label: 'Route & Guide Info' },
  { value: 'shield', label: 'Safety & Insurance' },
];

export const TRUST_ICON_OPTIONS: Array<{ value: TrustIconKey; label: string }> = [
  { value: 'guides', label: 'Certified Guides' },
  { value: 'safe', label: 'Safe Itineraries' },
  { value: 'emergency', label: 'Emergency Support' },
  { value: 'authentic', label: 'Authentic Local Agency' },
];

export const CHALLENGE_LEVEL_COLORS: Record<1 | 2 | 3 | 4, string> = {
  1: '#059669',
  2: '#d97706',
  3: '#ea580c',
  4: '#dc2626',
};

export function normalizeRegionSections(
  raw: RegionSectionsData | null | undefined,
  regionName: string,
  shortDescription?: string | null
): Required<RegionSectionsData> {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const cleanName = regionName.trim() || 'Region';
  const heroTitle = safe.hero?.title?.trim() || `${cleanName} Treks`;

  return {
    hero: {
      title: safe.hero?.title ?? heroTitle,
      description: safe.hero?.description ?? shortDescription ?? '',
      backgroundImageUrl: safe.hero?.backgroundImageUrl ?? '',
      primaryCtaLabel: safe.hero?.primaryCtaLabel ?? `Explore ${cleanName} Treks ↓`,
      primaryCtaHref: safe.hero?.primaryCtaHref ?? '#best-treks',
      secondaryCtaLabel: safe.hero?.secondaryCtaLabel ?? `Plan Your ${cleanName.replace(/\s+Region$/i, '')} Trek`,
      secondaryCtaHref: safe.hero?.secondaryCtaHref ?? '',
      secondaryCtaInquiryTitle: safe.hero?.secondaryCtaInquiryTitle ?? '',
    },
    bestTreks: {
      visible: safe.bestTreks?.visible !== false,
      heading: safe.bestTreks?.heading ?? `Best Treks in the ${cleanName}`,
      subtitle: safe.bestTreks?.subtitle ?? 'Handcrafted itineraries guided by licensed local experts.',
      cards: Array.isArray(safe.bestTreks?.cards) ? safe.bestTreks.cards : [],
    },
    comparison: {
      visible: safe.comparison?.visible !== false,
      heading: safe.comparison?.heading ?? `Compare ${cleanName} Treks`,
      subtitle: safe.comparison?.subtitle ?? 'See how each trek differs in terms of experience, terrain and highlights.',
      columns: {
        trek: safe.comparison?.columns?.trek ?? 'Trek',
        experience: safe.comparison?.columns?.experience ?? 'Experience',
        challenge: safe.comparison?.columns?.challenge ?? 'Terrain / Challenge',
        highlights: safe.comparison?.columns?.highlights ?? 'Main Highlights',
      },
      rows: Array.isArray(safe.comparison?.rows) ? safe.comparison.rows : [],
    },
    experiences: {
      visible: safe.experiences?.visible !== false,
      heading: safe.experiences?.heading ?? 'Choose Your Trek by Experience',
      subtitle: safe.experiences?.subtitle ?? 'Match your personal travel style, timeline, and physical goals.',
      cards: Array.isArray(safe.experiences?.cards) ? safe.experiences.cards : [],
    },
    guide: {
      visible: safe.guide?.visible !== false,
      whyHeading: safe.guide?.whyHeading ?? `Why Trek in the ${cleanName}?`,
      whyItems: Array.isArray(safe.guide?.whyItems) ? safe.guide.whyItems : [],
      whyLinkLabel: safe.guide?.whyLinkLabel ?? '',
      whyLinkUrl: safe.guide?.whyLinkUrl ?? '',
      seasonsHeading: safe.guide?.seasonsHeading ?? 'Best Time to Trek',
      seasons: Array.isArray(safe.guide?.seasons) ? safe.guide.seasons : [],
      seasonsLinkLabel: safe.guide?.seasonsLinkLabel ?? 'View Detailed Season Guide →',
      seasonsLinkUrl: safe.guide?.seasonsLinkUrl ?? 'nepal-travel-guide',
      altitudeHeading: safe.guide?.altitudeHeading ?? 'Altitude & Acclimatization',
      altitudeItems: Array.isArray(safe.guide?.altitudeItems) ? safe.guide.altitudeItems : [],
      altitudeLinkLabel: safe.guide?.altitudeLinkLabel ?? 'Learn More →',
      altitudeLinkUrl: safe.guide?.altitudeLinkUrl ?? 'nepal-travel-guide',
    },
    logistics: {
      visible: safe.logistics?.visible !== false,
      heading: safe.logistics?.heading ?? 'Essential Travel Logistics',
      subtitle: safe.logistics?.subtitle ?? 'Key permits, food & lodging, transport access, and climbing extensions.',
      cards: Array.isArray(safe.logistics?.cards) ? safe.logistics.cards : [],
    },
    trustBand: {
      visible: safe.trustBand?.visible !== false,
      title: safe.trustBand?.title ?? 'Experienced Guides. Proven Support. Real Adventures.',
      description:
        safe.trustBand?.description ??
        `From planning to the trail, we're with you every step of the way. Join our ${cleanName.toLowerCase()} treks and experience the Himalayas with confidence.`,
      ctaLabel: safe.trustBand?.ctaLabel ?? 'Request a Custom Itinerary →',
      ctaHref: safe.trustBand?.ctaHref ?? '',
      pillars: Array.isArray(safe.trustBand?.pillars) ? safe.trustBand.pillars : [],
    },
    faq: {
      visible: safe.faq?.visible !== false,
      heading: safe.faq?.heading ?? 'Frequently Asked Questions',
      subtitle: safe.faq?.subtitle ?? '',
      items: Array.isArray(safe.faq?.items) ? safe.faq.items : [],
      plannerTitle: safe.faq?.plannerTitle ?? `Ready to Plan Your ${cleanName.replace(/\s+Region$/i, '')} Trek?`,
      plannerDescription:
        safe.faq?.plannerDescription ?? 'Get expert advice and a custom itinerary tailored for your next adventure.',
      plannerCtaLabel: safe.faq?.plannerCtaLabel ?? 'Talk to a Trek Specialist →',
      plannerCtaHref: safe.faq?.plannerCtaHref ?? '',
    },
    seoExtra: {
      ogImageUrl: safe.seoExtra?.ogImageUrl ?? '',
      twitterTitle: safe.seoExtra?.twitterTitle ?? '',
      twitterDescription: safe.seoExtra?.twitterDescription ?? '',
      breadcrumbLabel: safe.seoExtra?.breadcrumbLabel ?? `${cleanName} Treks`,
      schemaName: safe.seoExtra?.schemaName ?? `${cleanName} Treks & Expeditions`,
      schemaDescription: safe.seoExtra?.schemaDescription ?? '',
    },
  };
}

export function buildEverestRegionPreset(): Required<RegionSectionsData> {
  return {
    hero: {
      title: 'Everest Region Treks',
      description:
        'Explore the Everest region through classic base camp journeys, high-altitude passes, turquoise alpine lakes, Sherpa villages, luxury itineraries, short treks and peak-climbing adventures in the Khumbu.',
      backgroundImageUrl: 'images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg',
      primaryCtaLabel: 'Explore Everest Treks ↓',
      primaryCtaHref: '#best-treks',
      secondaryCtaLabel: 'Plan Your Everest Trek',
      secondaryCtaHref: '',
      secondaryCtaInquiryTitle: '',
    },
    bestTreks: {
      visible: true,
      heading: 'Best Treks in the Everest Region',
      subtitle: 'Handcrafted itineraries guided by licensed local Sherpa experts.',
      cards: [
        {
          title: 'Everest Base Camp Trek',
          url: 'treks/everest-base-camp-trek',
          imageSrc: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
          imageAlt: 'Everest Base Camp Trek',
          durationLabel: '16 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · 142 reviews',
          priceText: '$1,345',
          maxAltitude: '5,545 m',
          difficultyLabel: 'Moderate',
          tags: ['HIMALAYAN TREK', 'EVEREST REGION', 'MODERATE'],
          summary: "Classic journey to the base camp of the world's highest mountain with Kala Patthar sunrise.",
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Gokyo Lakes Trek',
          url: 'treks/gokyo-lakes-trek',
          imageSrc: 'images/treks/gokyo-lakes/gokyo-trek-turquoise-lake-panorama-13.jpg',
          imageAlt: 'Gokyo Lakes Trek',
          durationLabel: '14 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · Verified',
          priceText: '$1,210',
          maxAltitude: '5,357 m',
          difficultyLabel: 'Challenging altitude • Non-technical',
          tags: ['HIMALAYAN TREK', 'EVEREST REGION', 'CHALLENGING'],
          summary: 'Alpine lakes, glaciers and panoramic mountain views from Gokyo Ri (5,357m).',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Three High Passes Trek',
          url: 'treks/everest-three-high-passes-trek',
          imageSrc: 'images/treks/everest-cho-la-pass/everest-cho-la-pass-trekking-group-pass-celebration-10.jpg',
          imageAlt: 'Three High Passes Trek',
          durationLabel: '21 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · Verified',
          priceText: '$2,075',
          maxAltitude: '5,545 m',
          difficultyLabel: 'Demanding High-Altitude Circuit',
          tags: ['HIGH PASS', 'EVEREST REGION', 'CHALLENGING'],
          summary: 'Cross Kongma La, Cho La and Renjo La for a complete high-altitude circuit.',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Everest Base Camp with Cho La Pass Trek',
          url: 'treks/everest-base-camp-with-cho-la-pass-trek',
          imageSrc: 'images/treks/everest-cho-la-pass/everest-cho-la-pass-ama-dablam-mountain-view-08.jpg',
          imageAlt: 'Cho La Pass Trek',
          durationLabel: '19 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · 76 reviews',
          priceText: '$1,535',
          maxAltitude: '5,545 m',
          difficultyLabel: 'Strenuous / Alpine Grade 4',
          tags: ['HIGH PASS', 'EVEREST REGION', 'STRENUOUS'],
          summary: 'A challenging route with the dramatic Cho La pass crossing into Gokyo Valley.',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Short EBC Trek',
          url: 'treks/everest-base-camp-trek',
          imageSrc: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
          imageAlt: 'Short EBC Trek',
          durationLabel: '10 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · 142 reviews',
          priceText: '$1,235',
          maxAltitude: '5,545 m',
          difficultyLabel: 'Moderate',
          tags: ['HIMALAYAN TREK', 'EVEREST REGION', 'MODERATE'],
          summary: 'Experience Everest Base Camp in a faster, time-efficient itinerary for experienced hikers.',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Everest View Short Trek',
          url: 'treks/everest-view-trek',
          imageSrc: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-monastery-09.jpg',
          imageAlt: 'Everest View Trek',
          durationLabel: '7 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · Verified',
          priceText: '$970',
          maxAltitude: '3,880 m',
          difficultyLabel: 'Moderate',
          tags: ['HIMALAYAN TREK', 'EVEREST REGION', 'MODERATE'],
          summary: 'Ideal for families and beginners visiting Namche Bazaar, Everest View Hotel, and Tengboche.',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Everest Base Camp Luxury Trek',
          url: 'treks/everest-base-camp-luxury-trek',
          imageSrc: 'images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg',
          imageAlt: 'Everest Luxury Trek',
          durationLabel: '16 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · Verified',
          priceText: '$2,975',
          maxAltitude: '5,545 m',
          difficultyLabel: 'Challenging altitude • Upgraded comfort',
          tags: ['LUXURY LODGE', 'EVEREST REGION', 'UPGRADED COMFORT'],
          summary: 'Iconic landscapes with premium luxury lodge accommodation and helicopter flights.',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Jiri to Everest Base Camp',
          url: 'treks/everest-base-camp-trek',
          imageSrc: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
          imageAlt: 'Jiri to EBC Trek',
          durationLabel: '21 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · 142 reviews',
          priceText: '$1,880',
          maxAltitude: '5,545 m',
          difficultyLabel: 'Moderate',
          tags: ['HIMALAYAN TREK', 'EVEREST REGION', 'MODERATE'],
          summary: 'Follow the classic historic route taken by Hillary & Tenzing before Lukla airport existed.',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Island Peak & EBC Expedition',
          url: 'peak-climbing-nepal',
          imageSrc: 'images/treks/everest-base-camp/everest-base-camp-island-peak-view-dingboche-32.jpg',
          imageAlt: 'Island Peak Climbing',
          durationLabel: '20 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · Verified',
          priceText: '$2,420',
          maxAltitude: '6,189 m',
          difficultyLabel: 'Moderate',
          tags: ['PEAK CLIMBING', 'EVEREST REGION', 'MODERATE'],
          summary: 'Combine Everest Base Camp with a 6,189m mountain summit for mountaineering enthusiasts.',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Gokyo Lakes & Cho La Pass Trek',
          url: 'treks/ebc-via-gokyo-lake-and-cho-la-pass-trek',
          imageSrc: 'images/treks/everest-cho-la-pass/everest-cho-la-pass-ama-dablam-mountain-view-08.jpg',
          imageAlt: 'Gokyo Lakes & Cho La Pass Trek',
          durationLabel: '19 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · 76 reviews',
          priceText: '$1,535',
          maxAltitude: '5,545 m',
          difficultyLabel: 'Challenging',
          tags: ['HIGH PASS', 'EVEREST REGION', 'CHALLENGING'],
          summary: 'Complete circuit pairing Renjo/Gokyo glacial lakes with the glaciated Cho La Pass crossing.',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Everest Base Camp via Gokyo Lakes Trek',
          url: 'treks/everest-base-camp-via-gokyo-lake-trek',
          imageSrc: 'images/treks/gokyo-lakes/gokyo-trek-hiker-lake-view-05.jpg',
          imageAlt: 'Everest Base Camp via Gokyo Lakes Trek',
          durationLabel: '18 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · Verified',
          priceText: '$1,535',
          maxAltitude: '5,545 m',
          difficultyLabel: 'Challenging',
          tags: ['HIMALAYAN TREK', 'EVEREST REGION', 'CHALLENGING'],
          summary: 'Explore Gokyo turquoise lakes and Gokyo Ri before crossing Cho La Pass (5,420m) to EBC.',
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Pikey Peak Trek',
          url: 'treks/pikey-peak-trek',
          imageSrc: 'images/treks/pikey-peak/pikey-peak-himalayan-sunrise-01.jpg',
          imageAlt: 'Pikey Peak Trek',
          durationLabel: '9 Days',
          subregionLabel: 'Lower Everest',
          ratingText: '5.0 · 68 reviews',
          priceText: '$890',
          maxAltitude: '4,065 m',
          difficultyLabel: 'Moderate',
          tags: ['PEAK CLIMBING', 'LOWER EVEREST', 'MODERATE'],
          summary: "Sir Edmund Hillary's favorite lower Everest panoramic viewpoint (4,065m) without Lukla flights.",
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
        {
          title: 'Mera Peak Climbing',
          url: 'treks/mera-peak-climbing',
          imageSrc: 'images/treks/mera-peak/mera-peak-climbers-summit-banner-05.jpg',
          imageAlt: 'Mera Peak Climbing',
          durationLabel: '18 Days',
          subregionLabel: 'Everest Region',
          ratingText: '5.0 · 74 reviews',
          priceText: '$2,280',
          maxAltitude: '6,476 m',
          difficultyLabel: 'Alpine PD (Strenuous Glaciated)',
          tags: ['PEAK CLIMBING', 'EVEREST REGION', 'ALPINE PD'],
          summary: "Nepal's highest permitted trekking peak (6,476m) overlooking five 8,000-meter giants.",
          ctaLabel: 'Inquire Now',
          trustNote: '✓ Licensed Local Operator',
        },
      ],
    },
    comparison: {
      visible: true,
      heading: 'Compare Everest Region Treks',
      subtitle: 'See how each trek differs in terms of experience, terrain and highlights.',
      columns: {
        trek: 'Trek',
        experience: 'Experience',
        challenge: 'Terrain / Challenge',
        highlights: 'Main Highlights',
      },
      rows: [
        { trekName: 'Everest Base Camp', icon: 'mountain', experience: 'Classic', challengeLevel: 2, challengeLabel: 'Moderate to challenging', highlights: 'EBC, Kala Patthar, Sherpa culture' },
        { trekName: 'Gokyo Lakes', icon: 'waves', experience: 'Scenic / alternative', challengeLevel: 2, challengeLabel: 'Moderate to challenging', highlights: 'Gokyo Ri, 6 lakes, Ngozumpa glacier' },
        { trekName: 'Three High Passes', icon: 'peaks', experience: 'Adventure', challengeLevel: 3, challengeLabel: 'Challenging', highlights: 'Kongma La, Cho La, Renjo La' },
        { trekName: 'Cho La Pass', icon: 'snowflake', experience: 'Adventure', challengeLevel: 3, challengeLabel: 'Challenging', highlights: 'Cho La pass, high-altitude landscapes' },
        { trekName: 'Short EBC', icon: 'clock', experience: 'Time-efficient', challengeLevel: 3, challengeLabel: 'Challenging', highlights: 'EBC in a shorter itinerary' },
        { trekName: 'Luxury Everest', icon: 'gem', experience: 'Comfort-focused', challengeLevel: 2, challengeLabel: 'Moderate to challenging', highlights: 'Luxury lodges, scenic comfort' },
        { trekName: 'Jiri to EBC', icon: 'map', experience: 'Classic / historic', challengeLevel: 3, challengeLabel: 'Challenging', highlights: 'Lowest altitude approach, traditional trail' },
        { trekName: 'Island Peak & EBC', icon: 'flag', experience: 'Mountaineering', challengeLevel: 4, challengeLabel: 'High-altitude demanding', highlights: '6,189m summit + Everest Base Camp' },
      ],
    },
    experiences: {
      visible: true,
      heading: 'Choose Your Trek by Experience',
      subtitle: 'Match your personal travel style, timeline, and physical goals.',
      cards: [
        {
          title: 'First-Time Trekkers',
          description: 'EBC and short treks are great starting points for first-time Himalayan adventurers.',
          imageSrc: 'images/gallery-bridge.jpg',
          imageAlt: 'First-Time Trekkers',
          linkLabel: 'View Treks →',
          linkUrl: 'treks/everest-base-camp-trek',
        },
        {
          title: 'Alpine Lakes Lovers',
          description: 'The Gokyo Lakes route is perfect for scenic glacial lake panoramas and quiet trails.',
          imageSrc: 'images/treks/gokyo-lakes/gokyo-trek-alpine-lake-mountain-reflection-10.jpg',
          imageAlt: 'Alpine Lakes Lovers',
          linkLabel: 'View Treks →',
          linkUrl: 'treks/gokyo-lakes-trek',
        },
        {
          title: 'Experienced Trekkers',
          description: 'Tackle the Three Passes or Cho La Pass for a high-altitude mountaineering circuit.',
          imageSrc: 'images/treks/everest-cho-la-pass/everest-cho-la-pass-trekkers-icy-trail-07.jpg',
          imageAlt: 'Experienced Trekkers',
          linkLabel: 'View Treks →',
          linkUrl: 'treks/everest-three-high-passes-trek',
        },
        {
          title: 'Limited Time',
          description: 'Short and mini treks tailored for busy travelers with 7 to 10 days available.',
          imageSrc: 'images/gallery-lake.jpg',
          imageAlt: 'Limited Time',
          linkLabel: 'View Treks →',
          linkUrl: 'treks/everest-view-trek',
        },
        {
          title: 'Comfort Seekers',
          description: 'Enjoy the region with luxury lodge comfort, private en-suite rooms, and heli options.',
          imageSrc: 'images/treks/everest-base-camp/everest-base-camp-island-peak-view-dingboche-32.jpg',
          imageAlt: 'Comfort Seekers',
          linkLabel: 'View Treks →',
          linkUrl: 'treks/everest-base-camp-luxury-trek',
        },
        {
          title: 'Mountaineers',
          description: 'Climb Island Peak (6,189m), Lobuche Peak or Mera Peak with certified Sherpa guides.',
          imageSrc: 'images/gallery-pass.jpg',
          imageAlt: 'Mountaineers',
          linkLabel: 'View Treks →',
          linkUrl: 'peak-climbing-nepal',
        },
      ],
    },
    guide: {
      visible: true,
      whyHeading: 'Why Trek in the Everest Region?',
      whyItems: [
        'Views of Mount Everest and surrounding 8,000m peaks',
        'Sherpa villages and authentic mountain culture',
        'Buddhist monasteries and sacred prayer monuments',
        'UNESCO World Heritage Sagarmatha National Park',
        'Turquoise Gokyo lakes and Khumbu glaciers',
        'Thrilling suspension bridges over mountain rivers',
      ],
      whyLinkLabel: '',
      whyLinkUrl: '',
      seasonsHeading: 'Best Time to Trek',
      seasons: [
        { label: 'Spring (Mar–May)', note: 'Warm days, blooming rhododendrons.', badgeText: 'Excellent', badgeTone: 'excellent' },
        { label: 'Autumn (Sep–Nov)', note: 'Clear skies, stable weather.', badgeText: 'Excellent', badgeTone: 'excellent' },
        { label: 'Winter (Dec–Feb)', note: 'Cold, snow, warm layers required.', badgeText: 'Need 5-6 layers', badgeTone: 'good' },
        { label: 'Monsoon (Jun–Aug)', note: 'Rain in lower elevations.', badgeText: 'Rainy', badgeTone: 'rainy' },
      ],
      seasonsLinkLabel: 'View Detailed Season Guide →',
      seasonsLinkUrl: 'nepal-travel-guide',
      altitudeHeading: 'Altitude & Acclimatization',
      altitudeItems: [
        'Gradual ascent schedule with planned rest days',
        'Acclimatization days at Namche (3,440m) & Dingboche (4,410m)',
        'Daily hydration & proper high-altitude nutrition',
        'Daily pulse oximeter monitoring by Sherpa guides',
        'Trek at a comfortable, steady pace ("Bistari, Bistari")',
      ],
      altitudeLinkLabel: 'Learn More →',
      altitudeLinkUrl: 'nepal-travel-guide',
    },
    logistics: {
      visible: true,
      heading: 'Essential Travel Logistics',
      subtitle: 'Key permits, food & lodging, transport access, and climbing extensions.',
      cards: [
        {
          icon: 'permit',
          title: 'Permits & Regulations',
          items: ['Sagarmatha National Park entry', 'Khumbu Rural permit', 'Local requirements included'],
          linkLabel: 'View Permit Details →',
          linkUrl: 'nepal-travel-guide',
        },
        {
          icon: 'lodge',
          title: 'Accommodation & Food',
          items: ['Teahouses & mountain lodges', 'Dal bhat, noodles, soup, rice', 'Tea, coffee & hot drinks'],
          linkLabel: 'What to Expect →',
          linkUrl: 'nepal-travel-guide',
        },
        {
          icon: 'flight',
          title: 'Getting to the Everest Region',
          items: ['Mountain flight to Lukla (25 mins)', 'Ramechhap flight option in peak season', 'Helicopter shuttle availability'],
          linkLabel: 'Travel Guide →',
          linkUrl: 'nepal-travel-guide',
        },
        {
          icon: 'peak',
          title: 'Peak Climbing',
          items: ['Island Peak (6,189m)', 'Lobuche East Peak (6,119m)', 'Mera Peak (6,476m)'],
          linkLabel: 'View All Peaks →',
          linkUrl: 'peak-climbing-nepal',
        },
      ],
    },
    trustBand: {
      visible: true,
      title: 'Experienced Guides. Proven Support. Real Adventures.',
      description:
        "From planning to the summit, we're with you every step of the way. Join our Everest region treks and experience the Himalayas with confidence.",
      ctaLabel: 'Request a Custom Itinerary →',
      ctaHref: '',
      pillars: [
        { icon: 'guides', title: 'Sherpa Guides', description: 'Experienced local high-altitude experts.' },
        { icon: 'safe', title: 'Safe Itineraries', description: 'Safe & well-planned acclimatization schedules.' },
        { icon: 'emergency', title: 'Emergency Support', description: 'Full safety monitoring & rescue backing.' },
        { icon: 'authentic', title: 'Authentic Experience', description: '100% locally operated Nepal agency.' },
      ],
    },
    faq: {
      visible: true,
      heading: 'Frequently Asked Questions',
      subtitle: '',
      items: [
        {
          question: 'What are the best treks in the Everest region?',
          answer:
            'The top treks in the Khumbu region include the classic Everest Base Camp Trek (14 Days), Gokyo Lakes Trek (14 Days), Three High Passes Trek (19 Days), and short itineraries like Everest View Trek (7 Days).',
        },
        {
          question: 'Which trek is best for first-time Everest trekkers?',
          answer:
            'The standard 14-day Everest Base Camp Trek or the 7-day Everest View Trek are ideal for first-timers with good cardiovascular fitness.',
        },
        {
          question: 'Is Everest region trekking difficult?',
          answer:
            'Treks in the Everest region range from moderate to challenging. Altitude is the main factor, with key viewpoints like Kala Patthar reaching 5,545m.',
        },
        {
          question: 'What is the best time to enter the Khumbu?',
          answer:
            'Spring (March to May) and Autumn (September to November) offer clear mountain views, comfortable daytime temperatures, and stable weather.',
        },
        {
          question: 'Do I need a guide for Everest region trekking?',
          answer:
            'Yes, trekking with a licensed Sherpa guide is highly recommended for safety, altitude monitoring, logistics management, and rich local cultural insights.',
        },
        {
          question: 'What permits are required?',
          answer:
            'You require two permits: the Khumbu Pasang Lhamu Rural Municipality Permit (NPR 3,000) and the Sagarmatha National Park Entry Permit (NPR 3,000). Both are arranged by Namaste Hiking Trek.',
        },
        {
          question: 'What is the highest altitude reached?',
          answer:
            'The highest trekking viewpoint is Kala Patthar at 5,545m, followed by Everest Base Camp at 5,364m and high passes like Kongma La at 5,535m.',
        },
        {
          question: 'Can I combine trekking with peak climbing?',
          answer:
            'Yes! Island Peak (6,189m), Lobuche East (6,119m), and Mera Peak (6,476m) can all be combined with Everest Base Camp treks.',
        },
      ],
      plannerTitle: 'Ready to Plan Your Everest Trek?',
      plannerDescription: 'Get expert advice and a custom itinerary tailored for your next adventure.',
      plannerCtaLabel: 'Talk to a Trek Specialist →',
      plannerCtaHref: '',
    },
    seoExtra: {
      ogImageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
      twitterTitle: 'Everest Region Treks 2026: Routes & Packages',
      twitterDescription: 'Iconic Himalayan trekking in Solukhumbu. Everest Base Camp, Gokyo Lakes, and high passes.',
      breadcrumbLabel: 'Everest Region Treks',
      schemaName: 'Everest Region Treks & Expeditions',
      schemaDescription: 'Comprehensive guide and package list for trekking in the Khumbu Everest region of Nepal.',
    },
  };
}

export function buildGenericRegionPreset(regionName: string): Required<RegionSectionsData> {
  const cleanName = regionName.trim() || 'Himalaya Region';
  const shortName = cleanName.replace(/\s+Region$/i, '');
  return {
    ...normalizeRegionSections({}, cleanName),
    guide: {
      visible: true,
      whyHeading: `Why Trek in the ${cleanName}?`,
      whyItems: [
        `Dramatic high-mountain panoramas across ${shortName}`,
        'Authentic local villages and cultural heritage',
        'Well-paced acclimatization routes with licensed guides',
      ],
      whyLinkLabel: '',
      whyLinkUrl: '',
      seasonsHeading: 'Best Time to Trek',
      seasons: [
        { label: 'Spring (Mar–May)', note: 'Warm days, blooming wildflowers.', badgeText: 'Excellent', badgeTone: 'excellent' },
        { label: 'Autumn (Sep–Nov)', note: 'Clear skies, stable weather.', badgeText: 'Excellent', badgeTone: 'excellent' },
        { label: 'Winter (Dec–Feb)', note: 'Cold nights, quieter trails.', badgeText: 'Need warm layers', badgeTone: 'good' },
        { label: 'Monsoon (Jun–Aug)', note: 'Rain at lower elevations.', badgeText: 'Rainy', badgeTone: 'rainy' },
      ],
      seasonsLinkLabel: 'View Detailed Season Guide →',
      seasonsLinkUrl: 'nepal-travel-guide',
      altitudeHeading: 'Altitude & Acclimatization',
      altitudeItems: [
        'Gradual ascent schedule with planned rest days',
        'Daily hydration and proper high-altitude nutrition',
        'Pulse oximeter monitoring by certified local guides',
      ],
      altitudeLinkLabel: 'Learn More →',
      altitudeLinkUrl: 'nepal-travel-guide',
    },
    logistics: {
      visible: true,
      heading: 'Essential Travel Logistics',
      subtitle: 'Key permits, food & lodging, transport access, and route options.',
      cards: [
        { icon: 'permit', title: 'Permits & Regulations', items: ['National park / conservation entry permit', 'Local trekking requirements included'], linkLabel: 'View Permit Details →', linkUrl: 'nepal-travel-guide' },
        { icon: 'lodge', title: 'Accommodation & Food', items: ['Teahouses & mountain lodges', 'Dal bhat, noodles, soup, rice', 'Tea, coffee & hot drinks'], linkLabel: 'What to Expect →', linkUrl: 'nepal-travel-guide' },
        { icon: 'flight', title: `Getting to the ${cleanName}`, items: ['Scenic drive or mountain flight access', 'Private transfer options'], linkLabel: 'Travel Guide →', linkUrl: 'nepal-travel-guide' },
        { icon: 'compass', title: 'Side Trips & Extensions', items: ['Custom cultural & acclimatization extensions', 'Peak climbing add-ons where available'], linkLabel: 'View All Treks →', linkUrl: 'nepal-trekking-packages' },
      ],
    },
    trustBand: {
      visible: true,
      title: 'Experienced Guides. Proven Support. Real Adventures.',
      description: `From planning to the trail, we're with you every step of the way. Join our ${shortName} treks and experience the Himalayas with confidence.`,
      ctaLabel: 'Request a Custom Itinerary →',
      ctaHref: '',
      pillars: [
        { icon: 'guides', title: 'Local Guides', description: 'Experienced certified Himalayan experts.' },
        { icon: 'safe', title: 'Safe Itineraries', description: 'Safe & well-planned acclimatization schedules.' },
        { icon: 'emergency', title: 'Emergency Support', description: 'Full safety monitoring & rescue backing.' },
        { icon: 'authentic', title: 'Authentic Experience', description: '100% locally operated Nepal agency.' },
      ],
    },
  };
}
