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

export function getFaqCategoryLabel(categoryKey: string): string {
  const found = TREK_FAQ_CATEGORIES.find((c) => c.key === categoryKey);
  if (found) return found.label;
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
