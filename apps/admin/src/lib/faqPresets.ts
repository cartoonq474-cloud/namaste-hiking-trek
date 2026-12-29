export type TrekFaqCategoryKey =
  | 'general'
  | 'permits'
  | 'accommodation'
  | 'health'
  | 'payments'
  | 'cultural';

export interface TrekFaqItem {
  id?: string;
  question: string;
  answer: string;
  category: string;
  isFeatured?: boolean;
  status?: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
}

export const TREK_FAQ_CATEGORIES: Array<{
  key: TrekFaqCategoryKey;
  label: string;
  description: string;
}> = [
  {
    key: 'general',
    label: 'General Information',
    description: 'Best season, duration, difficulty, solo travelers, and route highlights.',
  },
  {
    key: 'permits',
    label: 'Permits and Logistics',
    description: 'Required permits, transport/flights, porters, and luggage storage.',
  },
  {
    key: 'accommodation',
    label: 'Accommodation and Food',
    description: 'Teahouse rooms, meals, drinking water, hot showers, and charging.',
  },
  {
    key: 'health',
    label: 'Health and Safety',
    description: 'Acclimatization schedule, altitude sickness, guides, and evacuation.',
  },
  {
    key: 'payments',
    label: 'Payments & Extra Costs',
    description: 'Booking deposits, trail cash in NPR, tipping guidelines, and add-ons.',
  },
  {
    key: 'cultural',
    label: 'Cultural Insights',
    description: 'Local communities, monastery etiquette, photography, and traditions.',
  },
];

export interface FaqCategoryMeta {
  key: string;
  label: string;
  description: string;
  placement?: string;
}

export const GLOBAL_FAQ_CATEGORIES: FaqCategoryMeta[] = [
  {
    key: 'safety',
    label: 'Safety & Permits',
    description: 'TIMS, conservation permits, licensed guides, and travel insurance.',
    placement: 'Homepage #faq',
  },
  {
    key: 'choosing',
    label: 'Choosing a Trek',
    description: 'Best trekking seasons, fitness levels, and picking the right route.',
    placement: 'Homepage #faq',
  },
  {
    key: 'altitude',
    label: 'Altitude & AMS',
    description: 'Acclimatization days, pulse oximeter checks, and AMS prevention.',
    placement: 'Homepage #faq',
  },
  {
    key: 'custom',
    label: 'Tailor-Made Trips',
    description: 'Private departures, flexible pacing, and custom itinerary options.',
    placement: 'Homepage #faq',
  },
  {
    key: 'reviews',
    label: 'Reviews & Guides',
    description: 'How traveler reviews are verified and how to request specific guides.',
    placement: '/reviews page',
  },
];

export const EXTRA_FAQ_CATEGORY_LABELS: Record<string, string> = {
  booking: 'Booking & Reservations',
  packing: 'Packing & Porters',
  equipment: 'Gear & Equipment',
  transport: 'Transport & Flights',
  practical: 'Practical Information',
  helicopter: 'Helicopter Logistics',
};

export interface ReviewPlatformMeta {
  key: string;
  label: string;
  color: string;
  bg: string;
}

export const REVIEW_PLATFORMS: ReviewPlatformMeta[] = [
  { key: 'google', label: 'Google', color: '#1d4ed8', bg: '#eff6ff' },
  { key: 'tripadvisor', label: 'TripAdvisor', color: '#047857', bg: '#ecfdf5' },
  { key: 'trustpilot', label: 'Trustpilot', color: '#0f766e', bg: '#f0fdfa' },
  { key: 'facebook', label: 'Facebook', color: '#1e40af', bg: '#eef2ff' },
  { key: 'direct', label: 'Direct Website', color: '#b45309', bg: '#fffbeb' },
];

export function getReviewPlatformMeta(raw?: string | null): ReviewPlatformMeta {
  const norm = (raw || 'direct').trim().toLowerCase();
  const found = REVIEW_PLATFORMS.find((p) => p.key === norm || p.label.toLowerCase() === norm);
  if (found) return found;
  return {
    key: norm || 'direct',
    label: raw?.trim() || 'Direct Website',
    color: '#475569',
    bg: '#f1f5f9',
  };
}

export function getFaqCategoryLabel(categoryKey: string): string {
  const norm = (categoryKey || 'general').trim().toLowerCase();
  const globalMatch = GLOBAL_FAQ_CATEGORIES.find((c) => c.key === norm);
  if (globalMatch) return globalMatch.label;
  const found = TREK_FAQ_CATEGORIES.find((c) => c.key === norm);
  if (found) return found.label;
  if (EXTRA_FAQ_CATEGORY_LABELS[norm]) return EXTRA_FAQ_CATEGORY_LABELS[norm];
  return categoryKey
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ') || 'General Information';
}

export function buildStandardTrekFaqs(trekTitle?: string, durationDays?: number): TrekFaqItem[] {
  const cleanTitle = (trekTitle || '').trim() || 'Himalayan Trek';
  const days = durationDays && durationDays > 0 ? durationDays : 11;

  return [
    // General Information
    {
      question: `When is the best time to do the ${cleanTitle}?`,
      answer:
        'Autumn (September to November) and Spring (March to May) are the best seasons. Autumn delivers crisp post-monsoon skies and stable mountain visibility, while Spring offers mild daytime temperatures and blooming rhododendron forests.',
      category: 'general',
      isFeatured: true,
      status: 'PUBLISHED',
    },
    {
      question: `How long does the ${cleanTitle} take and is it suitable for beginners?`,
      answer: `Our standard ${cleanTitle} itinerary runs for ${days} calendar days round trip from Kathmandu. Fit first-time Himalayan trekkers can complete it comfortably with 6–8 weeks of cardio and hill-walking preparation and a steady acclimatization pace.`,
      category: 'general',
      isFeatured: false,
      status: 'PUBLISHED',
    },
    {
      question: 'Can I book a private trek or join as a solo traveler?',
      answer:
        'Yes. You can join one of our small scheduled group departures or book a fully private departure on your preferred dates with a licensed local guide and optional porter support.',
      category: 'general',
      isFeatured: false,
      status: 'PUBLISHED',
    },
    // Permits and Logistics
    {
      question: `What permits are required for the ${cleanTitle}?`,
      answer:
        'National park or conservation area entry permits and TIMS registration (or restricted area permits where applicable) are mandatory. All required trekking permits are arranged and included in your package by our Kathmandu team.',
      category: 'permits',
      isFeatured: true,
      status: 'PUBLISHED',
    },
    {
      question: 'What is the luggage allowance for porters and can I store extra bags?',
      answer:
        'We provide one porter for every two trekkers with a maximum combined limit of 20 kg (10 kg per trekker). Excess city luggage or suitcases can be stored free of charge in our locked Kathmandu office storage room.',
      category: 'permits',
      isFeatured: false,
      status: 'PUBLISHED',
    },
    // Accommodation and Food
    {
      question: 'What are teahouse accommodations and meals like on the trail?',
      answer:
        'Along the trail you stay in family-run mountain teahouses offering twin-sharing rooms with mattresses, pillows, and blankets, plus warm communal dining halls. Breakfast, lunch, and dinner are freshly prepared daily with Nepali Dal Bhat, noodles, soups, pasta, eggs, and seasonal vegetables.',
      category: 'accommodation',
      isFeatured: false,
      status: 'PUBLISHED',
    },
    {
      question: 'Are hot showers, Wi-Fi, and device charging available?',
      answer:
        'Most lodges offer gas or solar hot showers, dining-hall device charging, and Wi-Fi for a small local fee (typically NPR 200–500). Carrying a 10,000–20,000 mAh power bank is recommended for higher elevations.',
      category: 'accommodation',
      isFeatured: false,
      status: 'PUBLISHED',
    },
    // Health and Safety
    {
      question: 'How do you manage altitude acclimatization and emergencies?',
      answer:
        'Our itineraries follow gradual elevation gains with dedicated acclimatization stops. Guides carry pulse oximeters for daily SpO2 checks, first-aid kits, and coordinate immediate descent or emergency helicopter evacuation (covered by your travel insurance) if required.',
      category: 'health',
      isFeatured: true,
      status: 'PUBLISHED',
    },
    {
      question: 'What travel insurance is required for this trek?',
      answer:
        'All trekkers must hold comprehensive travel insurance covering high-altitude trekking up to the maximum elevation of the itinerary, emergency medical treatment, and helicopter evacuation.',
      category: 'health',
      isFeatured: false,
      status: 'PUBLISHED',
    },
    // Payments & Extra Costs
    {
      question: 'How much cash should I carry on the trail and how does tipping work?',
      answer:
        'ATMs and card terminals are unreliable outside Kathmandu and Pokhara, so carry sufficient Nepalese Rupees (NPR) — roughly USD 15–25 equivalent per day — for drinks, snacks, Wi-Fi, hot showers, and customary guide/porter tipping at the end of the trek.',
      category: 'payments',
      isFeatured: false,
      status: 'PUBLISHED',
    },
    // Cultural Insights
    {
      question: 'What local cultural etiquette should trekkers follow in mountain villages?',
      answer:
        'Always walk clockwise around Buddhist stupas, chortens, and mani walls, dress modestly in monasteries, remove shoes when entering prayer halls, and ask permission before photographing local residents or monks.',
      category: 'cultural',
      isFeatured: false,
      status: 'PUBLISHED',
    },
  ];
}
