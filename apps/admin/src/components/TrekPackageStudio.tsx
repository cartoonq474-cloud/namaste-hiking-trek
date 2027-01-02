import { FormEvent, useEffect, useMemo, useState } from 'react';
import { DetailsSectionEditor } from './DetailsSectionEditor';
import {
  DEFAULT_DETAILS_SUPPORT_NOTE,
  GuideTopicItem,
  inferGuideTopicIcon,
  slugifyGuideTopicId,
} from '../lib/guideTopicPresets';
import {
  DEFAULT_ALTITUDE_INTRO,
  DEFAULT_WEATHER_INTRO,
  VisualsSectionEditor,
} from './VisualsSectionEditor';
import {
  AvailablePackageOption,
  CustomerReviewCardItem,
  PlatformCountsMap,
  PlatformReviewsMap,
  RelatedTrekCardItem,
  ReviewsDestinationsEditor,
  VideoReviewCardItem,
} from './ReviewsDestinationsEditor';
import { FaqSectionEditor } from './FaqSectionEditor';
import type { TrekFaqItem } from '../lib/faqPresets';
import { RichTextarea } from './ui/RichTextEditor';
import { InlineMediaPicker, isImageMediaOption } from './ui/InlineMediaPicker';

export type { TrekFaqItem };

export interface RegionOption {
  id: string;
  name: string;
  slug: string;
}

export interface DestinationOption {
  id: string;
  name: string;
  slug: string;
}

export interface MediaOption {
  id: string;
  secureUrl: string;
  title: string | null;
  altText: string | null;
  folder?: string | null;
  resourceType?: 'image' | 'video';
  variants?: { thumb?: string; card?: string };
}

export interface ItineraryDayPhoto {
  src: string;
  alt: string;
}

export interface ItineraryDayExtra {
  overnight?: string;
  elevationChange?: string;
  routeHighlight?: string;
  photos?: ItineraryDayPhoto[];
}

export interface ItineraryDayItem {
  dayNumber: number;
  title: string;
  description: string;
  maxAltitudeM: number | null;
  walkingHours: string | null;
  accommodation: string | null;
  meals: string | null;
  overnight?: string;
  elevationChange?: string;
  routeHighlight?: string;
  photos?: ItineraryDayPhoto[];
}

export interface TrekSectionsData {
  hero?: {
    regionPill?: string;
    introMoreText?: string;
    badgeTitle?: string;
    badgeSubtitle?: string;
    tripAdvisorRating?: string;
    tripAdvisorReviews?: string;
    googleRating?: string;
    googleReviews?: string;
    galleryUrls?: Array<{ src: string; alt: string }>;
  };
  tripFactsExtra?: {
    heading?: string;
    destinationLabel?: string;
    activityLabel?: string;
    trekRegion?: string;
    packageStartPoint?: string;
    packageEndPoint?: string;
  };
  sidebar?: {
    ribbonText?: string;
    durationLabel?: string;
    discountTiers?: Array<{ label: string; priceText: string; isBest?: boolean }>;
    bullets?: string[];
    whatsappNumber?: string;
  };
  overview?: {
    overviewHeading?: string;
    expertCtaTitle?: string;
    expertCtaSubtitle?: string;
    expertCtaStatus?: string;
    highlightsTitle?: string;
    highlightsIntro?: string;
    whyBookTitle?: string;
    whyBookIntro?: string;
    whyBookCards?: Array<{ title: string; description: string }>;
  };
  itinerary?: {
    heading?: string;
    intro?: string;
    dayExtras?: Record<string, ItineraryDayExtra>;
  };
  bookingDates?: {
    heading?: string;
    intro?: string;
    privateDatesEnabled?: boolean;
    privateNote?: string;
    bookSectionHeading?: string;
    bookSectionBody?: string;
    departures?: Array<{
      startDate: string;
      endDate: string;
      spotsLeft?: string;
      status?: string;
      price?: string;
    }>;
  };
  packingList?: {
    heading?: string;
    rentalNotice?: string;
    intro?: string;
    bottomNote?: string;
    categories?: Array<{ category: string; items: string[] }>;
  };
  practicalDetails?: {
    heading?: string;
    intro?: string;
    supportNote?: string;
    topics?: GuideTopicItem[];
  };
  mapAndVisuals?: {
    altitudeTitle?: string;
    altitudeIntro?: string;
    altitudeRouteInfo?: string;
    weatherTitle?: string;
    weatherIntro?: string;
    mapTitle?: string;
    mapImageSrc?: string;
    mapImageAlt?: string;
  };
  reviews?: {
    heading?: string;
    subheading?: string;
    statsSummary?: string;
    averageScore?: string;
    platformCounts?: Partial<PlatformCountsMap>;
    platformReviews?: PlatformReviewsMap;
    videoReviews?: VideoReviewCardItem[];
    customerReviews?: CustomerReviewCardItem[];
    regionReturnTitle?: string;
    regionReturnSubtitle?: string;
    ymlEyebrow?: string;
    ymlHeading?: string;
    ymlSubtitle?: string;
    relatedTreks?: RelatedTrekCardItem[];
  };
  includesExcludes?: {
    includesHeading?: string;
    excludesHeading?: string;
    includesLeadText?: string;
  };
  faqs?: {
    heading?: string;
    intro?: string;
  };
}

export const TOUR_CATEGORIES = [
  'CULTURAL',
  'HERITAGE',
  'WILDLIFE',
  'NATURE',
  'HELICOPTER',
  'JEEP',
  'DAY_TOUR',
  'CUSTOM',
] as const;

export interface TrekPackageStudioInitialData {
  id?: string;
  title: string;
  slug: string;
  category?: string;
  durationLabel?: string;
  regionId: string;
  durationDays: number;
  priceAmount: string;
  currency: string;
  difficulty: string;
  maxAltitudeM: number | null;
  bestSeason: string;
  groupSize: string;
  accommodation: string;
  transportation: string;
  meals: string;
  startPoint: string;
  endPoint: string;
  altitudeKey: string;
  weatherKey: string;
  isFeatured: boolean;
  displayOrder: number;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  publishedAt?: string | null;
  scheduledAt?: string | null;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itineraries: ItineraryDayItem[];
  faqs: TrekFaqItem[];
  destinationIds: string[];
  sectionsData: TrekSectionsData;
  seo: {
    metaTitle: string;
    metaDescription: string;
    canonicalUrl: string;
    robotsDirective?: string;
    ogTitle: string;
    ogDescription: string;
    ogImageId?: string | null;
    ogImageUrl?: string;
    ogType?: string;
    structuredDataJson?: Record<string, unknown> | null;
    includeInSitemap: boolean;
    sitemapPriority?: number;
  };
}

interface TrekPackageStudioProps {
  entityKind?: 'trek' | 'tour';
  mode: 'create' | 'edit';
  initial: TrekPackageStudioInitialData;
  regions: RegionOption[];
  destinations: DestinationOption[];
  mediaItems?: MediaOption[];
  onMediaUploaded?: (asset: MediaOption) => void;
  availablePackages?: AvailablePackageOption[];
  saving: boolean;
  canPublish: boolean;
  onCancel: () => void;
  onRenderHtml?: () => void;
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
}

const STUDIO_SECTIONS = [
  { id: 'all', label: 'All Sections (Full Flow)' },
  { id: 'hero', label: '1. Hero, Badges & Gallery' },
  { id: 'facts', label: '2. Key Trip Facts Grid' },
  { id: 'sidebar', label: '3. Sidebar Pricing & Discounts' },
  { id: 'overview', label: '4. Overview, Highlights & Why Book' },
  { id: 'itinerary', label: '5. Day-by-Day Itinerary' },
  { id: 'inc-exc', label: '6. Includes & Excludes' },
  { id: 'dates', label: '7. Booking Dates & Availability' },
  { id: 'packing', label: '8. Packing List & Gear' },
  { id: 'details', label: '9. Read Before You Book' },
  { id: 'visuals', label: '10. Altitude, Weather & Map' },
  { id: 'reviews', label: '11. Reviews & Destinations' },
  { id: 'faqs', label: '12. Frequently Asked Questions' },
  { id: 'seo', label: '13. SEO & Publication' },
] as const;

type SectionFilter = (typeof STUDIO_SECTIONS)[number]['id'];

const GUIDED_STEPS: Array<{
  id: 'basics' | 'plan' | 'pricing' | 'extras' | 'publish';
  num: number;
  label: string;
  sections: SectionFilter[];
}> = [
  { id: 'basics', num: 1, label: 'Basics', sections: ['hero', 'facts'] },
  { id: 'plan', num: 2, label: 'Trip Plan', sections: ['overview', 'itinerary'] },
  { id: 'pricing', num: 3, label: 'Price & Dates', sections: ['sidebar', 'inc-exc', 'dates'] },
  { id: 'extras', num: 4, label: 'Photos & Extras', sections: ['packing', 'details', 'visuals', 'reviews', 'faqs'] },
  { id: 'publish', num: 5, label: 'Review & Publish', sections: ['seo'] },
];

type GuidedStepId = (typeof GUIDED_STEPS)[number]['id'];

export function createEmptyStudioData(): TrekPackageStudioInitialData {
  return {
    title: '',
    slug: '',
    regionId: '',
    durationDays: 11,
    priceAmount: '590.00',
    currency: 'USD',
    difficulty: 'MODERATE',
    maxAltitudeM: 4984,
    bestSeason: 'Autumn (Sep–Nov) & Spring (Mar–May)',
    groupSize: '1–16 persons',
    accommodation: 'Hotels & Mountain Teahouses',
    transportation: 'Private 4WD / Tourist Bus',
    meals: 'B.D.L.',
    startPoint: 'Syabrubesi (1,450 m)',
    endPoint: 'Syabrubesi (1,450 m)',
    altitudeKey: '',
    weatherKey: '',
    isFeatured: false,
    displayOrder: 0,
    status: 'DRAFT',
    publishedAt: null,
    scheduledAt: null,
    shortDescription: '',
    fullDescription: '',
    highlights: [],
    inclusions: [],
    exclusions: [],
    itineraries: [],
    faqs: [],
    destinationIds: [],
    sectionsData: {
      hero: {
        regionPill: 'Langtang Region • Classic Himalayan Trek',
        introMoreText: '',
        badgeTitle: "Travelers' Choice",
        badgeSubtitle: 'Best of the Best 2026',
        tripAdvisorRating: '5.0',
        tripAdvisorReviews: '123',
        googleRating: '5.0',
        googleReviews: '169',
        galleryUrls: [],
      },
      tripFactsExtra: {
        heading: 'Key Trip Facts',
        destinationLabel: 'Nepal',
        activityLabel: 'Trekking',
        trekRegion: '',
        packageStartPoint: 'Kathmandu',
        packageEndPoint: 'Kathmandu',
      },
      sidebar: {
        ribbonText: 'BEST SELLER',
        durationLabel: '11 days trip',
        discountTiers: [
          { label: '2 – 4 Persons', priceText: '$880 / person', isBest: false },
          { label: '5 – 8 Persons', priceText: '$790 / person', isBest: false },
          { label: '9 – 14 Persons', priceText: '$690 / person', isBest: false },
          { label: '15 – 20 Persons', priceText: '$590 / person (Best Deal)', isBest: true },
        ],
        bullets: [
          'Trek Leading by well trained Team',
          'Hassle-Free & Instant Booking',
          '100% Customers Satisfaction',
          'Reasonable Price & Best Service',
          'No Hidden Cost & Secure Payment',
        ],
        whatsappNumber: '+9779849009919',
      },
      overview: {
        overviewHeading: 'Trek Overview',
        expertCtaTitle: 'Want to know more about this trek?',
        expertCtaSubtitle: 'Chat with us — real trekking experts, not bots.',
        expertCtaStatus: 'Replies within 6–7 hours',
        highlightsTitle: '',
        highlightsIntro: '',
        whyBookTitle: 'Why Book With Namaste Hiking Trek?',
        whyBookIntro: '',
        whyBookCards: [],
      },
      itinerary: {
        heading: '',
        intro: '',
        dayExtras: {},
      },
      bookingDates: {
        heading: '',
        intro: 'Select a guaranteed group joining departure or choose flexible private dates.',
        privateDatesEnabled: true,
        privateNote: 'Available year-round for solo travelers and private groups.',
        bookSectionHeading: 'Book This Trek',
        bookSectionBody: '',
        departures: [],
      },
      packingList: {
        heading: '',
        rentalNotice: "Don't have it? Rent it with us — USD 1/day per item",
        intro: 'Check off items as you pack them. Your packing state is saved automatically in your browser!',
        bottomNote:
          'This packing list is a guide, not a rulebook. On the meeting day in Kathmandu we go through your gear together — anything missing you can rent from us for USD 1 a day per item, or we’ll point you to the right shop for your budget. Almost everything is available in Kathmandu, so first-time trekkers arrive light and leave prepared.',
        categories: [],
      },
      practicalDetails: {
        heading: '',
        intro: 'Detailed guidelines covering permits, teahouses, altitude acclimatization, and seasonal weather.',
        supportNote: DEFAULT_DETAILS_SUPPORT_NOTE,
        topics: [],
      },
      mapAndVisuals: {
        altitudeTitle: '',
        altitudeIntro: DEFAULT_ALTITUDE_INTRO,
        altitudeRouteInfo: '',
        weatherTitle: '',
        weatherIntro: DEFAULT_WEATHER_INTRO,
        mapTitle: '',
        mapImageSrc: '',
        mapImageAlt: '',
      },
      reviews: {
        heading: 'Best Himalayan Trekking Reviews',
        subheading: 'Over 15,000 adventure seekers have explored Everest, Annapurna, and Manaslu with Namaste Hiking Trek.',
        statsSummary: '1,549 Verified Reviews',
        averageScore: '4.9',
        platformCounts: {
          google: '1,549 Verified Reviews',
          tripadvisor: '380 Verified Reviews',
          trustpilot: '250 Verified Reviews',
        },
        videoReviews: [],
        customerReviews: [],
        regionReturnTitle: '',
        regionReturnSubtitle: '',
        ymlEyebrow: 'MORE ADVENTURES',
        ymlHeading: 'You might also like',
        ymlSubtitle: '',
        relatedTreks: [],
      },
      includesExcludes: {
        includesHeading: 'Includes',
        excludesHeading: 'Excludes',
        includesLeadText:
          'The supplied standard package lists the following services. Your dated booking confirmation specifies exact hotel, meal basis, transport arrangements, and applicable permits.',
      },
      faqs: {
        heading: '',
        intro: '',
      },
    },
    seo: {
      metaTitle: '',
      metaDescription: '',
      canonicalUrl: '',
      robotsDirective: 'index,follow',
      ogTitle: '',
      ogDescription: '',
      ogImageId: null,
      ogImageUrl: '',
      ogType: 'article',
      structuredDataJson: null,
      includeInSitemap: true,
      sitemapPriority: 0.8,
    },
  };
}

export function createEmptyTourStudioData(): TrekPackageStudioInitialData {
  const base = createEmptyStudioData();
  return {
    ...base,
    category: 'CULTURAL',
    durationDays: 4,
    durationLabel: '4 Days / 3 Nights',
    priceAmount: '399.00',
    difficulty: 'EASY',
    maxAltitudeM: 1420,
    bestSeason: 'Year-Round (Best: Sep–Nov & Mar–May)',
    groupSize: '1–12 persons',
    accommodation: '3–5 Star Boutique Hotels & Resorts',
    transportation: 'Private AC Tourist Vehicle',
    meals: 'Daily Breakfast (B)',
    startPoint: 'Kathmandu',
    endPoint: 'Kathmandu',
    sectionsData: {
      ...base.sectionsData,
      hero: {
        ...base.sectionsData.hero,
        regionPill: 'Cultural Tour • Nepal Heritage',
      },
      tripFactsExtra: {
        ...base.sectionsData.tripFactsExtra,
        activityLabel: 'Cultural & Sightseeing Tour',
      },
      sidebar: {
        ...base.sectionsData.sidebar,
        durationLabel: '4 Days / 3 Nights',
        discountTiers: [
          { label: '2 – 4 Persons', priceText: '$399 / person', isBest: false },
          { label: '5 – 8 Persons', priceText: '$359 / person', isBest: false },
          { label: '9 – 14 Persons', priceText: '$329 / person', isBest: false },
          { label: '15 – 20 Persons', priceText: '$299 / person (Best Deal)', isBest: true },
        ],
        bullets: [
          'Licensed Local Cultural & Nature Guide',
          'Private AC Vehicle & Airport Transfers',
          '100% Flexible Departure Dates',
          'Reasonable Price & Best Service',
          'No Hidden Cost & Secure Payment',
        ],
      },
      overview: {
        ...base.sectionsData.overview,
        overviewHeading: 'Tour Overview',
        expertCtaTitle: 'Want to know more about this tour?',
        expertCtaSubtitle: 'Chat with us — real Nepal travel experts, not bots.',
        expertCtaStatus: 'Replies within 4 hours',
      },
      bookingDates: {
        ...base.sectionsData.bookingDates,
        bookSectionHeading: 'Book This Tour',
      },
      packingList: {
        ...base.sectionsData.packingList,
        heading: '',
        rentalNotice: 'Comfort-first Nepal touring essentials — Light Soft Bag Recommended',
        intro:
          'Check off items as you pack them. Your packing state is saved automatically in your browser! Light seasonal extras are also easily sourced around Thamel or Lakeside before departure.',
        bottomNote:
          'This packing list is a guide tailored for comfortable vehicle and flight transfers. For travelers upgrading any leg to a domestic Nepal flight, keep cabin daypacks compact and store surplus trekking bags free of charge at our Kathmandu office or hotel locker.',
        categories: [],
      },
      reviews: {
        ...base.sectionsData.reviews,
        heading: 'Best Nepal Tour Reviews',
        subheading: 'Over 15,000 travelers have explored Nepal’s heritage, wildlife, and Himalayas with Namaste Hiking Trek.',
      },
    },
  };
}

function toLocalDatetimeInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function buildDefaultCanonicalUrl(slug: string, isTour = false): string {
  const cleanSlug = slug.trim().replace(/^\/+|\/+$/g, '') || (isTour ? 'your-tour-slug' : 'your-trek-slug');
  return `https://namastehikingtrek.com/${isTour ? 'tour' : 'treks'}/${cleanSlug}/`;
}

function truncateSerp(text: string, max: number): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function buildTrekStructuredData(params: {
  isTour?: boolean;
  title: string;
  slug: string;
  regionName: string;
  regionSlug: string;
  description: string;
  durationDays: string;
  priceAmount: string;
  currency: string;
  canonicalUrl: string;
  imageUrl: string;
  itineraries: ItineraryDayItem[];
  faqs?: TrekFaqItem[];
}): Record<string, unknown> {
  const pageUrl = params.canonicalUrl.trim() || buildDefaultCanonicalUrl(params.slug, params.isTour);
  const cleanPrice = params.priceAmount.replace(/[^0-9.]/g, '') || '0';
  const daysNum = Number(params.durationDays) || 0;
  const trekName = params.title.trim()
    ? `${params.title.trim()}${daysNum > 0 && !params.title.includes(String(daysNum)) ? ` (${daysNum} Days)` : ''}`
    : params.isTour
      ? 'Nepal Tour Package'
      : 'Himalayan Trek Package';

  const breadcrumbItems: Array<Record<string, unknown>> = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://namastehikingtrek.com/' },
  ];
  if (params.isTour) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Nepal Tours',
      item: 'https://namastehikingtrek.com/nepal-tour-packages/',
    });
  } else if (params.regionName.trim()) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: params.regionName.trim(),
      item: `https://namastehikingtrek.com/regions/${params.regionSlug || 'nepal'}/`,
    });
  }
  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: params.title.trim() || (params.isTour ? 'Tour Package' : 'Trek Package'),
    item: pageUrl,
  });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristTrip',
        '@id': `${pageUrl}#trip`,
        name: trekName,
        description: params.description.trim() || (params.isTour ? 'Guided cultural and nature tour in Nepal.' : 'Guided Himalayan trekking adventure in Nepal.'),
        ...(params.imageUrl ? { image: params.imageUrl } : {}),
        touristType: params.isTour
          ? ['Cultural Travelers', 'Family Travelers', 'Sightseeing & Wildlife Enthusiasts']
          : ['Hikers', 'Trekking Enthusiasts', 'Alpine Adventurers'],
        ...(params.itineraries.length > 0
          ? {
              subTrip: params.itineraries.map((day) => ({
                '@type': 'TouristTrip',
                name: `Day ${day.dayNumber}: ${day.title}`,
              })),
            }
          : {}),
        offers: {
          '@type': 'Offer',
          price: cleanPrice,
          priceCurrency: params.currency.trim().toUpperCase() || 'USD',
          availability: 'https://schema.org/InStock',
          url: pageUrl,
        },
        provider: {
          '@type': 'TravelAgency',
          '@id': 'https://namastehikingtrek.com/#agency',
          name: 'Namaste Hiking Trek',
          url: 'https://namastehikingtrek.com',
          email: 'info@namastehikingtrek.com',
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: breadcrumbItems,
      },
      ...((params.faqs || []).filter(
        (f) =>
          (f.status || 'PUBLISHED') === 'PUBLISHED' &&
          f.question.trim().length >= 5 &&
          f.answer.trim().length >= 5
      ).length > 0
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${pageUrl}#faq`,
              mainEntity: (params.faqs || [])
                .filter(
                  (f) =>
                    (f.status || 'PUBLISHED') === 'PUBLISHED' &&
                    f.question.trim().length >= 5 &&
                    f.answer.trim().length >= 5
                )
                .map((f) => ({
                  '@type': 'Question',
                  name: f.question.trim(),
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: f.answer.trim(),
                  },
                })),
            },
          ]
        : []),
    ],
  };
}

function resolvePreviewSrc(src: string): string {
  const s = (src || '').trim();
  if (!s) return '';
  if (/^(https?:|data:|blob:)/i.test(s)) return s;
  const cleaned = s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return `http://localhost:5500/${cleaned}`;
  }
  return `/${cleaned}`;
}

function toLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatAltitudePair(altM: number | null | undefined): string {
  if (altM === null || altM === undefined || Number.isNaN(Number(altM))) return '';
  const m = Math.round(Number(altM));
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US')} m / ${ft.toLocaleString('en-US')} ft`;
}

function buildDaySubtitle(day: ItineraryDayItem): string {
  const parts: string[] = [];
  if (day.overnight?.trim()) parts.push(day.overnight.trim());
  const altPair = formatAltitudePair(day.maxAltitudeM);
  if (altPair) parts.push(altPair);
  if (day.walkingHours?.trim()) parts.push(day.walkingHours.trim());
  return parts.join(' – ');
}

function suggestElevationDelta(prevAlt: number | null | undefined, currAlt: number | null | undefined): string {
  if (
    prevAlt === null ||
    prevAlt === undefined ||
    currAlt === null ||
    currAlt === undefined ||
    Number.isNaN(Number(prevAlt)) ||
    Number.isNaN(Number(currAlt))
  ) {
    return '';
  }
  const prev = Math.round(Number(prevAlt));
  const curr = Math.round(Number(currAlt));
  const diff = curr - prev;
  if (diff === 0) return '';
  const sign = diff > 0 ? '+' : '-';
  return `${sign}${Math.abs(diff).toLocaleString('en-US')} m (${prev.toLocaleString('en-US')} m → ${curr.toLocaleString('en-US')} m)`;
}

interface HighlightCardItem {
  title: string;
  body: string;
}

function parseHighlightLine(raw: string): HighlightCardItem {
  const s = raw.trim();
  if (!s) return { title: '', body: '' };

  const colonIdx = s.indexOf(': ');
  if (colonIdx > 0 && colonIdx <= 130 && !/^https?$/i.test(s.slice(0, colonIdx))) {
    const title = s.slice(0, colonIdx).trim();
    const body = s.slice(colonIdx + 2).trim();
    if (title && body) return { title, body };
  }

  const dashMatch = s.match(/^(.{2,130}?)\s+[—–]\s+([\s\S]+)$/);
  if (dashMatch) {
    return { title: dashMatch[1].trim(), body: dashMatch[2].trim() };
  }

  const dotIdx = s.indexOf('. ');
  if (dotIdx > 2 && dotIdx <= 130) {
    const prefix = s.slice(0, dotIdx + 1).trim();
    const rest = s.slice(dotIdx + 2).trim();
    if (rest && !/\b(approx|e\.g|i\.e|vs|no|st|dr)\.$/i.test(prefix)) {
      return { title: prefix, body: rest };
    }
  }

  return { title: s, body: '' };
}

function serializeHighlightCard(card: HighlightCardItem): string {
  const title = card.title.trim();
  const body = card.body.trim();
  if (!title && !body) return '';
  if (title && body) {
    const sep = /[.:!?—–-]$/.test(title) ? ' ' : ': ';
    return `${title}${sep}${body}`.slice(0, 500);
  }
  return (title || body).slice(0, 500);
}

interface IncExcCardItem {
  title: string;
  body: string;
}

function parseIncExcLine(raw: string): IncExcCardItem {
  const s = raw.trim();
  if (!s) return { title: '', body: '' };

  const colonIdx = s.indexOf(': ');
  if (colonIdx > 0 && colonIdx <= 180 && !/^https?$/i.test(s.slice(0, colonIdx))) {
    const title = s.slice(0, colonIdx).trim();
    const body = s.slice(colonIdx + 2).trim();
    if (title && body) return { title, body };
  }

  const dashMatch = s.match(/^(.{2,180}?)\s+[—–]\s+([\s\S]+)$/);
  if (dashMatch) {
    return { title: dashMatch[1].trim(), body: dashMatch[2].trim() };
  }

  return { title: s, body: '' };
}

function serializeIncExcCard(card: IncExcCardItem): string {
  const title = card.title.trim();
  const body = card.body.trim();
  if (!title && !body) return '';
  if (title && body) {
    return `${title}: ${body}`.slice(0, 1000);
  }
  return (title || body).slice(0, 1000);
}

interface PackingGearItem {
  name: string;
  note: string;
  qty: string;
}

interface PackingCategoryEditor {
  category: string;
  items: PackingGearItem[];
  bulkMode?: boolean;
  bulkDraft?: string;
}

function parsePackingItem(raw: string): PackingGearItem {
  const s = raw.trim();
  if (!s) return { name: '', note: '', qty: '' };

  const lastEmDashIdx = s.lastIndexOf(' — ');
  const lastEnDashIdx = s.lastIndexOf(' – ');
  const splitIdx = Math.max(lastEmDashIdx, lastEnDashIdx);

  if (splitIdx > 0) {
    const name = s.slice(0, splitIdx).trim();
    const rest = s.slice(splitIdx + 3).trim();
    const bulletIdx = rest.lastIndexOf(' • ');
    if (bulletIdx >= 0) {
      return {
        name,
        note: rest.slice(0, bulletIdx).trim(),
        qty: rest.slice(bulletIdx + 3).trim(),
      };
    }
    return { name, note: rest, qty: '' };
  }

  const bulletIdx = s.lastIndexOf(' • ');
  if (bulletIdx > 0) {
    return {
      name: s.slice(0, bulletIdx).trim(),
      note: '',
      qty: s.slice(bulletIdx + 3).trim(),
    };
  }

  const colonIdx = s.indexOf(': ');
  if (colonIdx > 0 && colonIdx <= 100 && !/^https?$/i.test(s.slice(0, colonIdx))) {
    return {
      name: s.slice(0, colonIdx).trim(),
      note: s.slice(colonIdx + 2).trim(),
      qty: '',
    };
  }

  return { name: s, note: '', qty: '' };
}

function serializePackingItem(item: PackingGearItem): string {
  const name = item.name.trim();
  const note = item.note.trim();
  const qty = item.qty.trim();
  if (!name && !note && !qty) return '';

  if (name) {
    if (note && qty) return `${name} — ${note} • ${qty}`.slice(0, 300);
    if (note) return `${name} — ${note}`.slice(0, 300);
    if (qty) return `${name} • ${qty}`.slice(0, 300);
    return name.slice(0, 300);
  }

  if (note && qty) return `${note} • ${qty}`.slice(0, 300);
  return (note || qty).slice(0, 300);
}

const STANDARD_TOUR_PACKING_PRESET: Array<{ category: string; items: string[] }> = [
  {
    category: 'Documents & Essentials',
    items: [
      'Passport: 6+ months validity & Nepal visa details',
      'Travel Paperwork: Printed hotel vouchers, flight tickets & travel insurance',
      'Local Cash: Small NPR notes for lunches, cafes & offerings',
      'Card Backup: Visa/Mastercard for boutiques & ATMs',
    ],
  },
  {
    category: 'Clothing & Temple Attire',
    items: [
      'Breathable Layered Tops: Cotton or merino shirts covering shoulders & knees',
      'Temple-Modest Scarf or Shawl: Light wrap for monastery & shrine visits',
      'Light Jacket or Cardigan: Crisp mornings and evenings across Nepal',
      'Sun Protection: Sun hat, UV sunglasses & high-SPF sunscreen',
    ],
  },
  {
    category: 'Footwear & Daypack',
    items: [
      'Walking Shoes: Cushioned sneakers for Durbar Squares & temple gardens',
      'Slip-On Sandals or Socks: Convenient for shoe-free shrine courtyards',
      'Compact 15–20L Daypack: Water bottle, camera gear & daily essentials',
    ],
  },
  {
    category: 'Electronics & Comfort',
    items: [
      'Camera / Phone: Extra memory for golden-hour photography',
      'Power Adapter & Bank: Type C, D & M Nepal sockets (230V)',
      'Personal Care: Hand sanitizer, wet wipes & basic personal medications',
    ],
  },
];

const STANDARD_PACKING_PRESET: Array<{ category: string; items: string[] }> = [
  {
    category: 'Hiking Gear',
    items: [
      'Trekking Poles — Trail stabilizers, save those knees downhill! • 1 pair',
      'Backpack — With porter 25–35L, going solo 40–60L • 1',
      'Reusable Water Bottles — Hydrate — and hug at night when it’s filled with hot water! • 1',
      'MicroSpikes — Grip it, handle icy paths like a boss • 1 pair',
      'Trekking Boots — Boots for support, trail runners for pros • 1 pair',
      'Headlamp — Keeps hands free — early hikes and midnight nature calls! • 1',
      'Dry Bag / Zip-Lock Bags — Stay organized and stash the stinky • 1',
      'Rain Cover for Backpack — Shields your bag from rain and rough rides! • 1',
      'Sunglasses — Lose one, break one, still look cool • 2 pairs',
      'Sun Hat / Cap — Shield your face — no one likes a sunburned selfie • 1',
      'Packing Organizers — Tame your packing chaos like a pro-level trekker • 1',
    ],
  },
  {
    category: 'Garments',
    items: [
      'Base Layer Set (Thermal) — A thermal hug for windy ridges • 2',
      'Fleece / Microfiber Jacket — Like a wearable hug — light, warm, essential • 1',
      'Quick-Dry Tees (Merino) — Sweat less, smell less, hike more • 3',
      'Quick-Dry Pants — Dries fast — cross rivers, dodge rain • 1',
      'Trekking Pant (Soft Shell) — Built for Nepal’s trails, tough and comfy • 1',
      'Trekking Pant (Hard Shell) — Bring the big guns for snow and storm duty • 1',
      'Windbreaker Jacket — Windproof your journey without packing bulk • 1',
      'Waterproof Jacket — Because soggy trekkers aren’t happy trekkers • 1',
      'Waterproof Pant — Wet pants? No thanks — bring these just in case • 1',
      'Down Jacket — Your puffy cloud for chilly dawns and nights • 1',
      'Cosy Outfit for Teahouses — Trade hiking boots for this once you’re in the teahouse • 1 set',
      'Socks (Liner / Trekking) — Happy feet = happy trek. Bring extras! • 6 pairs',
      'Gloves — Liner — Wear under gloves or for chilly tea stops • 1 pair',
      'Gloves — Windproof — Block those winds sweeping down from the peaks • 1 pair',
      'Woolen Hat — Block out wind and keep your brain warm • 1',
      'Beanie — Extra warmth while sipping tea in the yard • 1',
      'Neck Gaiter — Neck protector, face warmer, and style icon in one • 1',
      'Under Garments — Laundry day is rare — pack backups! • 3',
      'Bra — Supportive and breathable for long trail days • 3',
    ],
  },
  {
    category: 'Sleeping',
    items: [
      'Sleeping Bag — Sleep snug — from stars to teahouse beds • 1',
      'Sleeping Bag Liner — Add warmth and avoid funky smells • 1',
      'Earplugs — Snorers in the next room? Problem solved • 2 sets',
      'Travel Pillow — Nap like royalty, even in the Himalayas • 1',
      'Eye Mask — Sun’s up? Not till you are • 1',
    ],
  },
  {
    category: 'Toiletries & Hygiene',
    items: [
      'Microfiber Towel — Dries fast, packs light — towel off in style • 1',
      'Toothbrush & Toothpaste — Morning breath? Not on these trails • 1 set',
      'Wet Wipes — No shower? No problem — wipes to the rescue • 2 packs',
      'First Aid Kit — Leeches, scrapes, bruises — be ready • 1',
      'Sunscreen — High-altitude sun bites — lather up • 1',
      'Blister Kit — Blisters sneak up — treat them quick • 1',
      'Soap / Shampoo — Bucket shower? You’ll still feel fresh • 1 set',
      'Lip Balm — Wind or sun, protect those lips • 1',
      'Comb or Brush — Brush off the dust — hair’s still happy • 1',
      'Period Supplies — Periods don’t pause for mountains • As needed',
      'Nail Clippers / Tweezers — Snagged gear or sharp toenail? Clip it clean • 1',
      'Toilet Paper — Don’t get caught short — carry your own roll • Varies',
      'Sanitising Gel — Sanitize before snack time, at every stop • 1',
      'Deodorant — Feel fresh, even 3 days from a shower • 1',
      'Mirror (Optional) — For grooming or checking windburn • 1',
      'Water Purification Tablets / Filters — Turn glacier melt into safe drinking water • 1',
    ],
  },
  {
    category: 'Electronics',
    items: [
      'Camera — Snap yaks, peaks, and village smiles • 1',
      'Phone — Call home, check maps, jam tunes — one device • 1',
      'GPS Watch / Device — Track your climbs, brag later • 1',
      'External Hard Drive — No backup, no proof — save it all • 1',
      'Cables — Juice up your phone, cam, or headlamp • 1',
      'Power Bank — Dead battery? This keeps you going • 1',
      'E-Book Reader — Books in your pocket — read and relax • 1',
      'Travel Adapter (Type D, C & M) — Stay charged across Nepal • 1',
      'Earphones — Tunes or podcasts — your trail soundtrack • 1',
    ],
  },
  {
    category: 'Miscellaneous',
    items: [
      'Lightweight Shoes / Sandals — Post-hike bliss — slip into comfort • 1 pair',
      'Gaiters — Keep snow and grit out of your boots • 1 pair',
      'Playing Cards / Card Games — Perfect for rest days or teahouse hangs • 1',
      'Multitool — Solves (almost) everything in one flip • 1',
      'Journal / Pen — Write. Reflect. Doodle. Dream. • 1 set',
      'Repair Kit — Patch up gear before it falls apart • 1',
      'Insulated Flask — Sip hot tea in icy wind like a local • 1',
      'USD 15–20 in Nepalese Currency — Tea, snacks, or surprise tips — always handy • As needed',
      'Snacks — Energy Bars, Protein, Trail Mix • Varies',
      'Electrolyte Tablets or Powder — Beat cramps — fuel up with electrolytes • Varies',
    ],
  },
];

function renderWhyBookIcon(index: number) {
  const props = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (index % 5) {
    case 0:
      return (
        <svg {...props}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 1:
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 2:
      return (
        <svg {...props}>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 3:
      return (
        <svg {...props}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="16 10 11 15 8 12" />
        </svg>
      );
  }
}

function formatBookingPrice(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '0';
  return trimmed.replace(/\.00$/, '');
}

const DEPARTURE_MONTH_ABBRS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;
const DEPARTURE_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

interface ParsedDepartureDate {
  dayNum: string;
  dayValue: number;
  monthAbbr: string;
  monthIndex: number;
  year: string;
  dateObj: Date | null;
}

function findMonthIndexFromToken(token: string): number {
  const clean = token.trim().toLowerCase();
  if (!clean) return -1;
  const idx = DEPARTURE_MONTH_ABBRS.findIndex((m) => clean.startsWith(m.toLowerCase()));
  return idx;
}

function parseDepartureDateParts(startDate: string, endDate?: string): ParsedDepartureDate {
  const raw = (startDate || '').trim();
  const endRaw = (endDate || '').trim();
  const yearMatch = raw.match(/\b(20\d{2})\b/) || endRaw.match(/\b(20\d{2})\b/);
  const year = yearMatch ? yearMatch[1] : '';

  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const mIdx = Number(isoMatch[2]) - 1;
    const d = Number(isoMatch[3]);
    if (mIdx >= 0 && mIdx < 12 && d >= 1 && d <= 31) {
      return {
        dayNum: String(d).padStart(2, '0'),
        dayValue: d,
        monthAbbr: DEPARTURE_MONTH_ABBRS[mIdx],
        monthIndex: mIdx,
        year: String(y),
        dateObj: new Date(y, mIdx, d),
      };
    }
  }

  const monthFirst = raw.match(/\b([A-Za-z]{3,9})\s+(\d{1,2})\b/);
  if (monthFirst) {
    const mIdx = findMonthIndexFromToken(monthFirst[1]);
    const d = Number(monthFirst[2]);
    if (mIdx >= 0 && d >= 1 && d <= 31) {
      const yNum = year ? Number(year) : new Date().getFullYear();
      return {
        dayNum: String(d).padStart(2, '0'),
        dayValue: d,
        monthAbbr: DEPARTURE_MONTH_ABBRS[mIdx],
        monthIndex: mIdx,
        year,
        dateObj: new Date(yNum, mIdx, d),
      };
    }
  }

  const dayFirst = raw.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})\b/);
  if (dayFirst) {
    const d = Number(dayFirst[1]);
    const mIdx = findMonthIndexFromToken(dayFirst[2]);
    if (mIdx >= 0 && d >= 1 && d <= 31) {
      const yNum = year ? Number(year) : new Date().getFullYear();
      return {
        dayNum: String(d).padStart(2, '0'),
        dayValue: d,
        monthAbbr: DEPARTURE_MONTH_ABBRS[mIdx],
        monthIndex: mIdx,
        year,
        dateObj: new Date(yNum, mIdx, d),
      };
    }
  }

  return {
    dayNum: '--',
    dayValue: 99,
    monthAbbr: 'TBD',
    monthIndex: 99,
    year,
    dateObj: null,
  };
}

function formatShortMonthDay(d: Date): string {
  const m = DEPARTURE_MONTH_NAMES[d.getMonth()].slice(0, 3);
  return `${m} ${d.getDate()}`;
}

function computeEndDateFromStart(start: Date, durationDays: number): string {
  const days = Math.max(1, Number(durationDays) || 1);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + days - 1);
  return `${formatShortMonthDay(end)}, ${end.getFullYear()}`;
}

function formatDepartureRangePreview(
  startDate: string,
  endDate: string,
  tripDaysNum: number
): string {
  const startParsed = parseDepartureDateParts(startDate, endDate);
  const endParsed = parseDepartureDateParts(endDate, startDate);
  let rangeLabel = '';
  if (startParsed.dateObj && endParsed.dateObj) {
    const startYear = startParsed.year || String(startParsed.dateObj.getFullYear());
    const endYear = endParsed.year || String(endParsed.dateObj.getFullYear());
    rangeLabel =
      startYear === endYear
        ? `${formatShortMonthDay(startParsed.dateObj)} – ${formatShortMonthDay(endParsed.dateObj)}, ${endYear}`
        : `${formatShortMonthDay(startParsed.dateObj)}, ${startYear} – ${formatShortMonthDay(endParsed.dateObj)}, ${endYear}`;
  } else {
    rangeLabel = `${startDate.trim() || 'Start'} – ${endDate.trim() || 'End'}`;
  }
  const daysWord = tripDaysNum === 1 ? 'Day' : 'Days';
  return `${rangeLabel} (${tripDaysNum} ${daysWord})`;
}

function getDepartureStatusTone(status?: string): 'available' | 'guaranteed' | 'limited' | 'soldout' {
  const s = (status || '').trim().toUpperCase();
  if (!s) return 'available';
  if (s.includes('SOLD') || s.includes('FULL') || s.includes('CLOSED')) return 'soldout';
  if (s.includes('LIMIT') || s.includes('FAST') || s.includes('FEW') || s.includes('LAST')) return 'limited';
  if (s.includes('GUARANTEED')) return 'guaranteed';
  return 'available';
}

export function TrekPackageStudio({
  entityKind = 'trek',
  mode,
  initial,
  regions,
  destinations,
  mediaItems = [],
  onMediaUploaded,
  availablePackages = [],
  saving,
  canPublish,
  onCancel,
  onRenderHtml,
  onSubmit,
}: TrekPackageStudioProps) {
  const isTour = entityKind === 'tour';
  const defaultUploadFolder = isTour ? 'nht/tours' : 'nht/treks';
  const imageMediaItems = useMemo(() => mediaItems.filter(isImageMediaOption), [mediaItems]);
  const routeSegment = isTour ? 'tour' : 'treks';
  const [editorMode, setEditorMode] = useState<'guided' | 'all'>('guided');
  const [guidedStep, setGuidedStep] = useState<GuidedStepId>('basics');
  const [activeSection, setActiveSection] = useState<SectionFilter>('all');
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [activeGallerySlot, setActiveGallerySlot] = useState<number>(0);
  const [showLearnMore, setShowLearnMore] = useState<boolean>(Boolean(initial.sectionsData.hero?.introMoreText));
  const [previewDiscountsOpen, setPreviewDiscountsOpen] = useState<boolean>(true);
  const [showMediaPicker, setShowMediaPicker] = useState<boolean>(false);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});

  // Warn before accidentally closing/refreshing the browser tab with unsaved edits
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const activeGuidedConfig = GUIDED_STEPS.find((g) => g.id === guidedStep) || GUIDED_STEPS[0];
  const currentStepIndex = GUIDED_STEPS.findIndex((g) => g.id === guidedStep);
  const show = (id: SectionFilter) =>
    editorMode === 'guided'
      ? activeGuidedConfig.sections.includes(id)
      : activeSection === 'all' || activeSection === id;

  // Ensure programmatic error jumps switch to the right guided step
  const jumpToSection = (sec: SectionFilter) => {
    setActiveSection(sec);
    const stepMatch = GUIDED_STEPS.find((g) => g.sections.includes(sec));
    if (stepMatch) setGuidedStep(stepMatch.id);
  };
  void jumpToSection;

  // Core package fields
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [category, setCategory] = useState(initial.category || 'CULTURAL');
  const [regionId, setRegionId] = useState(initial.regionId);
  const [durationDays, setDurationDays] = useState(String(initial.durationDays));
  const [priceAmount, setPriceAmount] = useState(initial.priceAmount);
  const [currency, setCurrency] = useState(initial.currency || 'USD');
  const [difficulty, setDifficulty] = useState(initial.difficulty || 'MODERATE');
  const [maxAltitudeM, setMaxAltitudeM] = useState(initial.maxAltitudeM !== null ? String(initial.maxAltitudeM) : '');
  const [bestSeason, setBestSeason] = useState(initial.bestSeason);
  const [groupSize, setGroupSize] = useState(initial.groupSize);
  const [accommodation, setAccommodation] = useState(initial.accommodation);
  const [transportation, setTransportation] = useState(initial.transportation);
  const [meals, setMeals] = useState(initial.meals);
  const [startPoint, setStartPoint] = useState(initial.startPoint);
  const [endPoint, setEndPoint] = useState(initial.endPoint);
  const [altitudeKey, setAltitudeKey] = useState(initial.altitudeKey);
  const [weatherKey, setWeatherKey] = useState(initial.weatherKey);
  const [isFeatured, setIsFeatured] = useState(initial.isFeatured);
  const [displayOrder, setDisplayOrder] = useState(String(initial.displayOrder));
  const [status, setStatus] = useState(initial.status);

  // Hero & overview narrative
  const [regionPill, setRegionPill] = useState(initial.sectionsData.hero?.regionPill || '');
  const [shortDescription, setShortDescription] = useState(initial.shortDescription);
  const [introMoreText, setIntroMoreText] = useState(initial.sectionsData.hero?.introMoreText || '');
  const [badgeTitle, setBadgeTitle] = useState(initial.sectionsData.hero?.badgeTitle || "Travelers' Choice");
  const [badgeSubtitle, setBadgeSubtitle] = useState(initial.sectionsData.hero?.badgeSubtitle || 'Best of the Best 2026');
  const [taRating, setTaRating] = useState(initial.sectionsData.hero?.tripAdvisorRating || '5.0');
  const [taReviews, setTaReviews] = useState(initial.sectionsData.hero?.tripAdvisorReviews || '123');
  const [googleRating, setGoogleRating] = useState(initial.sectionsData.hero?.googleRating || '5.0');
  const [googleReviews, setGoogleReviews] = useState(initial.sectionsData.hero?.googleReviews || '169');
  const [galleryUrls, setGalleryUrls] = useState(initial.sectionsData.hero?.galleryUrls || []);

  // Extra trip facts
  const [tripFactsHeading, setTripFactsHeading] = useState(initial.sectionsData.tripFactsExtra?.heading || 'Key Trip Facts');
  const [destLabel, setDestLabel] = useState(initial.sectionsData.tripFactsExtra?.destinationLabel || 'Nepal');
  const [activityLabel, setActivityLabel] = useState(initial.sectionsData.tripFactsExtra?.activityLabel || 'Trekking');
  const [trekRegion, setTrekRegion] = useState(initial.sectionsData.tripFactsExtra?.trekRegion || '');
  const [pkgStartPoint, setPkgStartPoint] = useState(initial.sectionsData.tripFactsExtra?.packageStartPoint || 'Kathmandu');
  const [pkgEndPoint, setPkgEndPoint] = useState(initial.sectionsData.tripFactsExtra?.packageEndPoint || 'Kathmandu');

  // Sidebar pricing card & group discounts
  const [ribbonText, setRibbonText] = useState(initial.sectionsData.sidebar?.ribbonText || 'BEST SELLER');
  const [durationLabel, setDurationLabel] = useState(initial.sectionsData.sidebar?.durationLabel || initial.durationLabel || '');
  const [discountTiers, setDiscountTiers] = useState(initial.sectionsData.sidebar?.discountTiers || []);
  const [sidebarBulletsText, setSidebarBulletsText] = useState((initial.sectionsData.sidebar?.bullets || []).join('\n'));
  const [whatsappNumber, setWhatsappNumber] = useState(initial.sectionsData.sidebar?.whatsappNumber || '+9779849009919');

  // Overview, highlights, why book
  const [overviewHeading, setOverviewHeading] = useState(
    initial.sectionsData.overview?.overviewHeading || (isTour ? 'Tour Overview' : 'Trek Overview')
  );
  const [fullDescription, setFullDescription] = useState(initial.fullDescription);
  const [expertCtaTitle, setExpertCtaTitle] = useState(initial.sectionsData.overview?.expertCtaTitle || 'Want to know more about this trek?');
  const [expertCtaSubtitle, setExpertCtaSubtitle] = useState(initial.sectionsData.overview?.expertCtaSubtitle || 'Chat with us — real trekking experts, not bots.');
  const [expertCtaStatus, setExpertCtaStatus] = useState(initial.sectionsData.overview?.expertCtaStatus || 'Replies within 6–7 hours');
  const [highlightsTitle, setHighlightsTitle] = useState(initial.sectionsData.overview?.highlightsTitle || '');
  const [highlightsIntro, setHighlightsIntro] = useState(initial.sectionsData.overview?.highlightsIntro || '');
  const [highlightCards, setHighlightCards] = useState<HighlightCardItem[]>(() =>
    initial.highlights.map(parseHighlightLine).filter((c) => c.title || c.body)
  );
  const [highlightsBulkMode, setHighlightsBulkMode] = useState(false);
  const [highlightsBulkDraft, setHighlightsBulkDraft] = useState(() => initial.highlights.join('\n'));
  const [whyBookTitle, setWhyBookTitle] = useState(initial.sectionsData.overview?.whyBookTitle || '');
  const [whyBookIntro, setWhyBookIntro] = useState(initial.sectionsData.overview?.whyBookIntro || '');
  const [whyBookCards, setWhyBookCards] = useState(initial.sectionsData.overview?.whyBookCards || []);

  // Day-by-day itinerary repeater
  const [itineraryHeading, setItineraryHeading] = useState(initial.sectionsData.itinerary?.heading || '');
  const [itineraryIntro, setItineraryIntro] = useState(initial.sectionsData.itinerary?.intro || '');
  const [itineraries, setItineraries] = useState<ItineraryDayItem[]>(initial.itineraries);
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>((): Record<number, boolean> =>
    initial.itineraries.length > 0 ? { 0: true } : {}
  );
  const [activePhotoTarget, setActivePhotoTarget] = useState<{ dayIdx: number; photoIdx: number } | null>(null);
  const [showItinMediaPicker, setShowItinMediaPicker] = useState(false);

  // Includes / Excludes
  const [includesHeading, setIncludesHeading] = useState(initial.sectionsData.includesExcludes?.includesHeading || 'Includes');
  const [excludesHeading, setExcludesHeading] = useState(initial.sectionsData.includesExcludes?.excludesHeading || 'Excludes');
  const [includesLeadText, setIncludesLeadText] = useState(
    initial.sectionsData.includesExcludes?.includesLeadText ??
      'The supplied standard package lists the following services. Your dated booking confirmation specifies exact hotel, meal basis, transport arrangements, and applicable permits.'
  );
  const [includeCards, setIncludeCards] = useState<IncExcCardItem[]>(() =>
    initial.inclusions.map(parseIncExcLine).filter((c) => c.title || c.body)
  );
  const [excludeCards, setExcludeCards] = useState<IncExcCardItem[]>(() =>
    initial.exclusions.map(parseIncExcLine).filter((c) => c.title || c.body)
  );
  const [incBulkMode, setIncBulkMode] = useState(false);
  const [incBulkDraft, setIncBulkDraft] = useState(() => initial.inclusions.join('\n'));
  const [excBulkMode, setExcBulkMode] = useState(false);
  const [excBulkDraft, setExcBulkDraft] = useState(() => initial.exclusions.join('\n'));

  // Booking dates & #section-booking
  const [datesHeading, setDatesHeading] = useState(initial.sectionsData.bookingDates?.heading || '');
  const [datesIntro, setDatesIntro] = useState(initial.sectionsData.bookingDates?.intro || '');
  const [privateDatesEnabled, setPrivateDatesEnabled] = useState(initial.sectionsData.bookingDates?.privateDatesEnabled ?? true);
  const [privateNote, setPrivateNote] = useState(initial.sectionsData.bookingDates?.privateNote || '');
  const [bookSectionHeading, setBookSectionHeading] = useState(
    initial.sectionsData.bookingDates?.bookSectionHeading || (isTour ? 'Book This Tour' : 'Book This Trek')
  );
  const [bookSectionBody, setBookSectionBody] = useState(initial.sectionsData.bookingDates?.bookSectionBody || '');
  const [departures, setDepartures] = useState(initial.sectionsData.bookingDates?.departures || []);
  const [datesViewMode, setDatesViewMode] = useState<'group' | 'private'>('group');
  const [datesMonthFilter, setDatesMonthFilter] = useState<string>('ALL');
  const [quickAddIsoDate, setQuickAddIsoDate] = useState<string>('');
  const [privateCalYear, setPrivateCalYear] = useState<number>(() => {
    const first = initial.sectionsData.bookingDates?.departures?.[0];
    const parsed = first ? parseDepartureDateParts(first.startDate, first.endDate) : null;
    return parsed?.year ? Number(parsed.year) : 2026;
  });
  const [privateCalMonth, setPrivateCalMonth] = useState<number>(() => {
    const first = initial.sectionsData.bookingDates?.departures?.[0];
    const parsed = first ? parseDepartureDateParts(first.startDate, first.endDate) : null;
    return parsed && parsed.monthIndex < 12 ? parsed.monthIndex : 7;
  });
  const [privateCalSelectedDate, setPrivateCalSelectedDate] = useState<Date | null>(null);

  // Packing list
  const [packingHeading, setPackingHeading] = useState(initial.sectionsData.packingList?.heading || '');
  const [rentalNotice, setRentalNotice] = useState(initial.sectionsData.packingList?.rentalNotice || '');
  const [packingIntro, setPackingIntro] = useState(initial.sectionsData.packingList?.intro || '');
  const [packingBottomNote, setPackingBottomNote] = useState(initial.sectionsData.packingList?.bottomNote || '');
  const [packingCategories, setPackingCategories] = useState<PackingCategoryEditor[]>(() =>
    (initial.sectionsData.packingList?.categories || []).map((c) => ({
      category: c.category,
      items: (c.items || []).map(parsePackingItem).filter((item) => item.name || item.note || item.qty),
      bulkMode: false,
      bulkDraft: (c.items || []).join('\n'),
    }))
  );
  const [collapsedPackingCats, setCollapsedPackingCats] = useState<Record<number, boolean>>({});
  const [packedPreviewIds, setPackedPreviewIds] = useState<Record<string, boolean>>({});

  // Read before you book
  const [detailsHeading, setDetailsHeading] = useState(initial.sectionsData.practicalDetails?.heading || '');
  const [detailsIntro, setDetailsIntro] = useState(initial.sectionsData.practicalDetails?.intro || '');
  const [detailsSupportNote, setDetailsSupportNote] = useState(
    initial.sectionsData.practicalDetails?.supportNote || DEFAULT_DETAILS_SUPPORT_NOTE
  );
  const [topics, setTopics] = useState<GuideTopicItem[]>(() =>
    (initial.sectionsData.practicalDetails?.topics || []).map((t, idx) => ({
      id: t.id || slugifyGuideTopicId(t.title) || `topic-${idx + 1}`,
      icon: t.icon || inferGuideTopicIcon(t.title, t.id),
      title: t.title || '',
      content: t.content || '',
    }))
  );

  // Altitude, weather & map
  const [altitudeTitle, setAltitudeTitle] = useState(initial.sectionsData.mapAndVisuals?.altitudeTitle || '');
  const [altitudeIntro, setAltitudeIntro] = useState(initial.sectionsData.mapAndVisuals?.altitudeIntro || '');
  const [altitudeRouteInfo, setAltitudeRouteInfo] = useState(initial.sectionsData.mapAndVisuals?.altitudeRouteInfo || '');
  const [weatherTitle, setWeatherTitle] = useState(initial.sectionsData.mapAndVisuals?.weatherTitle || '');
  const [weatherIntro, setWeatherIntro] = useState(initial.sectionsData.mapAndVisuals?.weatherIntro || '');
  const [mapTitle, setMapTitle] = useState(initial.sectionsData.mapAndVisuals?.mapTitle || '');
  const [mapImageSrc, setMapImageSrc] = useState(initial.sectionsData.mapAndVisuals?.mapImageSrc || '');
  const [mapImageAlt, setMapImageAlt] = useState(initial.sectionsData.mapAndVisuals?.mapImageAlt || '');

  // Reviews & destinations
  const [reviewsHeading, setReviewsHeading] = useState(initial.sectionsData.reviews?.heading || '');
  const [reviewsSubheading, setReviewsSubheading] = useState(initial.sectionsData.reviews?.subheading || '');
  const [reviewsStats, setReviewsStats] = useState(initial.sectionsData.reviews?.statsSummary || '');
  const [averageScore, setAverageScore] = useState(initial.sectionsData.reviews?.averageScore || '4.9');
  const [platformCounts, setPlatformCounts] = useState<PlatformCountsMap>(() => ({
    google: initial.sectionsData.reviews?.platformCounts?.google || '1,549 Verified Reviews',
    tripadvisor: initial.sectionsData.reviews?.platformCounts?.tripadvisor || '380 Verified Reviews',
    trustpilot: initial.sectionsData.reviews?.platformCounts?.trustpilot || '250 Verified Reviews',
  }));
  const [platformReviews, setPlatformReviews] = useState<PlatformReviewsMap>(() => {
    const raw = initial.sectionsData.reviews?.platformReviews || {};
    return Object.fromEntries(
      Object.entries(raw).filter(([k]) => k === 'google' || k === 'tripadvisor' || k === 'trustpilot')
    ) as PlatformReviewsMap;
  });
  const [videoReviews, setVideoReviews] = useState<VideoReviewCardItem[]>(
    () => initial.sectionsData.reviews?.videoReviews || []
  );
  const [customerReviews, setCustomerReviews] = useState<CustomerReviewCardItem[]>(
    () => initial.sectionsData.reviews?.customerReviews || []
  );
  const [regionReturnTitle, setRegionReturnTitle] = useState(
    initial.sectionsData.reviews?.regionReturnTitle || ''
  );
  const [regionReturnSubtitle, setRegionReturnSubtitle] = useState(
    initial.sectionsData.reviews?.regionReturnSubtitle || ''
  );
  const [ymlEyebrow, setYmlEyebrow] = useState(
    initial.sectionsData.reviews?.ymlEyebrow || 'MORE ADVENTURES'
  );
  const [ymlHeading, setYmlHeading] = useState(
    initial.sectionsData.reviews?.ymlHeading || 'You might also like'
  );
  const [ymlSubtitle, setYmlSubtitle] = useState(initial.sectionsData.reviews?.ymlSubtitle || '');
  const [relatedTreks, setRelatedTreks] = useState<RelatedTrekCardItem[]>(
    () => initial.sectionsData.reviews?.relatedTreks || []
  );
  const [destinationIds, setDestinationIds] = useState<string[]>(initial.destinationIds);

  // Frequently Asked Questions (Section 12)
  const [faqsHeading, setFaqsHeading] = useState(initial.sectionsData.faqs?.heading || '');
  const [faqsIntro, setFaqsIntro] = useState(initial.sectionsData.faqs?.intro || '');
  const [faqs, setFaqs] = useState<TrekFaqItem[]>(() => initial.faqs || []);

  // SEO & Publication
  const [scheduledAt, setScheduledAt] = useState(() => toLocalDatetimeInput(initial.scheduledAt));
  const [metaTitle, setMetaTitle] = useState(initial.seo.metaTitle);
  const [metaDescription, setMetaDescription] = useState(initial.seo.metaDescription);
  const [canonicalUrl, setCanonicalUrl] = useState(initial.seo.canonicalUrl);
  const [robotsDirective, setRobotsDirective] = useState(initial.seo.robotsDirective || 'index,follow');
  const [includeInSitemap, setIncludeInSitemap] = useState(initial.seo.includeInSitemap);
  const [sitemapPriority, setSitemapPriority] = useState(
    String(initial.seo.sitemapPriority !== undefined ? initial.seo.sitemapPriority : 0.8)
  );
  const [useCustomJsonLd, setUseCustomJsonLd] = useState(Boolean(initial.seo.structuredDataJson));
  const [customJsonLdText, setCustomJsonLdText] = useState(() =>
    initial.seo.structuredDataJson ? JSON.stringify(initial.seo.structuredDataJson, null, 2) : ''
  );
  const [showJsonLdPanel, setShowJsonLdPanel] = useState(false);
  const [copiedJsonLd, setCopiedJsonLd] = useState(false);

  const seoReadyChecks = [
    metaTitle.trim().length >= 30 && metaTitle.trim().length <= 65,
    metaDescription.trim().length >= 100 && metaDescription.trim().length <= 165,
    /^https?:\/\/.+/i.test(canonicalUrl.trim() || buildDefaultCanonicalUrl(slug, isTour)),
    Boolean(galleryUrls[0]?.src?.trim()),
    includeInSitemap && !robotsDirective.toLowerCase().includes('noindex'),
  ];
  const seoReadyCount = seoReadyChecks.filter(Boolean).length;

  function getBadgeCount(id: SectionFilter): string | undefined {
    if (id === 'hero') return galleryUrls.length ? `${galleryUrls.length} photos` : undefined;
    if (id === 'sidebar') return discountTiers.length ? `${discountTiers.length} tiers` : undefined;
    if (id === 'overview') return `${highlightCards.filter((c) => c.title.trim() || c.body.trim()).length} HL`;
    if (id === 'itinerary') return `${itineraries.length} days`;
    if (id === 'inc-exc') {
      const incCount = includeCards.filter((c) => c.title.trim() || c.body.trim()).length;
      const excCount = excludeCards.filter((c) => c.title.trim() || c.body.trim()).length;
      return `${incCount}/${excCount}`;
    }
    if (id === 'dates') return `${departures.length} dates`;
    if (id === 'packing') {
      const totalItems = packingCategories.reduce(
        (sum, c) => sum + c.items.filter((it) => it.name.trim() || it.note.trim() || it.qty.trim()).length,
        0
      );
      return `${packingCategories.length} · ${totalItems}`;
    }
    if (id === 'details') return `${topics.length} guides`;
    if (id === 'visuals') {
      const ready = [altitudeKey.trim(), weatherKey.trim(), mapImageSrc.trim()].filter(Boolean).length;
      return `${ready}/3`;
    }
    if (id === 'reviews') {
      return `${destinationIds.length} · ${relatedTreks.length}`;
    }
    if (id === 'faqs') {
      return `${faqs.filter((f) => f.question.trim() && f.answer.trim()).length} FAQs`;
    }
    if (id === 'seo') return `${seoReadyCount}/5`;
    return undefined;
  }

  function addItineraryDay() {
    const nextDay = itineraries.reduce((max, d) => Math.max(max, d.dayNumber), 0) + 1;
    const newIndex = itineraries.length;
    setItineraries([
      ...itineraries,
      {
        dayNumber: nextDay,
        title: `Day ${nextDay} ${isTour ? 'Tour Stage' : 'Trekking Stage'}`,
        description: isTour
          ? 'Guided cultural sightseeing with comfortable private transport.'
          : 'Scenic mountain trail progression with acclimatization support.',
        maxAltitudeM: null,
        walkingHours: isTour ? 'Full-day guided tour' : '5–6 hours trek',
        accommodation: isTour ? 'Boutique 3–4 Star Hotel' : 'Mountain Guesthouse (Shared Bathroom)',
        meals: isTour ? 'Breakfast (B)' : 'Breakfast, Lunch, and Dinner Included (B, L, D)',
        overnight: '',
        elevationChange: '',
        routeHighlight: '',
        photos: [],
      },
    ]);
    setExpandedDays((prev) => ({ ...prev, [newIndex]: true }));
  }

  function updateItineraryDay(idx: number, patch: Partial<ItineraryDayItem>) {
    setItineraries((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  }

  function moveItineraryDay(idx: number, direction: -1 | 1) {
    const target = idx + direction;
    if (target < 0 || target >= itineraries.length) return;
    setItineraries((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
    setExpandedDays((prev) => ({
      ...prev,
      [idx]: Boolean(prev[target]),
      [target]: Boolean(prev[idx]),
    }));
    setActivePhotoTarget(null);
  }

  function duplicateItineraryDay(idx: number) {
    const source = itineraries[idx];
    if (!source) return;
    const nextDayNum = itineraries.reduce((max, d) => Math.max(max, d.dayNumber), 0) + 1;
    const copy: ItineraryDayItem = {
      ...source,
      dayNumber: nextDayNum,
      title: `${source.title} (Copy)`,
      photos: (source.photos || []).map((p) => ({ ...p })),
    };
    const next = [...itineraries];
    next.splice(idx + 1, 0, copy);
    setItineraries(next);
    setExpandedDays((prev) => ({ ...prev, [idx + 1]: true }));
    setActivePhotoTarget(null);
  }

  function deleteItineraryDay(idx: number) {
    setItineraries((prev) => prev.filter((_, i) => i !== idx));
    setExpandedDays((prev) => {
      const next: Record<number, boolean> = {};
      Object.entries(prev).forEach(([k, v]) => {
        const n = Number(k);
        if (n < idx) next[n] = v;
        else if (n > idx) next[n - 1] = v;
      });
      return next;
    });
    setActivePhotoTarget(null);
  }

  function renumberDaysSequentially() {
    setItineraries((prev) => prev.map((d, idx) => ({ ...d, dayNumber: idx + 1 })));
  }

  function toggleAllItineraryDays() {
    const allOpen = itineraries.length > 0 && itineraries.every((_, idx) => Boolean(expandedDays[idx]));
    const next: Record<number, boolean> = {};
    itineraries.forEach((_, idx) => {
      next[idx] = !allOpen;
    });
    setExpandedDays(next);
  }

  function updateDayPhoto(dayIdx: number, photoIdx: number, patch: Partial<ItineraryDayPhoto>) {
    setItineraries((prev) =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d;
        const photos = [...(d.photos || [])];
        while (photos.length <= photoIdx) photos.push({ src: '', alt: '' });
        photos[photoIdx] = { ...photos[photoIdx], ...patch };
        return { ...d, photos: photos.slice(0, 4) };
      })
    );
  }

  function removeDayPhoto(dayIdx: number, photoIdx: number) {
    setItineraries((prev) =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d;
        const photos = [...(d.photos || [])].filter((_, pIdx) => pIdx !== photoIdx);
        return { ...d, photos };
      })
    );
    if (activePhotoTarget?.dayIdx === dayIdx && activePhotoTarget?.photoIdx === photoIdx) {
      setActivePhotoTarget(null);
    }
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    setStudioError(null);
    if (title.trim().length < 3) {
      setActiveSection('hero');
      setStudioError('Section 1 (Hero): Title must be at least 3 characters.');
      return;
    }
    if (shortDescription.trim().length < 10) {
      setActiveSection('hero');
      setStudioError('Section 1 (Hero): Lead Intro Paragraph must be at least 10 characters.');
      return;
    }
    if (fullDescription.trim().length < 20) {
      setActiveSection('overview');
      setStudioError('Section 4 (Overview): Full Description must be at least 20 characters.');
      return;
    }
    const invalidDayIdx = itineraries.findIndex((d) => !d.title.trim() || d.title.trim().length < 2 || !d.description.trim() || d.description.trim().length < 2);
    if (invalidDayIdx >= 0) {
      setActiveSection('itinerary');
      setExpandedDays((prev) => ({ ...prev, [invalidDayIdx]: true }));
      setStudioError(`Section 5 (Itinerary): Day #${itineraries[invalidDayIdx].dayNumber} needs both a Day Title and a Daily Narrative (at least 2 characters each).`);
      return;
    }
    const seenDayNums = new Set<number>();
    for (let i = 0; i < itineraries.length; i++) {
      const num = Number(itineraries[i].dayNumber) || i + 1;
      if (seenDayNums.has(num)) {
        setActiveSection('itinerary');
        setExpandedDays((prev) => ({ ...prev, [i]: true }));
        setStudioError(`Section 5 (Itinerary): Duplicate Day #${num}. Each itinerary day must have a unique Day #. Click “Renumber 1–N” or update the day number.`);
        return;
      }
      seenDayNums.add(num);
    }

    const invalidTopicIdx = topics.findIndex(
      (t) => (t.title.trim() && !t.content.trim()) || (!t.title.trim() && t.content.trim())
    );
    if (invalidTopicIdx >= 0) {
      setActiveSection('details');
      setStudioError(
        `Section 9 (Read Before You Book): Guide #${invalidTopicIdx + 1} needs both a Topic Title and practical content (or remove the incomplete card).`
      );
      return;
    }

    const invalidFaqIdx = faqs.findIndex((f) => {
      const q = f.question.trim();
      const a = f.answer.trim();
      if (!q && !a) return false;
      return q.length < 5 || a.length < 5;
    });
    if (invalidFaqIdx >= 0) {
      setActiveSection('faqs');
      setStudioError(
        `Section 12 (FAQs): FAQ #${invalidFaqIdx + 1} needs both a Question and an Answer (at least 5 characters each).`
      );
      return;
    }

    if (status === 'SCHEDULED' && !scheduledAt) {
      setActiveSection('seo');
      setStudioError('Section 13 (SEO & Publication): Select a Scheduled Publish Date & Time when Publication Status is SCHEDULED.');
      return;
    }
    if (canonicalUrl.trim() && !/^https?:\/\/\S+\.\S+/i.test(canonicalUrl.trim())) {
      setActiveSection('seo');
      setStudioError('Section 13 (SEO & Publication): Canonical URL must be a valid full URL starting with https:// or http:// (or leave blank).');
      return;
    }
    let parsedCustomJsonLd: Record<string, unknown> | null = null;
    if (useCustomJsonLd && customJsonLdText.trim()) {
      try {
        const parsed = JSON.parse(customJsonLdText);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('JSON-LD must be a JSON object.');
        }
        parsedCustomJsonLd = parsed as Record<string, unknown>;
      } catch {
        setActiveSection('seo');
        setStudioError('Section 13 (SEO & Publication): Custom JSON-LD Structured Data contains invalid JSON.');
        return;
      }
    }

    const normalizedItineraries = itineraries.map((d, idx) => ({
      dayNumber: Number(d.dayNumber) || idx + 1,
      title: d.title.trim(),
      description: d.description.trim(),
      maxAltitudeM: d.maxAltitudeM !== null && d.maxAltitudeM !== undefined ? Number(d.maxAltitudeM) : null,
      walkingHours: d.walkingHours?.trim() || null,
      accommodation: d.accommodation?.trim() || null,
      meals: d.meals?.trim() || null,
    }));

    const dayExtrasRecord: Record<string, ItineraryDayExtra> = {};
    itineraries.forEach((d, idx) => {
      const key = String(Number(d.dayNumber) || idx + 1);
      const photos = (d.photos || [])
        .filter((p) => p.src.trim())
        .slice(0, 4)
        .map((p) => ({ src: p.src.trim(), alt: (p.alt || '').trim() }));
      const overnight = (d.overnight || '').trim();
      const elevationChange = (d.elevationChange || '').trim();
      const routeHighlight = (d.routeHighlight || '').trim();
      if (overnight || elevationChange || routeHighlight || photos.length > 0) {
        dayExtrasRecord[key] = { overnight, elevationChange, routeHighlight, photos };
      }
    });

    await onSubmit({
      title: title.trim(),
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      ...(isTour ? { category, durationLabel: durationLabel.trim() || null } : {}),
      regionId: regionId || null,
      durationDays: Number(durationDays),
      priceAmount: priceAmount.trim(),
      currency: currency.trim().toUpperCase() || 'USD',
      difficulty,
      maxAltitudeM: maxAltitudeM ? Number(maxAltitudeM) : null,
      bestSeason: bestSeason.trim() || null,
      groupSize: groupSize.trim() || null,
      accommodation: accommodation.trim() || null,
      transportation: transportation.trim() || null,
      meals: meals.trim() || null,
      startPoint: startPoint.trim() || null,
      endPoint: endPoint.trim() || null,
      altitudeKey: altitudeKey.trim() || null,
      weatherKey: weatherKey.trim() || null,
      isFeatured,
      displayOrder: Number(displayOrder) || 0,
      ...(canPublish || mode === 'create' ? { status: canPublish ? status : 'DRAFT' } : {}),
      scheduledAt: status === 'SCHEDULED' && scheduledAt ? new Date(scheduledAt).toISOString() : null,
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      highlights: highlightCards.map(serializeHighlightCard).filter(Boolean),
      inclusions: includeCards.map(serializeIncExcCard).filter(Boolean),
      exclusions: excludeCards.map(serializeIncExcCard).filter(Boolean),
      itineraries: normalizedItineraries,
      faqs: faqs
        .filter((f) => f.question.trim().length >= 5 && f.answer.trim().length >= 5)
        .map((f) => ({
          question: f.question.trim(),
          answer: f.answer.trim(),
          category: (f.category || 'general').trim() || 'general',
          isFeatured: Boolean(f.isFeatured),
          status: f.status || 'PUBLISHED',
        })),
      destinationIds,
      sectionsData: {
        hero: {
          regionPill,
          introMoreText,
          badgeTitle,
          badgeSubtitle,
          tripAdvisorRating: taRating,
          tripAdvisorReviews: taReviews,
          googleRating,
          googleReviews,
          galleryUrls: galleryUrls.filter((g) => g.src.trim()),
        },
        tripFactsExtra: {
          heading: tripFactsHeading.trim() || 'Key Trip Facts',
          destinationLabel: destLabel,
          activityLabel,
          trekRegion,
          packageStartPoint: pkgStartPoint,
          packageEndPoint: pkgEndPoint,
        },
        sidebar: {
          ribbonText,
          durationLabel: durationLabel || `${durationDays} days trip`,
          discountTiers: discountTiers.filter((t) => t.label.trim() && t.priceText.trim()),
          bullets: toLines(sidebarBulletsText),
          whatsappNumber,
        },
        overview: {
          overviewHeading: overviewHeading.trim() || (isTour ? 'Tour Overview' : 'Trek Overview'),
          expertCtaTitle,
          expertCtaSubtitle,
          expertCtaStatus,
          highlightsTitle: highlightsTitle.trim(),
          highlightsIntro,
          whyBookTitle,
          whyBookIntro,
          whyBookCards: whyBookCards.filter((c) => c.title.trim() && c.description.trim()),
        },
        itinerary: {
          heading: itineraryHeading.trim(),
          intro: itineraryIntro.trim(),
          dayExtras: dayExtrasRecord,
        },
        bookingDates: {
          heading: datesHeading.trim(),
          intro: datesIntro,
          privateDatesEnabled,
          privateNote,
          bookSectionHeading: bookSectionHeading.trim() || (isTour ? 'Book This Tour' : 'Book This Trek'),
          bookSectionBody: bookSectionBody.trim(),
          departures: departures.filter((dep) => dep.startDate.trim() && dep.endDate.trim()),
        },
        packingList: {
          heading: packingHeading.trim(),
          rentalNotice: rentalNotice.trim(),
          intro: packingIntro.trim(),
          bottomNote: packingBottomNote.trim(),
          categories: packingCategories
            .filter((c) => c.category.trim())
            .map((c) => ({
              category: c.category.trim(),
              items: c.items.map(serializePackingItem).filter(Boolean),
            })),
        },
        practicalDetails: {
          heading: detailsHeading.trim(),
          intro: detailsIntro.trim(),
          supportNote: detailsSupportNote.trim(),
          topics: topics
            .filter((t) => t.title.trim() && t.content.trim())
            .map((t, idx) => {
              const titleTrimmed = t.title.trim();
              const resolvedId = (t.id || '').trim() || slugifyGuideTopicId(titleTrimmed) || `topic-${idx + 1}`;
              return {
                id: resolvedId,
                icon: (t.icon || '').trim() || inferGuideTopicIcon(titleTrimmed, resolvedId),
                title: titleTrimmed,
                content: t.content.trim(),
              };
            }),
        },
        mapAndVisuals: {
          altitudeTitle,
          altitudeIntro,
          altitudeRouteInfo,
          weatherTitle,
          weatherIntro,
          mapTitle,
          mapImageSrc,
          mapImageAlt,
        },
        reviews: {
          heading: reviewsHeading.trim(),
          subheading: reviewsSubheading.trim(),
          statsSummary: reviewsStats.trim(),
          averageScore: averageScore.trim() || '4.9',
          platformCounts,
          platformReviews: Object.fromEntries(
            Object.entries(platformReviews)
              .filter(([k]) => k === 'google' || k === 'tripadvisor' || k === 'trustpilot')
              .map(([k, cfg]) => [
                k,
                {
                  ...cfg,
                  cards: (cfg?.cards || []).filter((c) => c.authorName.trim() && c.content.trim()),
                },
              ])
          ),
          videoReviews: videoReviews.filter((vr) => vr.trekker.trim()),
          customerReviews: customerReviews.filter(
            (cr) => cr.authorName.trim() && cr.title.trim() && cr.content.trim()
          ),
          regionReturnTitle: regionReturnTitle.trim(),
          regionReturnSubtitle: regionReturnSubtitle.trim(),
          ymlEyebrow: ymlEyebrow.trim() || 'MORE ADVENTURES',
          ymlHeading: ymlHeading.trim() || 'You might also like',
          ymlSubtitle: ymlSubtitle.trim(),
          relatedTreks: relatedTreks.filter((rt) => rt.slug.trim() && rt.title.trim()),
        },
        includesExcludes: {
          includesHeading: includesHeading.trim() || 'Includes',
          excludesHeading: excludesHeading.trim() || 'Excludes',
          includesLeadText: includesLeadText.trim(),
        },
        faqs: {
          heading: faqsHeading.trim(),
          intro: faqsIntro.trim(),
        },
      },
      seo: {
        metaTitle: metaTitle.trim() || null,
        metaDescription: metaDescription.trim() || null,
        ogTitle: metaTitle.trim() || null,
        ogDescription: metaDescription.trim() || null,
        canonicalUrl: canonicalUrl.trim() || null,
        robotsDirective: robotsDirective.trim() || 'index,follow',
        structuredDataJson: useCustomJsonLd ? parsedCustomJsonLd : null,
        includeInSitemap,
        sitemapPriority: Math.min(1, Math.max(0.1, Number(sitemapPriority) || 0.8)),
      },
    });
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate>
      {studioError && <div className="alert-error">{studioError}</div>}
      <div className="trek-studio-topbar">
        <div className="trek-studio-topbar-meta">
          <div className="trek-studio-topbar-title-row">
            <div className="trek-studio-topbar-title">
              {title || (isTour ? 'Untitled Tour Package' : 'Untitled Trekking Package')}
            </div>
            <span className="trek-studio-topbar-badge">
              {mode === 'create'
                ? isTour
                  ? 'New Tour Page Studio'
                  : 'New Trek Page Studio'
                : isTour
                  ? 'Tour Page Studio'
                  : 'Trek Page Studio'}
            </span>
          </div>
          <div className="trek-studio-topbar-sub">
            Frontend Layout Match: <code>/{routeSegment}/{slug || (isTour ? 'your-tour-slug' : 'your-trek-slug')}/</code>
          </div>
        </div>
        <div className="cms-actions-row">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {isTour ? '← Back to Tours' : '← Back to Packages'}
          </button>
          {mode === 'edit' && onRenderHtml && (
            <button type="button" className="btn btn-secondary" onClick={onRenderHtml}>
              Render HTML
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving
              ? 'Saving Package…'
              : mode === 'create'
                ? isTour
                  ? 'Save New Tour Package'
                  : 'Save New Trek Package'
                : 'Save All Sections'}
          </button>
        </div>
      </div>

      <div
        className={`trek-studio-layout${editorMode === 'guided' ? ' trek-studio-layout--guided' : ''}`}
        onChangeCapture={() => {
          if (!isDirty) setIsDirty(true);
        }}
      >
        {editorMode === 'guided' && (
          <aside className="trek-studio-nav nht-guided-bar" role="tablist" aria-label="Guided setup steps" aria-orientation="vertical">
            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--nht-muted)', fontWeight: 700, padding: '4px 8px 6px' }}>
              Guided Steps
            </div>
            {GUIDED_STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={guidedStep === step.id}
                className={`nht-guided-step${guidedStep === step.id ? ' active' : ''}`}
                onClick={() => {
                  setGuidedStep(step.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span className="nht-guided-num">{step.num}</span>
                <span>{step.label}</span>
              </button>
            ))}
            <div className="nht-guided-toggle-wrap">
              <button
                type="button"
                className="nht-guided-toggle"
                onClick={() => {
                  setEditorMode('all');
                  setActiveSection('all');
                }}
              >
                Show all 13 sections (Advanced)
              </button>
            </div>
          </aside>
        )}

        {editorMode === 'all' && (
          <aside className="trek-studio-nav" aria-label="Trek page sections">
            <button
              type="button"
              className="nht-guided-toggle"
              style={{ width: '100%', marginLeft: 0, marginBottom: 10 }}
              onClick={() => setEditorMode('guided')}
            >
              ← Back to 5-Step Guided Mode
            </button>
            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--nht-muted)', fontWeight: 700, padding: '4px 8px 8px' }}>
              Page Sections Order
            </div>
            {STUDIO_SECTIONS.map((sec) => {
              const badge = getBadgeCount(sec.id);
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`trek-studio-nav-btn ${activeSection === sec.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(sec.id)}
                >
                  <span>{sec.label}</span>
                  {badge && <span className="trek-studio-nav-count">{badge}</span>}
                </button>
              );
            })}
          </aside>
        )}

        <div>
          {/* SECTION 1: HERO, BADGES & GALLERY COLLAGE */}
          {show('hero') && (() => {
            const selectedRegion = regions.find((r) => r.id === regionId);
            const paddedSlots = [0, 1, 2, 3, 4].map((idx) => galleryUrls[idx] || { src: '', alt: '' });
            const activeSlot = galleryUrls[activeGallerySlot] || { src: '', alt: '' };
            const updateGallerySlot = (idx: number, patch: { src?: string; alt?: string }) => {
              const next = [...galleryUrls];
              while (next.length <= idx) next.push({ src: '', alt: '' });
              next[idx] = { ...next[idx], ...patch };
              setGalleryUrls(next);
            };
            const makeMainSlot = (idx: number) => {
              if (idx <= 0 || !galleryUrls[idx]) return;
              const next = [...galleryUrls];
              const [chosen] = next.splice(idx, 1);
              next.unshift(chosen);
              setGalleryUrls(next);
              setActiveGallerySlot(0);
            };

            return (
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">1. Hero Header, Review Badges &amp; 5-Photo Collage</h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Structured like the live hero on <code>{isTour ? '/tour/kathmandu-cultural-heritage-tour/' : '/treks/langtang-valley-trek/'}</code> — breadcrumb, {isTour ? 'category & region pill' : 'region pill'}, review badges, H1 intro, and 2fr+2×2 collage.
                    </p>
                  </div>
                </div>

                {/* Live Hero Canvas mirroring live package top band */}
                <div className="trek-hero-canvas">
                  <div className="trek-hero-breadcrumb-bar">
                    <div className="trek-hero-breadcrumb-trail">
                      <span>Home</span><span>›</span>
                      <span>{isTour ? (selectedRegion?.name || 'Nepal Tours') : (selectedRegion?.name || 'Region')}</span><span>›</span>
                      <span className="trek-hero-breadcrumb-current">{title || (isTour ? 'Tour Title' : 'Trek Title')}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      {isTour && (
                        <select
                          id="st-category"
                          aria-label="Tour Category"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid var(--nht-border)', fontSize: '0.8rem', background: '#fff', fontWeight: 600 }}
                        >
                          {TOUR_CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c.replace('_', ' ')}</option>
                          ))}
                        </select>
                      )}
                      <select
                        id="st-region"
                        aria-label="Assigned Region"
                        value={regionId}
                        onChange={(e) => setRegionId(e.target.value)}
                        style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid var(--nht-border)', fontSize: '0.8rem', background: '#fff' }}
                      >
                        <option value="">{isTour ? 'Region (Optional)…' : 'Select Region…'}</option>
                        {regions.map((r) => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                      <input
                        id="st-slug"
                        aria-label="URL Slug"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder={isTour ? 'kathmandu-cultural-heritage-tour' : 'langtang-valley-trek'}
                        style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid var(--nht-border)', fontSize: '0.8rem', width: 210, background: '#fff' }}
                      />
                    </div>
                  </div>

                  {/* Row 2: Region Pill + TripAdvisor Pill + Google Pill */}
                  <div className="trek-hero-badges-row">
                    <div className="trek-hero-region-pill">
                      <input
                        id="st-rpill"
                        aria-label="Hero Region Pill Badge"
                        value={regionPill}
                        onChange={(e) => setRegionPill(e.target.value)}
                        placeholder="Langtang Region • Classic Himalayan Trek"
                      />
                    </div>

                    <div className="trek-hero-review-pill">
                      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, background: '#00af87', borderRadius: '50%', color: '#fff', fontSize: '0.68rem', fontWeight: 800 }}>
                        TA
                      </span>
                      <input
                        id="st-ta"
                        aria-label="TripAdvisor rating"
                        className="trek-hero-inline-num"
                        style={{ width: 44 }}
                        value={taRating}
                        onChange={(e) => setTaRating(e.target.value)}
                      />
                      <span style={{ display: 'inline-flex', gap: 2 }}>
                        {[0, 1, 2, 3, 4].map((dot) => (
                          <span key={dot} style={{ width: 7, height: 7, background: '#00af87', borderRadius: '50%' }} />
                        ))}
                      </span>
                      <input
                        aria-label="TripAdvisor review count"
                        className="trek-hero-inline-num"
                        style={{ width: 52 }}
                        value={taReviews}
                        onChange={(e) => setTaReviews(e.target.value)}
                      />
                      <span>reviews on <strong>TripAdvisor</strong></span>
                    </div>

                    <div className="trek-hero-review-pill">
                      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, borderRadius: '50%', background: '#e0f2fe', color: '#1d4ed8', fontSize: '0.72rem', fontWeight: 800 }}>
                        G
                      </span>
                      <input
                        id="st-gg"
                        aria-label="Google rating"
                        className="trek-hero-inline-num"
                        style={{ width: 44 }}
                        value={googleRating}
                        onChange={(e) => setGoogleRating(e.target.value)}
                      />
                      <span style={{ color: '#10b981', fontSize: '0.78rem', letterSpacing: 1 }}>★★★★★</span>
                      <input
                        aria-label="Google review count"
                        className="trek-hero-inline-num"
                        style={{ width: 52 }}
                        value={googleReviews}
                        onChange={(e) => setGoogleReviews(e.target.value)}
                      />
                      <span>reviews on <strong>Google</strong></span>
                    </div>
                  </div>

                  {/* Row 3: H1 Title */}
                  <input
                    id="st-title"
                    className="trek-hero-title-input"
                    required
                    minLength={3}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={isTour ? 'Kathmandu Cultural Heritage Tour' : 'Langtang Valley Trek'}
                  />

                  {/* Row 4: Lead Intro + Expandable Learn More */}
                  <div className="trek-hero-intro-card">
                    <div className="form-field" style={{ marginBottom: 8 }}>
                      <label htmlFor="st-short">Hero Lead Intro Paragraph *</label>
                      <RichTextarea
                        id="st-short"
                        required
                        minLength={10}
                        rows={2}
                        value={shortDescription}
                        onChange={(e) => setShortDescription(e.target.value)}
                        placeholder="Explore Nepal's valley of glaciers in 11 well-paced days..."
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => setShowLearnMore((v) => !v)}
                        style={{ background: 'none', border: 'none', color: '#047857', fontWeight: 700, fontSize: '0.86rem', cursor: 'pointer', padding: 0 }}
                      >
                        {showLearnMore ? 'Hide “Learn more →” expansion' : 'Edit “Learn more →” expansion'}
                      </button>
                      <span style={{ fontSize: '0.74rem', color: 'var(--nht-muted)' }}>
                        Shown when visitors click “Learn more →” below the title
                      </span>
                    </div>
                    {showLearnMore && (
                      <div className="form-field" style={{ marginTop: 8, marginBottom: 0 }}>
                        <RichTextarea
                          id="st-more"
                          rows={2}
                          value={introMoreText}
                          onChange={(e) => setIntroMoreText(e.target.value)}
                          placeholder="Guided by our certified local expert team..."
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* 5-Photo Collage Grid mirroring .trek-gallery-collage */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--nht-navy)' }}>
                    5-Photo Hero Gallery Collage ({galleryUrls.length} total photos) — click any tile to edit
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const nextIdx = galleryUrls.length;
                      setGalleryUrls([...galleryUrls, { src: '', alt: '' }]);
                      setActiveGallerySlot(nextIdx);
                    }}
                  >
                    + Add Extra Photo
                  </button>
                </div>

                <div className="trek-hero-collage">
                  {paddedSlots.map((slot, idx) => {
                    const previewUrl = resolvePreviewSrc(slot.src);
                    const isBroken = brokenThumbs[`slot-${idx}-${slot.src}`];
                    const slotClass = [
                      'trek-hero-slot',
                      idx === 0 ? 'trek-hero-slot-main' : '',
                      idx === 2 ? 'trek-hero-slot-top-right' : '',
                      idx === 4 ? 'trek-hero-slot-bottom-right' : '',
                      activeGallerySlot === idx ? 'active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <button
                        key={idx}
                        type="button"
                        className={slotClass}
                        onClick={() => setActiveGallerySlot(idx)}
                      >
                        {previewUrl && !isBroken ? (
                          <img
                            src={previewUrl}
                            alt={slot.alt || `Gallery photo ${idx + 1}`}
                            onError={() => setBrokenThumbs((prev) => ({ ...prev, [`slot-${idx}-${slot.src}`]: true }))}
                          />
                        ) : (
                          <div className="trek-hero-slot-empty">
                            <div>{idx === 0 ? 'Main Hero Photo' : `Collage Tile #${idx + 1}`}</div>
                            {slot.src && (
                              <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: 4, wordBreak: 'break-all' }}>
                                {slot.src.split('/').pop()}
                              </div>
                            )}
                          </div>
                        )}

                        <span className="trek-hero-slot-tag">
                          {idx === 0 ? 'Main Photo' : `Photo ${idx + 1}`}
                        </span>

                        {idx === 0 && (
                          <div className="trek-hero-award-badge">
                            <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#00af87', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.82rem', flexShrink: 0 }}>
                              ★
                            </span>
                            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                              <span style={{ fontSize: '0.62rem', fontWeight: 800, textTransform: 'uppercase', color: '#334155' }}>
                                {badgeTitle || "Travelers' Choice"}
                              </span>
                              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#00664f' }}>
                                {badgeSubtitle || 'Best of the Best 2026'}
                              </span>
                            </div>
                          </div>
                        )}

                        {idx === 2 && (
                          <span className="trek-hero-see-all-badge">
                            See all photos ({Math.max(galleryUrls.length, 1)})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Slot Editor & Award Badge Fields */}
                <div className="trek-hero-slot-inspector">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                    <strong style={{ fontSize: '0.86rem', color: 'var(--nht-navy)' }}>
                      Editing Gallery Slot #{activeGallerySlot + 1} {activeGallerySlot === 0 ? '(Main Large Tile)' : ''}
                    </strong>
                    <div className="cms-actions-row">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowMediaPicker((v) => !v)}>
                        {showMediaPicker ? 'Hide Media Library' : `Choose from Media Library (${imageMediaItems.length})`}
                      </button>
                      {activeGallerySlot > 0 && activeGallerySlot < galleryUrls.length && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => makeMainSlot(activeGallerySlot)}>
                          Make Main Photo
                        </button>
                      )}
                      {activeGallerySlot < galleryUrls.length && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ color: 'var(--nht-danger)' }}
                          onClick={() => {
                            setGalleryUrls(galleryUrls.filter((_, i) => i !== activeGallerySlot));
                            setActiveGallerySlot(0);
                          }}
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="cms-form-grid">
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor="slot-src">Image Path or Cloudinary URL</label>
                      <input
                        id="slot-src"
                        placeholder="https://res.cloudinary.com/... or ../../images/treks/..."
                        value={activeSlot.src}
                        onChange={(e) => updateGallerySlot(activeGallerySlot, { src: e.target.value })}
                      />
                    </div>
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor="slot-alt">Image Alt Text</label>
                      <input
                        id="slot-alt"
                        placeholder="Majestic snow-capped peaks surrounding Kyanjin Gompa"
                        value={activeSlot.alt}
                        onChange={(e) => updateGallerySlot(activeGallerySlot, { alt: e.target.value })}
                      />
                    </div>
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor="st-badge-t">Overlay Badge Title (Tile #1)</label>
                      <input id="st-badge-t" value={badgeTitle} onChange={(e) => setBadgeTitle(e.target.value)} />
                    </div>
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor="st-badge-s">Overlay Badge Subtitle (Tile #1)</label>
                      <input id="st-badge-s" value={badgeSubtitle} onChange={(e) => setBadgeSubtitle(e.target.value)} />
                    </div>
                  </div>

                  {galleryUrls.length > 5 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                      {galleryUrls.slice(5).map((_, extraIdx) => {
                        const realIdx = extraIdx + 5;
                        return (
                          <button
                            key={realIdx}
                            type="button"
                            className={`btn btn-sm ${activeGallerySlot === realIdx ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setActiveGallerySlot(realIdx)}
                          >
                            Extra Photo #{realIdx + 1}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {showMediaPicker && (
                    <InlineMediaPicker
                      selectedUrl={activeSlot.src}
                      initialItems={imageMediaItems}
                      targetLabel={`Gallery Slot #${activeGallerySlot + 1}`}
                      defaultUploadFolder={defaultUploadFolder}
                      onUploaded={onMediaUploaded}
                      onSelect={(m) => {
                        updateGallerySlot(activeGallerySlot, {
                          src: m.secureUrl,
                          alt: m.altText || m.title || activeSlot.alt,
                        });
                        setShowMediaPicker(false);
                      }}
                    />
                  )}
                </div>
              </section>
            );
          })()}

          {/* SECTION 2: KEY TRIP FACTS GRID */}
          {show('facts') && (() => {
            const selectedRegionName = regions.find((r) => r.id === regionId)?.name || '';
            const formattedAlt = maxAltitudeM && !Number.isNaN(Number(maxAltitudeM))
              ? `${Number(maxAltitudeM).toLocaleString('en-US')} m`
              : '';
            const factCards = [
              {
                id: 'st-days',
                label: 'Duration *',
                type: 'number' as const,
                required: true,
                min: 1,
                max: 90,
                value: durationDays,
                onChange: setDurationDays,
                unit: Number(durationDays) === 1 ? 'day' : 'days',
                placeholder: '11',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                  </svg>
                ),
              },
              {
                id: 'st-diff',
                label: 'Difficulty',
                type: 'select' as const,
                value: difficulty,
                onChange: setDifficulty,
                options: [
                  { value: 'EASY', label: 'Easy' },
                  { value: 'MODERATE', label: 'Moderate' },
                  { value: 'CHALLENGING', label: 'Challenging' },
                  { value: 'STRENUOUS', label: 'Strenuous' },
                  { value: 'EXPEDITION', label: 'Expedition' },
                ],
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                ),
              },
              {
                id: 'st-alt',
                label: 'Max Altitude',
                type: 'number' as const,
                value: maxAltitudeM,
                onChange: setMaxAltitudeM,
                unit: formattedAlt ? `m (${formattedAlt})` : 'm',
                placeholder: '4984',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 22L12 2l8 20H4z" /><path d="M9 22l3-7 3 7H9z" fill="#008060" />
                  </svg>
                ),
              },
              {
                id: 'st-dest-lbl',
                label: 'Destination',
                type: 'text' as const,
                value: destLabel,
                onChange: setDestLabel,
                placeholder: 'Nepal',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                  </svg>
                ),
              },
              {
                id: 'st-act-lbl',
                label: 'Activity',
                type: 'text' as const,
                value: activityLabel,
                onChange: setActivityLabel,
                placeholder: 'Trekking',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                  </svg>
                ),
              },
              {
                id: 'st-acc',
                label: 'Accommodation',
                type: 'text' as const,
                value: accommodation,
                onChange: setAccommodation,
                placeholder: 'Hotels & Mountain Teahouses',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                ),
              },
              {
                id: 'st-trans',
                label: 'Transport',
                type: 'text' as const,
                value: transportation,
                onChange: setTransportation,
                placeholder: 'Private 4WD / Tourist Bus',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 16V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM3 10h18M7 15h.01M11 15h.01" />
                  </svg>
                ),
              },
              {
                id: 'st-meals',
                label: 'Meals',
                type: 'text' as const,
                value: meals,
                onChange: setMeals,
                placeholder: 'B.D.L.',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3" />
                  </svg>
                ),
              },
              {
                id: 'st-season',
                label: 'Season',
                type: 'text' as const,
                value: bestSeason,
                onChange: setBestSeason,
                placeholder: 'Autumn (Sep–Nov) & Spring (Mar–May)',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                ),
              },
              {
                id: 'st-start',
                label: isTour ? 'Tour Starts' : 'Trek Starts',
                type: 'text' as const,
                value: startPoint,
                onChange: setStartPoint,
                placeholder: isTour ? 'Kathmandu' : 'Syabrubesi (1,450 m)',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1" /><polygon points="12 7 17 12 12 17 12 7" />
                  </svg>
                ),
              },
              {
                id: 'st-end',
                label: isTour ? 'Tour End At' : 'Trek End At',
                type: 'text' as const,
                value: endPoint,
                onChange: setEndPoint,
                placeholder: isTour ? 'Kathmandu' : 'Syabrubesi (1,450 m)',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" />
                  </svg>
                ),
              },
              {
                id: 'st-trek-region',
                label: isTour ? 'Tour Region' : 'Trek Region',
                type: 'text' as const,
                value: trekRegion,
                onChange: setTrekRegion,
                placeholder: selectedRegionName || (isTour ? 'Kathmandu & Pokhara Valleys' : 'Langtang National Park'),
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                ),
              },
              {
                id: 'st-pstart',
                label: 'Package Start Point',
                type: 'text' as const,
                value: pkgStartPoint,
                onChange: setPkgStartPoint,
                placeholder: 'Kathmandu',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
                  </svg>
                ),
              },
              {
                id: 'st-pend',
                label: 'Package End Point',
                type: 'text' as const,
                value: pkgEndPoint,
                onChange: setPkgEndPoint,
                placeholder: 'Kathmandu',
                icon: (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
                  </svg>
                ),
              },
            ];

            return (
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">2. Key Trip Facts Grid (14 Fact Cards)</h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Visual 1-to-1 editor mirroring the Key Trip Facts icon card grid below the gallery on <code>/treks/langtang-valley-trek/</code>. Click any fact value to edit inline.
                    </p>
                  </div>
                </div>

                {/* Live Key Trip Facts Card mirroring /treks/langtang-valley-trek/ */}
                <div className="trek-facts-canvas">
                  <div className="trek-facts-canvas-head">
                    <div className="trek-facts-canvas-title" style={{ flex: 1, minWidth: 220 }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <line x1="9" y1="9" x2="15" y2="9" />
                        <line x1="9" y1="13" x2="15" y2="13" />
                        <line x1="9" y1="17" x2="15" y2="17" />
                      </svg>
                      <input
                        id="st-facts-heading"
                        aria-label="Key Trip Facts Section Heading (H2)"
                        className="trek-inline-h2-input"
                        maxLength={220}
                        value={tripFactsHeading}
                        onChange={(e) => setTripFactsHeading(e.target.value)}
                        placeholder="Key Trip Facts"
                      />
                    </div>
                    <span className="trek-facts-canvas-pill">14 Live Fact Cards · Auto-Responsive Grid</span>
                  </div>

                  <div className="trek-facts-editor-grid">
                    {factCards.map((card) => (
                      <div key={card.id} className="trek-fact-editor-card">
                        <div className="trek-fact-icon-circle" aria-hidden="true">
                          {card.icon}
                        </div>
                        <div className="trek-fact-body">
                          <label htmlFor={card.id} className="trek-fact-label">
                            <span>{card.label}</span>
                          </label>
                          <div className="trek-fact-input-row">
                            {card.type === 'select' ? (
                              <select
                                id={card.id}
                                className="trek-fact-select"
                                value={card.value}
                                onChange={(e) => card.onChange(e.target.value)}
                              >
                                {card.options.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <>
                                <input
                                  id={card.id}
                                  type={card.type}
                                  min={card.min}
                                  max={card.max}
                                  required={card.required}
                                  className="trek-fact-input"
                                  value={card.value}
                                  placeholder={card.placeholder}
                                  onChange={(e) => card.onChange(e.target.value)}
                                />
                                {card.unit && <span className="trek-fact-unit">{card.unit}</span>}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Additional core package field not in the 14-card live grid */}
                <div className="trek-facts-meta-bar">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label htmlFor="st-group">Group Size (Package Metadata)</label>
                    <input
                      id="st-group"
                      value={groupSize}
                      onChange={(e) => setGroupSize(e.target.value)}
                      placeholder="1–16 persons"
                    />
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)', lineHeight: 1.5 }}>
                    <strong>Note:</strong> The live 14-card grid on <code>/treks/langtang-valley-trek/</code> displays <strong>Trek Region</strong> in card #12. <strong>Group Size</strong> is preserved here on the package record for listings, search filters, and booking context.
                  </div>
                </div>
              </section>
            );
          })()}

          {/* SECTION 3: SIDEBAR PRICING & GROUP DISCOUNT TIERS */}
          {show('sidebar') && (() => {
            const bulletLines = toLines(sidebarBulletsText);
            const moveTier = (idx: number, delta: -1 | 1) => {
              const target = idx + delta;
              if (target < 0 || target >= discountTiers.length) return;
              const next = [...discountTiers];
              const [moved] = next.splice(idx, 1);
              next.splice(target, 0, moved);
              setDiscountTiers(next);
            };

            return (
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">3. Sticky Sidebar Booking Card &amp; Group Discount Tiers</h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Mirrors the sticky right-column booking card on <code>/treks/langtang-valley-trek/</code>: copper ribbon badge, base price, expandable group discount table, Book Now / Enquiry CTAs, emerald sparkle bullets, and instant WhatsApp help.
                    </p>
                  </div>
                </div>

                <div className="trek-sidebar-studio-grid">
                  {/* Left Column: Structured Card Content Editors */}
                  <div className="trek-sidebar-editor-stack">
                    {/* Panel A: Pricing, Ribbon & Instant Help */}
                    <div className="trek-sidebar-panel">
                      <div className="trek-sidebar-panel-head">
                        <h3 className="trek-sidebar-panel-title">Pricing Header, Ribbon &amp; Instant Help</h3>
                      </div>
                      <div className="trek-sidebar-form-grid">
                        <div className="form-field">
                          <label htmlFor="st-price">Base “FROM” Price *</label>
                          <input
                            id="st-price"
                            required
                            value={priceAmount}
                            onChange={(e) => setPriceAmount(e.target.value)}
                            placeholder="590.00"
                          />
                        </div>
                        <div className="form-field">
                          <label htmlFor="st-curr">Currency (ISO)</label>
                          <input
                            id="st-curr"
                            maxLength={3}
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                            placeholder="USD"
                          />
                        </div>
                        <div className="form-field">
                          <label htmlFor="st-ribbon">Top-Right Ribbon Badge</label>
                          <input
                            id="st-ribbon"
                            value={ribbonText}
                            onChange={(e) => setRibbonText(e.target.value)}
                            placeholder="BEST SELLER"
                          />
                        </div>
                        <div className="form-field">
                          <label htmlFor="st-durlbl">Duration Link Label</label>
                          <input
                            id="st-durlbl"
                            value={durationLabel}
                            onChange={(e) => setDurationLabel(e.target.value)}
                            placeholder={`${durationDays} days trip`}
                          />
                        </div>
                        <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                          <label htmlFor="st-wa">Instant Help Call / WhatsApp Number</label>
                          <input
                            id="st-wa"
                            value={whatsappNumber}
                            onChange={(e) => setWhatsappNumber(e.target.value)}
                            placeholder="+9779849009919"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Panel B: Expandable Group Discount Tiers */}
                    <div className="trek-sidebar-panel">
                      <div className="trek-sidebar-panel-head">
                        <h3 className="trek-sidebar-panel-title">
                          Group Discount Tiers
                          <span className="trek-facts-canvas-pill">{discountTiers.length} {discountTiers.length === 1 ? 'tier' : 'tiers'}</span>
                        </h3>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setDiscountTiers([...discountTiers, { label: '', priceText: '', isBest: false }])}
                        >
                          + Add Tier
                        </button>
                      </div>

                      {discountTiers.length > 0 ? (
                        <>
                          <div className="trek-tier-head-row" aria-hidden="true">
                            <span>Group Size</span>
                            <span>Per-Person Price</span>
                            <span>Highlight</span>
                            <span style={{ textAlign: 'right' }}>Order / Del</span>
                          </div>
                          {discountTiers.map((tier, idx) => (
                            <div key={idx} className={`trek-tier-row ${tier.isBest ? 'is-best' : ''}`}>
                              <input
                                className="trek-tier-input"
                                aria-label={`Tier ${idx + 1} group size`}
                                placeholder="e.g. 2 – 4 Persons"
                                value={tier.label}
                                onChange={(e) =>
                                  setDiscountTiers(discountTiers.map((t, i) => (i === idx ? { ...t, label: e.target.value } : t)))
                                }
                              />
                              <input
                                className="trek-tier-input"
                                aria-label={`Tier ${idx + 1} price text`}
                                placeholder="e.g. $880 / person"
                                value={tier.priceText}
                                onChange={(e) =>
                                  setDiscountTiers(discountTiers.map((t, i) => (i === idx ? { ...t, priceText: e.target.value } : t)))
                                }
                              />
                              <label className="trek-tier-best-pill">
                                <input
                                  type="checkbox"
                                  checked={Boolean(tier.isBest)}
                                  onChange={(e) =>
                                    setDiscountTiers(discountTiers.map((t, i) => (i === idx ? { ...t, isBest: e.target.checked } : t)))
                                  }
                                />
                                Best Deal
                              </label>
                              <div className="trek-tier-actions">
                                <button
                                  type="button"
                                  className="trek-tier-icon-btn"
                                  aria-label={`Move tier ${idx + 1} up`}
                                  disabled={idx === 0}
                                  onClick={() => moveTier(idx, -1)}
                                  title="Move up"
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  className="trek-tier-icon-btn"
                                  aria-label={`Move tier ${idx + 1} down`}
                                  disabled={idx === discountTiers.length - 1}
                                  onClick={() => moveTier(idx, 1)}
                                  title="Move down"
                                >
                                  ↓
                                </button>
                                <button
                                  type="button"
                                  className="trek-tier-icon-btn danger"
                                  aria-label={`Remove tier ${idx + 1}`}
                                  onClick={() => setDiscountTiers(discountTiers.filter((_, i) => i !== idx))}
                                  title="Remove tier"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          ))}
                        </>
                      ) : (
                        <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)', padding: '12px', background: '#ffffff', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
                          No group discount tiers added yet. Click <strong>+ Add Tier</strong> to populate the expandable <em>WE OFFER GROUP DISCOUNT</em> table.
                        </div>
                      )}
                    </div>

                    {/* Panel C: Emerald Sparkle Bullets */}
                    <div className="trek-sidebar-panel">
                      <div className="trek-sidebar-panel-head">
                        <h3 className="trek-sidebar-panel-title">
                          Booking Card Emerald Sparkle Bullets
                          <span className="trek-facts-canvas-pill">{bulletLines.length} bullets</span>
                        </h3>
                      </div>
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label htmlFor="st-bullets">1 trust bullet per line (5 shown on /treks/langtang-valley-trek/)</label>
                        <textarea
                          id="st-bullets"
                          rows={5}
                          value={sidebarBulletsText}
                          onChange={(e) => setSidebarBulletsText(e.target.value)}
                          placeholder={'Trek Leading by well trained Team\nHassle-Free & Instant Booking\n100% Customers Satisfaction'}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Sticky Live Frontend Booking Card Preview */}
                  <div className="trek-sidebar-preview-sticky">
                    <div className="trek-sidebar-preview-meta">
                      <span className="trek-sidebar-preview-label">Sticky Card · Live Preview</span>
                      <span className="trek-sidebar-preview-pill">1:1 Frontend Match</span>
                    </div>

                    <div className="trek-studio-booking-preview">
                      {ribbonText.trim() && <div className="trek-studio-ribbon">{ribbonText}</div>}

                      <span className="trek-preview-from-label">FROM</span>
                      <div className="trek-preview-price-row">
                        <span className="trek-preview-price-amount">
                          {currency === 'USD' ? '$' : `${currency} `}
                          {formatBookingPrice(priceAmount)}
                        </span>
                        <span className="trek-preview-price-unit">/ person</span>
                        <span className="trek-preview-duration-link">
                          {durationLabel.trim() || `${durationDays} days trip`}
                        </span>
                      </div>

                      {/* Expandable Group Discount Accordion */}
                      <button
                        type="button"
                        className="trek-preview-discount-toggle"
                        aria-expanded={previewDiscountsOpen}
                        onClick={() => setPreviewDiscountsOpen((v) => !v)}
                        title="Click to preview expand/collapse animation"
                      >
                        <span className="trek-preview-discount-title">WE OFFER GROUP DISCOUNT</span>
                        <span className={`trek-preview-discount-arrow ${previewDiscountsOpen ? 'open' : ''}`} aria-hidden="true">
                          ▼
                        </span>
                      </button>

                      {previewDiscountsOpen && (
                        <div className="trek-preview-discount-table">
                          {discountTiers.length > 0 ? (
                            discountTiers.map((t, idx) => (
                              <div key={idx} className="trek-preview-discount-row">
                                <span style={{ color: '#64748b' }}>{t.label || 'Group tier'}</span>
                                <strong style={{ color: t.isBest ? '#047857' : '#0f172a', textAlign: 'right' }}>
                                  {t.priceText || '—'}
                                </strong>
                              </div>
                            ))
                          ) : (
                            <div style={{ color: '#64748b', textAlign: 'center', padding: '4px 0' }}>
                              Add tiers on the left to preview pricing
                            </div>
                          )}
                        </div>
                      )}

                      {/* Action Buttons (Visual Frontend Match) */}
                      <button type="button" className="trek-preview-btn-primary" tabIndex={-1} aria-hidden="true">
                        Book Now
                      </button>
                      <button type="button" className="trek-preview-btn-secondary" tabIndex={-1} aria-hidden="true">
                        Make an Enquiry
                      </button>

                      {/* Emerald 4-Point Sparkle Bullets */}
                      {bulletLines.length > 0 && (
                        <ul className="trek-preview-bullets">
                          {bulletLines.map((b, i) => (
                            <li key={i} className="trek-preview-bullet-item">
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="#008060" style={{ flexShrink: 0 }} aria-hidden="true">
                                <path d="M12 2l2.4 7.2L21.6 12l-7.2 2.4L12 21.6l-2.4-7.2L2.4 12l7.2-2.4z" />
                              </svg>
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Bottom Instant Help Footer */}
                      <div className="trek-preview-help-footer">
                        <div>
                          <span className="trek-preview-help-kicker">INSTANT HELP</span>
                          <strong className="trek-preview-help-title">Call or WhatsApp</strong>
                          <span className="trek-preview-help-number">{whatsappNumber.trim() || 'No number configured'}</span>
                        </div>
                        <div className="trek-preview-help-actions" aria-hidden="true">
                          <span className="trek-preview-circle-call" title={`Call ${whatsappNumber}`}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                            </svg>
                          </span>
                          <span className="trek-preview-circle-wa" title={`WhatsApp ${whatsappNumber}`}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984 0 1.76.459 3.474 1.333 4.988l-1.417 5.176 5.297-1.389c1.458.796 3.103 1.215 4.773 1.216h.004c5.505 0 9.988-4.478 9.989-9.985 0-2.669-1.039-5.176-2.926-7.063a9.923 9.923 0 0 0-7.063-2.927zm0 1.666c4.587 0 8.324 3.737 8.324 8.324 0 2.224-.866 4.314-2.441 5.889a8.272 8.272 0 0 1-5.888 2.438h-.003c-1.493 0-2.955-.399-4.232-1.156l-.304-.18-3.14.823.837-3.058-.198-.315a8.283 8.283 0 0 1-1.272-4.444c.001-4.587 3.739-8.324 8.326-8.324zm-3.626 4.321c-.227 0-.594.085-.905.424-.311.339-1.187 1.159-1.187 2.825 0 1.666 1.216 3.277 1.385 3.503.17.226 2.392 3.652 5.795 5.122.81.35 1.442.559 1.936.716.814.258 1.554.222 2.139.135.652-.097 2.007-.82 2.29-1.611.283-.791.283-1.469.198-1.611-.085-.141-.311-.226-.65-.396s-2.007-.99-2.318-1.103c-.311-.113-.538-.17-.764.17s-.877 1.103-1.075 1.329c-.198.226-.396.254-.735.085-.339-.17-1.433-.528-2.73-1.685-1.01-.901-1.691-2.013-1.89-2.352-.198-.339-.021-.522.148-.691.153-.153.339-.396.509-.594.17-.198.226-.339.339-.565.113-.226.057-.424-.028-.594-.085-.17-.764-1.838-1.047-2.516-.275-.661-.555-.572-.764-.582-.198-.01-.424-.012-.651-.012z" />
                            </svg>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* SECTION 4: OVERVIEW, WHATSAPP CTA, HIGHLIGHTS & WHY BOOK */}
          {show('overview') && (() => {
            const overviewParagraphs = fullDescription
              .split(/\r?\n\s*\r?\n/)
              .map((p) => p.trim())
              .filter(Boolean);
            const activeHighlights = highlightCards.filter((c) => c.title.trim() || c.body.trim());
            const glanceItems = activeHighlights.slice(0, 6);

            const moveHighlight = (idx: number, delta: -1 | 1) => {
              const target = idx + delta;
              if (target < 0 || target >= highlightCards.length) return;
              const next = [...highlightCards];
              [next[idx], next[target]] = [next[target], next[idx]];
              setHighlightCards(next);
            };

            const moveWhyBook = (idx: number, delta: -1 | 1) => {
              const target = idx + delta;
              if (target < 0 || target >= whyBookCards.length) return;
              const next = [...whyBookCards];
              [next[idx], next[target]] = [next[target], next[idx]];
              setWhyBookCards(next);
            };

            const toggleBulkHighlights = () => {
              if (!highlightsBulkMode) {
                setHighlightsBulkDraft(highlightCards.map(serializeHighlightCard).filter(Boolean).join('\n'));
                setHighlightsBulkMode(true);
              } else {
                setHighlightCards(toLines(highlightsBulkDraft).map(parseHighlightLine));
                setHighlightsBulkMode(false);
              }
            };

            return (
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">
                      4. {isTour ? 'Tour Overview' : 'Trek Overview'}, Highlights &amp; Why Book Cards
                    </h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Visual 1-to-1 editor mirroring <code>#section-overview</code> on <code>{isTour ? '/tour/kathmandu-cultural-heritage-tour/' : '/treks/langtang-valley-trek/'}</code>: narrative paragraphs, Ask Experts WhatsApp card, 2-column Highlights grid, auto-synced At-a-Glance box, and Why Book With Us cards.
                    </p>
                  </div>
                </div>

                <div className="trek-overview-canvas">
                  {/* A. Overview Narrative */}
                  <div className="trek-overview-title-row">
                    <input
                      id="st-overview-heading"
                      aria-label="Overview Section Heading (H2)"
                      className="trek-inline-h2-input trek-overview-h2-input"
                      maxLength={220}
                      value={overviewHeading}
                      onChange={(e) => setOverviewHeading(e.target.value)}
                      placeholder={isTour ? 'Tour Overview' : 'Trek Overview'}
                    />
                    <span className="trek-overview-title-rule" aria-hidden="true" />
                    <span className="trek-overview-meta-pill">
                      {overviewParagraphs.length} {overviewParagraphs.length === 1 ? 'paragraph' : 'paragraphs'} · {fullDescription.length} chars
                    </span>
                  </div>
                  <textarea
                    id="st-full"
                    className="trek-overview-textarea"
                    required
                    minLength={20}
                    rows={6}
                    value={fullDescription}
                    onChange={(e) => setFullDescription(e.target.value)}
                    placeholder={
                      isTour
                        ? 'Write the full tour overview narrative. Separate paragraphs with a blank line (press Enter twice)...'
                        : 'Write the full trek overview narrative. Separate paragraphs with a blank line (press Enter twice)...'
                    }
                  />
                  <div className="trek-overview-hint">
                    Separate paragraphs with a blank line. Each paragraph renders as a full-width editorial block above the WhatsApp CTA card.
                  </div>

                  {/* B. Ask Experts WhatsApp CTA Banner Card */}
                  <div className="trek-expert-cta-editor">
                    <div className="trek-expert-cta-left">
                      <div className="trek-expert-cta-badge" aria-hidden="true">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00a8b5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                          <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                      </div>
                      <div className="trek-expert-cta-fields">
                        <input
                          id="st-cta-t"
                          aria-label="CTA Heading"
                          className="trek-expert-inline-title"
                          value={expertCtaTitle}
                          onChange={(e) => setExpertCtaTitle(e.target.value)}
                          placeholder="Want to know more about this trek?"
                        />
                        <input
                          id="st-cta-s"
                          aria-label="CTA Subtitle"
                          className="trek-expert-inline-sub"
                          value={expertCtaSubtitle}
                          onChange={(e) => setExpertCtaSubtitle(e.target.value)}
                          placeholder="Chat with us — real trekking experts, not bots."
                        />
                        <div className="trek-expert-status-row">
                          <span className="trek-expert-status-dot" aria-hidden="true" />
                          <input
                            id="st-cta-st"
                            aria-label="Reply Status Pill"
                            className="trek-expert-inline-status"
                            value={expertCtaStatus}
                            onChange={(e) => setExpertCtaStatus(e.target.value)}
                            placeholder="Replies within 6–7 hours"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="trek-expert-cta-right">
                      <div className="trek-expert-whatsapp-pill">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                        </svg>
                        <span>WhatsApp us</span>
                      </div>
                      <span className="trek-expert-wa-meta">
                        Links to {whatsappNumber || '+9779849009919'}
                      </span>
                    </div>
                  </div>

                  {/* C. Trek Highlights Section + Auto-Synced At-a-Glance Box */}
                  <div className="trek-overview-subblock">
                    <div className="trek-overview-accent-head">
                      <div className="trek-overview-accent-title-wrap">
                        <input
                          id="st-highlights-title"
                          aria-label="Highlights Section Heading (H2)"
                          className="trek-whybook-heading-input"
                          maxLength={220}
                          value={highlightsTitle}
                          onChange={(e) => setHighlightsTitle(e.target.value)}
                          placeholder={title.trim() ? `${title.trim()} Highlights` : 'Trek Highlights'}
                        />
                        <div className="trek-overview-accent-sub">
                          2-column highlight cards mirroring <code>.ebc-highlights-grid</code>. The first 6 cards also populate the “At a glance” box below.
                        </div>
                      </div>
                      <div className="cms-actions-row">
                        <span className="trek-overview-meta-pill">{activeHighlights.length} Cards</span>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={toggleBulkHighlights}>
                          {highlightsBulkMode ? 'Card Grid Mode' : 'Bulk Edit (1/line)'}
                        </button>
                        {!highlightsBulkMode && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setHighlightCards([...highlightCards, { title: '', body: '' }])}
                          >
                            + Add Highlight Card
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="form-field" style={{ marginTop: 12, marginBottom: 14 }}>
                      <label htmlFor="st-hlintro">Highlights Section Intro Paragraph</label>
                      <RichTextarea
                        id="st-hlintro"
                        rows={2}
                        value={highlightsIntro}
                        onChange={(e) => setHighlightsIntro(e.target.value)}
                        placeholder="These aren’t promises pulled from a brochure — they’re the defining moments our trekkers keep mentioning..."
                      />
                    </div>

                    {highlightsBulkMode ? (
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label htmlFor="st-hl">Bulk Highlights (1 highlight per line; use “Title: Description” or “Title. Description”)</label>
                        <textarea
                          id="st-hl"
                          rows={10}
                          value={highlightsBulkDraft}
                          onChange={(e) => {
                            const val = e.target.value;
                            setHighlightsBulkDraft(val);
                            setHighlightCards(toLines(val).map(parseHighlightLine));
                          }}
                          placeholder="Syabrubesi Road Gateway (1,420 m). The traditional overland trailhead..."
                        />
                      </div>
                    ) : highlightCards.length === 0 ? (
                      <div className="trek-overview-empty">
                        No highlight cards yet. Click <strong>+ Add Highlight Card</strong> to add structured cards matching the live 2-column grid.
                      </div>
                    ) : (
                      <div className="trek-highlights-editor-grid">
                        {highlightCards.map((card, idx) => {
                          const serializedLen = serializeHighlightCard(card).length;
                          return (
                            <div key={idx} className="trek-highlight-editor-card">
                              <div className="trek-highlight-editor-top">
                                <div className="trek-highlight-editor-icon" aria-hidden="true">
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <polyline points="16 10 11 15 8 12" />
                                  </svg>
                                </div>
                                <input
                                  aria-label={`Highlight ${idx + 1} title`}
                                  className="trek-highlight-title-input"
                                  value={card.title}
                                  placeholder="Highlight title (e.g. Syabrubesi Road Gateway (1,420 m).)"
                                  onChange={(e) =>
                                    setHighlightCards(
                                      highlightCards.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c))
                                    )
                                  }
                                />
                              </div>

                              <RichTextarea
                                aria-label={`Highlight ${idx + 1} description`}
                                className="trek-highlight-body-input"
                                rows={3}
                                value={card.body}
                                placeholder="Describe this highlight in 1–2 sentences…"
                                onChange={(e) =>
                                  setHighlightCards(
                                    highlightCards.map((c, i) => (i === idx ? { ...c, body: e.target.value } : c))
                                  )
                                }
                              />

                              <div className="trek-highlight-card-foot">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span className={`trek-card-index-pill ${idx < 6 ? 'is-glance' : ''}`}>
                                    #{idx + 1}{idx < 6 ? ' · At a Glance' : ''}
                                  </span>
                                  {serializedLen > 420 && (
                                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: serializedLen >= 500 ? 'var(--nht-danger)' : '#b45309' }}>
                                      {serializedLen}/500
                                    </span>
                                  )}
                                </div>
                                <div className="cms-actions-row">
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    disabled={idx === 0}
                                    title="Move up"
                                    onClick={() => moveHighlight(idx, -1)}
                                  >
                                    ↑
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    disabled={idx === highlightCards.length - 1}
                                    title="Move down"
                                    onClick={() => moveHighlight(idx, 1)}
                                  >
                                    ↓
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    style={{ color: 'var(--nht-danger)' }}
                                    title="Remove highlight"
                                    onClick={() => setHighlightCards(highlightCards.filter((_, i) => i !== idx))}
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Live "At a glance" Preview Box mirroring .ebc-glance-box */}
                    <div className="trek-glance-preview-box">
                      <div className="trek-glance-preview-head">
                        <div className="trek-glance-preview-icon" aria-hidden="true">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 11l3 3L22 4" />
                            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                          </svg>
                        </div>
                        <div style={{ flex: 1 }}>
                          <h4 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700, color: 'var(--nht-navy)' }}>
                            At a glance: the highlights you will experience
                          </h4>
                        </div>
                        <span className="trek-overview-meta-pill">Auto-synced from Cards #1–#6</span>
                      </div>

                      {glanceItems.length === 0 ? (
                        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--nht-muted)' }}>
                          Add highlight cards above — the first 6 automatically populate this At-a-Glance summary box.
                        </p>
                      ) : (
                        <div className="trek-glance-preview-grid">
                          {glanceItems.map((item, idx) => (
                            <div key={idx} className="trek-glance-preview-item">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="16 10 11 15 8 12" />
                              </svg>
                              <div>
                                {item.title.trim() && <strong>{item.title.trim()}{item.body.trim() ? ': ' : ''}</strong>}
                                <span>{item.body.trim()}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* D. Why Book With Us Section */}
                  <div className="trek-overview-subblock">
                    <div className="trek-overview-accent-head">
                      <div className="trek-overview-accent-title-wrap">
                        <input
                          id="st-why-t"
                          aria-label="Why Book Section Heading"
                          className="trek-whybook-heading-input"
                          value={whyBookTitle}
                          onChange={(e) => setWhyBookTitle(e.target.value)}
                          placeholder={
                            title.trim()
                              ? `Why Book the ${title.trim()} with Namaste Hiking Trek?`
                              : 'Why Book With Namaste Hiking Trek?'
                          }
                        />
                      </div>
                      <div className="cms-actions-row">
                        <span className="trek-overview-meta-pill">{whyBookCards.length}/12 Cards</span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={whyBookCards.length >= 12}
                          onClick={() => setWhyBookCards([...whyBookCards, { title: '', description: '' }])}
                        >
                          + Add Reason Card
                        </button>
                      </div>
                    </div>

                    <div className="form-field" style={{ marginTop: 12, marginBottom: 14 }}>
                      <label htmlFor="st-why-i">Why Book Intro Paragraph</label>
                      <RichTextarea
                        id="st-why-i"
                        rows={2}
                        value={whyBookIntro}
                        onChange={(e) => setWhyBookIntro(e.target.value)}
                        placeholder="Most agencies can arrange transport to the trailhead. The real difference lies in certified altitude leadership, local lodge relationships, and responsive safety protocols..."
                      />
                    </div>

                    {whyBookCards.length === 0 ? (
                      <div className="trek-overview-empty">
                        No “Why Book” reason cards added yet. Click <strong>+ Add Reason Card</strong> to build the 2-column trust grid.
                      </div>
                    ) : (
                      <div className="trek-whybook-editor-grid">
                        {whyBookCards.map((card, idx) => (
                          <div key={idx} className="trek-whybook-editor-card">
                            <div className="trek-whybook-icon-box" aria-hidden="true">
                              {renderWhyBookIcon(idx)}
                            </div>
                            <div className="trek-whybook-content">
                              <div className="trek-whybook-card-bar">
                                <span className="trek-card-index-pill">Reason #{idx + 1}</span>
                                <div className="cms-actions-row">
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    disabled={idx === 0}
                                    title="Move up"
                                    onClick={() => moveWhyBook(idx, -1)}
                                  >
                                    ↑
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    disabled={idx === whyBookCards.length - 1}
                                    title="Move down"
                                    onClick={() => moveWhyBook(idx, 1)}
                                  >
                                    ↓
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    style={{ color: 'var(--nht-danger)' }}
                                    title="Remove card"
                                    onClick={() => setWhyBookCards(whyBookCards.filter((_, i) => i !== idx))}
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>

                              <input
                                aria-label={`Reason card ${idx + 1} title`}
                                className="trek-highlight-title-input"
                                placeholder="Card Title (e.g. 100% Guaranteed Departures)"
                                value={card.title}
                                onChange={(e) =>
                                  setWhyBookCards(
                                    whyBookCards.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c))
                                  )
                                }
                              />
                              <RichTextarea
                                aria-label={`Reason card ${idx + 1} description`}
                                className="trek-highlight-body-input"
                                rows={3}
                                placeholder="Card description…"
                                value={card.description}
                                onChange={(e) =>
                                  setWhyBookCards(
                                    whyBookCards.map((c, i) => (i === idx ? { ...c, description: e.target.value } : c))
                                  )
                                }
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            );
          })()}

          {/* SECTION 5: DAY-BY-DAY ITINERARY */}
          {show('itinerary') && (() => {
            const allDaysOpen = itineraries.length > 0 && itineraries.every((_, idx) => Boolean(expandedDays[idx]));
            const peakAlt = itineraries.reduce<number | null>((max, d) => {
              if (d.maxAltitudeM === null || d.maxAltitudeM === undefined || Number.isNaN(Number(d.maxAltitudeM))) return max;
              return max === null ? Number(d.maxAltitudeM) : Math.max(max, Number(d.maxAltitudeM));
            }, null);
            const daysWithPhotosCount = itineraries.filter((d) => (d.photos || []).some((p) => p.src.trim())).length;

            return (
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">5. Day-by-Day Itinerary ({itineraries.length} Days)</h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Visual 1-to-1 timeline accordion mirroring <code>#section-itinerary</code> on{' '}
                      <code>{isTour ? '/tour/kathmandu-cultural-heritage-tour/' : '/treks/langtang-valley-trek/'}</code>: collapsible day cards, auto m/ft subtitles, {isTour ? 'daily metrics' : 'trail metrics'}, emerald Meals &amp; Overnight meta box, multi-paragraph narrative, and 4-column day photo strip.
                    </p>
                  </div>
                  <div className="cms-actions-row">
                    {itineraries.length > 0 && (
                      <>
                        <button type="button" className="trek-itin-bulk-btn" onClick={toggleAllItineraryDays}>
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            style={{ transform: allDaysOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                          <span>{allDaysOpen ? 'Collapse All' : 'Expand All'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={renumberDaysSequentially}
                          title="Reset Day # values to 1, 2, 3…"
                        >
                          Renumber 1–{itineraries.length}
                        </button>
                      </>
                    )}
                    <button type="button" className="btn btn-primary btn-sm" onClick={addItineraryDay}>
                      + Add Itinerary Day
                    </button>
                  </div>
                </div>

                {/* Section Header, Intro & Live Stats matching #section-itinerary top */}
                <div className="trek-itin-intro-panel">
                  <div className="trek-itin-intro-top">
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor="st-itin-heading">Section Heading</label>
                      <input
                        id="st-itin-heading"
                        value={itineraryHeading}
                        onChange={(e) => setItineraryHeading(e.target.value)}
                        placeholder={`${title.trim() || (isTour ? 'Tour' : 'Trek')} Itinerary: Day by Day Details`}
                      />
                    </div>
                    <div className="trek-itin-stats-row">
                      <span className="trek-itin-stat-pill">
                        <strong>{itineraries.length}</strong> / {durationDays || '—'} days
                      </span>
                      {peakAlt !== null && (
                        <span className="trek-itin-stat-pill is-emerald">
                          Peak: <strong>{formatAltitudePair(peakAlt)}</strong>
                        </span>
                      )}
                      <span className="trek-itin-stat-pill">
                        Photos: <strong>{daysWithPhotosCount}/{itineraries.length}</strong> days
                      </span>
                    </div>
                  </div>
                  <div className="form-field" style={{ marginBottom: 0, marginTop: 12 }}>
                    <label htmlFor="st-itin-intro">Itinerary Summary Intro Paragraph</label>
                    <RichTextarea
                      id="st-itin-intro"
                      rows={2}
                      value={itineraryIntro}
                      onChange={(e) => setItineraryIntro(e.target.value)}
                      placeholder={
                        isTour
                          ? 'e.g. Our thoughtfully paced 5-day cultural journey links Kathmandu’s UNESCO monuments with Lumbini’s sacred birthplace of Lord Buddha.'
                          : 'e.g. Our well-paced 11-day itinerary balances cultural warm-up in Kathmandu, gradual altitude gain along the Langtang Khola, and acclimatization nights before summit day.'
                      }
                    />
                  </div>
                </div>

                {itineraries.length === 0 ? (
                  <div className="trek-itin-empty">
                    <div style={{ fontWeight: 700, color: 'var(--nht-navy)', marginBottom: 4 }}>
                      No itinerary days added yet
                    </div>
                    <p style={{ margin: '0 0 12px', color: 'var(--nht-muted)', fontSize: '0.84rem' }}>
                      Build the vertical timeline of accordion day cards matching <code>#section-itinerary</code>.
                    </p>
                    <button type="button" className="btn btn-primary btn-sm" onClick={addItineraryDay}>
                      + Add Day 1
                    </button>
                  </div>
                ) : (
                  <div className="trek-itin-timeline">
                    {itineraries.map((day, idx) => {
                      const isOpen = Boolean(expandedDays[idx]);
                      const subtitlePreview = buildDaySubtitle(day);
                      const prevAlt = idx > 0 ? itineraries[idx - 1]?.maxAltitudeM : null;
                      const suggestedDelta = suggestElevationDelta(prevAlt, day.maxAltitudeM);
                      const paraCount = day.description
                        .split(/\r?\n\s*\r?\n/)
                        .map((p) => p.trim())
                        .filter(Boolean).length;
                      const dayPhotos = day.photos || [];
                      const activePhoto =
                        activePhotoTarget && activePhotoTarget.dayIdx === idx
                          ? dayPhotos[activePhotoTarget.photoIdx] || { src: '', alt: '' }
                          : null;

                      return (
                        <div key={idx} className={`trek-itin-card ${isOpen ? 'is-open' : ''}`}>
                          {/* Accordion Header matching .itinerary-header */}
                          <div
                            className="trek-itin-card-header"
                            role="button"
                            tabIndex={0}
                            aria-expanded={isOpen}
                            onClick={() => setExpandedDays((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setExpandedDays((prev) => ({ ...prev, [idx]: !prev[idx] }));
                              }
                            }}
                          >
                            <div className="trek-itin-header-left">
                              <h4 className="trek-itin-day-title">
                                <span className="trek-itin-day-label">Day {day.dayNumber}:</span>{' '}
                                {day.title.trim() || 'Untitled Stage'}
                              </h4>
                              <p className="trek-itin-day-subtitle">
                                {subtitlePreview || 'Click to add overnight stop, altitude (m/ft), and daily duration'}
                              </p>
                              {!isOpen && (
                                <div className="trek-itin-collapsed-chips">
                                  {day.accommodation && <span className="trek-itin-chip">{day.accommodation}</span>}
                                  {day.meals && <span className="trek-itin-chip is-green">{day.meals}</span>}
                                  {dayPhotos.filter((p) => p.src.trim()).length > 0 && (
                                    <span className="trek-itin-chip">
                                      {dayPhotos.filter((p) => p.src.trim()).length} photos
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="trek-itin-header-right" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                className="trek-tier-icon-btn"
                                disabled={idx === 0}
                                title="Move day up"
                                onClick={() => moveItineraryDay(idx, -1)}
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="trek-tier-icon-btn"
                                disabled={idx === itineraries.length - 1}
                                title="Move day down"
                                onClick={() => moveItineraryDay(idx, 1)}
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="trek-tier-icon-btn"
                                title="Duplicate day"
                                onClick={() => duplicateItineraryDay(idx)}
                              >
                                ⧉
                              </button>
                              <button
                                type="button"
                                className="trek-tier-icon-btn danger"
                                title="Delete day"
                                onClick={() => deleteItineraryDay(idx)}
                              >
                                ✕
                              </button>
                              <button
                                type="button"
                                className="trek-itin-toggle-circle"
                                aria-label={isOpen ? `Collapse Day ${day.dayNumber}` : `Expand Day ${day.dayNumber}`}
                                onClick={() => setExpandedDays((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                              >
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="6 9 12 15 18 9" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Expanded Card Body matching .itinerary-content-inner */}
                          {isOpen && (
                            <div className="trek-itin-card-body">
                              {/* Identity Row */}
                              <div className="trek-itin-identity-grid">
                                <div className="form-field" style={{ marginBottom: 0 }}>
                                  <label>Day #</label>
                                  <input
                                    type="number"
                                    min={1}
                                    max={90}
                                    value={day.dayNumber}
                                    onChange={(e) => updateItineraryDay(idx, { dayNumber: Number(e.target.value) || 1 })}
                                  />
                                </div>
                                <div className="form-field" style={{ marginBottom: 0 }}>
                                  <label>Day Title *</label>
                                  <input
                                    required
                                    placeholder="e.g. Trek from Langtang Village to Kyanjin Gompa"
                                    value={day.title}
                                    onChange={(e) => updateItineraryDay(idx, { title: e.target.value })}
                                  />
                                </div>
                                <div className="form-field" style={{ marginBottom: 0 }}>
                                  <label>Overnight / Subtitle Stop</label>
                                  <input
                                    placeholder="e.g. Kyanjin Gompa"
                                    value={day.overnight || ''}
                                    onChange={(e) => updateItineraryDay(idx, { overnight: e.target.value })}
                                  />
                                </div>
                                <div className="form-field" style={{ marginBottom: 0 }}>
                                  <label>
                                    Max Altitude (m)
                                    {day.maxAltitudeM !== null && day.maxAltitudeM !== undefined && (
                                      <span className="trek-itin-ft-badge">
                                        {Math.round(Number(day.maxAltitudeM) * 3.28084).toLocaleString('en-US')} ft
                                      </span>
                                    )}
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    max={9000}
                                    placeholder="3830"
                                    value={day.maxAltitudeM ?? ''}
                                    onChange={(e) =>
                                      updateItineraryDay(idx, {
                                        maxAltitudeM: e.target.value ? Number(e.target.value) : null,
                                      })
                                    }
                                  />
                                </div>
                              </div>

                              {/* Trail Metrics List matching .itinerary-metrics-list */}
                              <div className="trek-itin-metrics-box">
                                <div className="trek-itin-block-label">Daily Metrics List (Icons + Key Stats)</div>
                                <div className="trek-itin-metrics-grid">
                                  <div className="trek-itin-metric-field">
                                    <span className="trek-itin-metric-icon" aria-hidden="true">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                                      </svg>
                                    </span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                      <label>Duration / Walking or Drive</label>
                                      <input
                                        placeholder="Approx. 6 hours trek"
                                        value={day.walkingHours || ''}
                                        onChange={(e) => updateItineraryDay(idx, { walkingHours: e.target.value })}
                                      />
                                    </div>
                                  </div>

                                  <div className="trek-itin-metric-field">
                                    <span className="trek-itin-metric-icon" aria-hidden="true">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
                                      </svg>
                                    </span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                                        <label>Elevation Gain / Loss</label>
                                        {suggestedDelta && day.elevationChange !== suggestedDelta && (
                                          <button
                                            type="button"
                                            className="trek-itin-autofill-btn"
                                            onClick={() => updateItineraryDay(idx, { elevationChange: suggestedDelta })}
                                          >
                                            Auto: {suggestedDelta}
                                          </button>
                                        )}
                                      </div>
                                      <input
                                        placeholder="e.g. +1,030 m (1,450 m → 2,480 m)"
                                        value={day.elevationChange || ''}
                                        onChange={(e) => updateItineraryDay(idx, { elevationChange: e.target.value })}
                                      />
                                    </div>
                                  </div>

                                  <div className="trek-itin-metric-field">
                                    <span className="trek-itin-metric-icon" aria-hidden="true">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
                                      </svg>
                                    </span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                      <label>Accommodation</label>
                                      <input
                                        placeholder="e.g. Mountain Guesthouse (Shared Bathroom)"
                                        value={day.accommodation || ''}
                                        onChange={(e) => updateItineraryDay(idx, { accommodation: e.target.value })}
                                      />
                                    </div>
                                  </div>

                                  <div className="trek-itin-metric-field">
                                    <span className="trek-itin-metric-icon" aria-hidden="true">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polygon points="12 2 2 22 22 22" />
                                      </svg>
                                    </span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                      <label>Trail / Route / Activity Highlight</label>
                                      <input
                                        placeholder="e.g. Bhotekoshi Bridge, Bamboo & Rimche Forest"
                                        value={day.routeHighlight || ''}
                                        onChange={(e) => updateItineraryDay(idx, { routeHighlight: e.target.value })}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Emerald Meta Box matching .itinerary-meta-box */}
                              <div className="trek-itin-meta-box">
                                <div className="trek-itin-meta-item">
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                                  </svg>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <label>Meals Included</label>
                                    <input
                                      placeholder="Breakfast, Lunch, and Dinner Included (B, L, D)"
                                      value={day.meals || ''}
                                      onChange={(e) => updateItineraryDay(idx, { meals: e.target.value })}
                                    />
                                  </div>
                                </div>
                                <div className="trek-itin-meta-item">
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" /><circle cx="12" cy="9" r="2.5" />
                                  </svg>
                                  <div>
                                    <div className="trek-itin-overnight-kicker">Overnight (Auto-Synced)</div>
                                    <div className="trek-itin-overnight-value">
                                      {day.overnight?.trim()
                                        ? `${day.overnight.trim()}${day.maxAltitudeM != null ? ` (${Number(day.maxAltitudeM).toLocaleString('en-US')} m)` : ''}`
                                        : day.maxAltitudeM != null
                                          ? `Altitude ${Number(day.maxAltitudeM).toLocaleString('en-US')} m`
                                          : 'Set Overnight Stop above'}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Daily Narrative matching .itinerary-description */}
                              <div className="trek-itin-narrative-box">
                                <div className="trek-itin-narrative-head">
                                  <label>Daily Narrative *</label>
                                  <span className="trek-itin-para-pill">
                                    {paraCount} {paraCount === 1 ? 'paragraph' : 'paragraphs'}
                                  </span>
                                </div>
                                <textarea
                                  rows={5}
                                  required
                                  placeholder="Write the detailed day-by-day story. Separate paragraphs with a blank line."
                                  value={day.description}
                                  onChange={(e) => updateItineraryDay(idx, { description: e.target.value })}
                                />
                              </div>

                              {/* 4-Column Day Photos Grid matching .itinerary-photos-grid */}
                              <div className="trek-itin-photos-section">
                                <div className="trek-itin-narrative-head" style={{ marginBottom: 8 }}>
                                  <label style={{ margin: 0 }}>Day Photos Strip (Up to 4 · 4:3 Grid)</label>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--nht-muted)' }}>
                                    Click any tile to set URL or pick from Media Library / Hero Gallery
                                  </span>
                                </div>
                                <div className="trek-itin-photos-grid">
                                  {[0, 1, 2, 3].map((pIdx) => {
                                    const photo = dayPhotos[pIdx];
                                    const isSelected =
                                      activePhotoTarget?.dayIdx === idx && activePhotoTarget?.photoIdx === pIdx;
                                    const thumbSrc = photo?.src ? resolvePreviewSrc(photo.src) : '';
                                    const thumbBroken = Boolean(thumbSrc && brokenThumbs[thumbSrc]);

                                    return (
                                      <button
                                        key={pIdx}
                                        type="button"
                                        className={`trek-itin-photo-slot ${isSelected ? 'active' : ''}`}
                                        onClick={() => {
                                          setShowItinMediaPicker(false);
                                          setActivePhotoTarget(isSelected ? null : { dayIdx: idx, photoIdx: pIdx });
                                        }}
                                      >
                                        {photo?.src && !thumbBroken ? (
                                          <img
                                            src={thumbSrc}
                                            alt={photo.alt || `Day ${day.dayNumber} photo ${pIdx + 1}`}
                                            onError={() =>
                                              setBrokenThumbs((prev) => ({ ...prev, [thumbSrc]: true }))
                                            }
                                          />
                                        ) : (
                                          <div className="trek-itin-photo-empty">
                                            <span>+ Photo #{pIdx + 1}</span>
                                          </div>
                                        )}
                                        <span className="trek-itin-photo-tag">#{pIdx + 1}</span>
                                      </button>
                                    );
                                  })}
                                </div>

                                {activePhotoTarget?.dayIdx === idx && activePhoto && (
                                  <div className="trek-itin-photo-inspector">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                                      <strong style={{ fontSize: '0.84rem', color: 'var(--nht-navy)' }}>
                                        Day {day.dayNumber} · Photo Slot #{activePhotoTarget.photoIdx + 1}
                                      </strong>
                                      <div className="cms-actions-row">
                                        <button
                                          type="button"
                                          className="btn btn-secondary btn-sm"
                                          onClick={() => setShowItinMediaPicker((v) => !v)}
                                        >
                                          {showItinMediaPicker ? 'Hide Media Library' : `Media Library (${imageMediaItems.length})`}
                                        </button>
                                        {activePhoto.src && (
                                          <button
                                            type="button"
                                            className="btn btn-secondary btn-sm"
                                            style={{ color: 'var(--nht-danger)' }}
                                            onClick={() => removeDayPhoto(idx, activePhotoTarget.photoIdx)}
                                          >
                                            Remove Photo
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          className="btn btn-secondary btn-sm"
                                          onClick={() => setActivePhotoTarget(null)}
                                        >
                                          Done
                                        </button>
                                      </div>
                                    </div>

                                    <div className="cms-form-grid">
                                      <div className="form-field" style={{ marginBottom: 0 }}>
                                        <label>Image Path or Cloudinary URL</label>
                                        <input
                                          placeholder="https://res.cloudinary.com/... or ../../images/treks/..."
                                          value={activePhoto.src}
                                          onChange={(e) =>
                                            updateDayPhoto(idx, activePhotoTarget.photoIdx, { src: e.target.value })
                                          }
                                        />
                                      </div>
                                      <div className="form-field" style={{ marginBottom: 0 }}>
                                        <label>Image Alt Text</label>
                                        <input
                                          placeholder="Trekkers along the mountain trail"
                                          value={activePhoto.alt}
                                          onChange={(e) =>
                                            updateDayPhoto(idx, activePhotoTarget.photoIdx, { alt: e.target.value })
                                          }
                                        />
                                      </div>
                                    </div>

                                    {galleryUrls.filter((g) => g.src.trim()).length > 0 && (
                                      <div style={{ marginTop: 10 }}>
                                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--nht-muted)', marginBottom: 6 }}>
                                          Quick-pick from Section 1 Hero Gallery:
                                        </div>
                                        <div className="trek-itin-hero-picks">
                                          {galleryUrls
                                            .filter((g) => g.src.trim())
                                            .slice(0, 8)
                                            .map((g, gIdx) => (
                                              <button
                                                key={gIdx}
                                                type="button"
                                                className="trek-itin-hero-pick-btn"
                                                title={g.alt || `Hero Photo #${gIdx + 1}`}
                                                onClick={() =>
                                                  updateDayPhoto(idx, activePhotoTarget.photoIdx, {
                                                    src: g.src,
                                                    alt: g.alt || activePhoto.alt,
                                                  })
                                                }
                                              >
                                                <img src={resolvePreviewSrc(g.src)} alt={g.alt || `Hero #${gIdx + 1}`} />
                                              </button>
                                            ))}
                                        </div>
                                      </div>
                                    )}

                                    {showItinMediaPicker && (
                                      <InlineMediaPicker
                                        selectedUrl={activePhoto.src}
                                        initialItems={imageMediaItems}
                                        targetLabel={`Day ${day.dayNumber} · Photo #${activePhotoTarget.photoIdx + 1}`}
                                        defaultUploadFolder={defaultUploadFolder}
                                        onUploaded={onMediaUploaded}
                                        onSelect={(m) => {
                                          updateDayPhoto(idx, activePhotoTarget.photoIdx, {
                                            src: m.secureUrl,
                                            alt: m.altText || m.title || activePhoto.alt,
                                          });
                                          setShowItinMediaPicker(false);
                                        }}
                                      />
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="trek-itin-custom-cta-card" aria-label="Live preview of custom trip CTA banner">
                  <div className="trek-itin-custom-cta-left">
                    <h3 className="trek-itin-custom-cta-title">Not satisfied with this Itinerary?</h3>
                    <p className="trek-itin-custom-cta-subtitle">
                      Are you interested in planning a custom {title.trim() || (isTour ? 'tour' : 'trip')}? It only takes 2 minutes.
                    </p>
                  </div>
                  <div className="trek-itin-custom-cta-right">
                    <div className="trek-itin-custom-cta-arc" aria-hidden="true" />
                    <span className="trek-itin-custom-cta-btn">Plan Your Trip</span>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* SECTION 6: INCLUDES & EXCLUDES */}
          {show('inc-exc') && (() => {
            const activeIncCount = includeCards.filter((c) => c.title.trim() || c.body.trim()).length;
            const activeExcCount = excludeCards.filter((c) => c.title.trim() || c.body.trim()).length;

            const moveIncExcCard = (
              list: IncExcCardItem[],
              setList: (next: IncExcCardItem[]) => void,
              idx: number,
              delta: -1 | 1
            ) => {
              const target = idx + delta;
              if (target < 0 || target >= list.length) return;
              const next = [...list];
              [next[idx], next[target]] = [next[target], next[idx]];
              setList(next);
            };

            const renderIncExcGroup = (cfg: {
              kind: 'include' | 'exclude';
              heading: string;
              onHeadingChange: (val: string) => void;
              headingPlaceholder: string;
              headingInputId: string;
              activeCount: number;
              cards: IncExcCardItem[];
              setCards: (next: IncExcCardItem[]) => void;
              bulkMode: boolean;
              setBulkMode: (v: boolean) => void;
              bulkDraft: string;
              setBulkDraft: (v: string) => void;
              addLabel: string;
              titlePlaceholder: string;
              bodyPlaceholder: string;
              bulkPlaceholder: string;
              emptyText: string;
              showLeadEditor?: boolean;
            }) => {
              const isExclude = cfg.kind === 'exclude';
              const toggleBulk = () => {
                if (!cfg.bulkMode) {
                  cfg.setBulkDraft(cfg.cards.map(serializeIncExcCard).filter(Boolean).join('\n'));
                  cfg.setBulkMode(true);
                } else {
                  cfg.setCards(toLines(cfg.bulkDraft).map(parseIncExcLine));
                  cfg.setBulkMode(false);
                }
              };

              return (
                <div className={`trek-inc-exc-subsection ${isExclude ? 'is-exclude-section' : ''}`}>
                  <div className="trek-inc-exc-head">
                    <div className="trek-inc-exc-title-wrap" style={{ flex: 1, minWidth: 240 }}>
                      <input
                        id={cfg.headingInputId}
                        aria-label={`${cfg.headingPlaceholder} Section Heading (H2)`}
                        className="trek-inline-h2-input trek-inc-exc-h2-input"
                        maxLength={220}
                        value={cfg.heading}
                        onChange={(e) => cfg.onHeadingChange(e.target.value)}
                        placeholder={cfg.headingPlaceholder}
                      />
                      <div className="trek-inc-exc-underline" aria-hidden="true" />
                    </div>
                    <div className="cms-actions-row">
                      <span className={`trek-inc-exc-count-pill ${isExclude ? 'is-exclude' : 'is-include'}`}>
                        {cfg.activeCount} {cfg.activeCount === 1 ? 'Card' : 'Cards'}
                      </span>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={toggleBulk}>
                        {cfg.bulkMode ? 'Card Grid Mode' : 'Bulk Edit (1/line)'}
                      </button>
                      {!cfg.bulkMode && (
                        <button
                          type="button"
                          className={`btn btn-sm ${isExclude ? 'btn-secondary' : 'btn-primary'}`}
                          onClick={() => cfg.setCards([...cfg.cards, { title: '', body: '' }])}
                        >
                          {cfg.addLabel}
                        </button>
                      )}
                    </div>
                  </div>

                  {cfg.showLeadEditor && (
                    <div className="trek-inc-exc-lead-wrap">
                      <label htmlFor="st-inc-lead" className="trek-inc-exc-lead-label">
                        Standard Package Lead Notice (<code>.inc-exc-lead-text</code>)
                      </label>
                      <RichTextarea
                        id="st-inc-lead"
                        className="trek-inc-exc-lead-input"
                        rows={2}
                        value={includesLeadText}
                        onChange={(e) => setIncludesLeadText(e.target.value)}
                        placeholder="The supplied standard package lists the following services. Your dated booking confirmation specifies exact hotel, meal basis, transport arrangements, and applicable permits."
                      />
                    </div>
                  )}

                  {cfg.bulkMode ? (
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor={isExclude ? 'st-exc' : 'st-inc'}>
                        Bulk {cfg.heading} (1 card per line; use “Card Title: Description”)
                      </label>
                      <textarea
                        id={isExclude ? 'st-exc' : 'st-inc'}
                        rows={8}
                        value={cfg.bulkDraft}
                        placeholder={cfg.bulkPlaceholder}
                        onChange={(e) => {
                          const val = e.target.value;
                          cfg.setBulkDraft(val);
                          cfg.setCards(toLines(val).map(parseIncExcLine));
                        }}
                      />
                    </div>
                  ) : cfg.cards.length === 0 ? (
                    <div className="trek-inc-exc-empty">
                      <span>{cfg.emptyText}</span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => cfg.setCards([{ title: '', body: '' }])}
                      >
                        {cfg.addLabel}
                      </button>
                    </div>
                  ) : (
                    <div className="trek-inc-exc-grid">
                      {cfg.cards.map((card, idx) => {
                        const serializedLen = serializeIncExcCard(card).length;
                        return (
                          <div key={idx} className={`trek-inc-exc-card ${isExclude ? 'is-exclude' : ''}`}>
                            <div className="trek-inc-exc-icon-box" aria-hidden="true">
                              {isExclude ? (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <circle cx="12" cy="12" r="10" />
                                  <line x1="15" y1="9" x2="9" y2="15" />
                                  <line x1="9" y1="9" x2="15" y2="15" />
                                </svg>
                              ) : (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <circle cx="12" cy="12" r="10" />
                                  <polyline points="16 10 11 15 8 12" />
                                </svg>
                              )}
                            </div>

                            <div className="trek-inc-exc-card-content">
                              <div className="trek-inc-exc-card-top">
                                <input
                                  aria-label={`${cfg.heading} card ${idx + 1} title`}
                                  className="trek-inc-exc-card-title-input"
                                  value={card.title}
                                  placeholder={cfg.titlePlaceholder}
                                  onChange={(e) =>
                                    cfg.setCards(
                                      cfg.cards.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c))
                                    )
                                  }
                                />
                                <div className="trek-tier-actions">
                                  <button
                                    type="button"
                                    className="trek-tier-icon-btn"
                                    disabled={idx === 0}
                                    title="Move card up"
                                    aria-label={`Move ${cfg.heading} card ${idx + 1} up`}
                                    onClick={() => moveIncExcCard(cfg.cards, cfg.setCards, idx, -1)}
                                  >
                                    ↑
                                  </button>
                                  <button
                                    type="button"
                                    className="trek-tier-icon-btn"
                                    disabled={idx === cfg.cards.length - 1}
                                    title="Move card down"
                                    aria-label={`Move ${cfg.heading} card ${idx + 1} down`}
                                    onClick={() => moveIncExcCard(cfg.cards, cfg.setCards, idx, 1)}
                                  >
                                    ↓
                                  </button>
                                  <button
                                    type="button"
                                    className="trek-tier-icon-btn danger"
                                    title="Remove card"
                                    aria-label={`Remove ${cfg.heading} card ${idx + 1}`}
                                    onClick={() => cfg.setCards(cfg.cards.filter((_, i) => i !== idx))}
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>

                              <RichTextarea
                                aria-label={`${cfg.heading} card ${idx + 1} description`}
                                className="trek-inc-exc-card-desc-input"
                                rows={2}
                                value={card.body}
                                placeholder={cfg.bodyPlaceholder}
                                onChange={(e) =>
                                  cfg.setCards(
                                    cfg.cards.map((c, i) => (i === idx ? { ...c, body: e.target.value } : c))
                                  )
                                }
                              />

                              <div className="trek-inc-exc-card-meta">
                                <span className={`trek-inc-exc-index-pill ${isExclude ? 'is-exclude' : ''}`}>
                                  {isExclude ? `Exclude #${idx + 1}` : `Include #${idx + 1}`}
                                </span>
                                {serializedLen > 850 && (
                                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: serializedLen >= 1000 ? 'var(--nht-danger)' : '#b45309' }}>
                                    {serializedLen}/1000
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            };

            return (
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">6. Includes &amp; Excludes</h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Visual 1-to-1 editor mirroring <code>#section-includes</code> on <code>/treks/langtang-valley-trek/</code> — stacked Includes &amp; Excludes 2-column icon cards with titles and descriptions.
                    </p>
                  </div>
                  <div className="cms-actions-row">
                    <span className="trek-inc-exc-count-pill is-include">{activeIncCount} Included</span>
                    <span className="trek-inc-exc-count-pill is-exclude">{activeExcCount} Excluded</span>
                  </div>
                </div>

                <div className="trek-inc-exc-canvas">
                  {renderIncExcGroup({
                    kind: 'include',
                    heading: includesHeading,
                    onHeadingChange: setIncludesHeading,
                    headingPlaceholder: 'Includes',
                    headingInputId: 'st-inc-heading',
                    activeCount: activeIncCount,
                    cards: includeCards,
                    setCards: setIncludeCards,
                    bulkMode: incBulkMode,
                    setBulkMode: setIncBulkMode,
                    bulkDraft: incBulkDraft,
                    setBulkDraft: setIncBulkDraft,
                    addLabel: '+ Add Included Card',
                    titlePlaceholder: 'Private International Airport Transfers (x 2)',
                    bodyPlaceholder: 'Personal airport pickup upon arrival and dedicated drop-off for your international flight by private vehicle.',
                    bulkPlaceholder: 'Private International Airport Transfers (x 2): Personal airport pickup upon arrival and dedicated drop-off...',
                    emptyText: 'No included service cards added yet.',
                    showLeadEditor: true,
                  })}

                  {renderIncExcGroup({
                    kind: 'exclude',
                    heading: excludesHeading,
                    onHeadingChange: setExcludesHeading,
                    headingPlaceholder: 'Excludes',
                    headingInputId: 'st-exc-heading',
                    activeCount: activeExcCount,
                    cards: excludeCards,
                    setCards: setExcludeCards,
                    bulkMode: excBulkMode,
                    setBulkMode: setExcBulkMode,
                    bulkDraft: excBulkDraft,
                    setBulkDraft: setExcBulkDraft,
                    addLabel: '+ Add Excluded Card',
                    titlePlaceholder: 'International Airfare & Nepal Entry Visa',
                    bodyPlaceholder: 'Flights to/from your home country and the Nepal tourist visa fee (USD 30 for 15 days or USD 50 for 30 days).',
                    bulkPlaceholder: 'International Airfare & Nepal Entry Visa: Flights to/from your home country and the Nepal tourist visa fee...',
                    emptyText: 'No excluded service cards added yet.',
                    showLeadEditor: false,
                  })}
                </div>
              </section>
            );
          })()}

          {/* SECTION 7: BOOKING DATES & AVAILABILITY */}
          {show('dates') && (() => {
            const parsedDepartures = departures.map((dep, idx) => ({
              dep,
              idx,
              parsed: parseDepartureDateParts(dep.startDate, dep.endDate),
            }));

            const monthCounts = new Map<string, { monthIndex: number; count: number }>();
            const yearsSet = new Set<string>();
            for (const item of parsedDepartures) {
              if (item.parsed.year) yearsSet.add(item.parsed.year);
              const key = item.parsed.monthAbbr;
              const existing = monthCounts.get(key);
              if (existing) {
                existing.count += 1;
              } else {
                monthCounts.set(key, { monthIndex: item.parsed.monthIndex, count: 1 });
              }
            }

            const monthTabs = Array.from(monthCounts.entries())
              .sort((a, b) => a[1].monthIndex - b[1].monthIndex)
              .map(([abbr, info]) => ({ abbr, count: info.count }));

            const activeMonthFilter =
              datesMonthFilter === 'ALL' || monthCounts.has(datesMonthFilter) ? datesMonthFilter : 'ALL';

            const filteredDepartures =
              activeMonthFilter === 'ALL'
                ? parsedDepartures
                : parsedDepartures.filter((item) => item.parsed.monthAbbr === activeMonthFilter);

            const perMonthRunningIndex = new Map<string, number>();
            const rowOrderInMonth = new Map<number, number>();
            for (const item of parsedDepartures) {
              const nextOrder = (perMonthRunningIndex.get(item.parsed.monthAbbr) || 0) + 1;
              perMonthRunningIndex.set(item.parsed.monthAbbr, nextOrder);
              rowOrderInMonth.set(item.idx, nextOrder);
            }

            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);
            const pastDepartureCount = parsedDepartures.filter(
              (item) => item.parsed.dateObj && item.parsed.dateObj.getTime() < todayStart.getTime()
            ).length;
            const allDeparturesInPast = departures.length > 0 && pastDepartureCount === departures.length;

            const yearsList = Array.from(yearsSet).sort();
            const yearBadgeLabel =
              yearsList.length === 0
                ? String(todayStart.getFullYear())
                : yearsList.length === 1
                  ? yearsList[0]
                  : `${yearsList[0]}–${yearsList[yearsList.length - 1].slice(-2)}`;
            const tripDaysNum = Math.max(1, Number(durationDays) || 11);
            const defaultPriceStr = priceAmount.trim() ? `$${formatBookingPrice(priceAmount)}` : '$590';
            const canAddDeparture = departures.length < 60;

            const rollPastDeparturesForward = () => {
              const todayTime = todayStart.getTime();
              setDepartures(
                departures.map((dep) => {
                  const parsed = parseDepartureDateParts(dep.startDate, dep.endDate);
                  if (!parsed.dateObj || parsed.dateObj.getTime() >= todayTime) return dep;
                  const origYear = parsed.dateObj.getFullYear();
                  const origMonth = parsed.dateObj.getMonth();
                  const origDay = parsed.dateObj.getDate();
                  let shiftYears = 0;
                  let nextDate = new Date(origYear, origMonth, origDay);
                  while (nextDate.getTime() < todayTime && shiftYears < 10) {
                    shiftYears += 1;
                    const targetYear = origYear + shiftYears;
                    const maxDay = new Date(targetYear, origMonth + 1, 0).getDate();
                    nextDate = new Date(targetYear, origMonth, Math.min(origDay, maxDay));
                  }
                  if (shiftYears === 0) return dep;
                  const shiftTextYears = (s: string) =>
                    s.replace(/\b(20\d{2})\b/g, (_, yr) => String(Number(yr) + shiftYears));
                  const nextStart = /\b20\d{2}\b/.test(dep.startDate)
                    ? shiftTextYears(dep.startDate)
                    : dep.startDate;
                  const nextEnd = /\b20\d{2}\b/.test(dep.endDate)
                    ? shiftTextYears(dep.endDate)
                    : computeEndDateFromStart(nextDate, tripDaysNum);
                  return {
                    ...dep,
                    startDate: nextStart,
                    endDate: nextEnd,
                  };
                })
              );
            };

            const addBlankDeparture = () => {
              if (!canAddDeparture) return;
              setDatesViewMode('group');
              setDatesMonthFilter('ALL');
              setDepartures([
                ...departures,
                {
                  startDate: '',
                  endDate: '',
                  spotsLeft: 'Available',
                  status: 'AVAILABLE',
                  price: defaultPriceStr,
                },
              ]);
            };

            const addQuickDepartureFromIso = () => {
              if (!canAddDeparture) return;
              let start: Date;
              if (quickAddIsoDate) {
                const [y, m, d] = quickAddIsoDate.split('-').map(Number);
                if (!y || !m || !d) return;
                start = new Date(y, m - 1, d);
              } else {
                const lastParsed = parsedDepartures.reduce<Date | null>((latest, item) => {
                  const dt = item.parsed.dateObj;
                  if (!dt) return latest;
                  return !latest || dt > latest ? dt : latest;
                }, null);
                const baseDate =
                  lastParsed && lastParsed.getTime() >= todayStart.getTime()
                    ? new Date(lastParsed.getTime())
                    : new Date(todayStart.getTime());
                start = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + 7);
              }
              const startStr = formatShortMonthDay(start);
              const endStr = computeEndDateFromStart(start, tripDaysNum);
              const monthAbbr = DEPARTURE_MONTH_ABBRS[start.getMonth()];
              setDatesViewMode('group');
              setDepartures([
                ...departures,
                {
                  startDate: startStr,
                  endDate: endStr,
                  spotsLeft: 'Available',
                  status: 'AVAILABLE',
                  price: defaultPriceStr,
                },
              ]);
              setQuickAddIsoDate('');
              if (activeMonthFilter !== 'ALL' && activeMonthFilter !== monthAbbr) {
                setDatesMonthFilter(monthAbbr);
              }
            };

            const sortDeparturesChronologically = () => {
              const sorted = [...parsedDepartures]
                .sort((a, b) => {
                  const yA = a.parsed.year ? Number(a.parsed.year) : 9999;
                  const yB = b.parsed.year ? Number(b.parsed.year) : 9999;
                  if (yA !== yB) return yA - yB;
                  if (a.parsed.monthIndex !== b.parsed.monthIndex) return a.parsed.monthIndex - b.parsed.monthIndex;
                  if (a.parsed.dayValue !== b.parsed.dayValue) return a.parsed.dayValue - b.parsed.dayValue;
                  return a.idx - b.idx;
                })
                .map((item) => item.dep);
              setDepartures(sorted);
            };

            const moveDeparture = (idx: number, delta: -1 | 1) => {
              const target = idx + delta;
              if (target < 0 || target >= departures.length) return;
              const next = [...departures];
              [next[idx], next[target]] = [next[target], next[idx]];
              setDepartures(next);
            };

            const duplicateDeparture = (idx: number) => {
              if (!canAddDeparture) return;
              const src = departures[idx];
              if (!src) return;
              const next = [...departures];
              next.splice(idx + 1, 0, { ...src });
              setDepartures(next);
            };

            const selectedEndDate = privateCalSelectedDate
              ? new Date(
                  privateCalSelectedDate.getFullYear(),
                  privateCalSelectedDate.getMonth(),
                  privateCalSelectedDate.getDate() + tripDaysNum - 1
                )
              : null;
            const selectedRangeLabel =
              privateCalSelectedDate && selectedEndDate
                ? `${formatShortMonthDay(privateCalSelectedDate)} – ${formatShortMonthDay(selectedEndDate)}, ${selectedEndDate.getFullYear()}`
                : '';

            return (
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">
                      7. Booking Dates &amp; Group Availability
                      <span className="trek-facts-canvas-pill" style={{ marginLeft: 10 }}>
                        {departures.length} / 60 departures
                      </span>
                    </h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Visual 1-to-1 editor mirroring <code>#section-dates</code> on the live {isTour ? 'tour' : 'trek'} page: Group Joining monthly departure schedule + Private Date dual-month calendar.
                    </p>
                  </div>
                  <div className="cms-actions-row">
                    {departures.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={sortDeparturesChronologically}
                        title="Sort departures by month and day"
                      >
                        Sort by Date
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={!canAddDeparture}
                      onClick={addBlankDeparture}
                    >
                      + Add Departure Date
                    </button>
                  </div>
                </div>

                {/* Section Intro Field */}
                <div className="trek-dates-intro-bar">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label htmlFor="st-dates-intro">Dates Section Intro</label>
                    <input
                      id="st-dates-intro"
                      value={datesIntro}
                      onChange={(e) => setDatesIntro(e.target.value)}
                      placeholder="Select a guaranteed group joining departure or choose flexible private dates."
                    />
                  </div>
                </div>

                {/* Frontend Header Mirror: Editable H2 Title + Group Joining / Private Date Pill Toggle */}
                <div className="trek-dates-header-mirror">
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <input
                      id="st-dates-heading"
                      aria-label="Booking Dates Section Heading (H2)"
                      className="trek-whybook-heading-input"
                      maxLength={220}
                      value={datesHeading}
                      onChange={(e) => setDatesHeading(e.target.value)}
                      placeholder={`Booking Dates & Availability for ${title.trim() || (isTour ? 'This Tour' : 'This Trek')}`}
                    />
                    {datesIntro.trim() && <p className="trek-dates-mirror-sub">{datesIntro}</p>}
                  </div>
                  <div className="trek-dates-mode-toggle" role="tablist" aria-label="Booking date mode">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={datesViewMode === 'group'}
                      className={`trek-dates-mode-btn ${datesViewMode === 'group' ? 'active' : ''}`}
                      onClick={() => setDatesViewMode('group')}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                      <span>Group Joining</span>
                      <span className="trek-dates-mode-count">{departures.length}</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={datesViewMode === 'private'}
                      className={`trek-dates-mode-btn ${datesViewMode === 'private' ? 'active' : ''}`}
                      onClick={() => setDatesViewMode('private')}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <span>Private Date</span>
                      <span className={`trek-dates-private-dot ${privateDatesEnabled ? 'on' : 'off'}`}>
                        {privateDatesEnabled ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Main Card Container mirroring .dates-card-container */}
                <div className="trek-dates-card-container">
                  {datesViewMode === 'group' ? (
                    <>
                      {/* Topbar: Emerald Year Badge + Month Tabs + Quick Date Picker */}
                      <div className="trek-dates-group-topbar">
                        <div className="trek-dates-topbar-left">
                          <span className="trek-dates-year-badge">{yearBadgeLabel}</span>
                          <div className="trek-dates-month-tabs" role="tablist" aria-label="Filter departures by month">
                            <button
                              type="button"
                              role="tab"
                              aria-selected={activeMonthFilter === 'ALL'}
                              className={`trek-dates-month-tab ${activeMonthFilter === 'ALL' ? 'active' : ''}`}
                              onClick={() => setDatesMonthFilter('ALL')}
                            >
                              ALL ({departures.length})
                            </button>
                            {monthTabs.map((tab) => (
                              <button
                                key={tab.abbr}
                                type="button"
                                role="tab"
                                aria-selected={activeMonthFilter === tab.abbr}
                                className={`trek-dates-month-tab ${activeMonthFilter === tab.abbr ? 'active' : ''}`}
                                onClick={() => setDatesMonthFilter(tab.abbr)}
                              >
                                {tab.abbr} ({tab.count})
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="trek-dates-quick-add">
                          <label htmlFor="st-quick-dep-date" className="trek-dates-quick-label">
                            Quick pick start:
                          </label>
                          <input
                            id="st-quick-dep-date"
                            type="date"
                            value={quickAddIsoDate}
                            onChange={(e) => setQuickAddIsoDate(e.target.value)}
                            className="trek-dates-quick-input"
                          />
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={!canAddDeparture}
                            onClick={addQuickDepartureFromIso}
                            title={
                              canAddDeparture
                                ? quickAddIsoDate
                                  ? `Auto-creates a ${tripDaysNum}-day departure row starting ${quickAddIsoDate}`
                                  : `Auto-creates a ${tripDaysNum}-day departure row (uses next available start date)`
                                : 'Maximum 60 departure rows reached'
                            }
                          >
                            + Add {tripDaysNum}d Row
                          </button>
                        </div>
                      </div>

                      <datalist id="trek-departure-status-presets">
                        <option value="AVAILABLE" />
                        <option value="GUARANTEED" />
                        <option value="LIMITED" />
                        <option value="FILLING FAST" />
                        <option value="SOLD OUT" />
                      </datalist>

                      {pastDepartureCount > 0 && (
                        <div className="trek-dates-past-banner">
                          <span>
                            {allDeparturesInPast
                              ? `All ${pastDepartureCount} departure dates are in the past. The live site automatically rolls them forward to the next upcoming year until you update them.`
                              : `${pastDepartureCount} of ${departures.length} departure dates are in the past and are hidden on the live site.`}
                          </span>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={rollPastDeparturesForward}
                          >
                            Roll Past Dates to Upcoming
                          </button>
                        </div>
                      )}

                      {departures.length === 0 ? (
                        <div className="trek-dates-empty">
                          <div className="trek-dates-empty-title">No group departures scheduled yet</div>
                          <p>
                            Pick a start date above or click <strong>+ Add Departure Date</strong> to create rows mirroring the live Group Joining list.
                          </p>
                          <button type="button" className="btn btn-primary btn-sm" onClick={addBlankDeparture}>
                            + Add First Departure Date
                          </button>
                        </div>
                      ) : filteredDepartures.length === 0 ? (
                        <div className="trek-dates-empty">
                          <div className="trek-dates-empty-title">No departures in {activeMonthFilter}</div>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDatesMonthFilter('ALL')}>
                            Show all {departures.length} departures
                          </button>
                        </div>
                      ) : (
                        <div className="trek-dates-departure-list">
                          {filteredDepartures.map(({ dep, idx, parsed }) => {
                            const statusTone = getDepartureStatusTone(dep.status);
                            const monthPos = rowOrderInMonth.get(idx) || 1;
                            const isExtraFold = parsed.monthAbbr !== 'TBD' && monthPos > 4;
                            const isPastRow = Boolean(parsed.dateObj && parsed.dateObj.getTime() < todayStart.getTime());
                            return (
                              <div key={idx} className={`trek-departure-row ${isExtraFold ? 'is-extra-fold' : ''}`}>
                                {/* Calendar Leaf Badge mirroring .departure-date-badge */}
                                <div className="trek-departure-date-badge" title={`Row #${idx + 1}`}>
                                  <div className="trek-cal-ring-dots" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                  </div>
                                  <div className="trek-cal-day-num">{parsed.dayNum}</div>
                                  <div className="trek-cal-month-txt">{parsed.monthAbbr}</div>
                                </div>

                                {/* Editable Departure Fields */}
                                <div className="trek-departure-editor-body">
                                  <div className="trek-departure-top-fields">
                                    <div className="trek-dep-field">
                                      <label>Start Date *</label>
                                      <input
                                        placeholder="e.g. Aug 5"
                                        value={dep.startDate}
                                        onChange={(e) =>
                                          setDepartures(
                                            departures.map((d, i) => (i === idx ? { ...d, startDate: e.target.value } : d))
                                          )
                                        }
                                      />
                                    </div>
                                    <div className="trek-dep-field">
                                      <label>
                                        <span>End Date *</span>
                                        {parsed.dateObj && (
                                          <button
                                            type="button"
                                            className="trek-dep-autofill-btn"
                                            onClick={() =>
                                              setDepartures(
                                                departures.map((d, i) =>
                                                  i === idx
                                                    ? { ...d, endDate: computeEndDateFromStart(parsed.dateObj!, tripDaysNum) }
                                                    : d
                                                )
                                              )
                                            }
                                            title={`Set End Date to ${tripDaysNum - 1} days after Start Date`}
                                          >
                                            Auto +{tripDaysNum - 1}d
                                          </button>
                                        )}
                                      </label>
                                      <input
                                        placeholder="e.g. Aug 15, 2026"
                                        value={dep.endDate}
                                        onChange={(e) =>
                                          setDepartures(
                                            departures.map((d, i) => (i === idx ? { ...d, endDate: e.target.value } : d))
                                          )
                                        }
                                      />
                                    </div>
                                    <div className="trek-dep-field">
                                      <label>Status Pill</label>
                                      <input
                                        list="trek-departure-status-presets"
                                        placeholder="AVAILABLE"
                                        value={dep.status || ''}
                                        onChange={(e) =>
                                          setDepartures(
                                            departures.map((d, i) => (i === idx ? { ...d, status: e.target.value } : d))
                                          )
                                        }
                                      />
                                    </div>
                                    <div className="trek-dep-field">
                                      <label>Spots / Note</label>
                                      <input
                                        placeholder="Available"
                                        value={dep.spotsLeft || ''}
                                        onChange={(e) =>
                                          setDepartures(
                                            departures.map((d, i) => (i === idx ? { ...d, spotsLeft: e.target.value } : d))
                                          )
                                        }
                                      />
                                    </div>
                                    <div className="trek-dep-field">
                                      <label>Price</label>
                                      <input
                                        placeholder={defaultPriceStr}
                                        value={dep.price || ''}
                                        onChange={(e) =>
                                          setDepartures(
                                            departures.map((d, i) => (i === idx ? { ...d, price: e.target.value } : d))
                                          )
                                        }
                                      />
                                    </div>
                                  </div>

                                  <div className="trek-departure-preview-strip">
                                    <span className="trek-departure-preview-range">
                                      {formatDepartureRangePreview(dep.startDate, dep.endDate, tripDaysNum)}
                                    </span>
                                    <span className={`trek-departure-status-pill tone-${statusTone}`}>
                                      {dep.status?.trim() || 'AVAILABLE'}
                                    </span>
                                    {dep.spotsLeft?.trim() && (
                                      <span className="trek-departure-spots-tag">{dep.spotsLeft}</span>
                                    )}
                                    {isPastRow && (
                                      <span className="trek-departure-past-tag" title="This date is in the past">
                                        Past date
                                      </span>
                                    )}
                                    {isExtraFold && (
                                      <span className="trek-departure-fold-tag" title={`On the live ${isTour ? 'tour' : 'trek'} page, the 5th+ departure in a month is revealed via Load more dates`}>
                                        #{monthPos} in {parsed.monthAbbr} · Behind “Load more dates”
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Right Action Zone mirroring price + Book Now + row controls */}
                                <div className="trek-departure-action-col">
                                  <div className="trek-departure-price-preview">
                                    <span className="price-val">{dep.price?.trim() || defaultPriceStr}</span>
                                    <span className="price-unit"> pp</span>
                                  </div>
                                  <div className="trek-tier-actions">
                                    <button
                                      type="button"
                                      className="trek-tier-icon-btn"
                                      aria-label={`Move departure ${idx + 1} up`}
                                      disabled={idx === 0}
                                      onClick={() => moveDeparture(idx, -1)}
                                      title="Move up"
                                    >
                                      ↑
                                    </button>
                                    <button
                                      type="button"
                                      className="trek-tier-icon-btn"
                                      aria-label={`Move departure ${idx + 1} down`}
                                      disabled={idx === departures.length - 1}
                                      onClick={() => moveDeparture(idx, 1)}
                                      title="Move down"
                                    >
                                      ↓
                                    </button>
                                    <button
                                      type="button"
                                      className="trek-tier-icon-btn"
                                      aria-label={`Duplicate departure ${idx + 1}`}
                                      disabled={!canAddDeparture}
                                      onClick={() => duplicateDeparture(idx)}
                                      title="Duplicate row"
                                    >
                                      ⧉
                                    </button>
                                    <button
                                      type="button"
                                      className="trek-tier-icon-btn danger"
                                      aria-label={`Remove departure ${idx + 1}`}
                                      onClick={() => setDepartures(departures.filter((_, i) => i !== idx))}
                                      title="Delete departure"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {activeMonthFilter !== 'ALL' && filteredDepartures.length > 4 && (
                        <div className="trek-dates-load-more-preview">
                          <span className="trek-btn-load-more-preview">Load more dates ({filteredDepartures.length - 4} more)</span>
                          <span style={{ fontSize: '0.74rem', color: 'var(--nht-muted)' }}>
                            Frontend shows first 4 rows in {activeMonthFilter} and collapses the rest under this button.
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    /* Private Date View mirroring #dates-private-view */
                    <div className="trek-private-view-wrap">
                      <div className="trek-private-config-bar">
                        <label className="trek-private-toggle-card">
                          <input
                            type="checkbox"
                            checked={privateDatesEnabled}
                            onChange={(e) => setPrivateDatesEnabled(e.target.checked)}
                          />
                          <div>
                            <strong>Enable Private Date Picker Tab</strong>
                            <span>Show the “Private Date” toggle &amp; dual-month calendar on the live {isTour ? 'tour' : 'trek'} page.</span>
                          </div>
                        </label>
                        <div className="form-field" style={{ marginBottom: 0, flex: 1, minWidth: 260 }}>
                          <label htmlFor="st-priv-note">Private Departure Note</label>
                          <input
                            id="st-priv-note"
                            value={privateNote}
                            onChange={(e) => setPrivateNote(e.target.value)}
                            placeholder="Available year-round for solo travelers and private groups."
                          />
                        </div>
                      </div>

                      <div className={`trek-private-preview-surface ${!privateDatesEnabled ? 'is-disabled' : ''}`}>
                        {!privateDatesEnabled && (
                          <div className="trek-private-disabled-banner">
                            Private Date tab is currently disabled on the live page. Check “Enable Private Date Picker Tab” above to show it to visitors.
                          </div>
                        )}

                        <div className="trek-private-header">
                          <div className="trek-private-icon" aria-hidden="true">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#008060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                              <line x1="16" y1="2" x2="16" y2="6" />
                              <line x1="8" y1="2" x2="8" y2="6" />
                              <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                          </div>
                          <div>
                            <h4 className="trek-private-title">Choose Your Departure Date</h4>
                            <p className="trek-private-desc">
                              Plan your {title.trim() || 'Trek'}: Select your preferred departure date for this {tripDaysNum} days journey, and our Kathmandu team will arrange your private departure.
                              {privateNote.trim() ? ` ${privateNote.trim()}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="trek-dual-calendar-card">
                          <div className="trek-dual-calendar-mount">
                            {[0, 1].map((offset) => {
                              const viewDate = new Date(privateCalYear, privateCalMonth + offset, 1);
                              const y = viewDate.getFullYear();
                              const m = viewDate.getMonth();
                              const firstDayIndex = new Date(y, m, 1).getDay();
                              const daysInMonth = new Date(y, m + 1, 0).getDate();

                              return (
                                <div key={offset} className="trek-cal-month-block">
                                  <div className="trek-cal-header-nav">
                                    {offset === 0 ? (
                                      <button
                                        type="button"
                                        className="trek-cal-nav-btn"
                                        aria-label="Previous month"
                                        onClick={() => {
                                          if (privateCalMonth === 0) {
                                            setPrivateCalMonth(11);
                                            setPrivateCalYear((yr) => yr - 1);
                                          } else {
                                            setPrivateCalMonth((mo) => mo - 1);
                                          }
                                        }}
                                      >
                                        ‹
                                      </button>
                                    ) : (
                                      <span style={{ width: 30 }} />
                                    )}
                                    <div className="trek-cal-month-title">
                                      {DEPARTURE_MONTH_NAMES[m]} {y}
                                    </div>
                                    {offset === 1 ? (
                                      <button
                                        type="button"
                                        className="trek-cal-nav-btn"
                                        aria-label="Next month"
                                        onClick={() => {
                                          if (privateCalMonth === 11) {
                                            setPrivateCalMonth(0);
                                            setPrivateCalYear((yr) => yr + 1);
                                          } else {
                                            setPrivateCalMonth((mo) => mo + 1);
                                          }
                                        }}
                                      >
                                        ›
                                      </button>
                                    ) : (
                                      <span style={{ width: 30 }} />
                                    )}
                                  </div>
                                  <div className="trek-cal-weekdays">
                                    <div>Su</div>
                                    <div>Mo</div>
                                    <div>Tu</div>
                                    <div>We</div>
                                    <div>Th</div>
                                    <div>Fr</div>
                                    <div>Sa</div>
                                  </div>
                                  <div className="trek-cal-days-grid">
                                    {Array.from({ length: firstDayIndex }).map((_, eIdx) => (
                                      <div key={`e-${eIdx}`} className="trek-cal-day empty" />
                                    ))}
                                    {Array.from({ length: daysInMonth }).map((_, dIdx) => {
                                      const day = dIdx + 1;
                                      const cellDate = new Date(y, m, day);
                                      const thisTime = cellDate.getTime();
                                      const startTime = privateCalSelectedDate?.getTime();
                                      const endTime = selectedEndDate?.getTime();
                                      const isSelected = startTime !== undefined && thisTime === startTime;
                                      const isInRange =
                                        startTime !== undefined &&
                                        endTime !== undefined &&
                                        thisTime > startTime &&
                                        thisTime <= endTime;

                                      return (
                                        <button
                                          key={day}
                                          type="button"
                                          className={`trek-cal-day ${isSelected ? 'selected' : ''} ${isInRange ? 'in-range' : ''}`}
                                          onClick={() => setPrivateCalSelectedDate(cellDate)}
                                        >
                                          {day}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="trek-cal-footer-meta">
                            <div>
                              <span className="trek-cal-soldout-dot" /> Sold out dates
                            </div>
                            <div style={{ fontStyle: 'italic' }}>
                              Group-size discounts will be applied in the next step.
                            </div>
                          </div>
                        </div>

                        <div className="trek-private-action-bar">
                          <span className="trek-private-selected-prompt">
                            {selectedRangeLabel ? (
                              <>
                                <strong>Selected Date:</strong> {selectedRangeLabel} ({tripDaysNum} Days)
                              </>
                            ) : (
                              'Click any date in the calendar preview to test the trip duration range.'
                            )}
                          </span>
                          <button type="button" className="trek-btn-select-dates" disabled={!selectedRangeLabel}>
                            Select dates ↗
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* #section-booking: Book This Package H2 & Copy */}
                <div className="trek-details-header-canvas" style={{ marginTop: 18, marginBottom: 0 }}>
                  <div className="trek-details-heading-meta">
                    <span className="trek-vis-anchor-tag">#section-booking</span>
                    <span style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', fontWeight: 600 }}>
                      Booking Information Section (shown between Route Map &amp; Reviews on frontend)
                    </span>
                  </div>
                  <input
                    id="st-book-heading"
                    aria-label={isTour ? 'Book This Tour Section Heading (H2)' : 'Book This Trek Section Heading (H2)'}
                    className="trek-details-heading-input"
                    maxLength={220}
                    value={bookSectionHeading}
                    onChange={(e) => setBookSectionHeading(e.target.value)}
                    placeholder={isTour ? 'Book This Tour' : 'Book This Trek'}
                  />
                  <div className="form-field" style={{ marginTop: 10, marginBottom: 0 }}>
                    <label htmlFor="st-book-body">Booking Section Narrative (Optional override)</label>
                    <RichTextarea
                      id="st-book-body"
                      rows={3}
                      maxLength={2500}
                      value={bookSectionBody}
                      onChange={(e) => setBookSectionBody(e.target.value)}
                      placeholder="We offer guaranteed group joining departures as well as flexible private trips. Check the WE OFFER GROUP DISCOUNT tier table in the sticky booking card on the right..."
                    />
                  </div>
                </div>
              </section>
            );
          })()}

          {/* SECTION 8: PACKING LIST */}
          {show('packing') && (() => {
            const totalGearItems = packingCategories.reduce(
              (sum, cat) => sum + cat.items.filter((it) => it.name.trim() || it.note.trim() || it.qty.trim()).length,
              0
            );
            const previewPackedCount = packingCategories.reduce((sum, cat, catIdx) => {
              return (
                sum +
                cat.items.filter((it, itemIdx) => {
                  const hasContent = it.name.trim() || it.note.trim() || it.qty.trim();
                  return hasContent && Boolean(packedPreviewIds[`${catIdx}-${itemIdx}`]);
                }).length
              );
            }, 0);
            const allCatsCollapsed =
              packingCategories.length > 0 && packingCategories.every((_, idx) => Boolean(collapsedPackingCats[idx]));

            const toggleAllPackingCats = () => {
              const next: Record<number, boolean> = {};
              packingCategories.forEach((_, idx) => {
                next[idx] = !allCatsCollapsed;
              });
              setCollapsedPackingCats(next);
            };

            const loadStandardPackingPreset = () => {
              const presetSource = isTour ? STANDARD_TOUR_PACKING_PRESET : STANDARD_PACKING_PRESET;
              setPackingCategories(
                presetSource.map((preset) => ({
                  category: preset.category,
                  items: preset.items.map(parsePackingItem),
                  bulkMode: false,
                  bulkDraft: preset.items.join('\n'),
                }))
              );
              setCollapsedPackingCats({});
              setPackedPreviewIds({});
              if (!rentalNotice.trim()) {
                setRentalNotice(
                  isTour
                    ? 'Comfort-first Nepal touring essentials — Light Soft Bag Recommended'
                    : "Don't have it? Rent it with us — USD 1/day per item"
                );
              }
              if (!packingIntro.trim()) {
                setPackingIntro(
                  isTour
                    ? 'Check off items as you pack them. Your packing state is saved automatically in your browser! Light seasonal extras are also easily sourced around Thamel or Lakeside before departure.'
                    : 'Check off items as you pack them. Your packing state is saved automatically in your browser!'
                );
              }
              if (!packingBottomNote.trim()) {
                setPackingBottomNote(
                  isTour
                    ? 'This packing list is a guide tailored for comfortable vehicle and flight transfers. For travelers upgrading any leg to a domestic Nepal flight, keep cabin daypacks compact and store surplus trekking bags free of charge at our Kathmandu office or hotel locker.'
                    : 'This packing list is a guide, not a rulebook. On the meeting day in Kathmandu we go through your gear together — anything missing you can rent from us for USD 1 a day per item, or we’ll point you to the right shop for your budget. Almost everything is available in Kathmandu, so first-time trekkers arrive light and leave prepared.'
                );
              }
            };

            const movePackingCat = (idx: number, delta: -1 | 1) => {
              const target = idx + delta;
              if (target < 0 || target >= packingCategories.length) return;
              const next = [...packingCategories];
              [next[idx], next[target]] = [next[target], next[idx]];
              setPackingCategories(next);
              setCollapsedPackingCats((prev) => ({
                ...prev,
                [idx]: Boolean(prev[target]),
                [target]: Boolean(prev[idx]),
              }));
              setPackedPreviewIds({});
            };

            const updatePackingCat = (idx: number, patch: Partial<PackingCategoryEditor>) => {
              setPackingCategories((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
            };

            const toggleCatBulkMode = (idx: number) => {
              setPackingCategories((prev) =>
                prev.map((c, i) => {
                  if (i !== idx) return c;
                  if (!c.bulkMode) {
                    return {
                      ...c,
                      bulkMode: true,
                      bulkDraft: c.items.map(serializePackingItem).filter(Boolean).join('\n'),
                    };
                  }
                  const parsed = toLines(c.bulkDraft || '')
                    .map(parsePackingItem)
                    .filter((item) => item.name || item.note || item.qty);
                  return {
                    ...c,
                    bulkMode: false,
                    items: parsed,
                  };
                })
              );
            };

            const addGearItem = (catIdx: number) => {
              setPackingCategories((prev) =>
                prev.map((c, i) =>
                  i === catIdx
                    ? { ...c, bulkMode: false, items: [...c.items, { name: '', note: '', qty: isTour ? '' : '1' }] }
                    : c
                )
              );
              setCollapsedPackingCats((prev) => ({ ...prev, [catIdx]: false }));
            };

            const updateGearItem = (catIdx: number, itemIdx: number, patch: Partial<PackingGearItem>) => {
              setPackingCategories((prev) =>
                prev.map((c, i) => {
                  if (i !== catIdx) return c;
                  const nextItems = c.items.map((it, j) => (j === itemIdx ? { ...it, ...patch } : it));
                  return { ...c, items: nextItems };
                })
              );
            };

            const moveGearItem = (catIdx: number, itemIdx: number, delta: -1 | 1) => {
              setPackingCategories((prev) =>
                prev.map((c, i) => {
                  if (i !== catIdx) return c;
                  const target = itemIdx + delta;
                  if (target < 0 || target >= c.items.length) return c;
                  const nextItems = [...c.items];
                  [nextItems[itemIdx], nextItems[target]] = [nextItems[target], nextItems[itemIdx]];
                  return { ...c, items: nextItems };
                })
              );
            };

            const removeGearItem = (catIdx: number, itemIdx: number) => {
              setPackingCategories((prev) =>
                prev.map((c, i) =>
                  i === catIdx ? { ...c, items: c.items.filter((_, j) => j !== itemIdx) } : c
                )
              );
            };

            return (
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">
                      8. Packing List &amp; Gear Checklist ({packingCategories.length} Categories · {totalGearItems} Items)
                    </h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Visual 1-to-1 editor mirroring <code>#section-packing</code> on{' '}
                      <code>{isTour ? `/tour/${slug.trim() || 'kathmandu-lumbini-tours'}/` : '/treks/langtang-valley-trek/'}</code>:{' '}
                      {isTour
                        ? 'tour essentials notice + Printable PDF bar, Packed X/Y counter pill, copper-accented 2-column checklists, and bottom Luggage & Comfort Note callout.'
                        : 'rental notice + Printable PDF bar, Packed X/Y counter pill, copper-accented 2-column gear checklists, and bottom Kathmandu gear-check callout.'}
                    </p>
                  </div>
                  <div className="cms-actions-row">
                    {packingCategories.length > 0 && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={toggleAllPackingCats}>
                        {allCatsCollapsed ? 'Expand All Categories' : 'Collapse All Categories'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        const nextIdx = packingCategories.length;
                        setPackingCategories([
                          ...packingCategories,
                          {
                            category: isTour ? 'New Packing Category' : 'New Gear Category',
                            items: [{ name: '', note: '', qty: isTour ? '' : '1' }],
                            bulkMode: false,
                            bulkDraft: '',
                          },
                        ]);
                        setCollapsedPackingCats((prev) => ({ ...prev, [nextIdx]: false }));
                      }}
                    >
                      {isTour ? '+ Add Packing Category' : '+ Add Gear Category'}
                    </button>
                  </div>
                </div>

                {/* Live #section-packing Header Mirror */}
                <div className="trek-pack-header-canvas">
                  <div className="trek-pack-header-top">
                    <div className="trek-pack-header-left">
                      <input
                        id="st-pack-heading"
                        aria-label="Packing Section Heading"
                        className="trek-pack-title-input"
                        value={packingHeading}
                        onChange={(e) => setPackingHeading(e.target.value)}
                        placeholder={
                          isTour
                            ? `Packing List for ${title.trim() || 'Kathmandu Lumbini Tour'}`
                            : `Packing List for ${title.trim() || 'Langtang Valley Trek'}`
                        }
                      />
                      <div className="trek-pack-submeta-row">
                        <div className="trek-pack-rental-field">
                          <span className="trek-pack-rental-prefix">Essential Info:</span>
                          <input
                            id="st-rental"
                            aria-label={isTour ? 'Tour Essentials Notice' : 'Equipment Rental Notice'}
                            className="trek-pack-rental-input"
                            value={rentalNotice}
                            onChange={(e) => setRentalNotice(e.target.value)}
                            placeholder={
                              isTour
                                ? 'Comfort-first Nepal touring essentials — Light Soft Bag Recommended'
                                : "Don't have it? Rent it with us — USD 1/day per item"
                            }
                          />
                        </div>
                        <span className="trek-pack-pdf-pill" title="Rendered on frontend with window.print()">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                          </svg>
                          Printable PDF
                        </span>
                      </div>
                    </div>

                    <div className="trek-pack-counter-pill" title="Click gear checkboxes below to preview interactive packed state">
                      Packed: <strong>{previewPackedCount} / {totalGearItems}</strong>
                    </div>
                  </div>

                  <div className="trek-pack-intro-wrap">
                    <label htmlFor="st-pack-intro" className="trek-pack-intro-label">
                      Packing Section Intro / Helper Line
                    </label>
                    <RichTextarea
                      id="st-pack-intro"
                      rows={2}
                      className="trek-pack-intro-textarea"
                      value={packingIntro}
                      onChange={(e) => setPackingIntro(e.target.value)}
                      placeholder="Check off items as you pack them. Your packing state is saved automatically in your browser!"
                    />
                  </div>
                </div>

                {/* Categorized 2-Column Gear Sections */}
                {packingCategories.length === 0 ? (
                  <div className="trek-pack-empty">
                    <div className="trek-pack-empty-title">
                      {isTour ? 'No tour packing categories added yet' : 'No gear categories added yet'}
                    </div>
                    <p>
                      {isTour ? (
                        <>
                          Mirror <code>/tour/kathmandu-lumbini-tours/</code> with categorized 2-column checklist cards (Documents &amp; Essentials, Clothing &amp; Temple Attire, Footwear &amp; Daypack, Electronics &amp; Comfort).
                        </>
                      ) : (
                        <>
                          Mirror <code>/treks/langtang-valley-trek/</code> with categorized 2-column checklist cards (Hiking Gear, Garments, Sleeping, Toiletries &amp; Hygiene, Electronics, Miscellaneous).
                        </>
                      )}
                    </p>
                    <div className="cms-actions-row" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={loadStandardPackingPreset}
                      >
                        {isTour
                          ? 'Load Standard Tour Kit (14 Items)'
                          : 'Load Standard 6-Category Kit (70 Items)'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          setPackingCategories([
                            isTour
                              ? {
                                  category: 'Documents & Essentials',
                                  items: [{ name: 'Passport', note: '6+ months validity & Nepal visa details', qty: '' }],
                                  bulkMode: false,
                                  bulkDraft: '',
                                }
                              : {
                                  category: 'Hiking Gear',
                                  items: [{ name: 'Trekking Poles', note: 'Trail stabilizers, save those knees downhill!', qty: '1 pair' }],
                                  bulkMode: false,
                                  bulkDraft: '',
                                },
                          ])
                        }
                      >
                        + Start with 1 Empty Category
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="trek-pack-categories-stack">
                    {packingCategories.map((cat, catIdx) => {
                      const isCollapsed = Boolean(collapsedPackingCats[catIdx]);
                      const activeItemCount = cat.items.filter((it) => it.name.trim() || it.note.trim() || it.qty.trim()).length;

                      return (
                        <div key={catIdx} className="trek-pack-category-block">
                          <div className="trek-pack-cat-head">
                            <div className="trek-pack-cat-title-wrap">
                              <input
                                aria-label={`Category ${catIdx + 1} title`}
                                className="trek-pack-cat-title-input"
                                value={cat.category}
                                placeholder="Category Title (e.g. Hiking Gear)"
                                onChange={(e) => updatePackingCat(catIdx, { category: e.target.value })}
                              />
                              <span className="trek-pack-cat-count">
                                ({activeItemCount} {activeItemCount === 1 ? 'item' : 'items'})
                              </span>
                            </div>

                            <div className="cms-actions-row">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => toggleCatBulkMode(catIdx)}
                              >
                                {cat.bulkMode ? 'Card Grid Mode' : 'Bulk Edit (1/line)'}
                              </button>
                              {!cat.bulkMode && (
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => addGearItem(catIdx)}
                                >
                                  + Add Item
                                </button>
                              )}
                              <button
                                type="button"
                                className="trek-tier-icon-btn"
                                disabled={catIdx === 0}
                                title="Move category up"
                                aria-label={`Move ${cat.category} up`}
                                onClick={() => movePackingCat(catIdx, -1)}
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="trek-tier-icon-btn"
                                disabled={catIdx === packingCategories.length - 1}
                                title="Move category down"
                                aria-label={`Move ${cat.category} down`}
                                onClick={() => movePackingCat(catIdx, 1)}
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="trek-tier-icon-btn"
                                title={isCollapsed ? 'Expand category' : 'Collapse category'}
                                aria-label={isCollapsed ? `Expand ${cat.category}` : `Collapse ${cat.category}`}
                                onClick={() =>
                                  setCollapsedPackingCats((prev) => ({ ...prev, [catIdx]: !prev[catIdx] }))
                                }
                              >
                                {isCollapsed ? '▸' : '▾'}
                              </button>
                              <button
                                type="button"
                                className="trek-tier-icon-btn danger"
                                title="Remove category"
                                aria-label={`Remove ${cat.category}`}
                                onClick={() =>
                                  setPackingCategories((prev) => prev.filter((_, i) => i !== catIdx))
                                }
                              >
                                ✕
                              </button>
                            </div>
                          </div>

                          {!isCollapsed && (
                            cat.bulkMode ? (
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label>
                                  Bulk Gear Items (1 per line; format: <code>Item Name — Helpful tip • Qty</code>)
                                </label>
                                <textarea
                                  rows={Math.min(14, Math.max(5, cat.items.length + 1))}
                                  value={cat.bulkDraft ?? ''}
                                  placeholder="Trekking Poles — Trail stabilizers, save those knees downhill! • 1 pair"
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    const parsed = toLines(val)
                                      .map(parsePackingItem)
                                      .filter((item) => item.name || item.note || item.qty);
                                    updatePackingCat(catIdx, { bulkDraft: val, items: parsed });
                                  }}
                                />
                              </div>
                            ) : (
                              <div className="trek-pack-gear-grid">
                                {cat.items.map((item, itemIdx) => {
                                  const previewKey = `${catIdx}-${itemIdx}`;
                                  const isPacked = Boolean(packedPreviewIds[previewKey]);
                                  const serializedLen = serializePackingItem(item).length;

                                  return (
                                    <div
                                      key={itemIdx}
                                      className={`trek-pack-item-card ${isPacked ? 'is-packed' : ''}`}
                                    >
                                      <input
                                        type="checkbox"
                                        className="trek-pack-item-checkbox"
                                        checked={isPacked}
                                        aria-label={`Preview pack toggle for ${item.name || `item ${itemIdx + 1}`}`}
                                        title="Click to preview packed state"
                                        onChange={(e) =>
                                          setPackedPreviewIds((prev) => ({
                                            ...prev,
                                            [previewKey]: e.target.checked,
                                          }))
                                        }
                                      />

                                      <div className="trek-pack-item-body">
                                        <div className="trek-pack-item-top-row">
                                          <input
                                            aria-label={`${cat.category} item ${itemIdx + 1} name`}
                                            className="trek-pack-item-name-input"
                                            value={item.name}
                                            placeholder="Gear item name (e.g. Trekking Poles)"
                                            onChange={(e) =>
                                              updateGearItem(catIdx, itemIdx, { name: e.target.value })
                                            }
                                          />
                                          <div className="trek-pack-item-actions">
                                            {serializedLen > 240 && (
                                              <span
                                                style={{
                                                  fontSize: '0.66rem',
                                                  fontWeight: 700,
                                                  color: serializedLen >= 300 ? 'var(--nht-danger)' : '#b45309',
                                                }}
                                              >
                                                {serializedLen}/300
                                              </span>
                                            )}
                                            <button
                                              type="button"
                                              className="trek-pack-mini-btn"
                                              disabled={itemIdx === 0}
                                              title="Move item up"
                                              onClick={() => moveGearItem(catIdx, itemIdx, -1)}
                                            >
                                              ↑
                                            </button>
                                            <button
                                              type="button"
                                              className="trek-pack-mini-btn"
                                              disabled={itemIdx === cat.items.length - 1}
                                              title="Move item down"
                                              onClick={() => moveGearItem(catIdx, itemIdx, 1)}
                                            >
                                              ↓
                                            </button>
                                            <button
                                              type="button"
                                              className="trek-pack-mini-btn danger"
                                              title="Remove gear item"
                                              onClick={() => removeGearItem(catIdx, itemIdx)}
                                            >
                                              ✕
                                            </button>
                                          </div>
                                        </div>

                                        <div className="trek-pack-item-meta-row">
                                          <input
                                            aria-label={`${cat.category} item ${itemIdx + 1} description`}
                                            className="trek-pack-item-note-input"
                                            value={item.note}
                                            placeholder={
                                              isTour
                                                ? 'Short description / tip (e.g. 6+ months validity & Nepal visa details)'
                                                : 'Short note / tip (e.g. Trail stabilizers, save those knees downhill!)'
                                            }
                                            onChange={(e) =>
                                              updateGearItem(catIdx, itemIdx, { note: e.target.value })
                                            }
                                          />
                                          <span className="trek-pack-bullet-sep" aria-hidden="true">•</span>
                                          <input
                                            aria-label={`${cat.category} item ${itemIdx + 1} quantity`}
                                            className="trek-pack-item-qty-input"
                                            value={item.qty}
                                            placeholder={isTour ? 'Qty (optional)' : 'Qty (e.g. 1 pair)'}
                                            onChange={(e) =>
                                              updateGearItem(catIdx, itemIdx, { qty: e.target.value })
                                            }
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}

                                <button
                                  type="button"
                                  className="trek-pack-add-item-tile"
                                  onClick={() => addGearItem(catIdx)}
                                >
                                  + Add Item to {cat.category.trim() || 'Category'}
                                </button>
                              </div>
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Bottom Callout Mirroring Live #section-packing */}
                <div className={`trek-pack-bottom-callout ${isTour ? 'is-tour' : ''}`}>
                  <div className="trek-pack-bottom-callout-head">
                    <label htmlFor="st-pack-bottom">
                      {isTour
                        ? 'Bottom Luggage & Comfort Note'
                        : 'Bottom Kathmandu Gear-Check & Rental Note'}
                    </label>
                    <span className="trek-pack-bottom-badge">
                      {isTour ? 'Mirrors bottom warm tour callout' : 'Mirrors bottom emerald callout'}
                    </span>
                  </div>
                  <RichTextarea
                    id="st-pack-bottom"
                    rows={3}
                    className="trek-pack-bottom-textarea"
                    value={packingBottomNote}
                    onChange={(e) => setPackingBottomNote(e.target.value)}
                    placeholder={
                      isTour
                        ? 'Modest attire covering shoulders and knees is appreciated inside sacred shrines and monasteries. Comfortable slip-on shoes make temple visits effortless.'
                        : 'This packing list is a guide, not a rulebook. On the meeting day in Kathmandu we go through your gear together — anything missing you can rent from us for USD 1 a day per item, or we’ll point you to the right shop for your budget. Almost everything is available in Kathmandu, so first-time trekkers arrive light and leave prepared.'
                    }
                  />
                </div>
              </section>
            );
          })()}

          {/* SECTION 9: READ BEFORE YOU BOOK */}
          {show('details') && (
            <DetailsSectionEditor
              trekTitle={title}
              durationDays={Number(durationDays) || 11}
              whatsappNumber={whatsappNumber}
              isTour={isTour}
              detailsHeading={detailsHeading}
              onDetailsHeadingChange={setDetailsHeading}
              detailsIntro={detailsIntro}
              onDetailsIntroChange={setDetailsIntro}
              detailsSupportNote={detailsSupportNote}
              onDetailsSupportNoteChange={setDetailsSupportNote}
              topics={topics}
              onTopicsChange={setTopics}
            />
          )}

          {/* SECTION 10: ALTITUDE PROFILE, WEATHER & ROUTE MAP */}
          {show('visuals') && (
            <VisualsSectionEditor
              trekTitle={title}
              startPoint={startPoint}
              endPoint={endPoint}
              altitudeKey={altitudeKey}
              onAltitudeKeyChange={setAltitudeKey}
              weatherKey={weatherKey}
              onWeatherKeyChange={setWeatherKey}
              altitudeTitle={altitudeTitle}
              onAltitudeTitleChange={setAltitudeTitle}
              altitudeIntro={altitudeIntro}
              onAltitudeIntroChange={setAltitudeIntro}
              altitudeRouteInfo={altitudeRouteInfo}
              onAltitudeRouteInfoChange={setAltitudeRouteInfo}
              weatherTitle={weatherTitle}
              onWeatherTitleChange={setWeatherTitle}
              weatherIntro={weatherIntro}
              onWeatherIntroChange={setWeatherIntro}
              mapTitle={mapTitle}
              onMapTitleChange={setMapTitle}
              mapImageSrc={mapImageSrc}
              onMapImageSrcChange={setMapImageSrc}
              mapImageAlt={mapImageAlt}
              onMapImageAltChange={setMapImageAlt}
              itineraries={itineraries}
              galleryUrls={galleryUrls}
              mediaItems={imageMediaItems}
              defaultUploadFolder={defaultUploadFolder}
              onMediaUploaded={onMediaUploaded}
              resolvePreviewSrc={resolvePreviewSrc}
            />
          )}

          {/* SECTION 11: REVIEWS, DESTINATIONS & DISPLAY SETTINGS */}
          {show('reviews') && (
            <ReviewsDestinationsEditor
              trekTitle={title}
              currentSlug={slug}
              regionName={regions.find((r) => r.id === regionId)?.name || trekRegion || ''}
              reviewsHeading={reviewsHeading}
              onReviewsHeadingChange={setReviewsHeading}
              reviewsSubheading={reviewsSubheading}
              onReviewsSubheadingChange={setReviewsSubheading}
              reviewsStats={reviewsStats}
              onReviewsStatsChange={setReviewsStats}
              averageScore={averageScore}
              onAverageScoreChange={setAverageScore}
              platformCounts={platformCounts}
              onPlatformCountsChange={setPlatformCounts}
              platformReviews={platformReviews}
              onPlatformReviewsChange={setPlatformReviews}
              videoReviews={videoReviews}
              onVideoReviewsChange={setVideoReviews}
              customerReviews={customerReviews}
              onCustomerReviewsChange={setCustomerReviews}
              regionReturnTitle={regionReturnTitle}
              onRegionReturnTitleChange={setRegionReturnTitle}
              regionReturnSubtitle={regionReturnSubtitle}
              onRegionReturnSubtitleChange={setRegionReturnSubtitle}
              ymlEyebrow={ymlEyebrow}
              onYmlEyebrowChange={setYmlEyebrow}
              ymlHeading={ymlHeading}
              onYmlHeadingChange={setYmlHeading}
              ymlSubtitle={ymlSubtitle}
              onYmlSubtitleChange={setYmlSubtitle}
              relatedTreks={relatedTreks}
              onRelatedTreksChange={setRelatedTreks}
              destinations={destinations}
              destinationIds={destinationIds}
              onDestinationIdsChange={setDestinationIds}
              availablePackages={availablePackages}
              mediaItems={imageMediaItems}
              resolvePreviewSrc={resolvePreviewSrc}
            />
          )}

          {/* SECTION 12: FREQUENTLY ASKED QUESTIONS */}
          {show('faqs') && (
            <FaqSectionEditor
              trekTitle={title}
              durationDays={Number(durationDays) || 11}
              faqsHeading={faqsHeading}
              onFaqsHeadingChange={setFaqsHeading}
              faqsIntro={faqsIntro}
              onFaqsIntroChange={setFaqsIntro}
              faqs={faqs}
              onFaqsChange={setFaqs}
            />
          )}

          {/* SECTION 13: SEO & PUBLICATION WORKFLOW */}
          {show('seo') && (() => {
            const selectedRegionObj = regions.find((r) => r.id === regionId);
            const cleanSlug = slug.trim() || (isTour ? 'your-tour-slug' : 'your-trek-slug');
            const defaultCanon = buildDefaultCanonicalUrl(cleanSlug, isTour);
            const effectiveCanon = canonicalUrl.trim() || defaultCanon;

            const daysNum = Number(durationDays) || 0;
            const autoMetaTitle = title.trim()
              ? `${title.trim()}${daysNum > 0 && !title.includes(String(daysNum)) ? ` (${daysNum} Days)` : ''} — Namaste Hiking Trek`
              : isTour
                ? 'Kathmandu Cultural Heritage Tour (4 Days) — Namaste Hiking Trek'
                : 'Langtang Valley Trek (11 Days) — Namaste Hiking Trek';
            const autoMetaDesc =
              shortDescription.trim() ||
              (isTour
                ? `Guided ${daysNum || 4}-day Nepal ${category.toLowerCase().replace('_', ' ')} tour with certified local guides and transparent pricing.`
                : `Guided ${daysNum || 11}-day Himalayan trek in ${selectedRegionObj?.name || 'Nepal'} with certified local guides and transparent pricing.`);

            const effectiveSerpTitle = metaTitle.trim() || autoMetaTitle;
            const effectiveSerpDesc = metaDescription.trim() || autoMetaDesc;

            const heroFallbackImg = galleryUrls[0]?.src?.trim() || '';

            const metaTitleLen = metaTitle.trim().length;
            const metaDescLen = metaDescription.trim().length;

            const getLengthBadge = (len: number, minOpt: number, maxOpt: number, maxHard: number) => {
              if (len === 0) return { label: 'Using auto fallback', tone: 'neutral' };
              if (len < minOpt) return { label: `${len}/${maxOpt} · Too short`, tone: 'warn' };
              if (len <= maxOpt) return { label: `${len}/${maxOpt} · Optimal`, tone: 'good' };
              if (len <= maxHard) return { label: `${len}/${maxOpt} · May truncate`, tone: 'warn' };
              return { label: `${len}/${maxHard} · Over limit`, tone: 'bad' };
            };

            const titleBadge = getLengthBadge(metaTitleLen, 30, 60, 255);
            const descBadge = getLengthBadge(metaDescLen, 110, 160, 500);

            const autoJsonLd = buildTrekStructuredData({
              isTour,
              title,
              slug: cleanSlug,
              regionName: selectedRegionObj?.name || trekRegion || '',
              regionSlug: selectedRegionObj?.slug || 'nepal',
              description: effectiveSerpDesc,
              durationDays,
              priceAmount,
              currency,
              canonicalUrl: effectiveCanon,
              imageUrl: heroFallbackImg,
              itineraries,
              faqs,
            });
            const autoJsonLdString = JSON.stringify(autoJsonLd, null, 2);

            let customJsonError: string | null = null;
            if (useCustomJsonLd && customJsonLdText.trim()) {
              try {
                const parsed = JSON.parse(customJsonLdText);
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                  customJsonError = 'Root JSON-LD value must be a JSON object ({ "@context": ... }).';
                }
              } catch (err) {
                customJsonError = err instanceof Error ? err.message : 'Invalid JSON syntax';
              }
            }

            const displayedJsonLd = useCustomJsonLd && customJsonLdText.trim() ? customJsonLdText : autoJsonLdString;

            const handleAutoFillSeo = () => {
              if (!metaTitle.trim()) setMetaTitle(autoMetaTitle.slice(0, 120));
              if (!metaDescription.trim()) setMetaDescription(autoMetaDesc.slice(0, 320));
              if (!canonicalUrl.trim()) setCanonicalUrl(defaultCanon);
            };

            const handleCopyJsonLd = async () => {
              try {
                await navigator.clipboard.writeText(displayedJsonLd);
                setCopiedJsonLd(true);
                window.setTimeout(() => setCopiedJsonLd(false), 1800);
              } catch {
                // Clipboard unavailable in restricted browser context
              }
            };

            const statusMeta: Record<string, { label: string; hint: string; tone: string }> = {
              DRAFT: {
                label: 'Draft (Hidden)',
                hint: 'Visible only inside the Admin CMS. Hidden from public APIs and sitemap.',
                tone: 'draft',
              },
              PUBLISHED: {
                label: 'Published (Live)',
                hint: 'Publicly accessible on the website and eligible for sitemap indexing.',
                tone: 'published',
              },
              SCHEDULED: {
                label: 'Scheduled Release',
                hint: 'Automatically goes live at the scheduled date and time below.',
                tone: 'scheduled',
              },
              ARCHIVED: {
                label: 'Archived',
                hint: 'Retired from public listings while preserving historical database records.',
                tone: 'archived',
              },
            };
            const currentStatusMeta = statusMeta[status] || statusMeta.DRAFT;

            const checklistItems = [
              { ok: seoReadyChecks[0], text: 'Meta title between 30–65 characters' },
              { ok: seoReadyChecks[1], text: 'Meta description between 100–165 characters' },
              { ok: seoReadyChecks[2], text: 'Valid HTTPS canonical URL configured' },
              { ok: seoReadyChecks[3], text: 'Hero gallery photo available' },
              { ok: seoReadyChecks[4], text: 'Indexable & included in sitemap.xml' },
            ];

            return (
              <section className="trek-studio-section">
                <div className="trek-studio-section-head">
                  <div>
                    <h2 className="trek-studio-section-title">13. SEO Metadata, Structured Data &amp; Publication Status</h2>
                    <div className="trek-studio-accent-bar" />
                    <p className="trek-studio-section-sub">
                      Manage publication lifecycle, Google search snippets, sitemap directives, and Schema.org <code>TouristTrip</code> JSON-LD for <code>/{routeSegment}/{cleanSlug}/</code>.
                    </p>
                  </div>
                  <div className="cms-actions-row">
                    <span className={`trek-seo-score-pill ${seoReadyCount >= 4 ? 'is-ready' : seoReadyCount >= 2 ? 'is-partial' : 'is-low'}`}>
                      SEO Readiness: {seoReadyCount} / 5
                    </span>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleAutoFillSeo}>
                      Auto-Fill Empty Fields
                    </button>
                  </div>
                </div>

                {/* PANEL A: PUBLICATION WORKFLOW & VISIBILITY */}
                <div className="trek-seo-panel">
                  <div className="trek-seo-panel-head">
                    <div>
                      <h3 className="trek-seo-panel-title">Publication Workflow &amp; Crawling</h3>
                      <p className="trek-seo-panel-sub">Control visibility, homepage featuring, ordering, and search crawler directives.</p>
                    </div>
                    <span className={`trek-seo-status-badge tone-${currentStatusMeta.tone}`}>
                      <span className="trek-seo-status-dot" />
                      {currentStatusMeta.label}
                    </span>
                  </div>

                  <div className="trek-seo-pub-grid">
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor="st-status">Publication Status</label>
                      <select
                        id="st-status"
                        disabled={!canPublish}
                        value={status}
                        onChange={(e) => setStatus(e.target.value as any)}
                      >
                        <option value="DRAFT">DRAFT — Internal editing only</option>
                        <option value="PUBLISHED">PUBLISHED — Live on website</option>
                        <option value="SCHEDULED">SCHEDULED — Auto-publish on date</option>
                        <option value="ARCHIVED">ARCHIVED — Retired from catalog</option>
                      </select>
                      <div className="trek-seo-field-hint">
                        {!canPublish ? `Publishing requires ${isTour ? 'tours:publish' : 'packages:publish'} permission (saved as DRAFT).` : currentStatusMeta.hint}
                      </div>
                    </div>

                    {status === 'SCHEDULED' ? (
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label htmlFor="st-scheduled-at">Scheduled Publish Date &amp; Time *</label>
                        <input
                          id="st-scheduled-at"
                          type="datetime-local"
                          required
                          value={scheduledAt}
                          onChange={(e) => setScheduledAt(e.target.value)}
                        />
                        <div className="trek-seo-field-hint">
                          Package remains hidden until this date/time passes.
                        </div>
                      </div>
                    ) : (
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label htmlFor="st-order">Catalog Display Order</label>
                        <input
                          id="st-order"
                          type="number"
                          min={0}
                          value={displayOrder}
                          onChange={(e) => setDisplayOrder(e.target.value)}
                        />
                        <div className="trek-seo-field-hint">
                          Lower numbers appear earlier in trek listings (0 = default).
                        </div>
                      </div>
                    )}

                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor="st-robots">Robots Directive</label>
                      <select
                        id="st-robots"
                        value={robotsDirective}
                        onChange={(e) => setRobotsDirective(e.target.value)}
                      >
                        <option value="index,follow">index,follow (Recommended)</option>
                        <option value="noindex,follow">noindex,follow</option>
                        <option value="index,nofollow">index,nofollow</option>
                        <option value="noindex,nofollow">noindex,nofollow</option>
                      </select>
                      <div className="trek-seo-field-hint">
                        Controls search engine indexing &amp; link crawling.
                      </div>
                    </div>

                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label htmlFor="st-priority">Sitemap Priority</label>
                      <select
                        id="st-priority"
                        value={sitemapPriority}
                        onChange={(e) => setSitemapPriority(e.target.value)}
                        disabled={!includeInSitemap}
                      >
                        <option value="1">1.0 — Flagship Trek</option>
                        <option value="0.9">0.9 — High Priority</option>
                        <option value="0.8">0.8 — Standard Trek (Default)</option>
                        <option value="0.6">0.6 — Secondary Route</option>
                        <option value="0.4">0.4 — Low Priority</option>
                      </select>
                      <div className="trek-seo-field-hint">
                        Relative crawl weight inside <code>sitemap.xml</code>.
                      </div>
                    </div>
                  </div>

                  {status === 'SCHEDULED' && (
                    <div className="form-field" style={{ marginTop: 12, marginBottom: 0, maxWidth: 260 }}>
                      <label htmlFor="st-order">Catalog Display Order</label>
                      <input
                        id="st-order"
                        type="number"
                        min={0}
                        value={displayOrder}
                        onChange={(e) => setDisplayOrder(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="trek-seo-toggle-row">
                    <label className={`trek-seo-toggle-card ${isFeatured ? 'is-checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                      />
                      <div>
                        <strong>Featured on Homepage</strong>
                        <span>Highlight this {isTour ? 'tour' : 'trek'} in homepage featured collections and top picks.</span>
                      </div>
                    </label>

                    <label className={`trek-seo-toggle-card ${includeInSitemap ? 'is-checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={includeInSitemap}
                        onChange={(e) => setIncludeInSitemap(e.target.checked)}
                      />
                      <div>
                        <strong>Include in sitemap.xml</strong>
                        <span>Automatically list <code>/{routeSegment}/{cleanSlug}/</code> for Google &amp; Bing discovery.</span>
                      </div>
                    </label>
                  </div>

                  {initial.publishedAt && (
                    <div className="trek-seo-published-meta">
                      First published: <strong>{new Date(initial.publishedAt).toLocaleString()}</strong>
                    </div>
                  )}
                </div>

                {/* PANEL B: SEARCH ENGINE METADATA + LIVE GOOGLE SERP PREVIEW */}
                <div className="trek-seo-split-grid">
                  <div className="trek-seo-panel" style={{ marginBottom: 0 }}>
                    <div className="trek-seo-panel-head">
                      <div>
                        <h3 className="trek-seo-panel-title">Search Engine Metadata</h3>
                        <p className="trek-seo-panel-sub">Title tag, meta description, and canonical URL for search results.</p>
                      </div>
                    </div>

                    <div className="form-field">
                      <div className="trek-seo-label-row">
                        <label htmlFor="st-mtitle">SEO Meta Title</label>
                        <span className={`trek-seo-meter tone-${titleBadge.tone}`}>{titleBadge.label}</span>
                      </div>
                      <input
                        id="st-mtitle"
                        maxLength={255}
                        value={metaTitle}
                        onChange={(e) => setMetaTitle(e.target.value)}
                        placeholder={autoMetaTitle}
                      />
                    </div>

                    <div className="form-field">
                      <div className="trek-seo-label-row">
                        <label htmlFor="st-canon">Canonical URL</label>
                        <button
                          type="button"
                          className="trek-seo-inline-action"
                          onClick={() => setCanonicalUrl(defaultCanon)}
                        >
                          Use Default URL
                        </button>
                      </div>
                      <input
                        id="st-canon"
                        type="url"
                        maxLength={500}
                        value={canonicalUrl}
                        onChange={(e) => setCanonicalUrl(e.target.value)}
                        placeholder={defaultCanon}
                      />
                      {canonicalUrl.trim() && !/^https?:\/\/\S+\.\S+/i.test(canonicalUrl.trim()) && (
                        <div className="trek-seo-field-error">Must be a full URL starting with https:// or http://</div>
                      )}
                    </div>

                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <div className="trek-seo-label-row">
                        <label htmlFor="st-mdesc">SEO Meta Description</label>
                        <span className={`trek-seo-meter tone-${descBadge.tone}`}>{descBadge.label}</span>
                      </div>
                      <textarea
                        id="st-mdesc"
                        rows={3}
                        maxLength={500}
                        value={metaDescription}
                        onChange={(e) => setMetaDescription(e.target.value)}
                        placeholder={autoMetaDesc}
                      />
                    </div>
                  </div>

                  {/* LIVE GOOGLE SERP PREVIEW + READINESS CHECKLIST */}
                  <div className="trek-seo-preview-col">
                    <div className="trek-seo-serp-card">
                      <div className="trek-seo-preview-label">Google Search Snippet Preview</div>
                      <div className="trek-serp-site-row">
                        <span className="trek-serp-favicon" aria-hidden="true">N</span>
                        <div>
                          <div className="trek-serp-site-name">Namaste Hiking Trek</div>
                          <div className="trek-serp-url">
                            https://namastehikingtrek.com › {routeSegment} › {cleanSlug}
                          </div>
                        </div>
                      </div>
                      <div className="trek-serp-title">{truncateSerp(effectiveSerpTitle, 64)}</div>
                      <div className="trek-serp-desc">{truncateSerp(effectiveSerpDesc, 160)}</div>
                    </div>

                    <div className="trek-seo-checklist-card">
                      <div className="trek-seo-preview-label" style={{ marginBottom: 8 }}>SEO Quality Checklist</div>
                      <ul className="trek-seo-checklist">
                        {checklistItems.map((item, idx) => (
                          <li key={idx} className={item.ok ? 'is-ok' : 'is-pending'}>
                            <span className="trek-seo-check-icon" aria-hidden="true">
                              {item.ok ? '✓' : '○'}
                            </span>
                            <span>{item.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* PANEL D: STRUCTURED DATA (JSON-LD) */}
                <div className="trek-seo-panel" style={{ marginTop: 18, marginBottom: 0 }}>
                  <div className="trek-seo-panel-head" style={{ marginBottom: showJsonLdPanel ? 14 : 0 }}>
                    <div>
                      <h3 className="trek-seo-panel-title">
                        Schema.org Structured Data (<code>application/ld+json</code>)
                      </h3>
                      <p className="trek-seo-panel-sub">
                        Auto-generated <code>TouristTrip</code> + <code>BreadcrumbList</code> graph ({itineraries.length} itinerary {itineraries.length === 1 ? 'day' : 'days'}, {currency} {priceAmount || '0'}).
                      </p>
                    </div>
                    <div className="cms-actions-row">
                      <span className={`trek-seo-meter ${customJsonError ? 'tone-bad' : 'tone-good'}`}>
                        {useCustomJsonLd ? (customJsonError ? 'Invalid Custom JSON' : 'Custom JSON-LD Active') : 'Auto-Generated Valid'}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void handleCopyJsonLd()}
                      >
                        {copiedJsonLd ? 'Copied!' : 'Copy JSON-LD'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setShowJsonLdPanel((v) => !v)}
                      >
                        {showJsonLdPanel ? 'Hide Schema' : 'Inspect / Override Schema'}
                      </button>
                    </div>
                  </div>

                  {showJsonLdPanel && (
                    <div>
                      <div className="trek-seo-jsonld-toolbar">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0, fontSize: '0.82rem', fontWeight: 600 }}>
                          <input
                            type="checkbox"
                            checked={useCustomJsonLd}
                            onChange={(e) => {
                              const next = e.target.checked;
                              setUseCustomJsonLd(next);
                              if (next && !customJsonLdText.trim()) {
                                setCustomJsonLdText(autoJsonLdString);
                              }
                            }}
                            style={{ width: 'auto' }}
                          />
                          Override auto-generated JSON-LD with custom schema
                        </label>
                        {useCustomJsonLd && (
                          <button
                            type="button"
                            className="trek-seo-inline-action"
                            onClick={() => setCustomJsonLdText(autoJsonLdString)}
                          >
                            Reset to Auto-Generated
                          </button>
                        )}
                      </div>

                      {useCustomJsonLd ? (
                        <div className="form-field" style={{ marginBottom: 0 }}>
                          <textarea
                            rows={12}
                            className="trek-seo-jsonld-textarea"
                            value={customJsonLdText}
                            onChange={(e) => setCustomJsonLdText(e.target.value)}
                            spellCheck={false}
                          />
                          {customJsonError && (
                            <div className="trek-seo-field-error">{customJsonError}</div>
                          )}
                        </div>
                      ) : (
                        <pre className="trek-seo-jsonld-pre">{autoJsonLdString}</pre>
                      )}
                    </div>
                  )}
                </div>
              </section>
            );
          })()}
          {editorMode === 'guided' && (
            <div className="nht-step-footer-nav">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={currentStepIndex <= 0}
                onClick={() => {
                  const prev = GUIDED_STEPS[currentStepIndex - 1];
                  if (prev) {
                    setGuidedStep(prev.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              >
                ← Previous Step
              </button>
              <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                Step {currentStepIndex + 1} of {GUIDED_STEPS.length}
                {isDirty ? ' · Unsaved changes' : ''}
              </div>
              {currentStepIndex < GUIDED_STEPS.length - 1 ? (
                <button
                  key="next-step-btn"
                  type="button"
                  className="btn btn-primary"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const next = GUIDED_STEPS[currentStepIndex + 1];
                    if (next) {
                      setGuidedStep(next.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                >
                  Next: {GUIDED_STEPS[currentStepIndex + 1].label} →
                </button>
              ) : (
                <button key="save-finish-btn" type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save & Finish'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
