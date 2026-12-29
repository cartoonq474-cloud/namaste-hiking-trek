export type HomeReviewTabKey = 'platform' | 'customer' | 'video';

export type HomePlatformKey = 'google' | 'tripadvisor' | 'trustpilot';

export type CustomerCardTheme = 'brown' | 'green' | 'navy' | 'terracotta';

export interface HomePlatformReviewCard {
  id: string;
  title: string;
  text: string;
  authorName: string;
  authorInitials: string;
  metaText: string;
  rating: number;
  verifiedLabel: string;
}

export interface HomePlatformConfig {
  key: HomePlatformKey;
  label: string;
  iconUrl: string;
  cardLogoUrl: string;
  bannerTitle: string;
  bannerSubtitle: string;
  ctaLabel: string;
  ctaUrl: string;
  ctaOpensInquiryModal: boolean;
  reviews: HomePlatformReviewCard[];
}

export interface HomeCustomerReviewCard {
  id: string;
  rating: string;
  dateLabel: string;
  title: string;
  text: string;
  authorName: string;
  authorRole: string;
  avatarUrl: string;
  theme: CustomerCardTheme;
  verified: boolean;
}

export interface HomeVideoReviewCard {
  id: string;
  rating: string;
  dateLabel: string;
  trekkerName: string;
  trekSubtitle: string;
  thumbnailUrl: string;
  avatarUrl: string;
  videoUrl: string;
  verified: boolean;
}

export interface HomeReviewsData {
  layoutStyle: 'home_reviews_showcase';
  defaultTab: HomeReviewTabKey;
  platformTabLabel: string;
  customerTabLabel: string;
  videoTabLabel: string;
  platforms: HomePlatformConfig[];
  customerReviews: HomeCustomerReviewCard[];
  videoReviews: HomeVideoReviewCard[];
  bottomCtaLabel: string;
  bottomCtaUrl: string;
}

export const DEFAULT_HOME_REVIEWS_HEADING = 'Nepal Trekking Reviews & Traveler Stories';

export const DEFAULT_HOME_REVIEWS_SUBHEADING =
  'Rated 5.0/5 by 1,200+ international adventurers across Everest, Annapurna, and Manaslu with a 100% summit & pass success rate.';

export const CUSTOMER_CARD_THEME_OPTIONS: Array<{
  value: CustomerCardTheme;
  label: string;
  swatch: string;
}> = [
  { value: 'brown', label: 'Warm Amber / Brown', swatch: 'linear-gradient(135deg, #78350F, #92400E)' },
  { value: 'green', label: 'Deep Alpine Emerald', swatch: 'linear-gradient(135deg, #064E3B, #047857)' },
  { value: 'navy', label: 'Midnight Himalaya Navy', swatch: 'linear-gradient(135deg, #0F172A, #1E293B)' },
  { value: 'terracotta', label: 'Terracotta Ridge', swatch: 'linear-gradient(135deg, #991B1B, #B91C1C)' },
];

export function computeInitials(name: string): string {
  const parts = name
    .replace(/&/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'TR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const DEFAULT_HOME_REVIEWS_DATA: HomeReviewsData = {
  layoutStyle: 'home_reviews_showcase',
  defaultTab: 'platform',
  platformTabLabel: 'Platform Reviews',
  customerTabLabel: 'Customer Reviews',
  videoTabLabel: 'Video Reviews',
  bottomCtaLabel: 'Explore all verified reviews',
  bottomCtaUrl: 'reviews',
  platforms: [
    {
      key: 'google',
      label: 'Google',
      iconUrl: 'images/recommended/google_icon_official.svg',
      cardLogoUrl: 'images/recommended/google_icon_official.svg',
      bannerTitle: 'Google reviews',
      bannerSubtitle: 'Rated 5.0/5 across 150+ verified Google reviews for Namaste Hiking Trek.',
      ctaLabel: 'Leave a Review',
      ctaUrl: 'reviews',
      ctaOpensInquiryModal: true,
      reviews: [
        {
          id: 'google-1',
          title: 'Unmatched Himalayan support',
          text: 'Namaste Hiking Trek made our Everest Base Camp trip completely stress-free from the moment we landed in Kathmandu. Airport pickups, pre-trek briefings, acclimatization days, and domestic flight rebookings were all handled calmly and proactively. Our lead guide checked our energy and comfort every morning and helped us reach Base Camp feeling strong.',
          authorName: 'Marcus Chen',
          authorInitials: 'MC',
          metaText: 'Google • 2 weeks ago',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'google-2',
          title: 'Authentic local care & safety checks',
          text: 'Our guide was incredible with daily safety checks and pulse oximeter readings every evening in the teahouses. He explained altitude warning signs clearly without causing worry, knew the best warm lodges along the trail, and introduced us to local mountain culture. I would gladly recommend this authentic local agency in Kathmandu to anyone.',
          authorName: 'Emma Roberts',
          authorInitials: 'ER',
          metaText: 'Google • 1 month ago',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'google-3',
          title: 'Delivers on all safety promises',
          text: 'Trekking the Annapurna Circuit with Namaste Hiking Trek was pure magic from lower river valleys up to Thorong La Pass. Clean teahouses, warm hospitality, and ethical porter care stood out every single day. Seeing our porters properly equipped and respected made the journey even more meaningful for our whole group.',
          authorName: 'David Koenig',
          authorInitials: 'DK',
          metaText: 'Google • 2 months ago',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'google-4',
          title: 'Seamless high-altitude logistics',
          text: 'They arranged all our trekking permits, domestic flights, Kathmandu transfers, and quality gear rentals without a single hitch. Every WhatsApp question before departure was answered quickly and thoroughly. You simply cannot find better value, honest local advice, or mountain logistics expertise in Kathmandu than Namaste Hiking Trek.',
          authorName: 'Sarah Lindqvist',
          authorInitials: 'SL',
          metaText: 'Google • 3 months ago',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'google-5',
          title: 'Thoughtful Langtang Valley team',
          text: 'Thanks to Lal Gurung and the whole field crew, our Langtang Valley trek went smoothly from day one through Kyanjin Gompa. Experienced guides and helpers looked after every detail on the trail—and kept evenings lively sharing mountain stories and teaching us card games around the warm teahouse stove.',
          authorName: 'Harmonica',
          authorInitials: 'HM',
          metaText: 'Google • May 2025',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'google-6',
          title: 'Honest communication & great value',
          text: 'As a solo trekker choosing between dozens of operators, I appreciated how clear and transparent Namaste Hiking Trek was before I even booked. Every permit, meal option, and altitude day was explained honestly. My guide kept a comfortable rhythm and made my first Himalayan trek feel effortless and deeply rewarding.',
          authorName: 'Kenji Sato',
          authorInitials: 'KS',
          metaText: 'Google • Jan 2026',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
      ],
    },
    {
      key: 'tripadvisor',
      label: 'Tripadvisor',
      iconUrl: 'images/recommended/tripadvisor_icon_official.svg',
      cardLogoUrl: 'images/recommended/tripadvisor_official.svg',
      bannerTitle: 'Tripadvisor reviews',
      bannerSubtitle:
        "Rated 5.0/5 across 123+ verified reviews • Travelers' Choice Best of the Best 2024 & 2025.",
      ctaLabel: 'Leave a Review',
      ctaUrl: 'reviews',
      ctaOpensInquiryModal: true,
      reviews: [
        {
          id: 'tripadvisor-1',
          title: 'Bucket-list EBC trip of a lifetime',
          text: 'Fourteen days of surreal Khumbu scenery with Namaste Hiking Trek. The team checked our oxygen saturation every single evening and made sure our acclimatization rest days at Namche and Dingboche were timed properly. Every lodge was welcoming and our porters always greeted us with warm smiles after long climbs.',
          authorName: 'Julian T.',
          authorInitials: 'JT',
          metaText: 'Tripadvisor • Canada',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'tripadvisor-2',
          title: 'Learning the mountains & culture',
          text: 'Kamal and Bir took wonderful care of everything we needed on the trail—safe drinking water, hearty meals, and warm lodges above 4,000 meters. Best of all, they shared Nepalese history and patiently named every peak we pointed to each morning, making the entire Everest and Gokyo journey feel deeply personal.',
          authorName: 'Wing Yiu C.',
          authorInitials: 'WY',
          metaText: 'Tripadvisor • Hong Kong',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'tripadvisor-3',
          title: 'Everest Three Passes triumph',
          text: 'We crossed Kongma La, Cho La, and Renjo La without a single hitch thanks to Namaste Hiking Trek. Our mountain guides judged snow and weather conditions carefully every morning and kept our energy high through long pass days. It is rare to experience this blend of technical professionalism and genuine warmth.',
          authorName: 'Robert Anders',
          authorInitials: 'RA',
          metaText: 'Tripadvisor • Germany',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'tripadvisor-4',
          title: 'Patient support for our 13-person group',
          text: 'Our group of thirteen trekked all the way through Upper Mustang to the walled city of Lo Manthang. Lal, Ganga, and the support crew kept our long formation together patiently and cheerfully across every ridge, greeting slower walkers with hot tea and warm smiles at every single teahouse arrival.',
          authorName: 'Chiakiar',
          authorInitials: 'CH',
          metaText: 'Tripadvisor • Japan',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'tripadvisor-5',
          title: 'Quick action saved our summit climb',
          text: 'When the airline delayed the bag containing all my climbing layers, Lal met me late at night in Kathmandu and arranged for my gear to reach Lukla before we even stepped onto the trail. Because of that dedication, all four women on our team reached the Mera Peak summit safely and smiling.',
          authorName: 'Tina N.',
          authorInitials: 'TN',
          metaText: 'Tripadvisor • USA',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'tripadvisor-6',
          title: 'Responsive planning across Manaslu',
          text: 'The Manaslu Circuit was an adventure we will never forget. We enjoyed crisp morning mountain views, welcomed warm hospitality in remote villages, and had responsive planning throughout the restricted area trek. Our guide Suman found practical solutions quickly whenever trail plans needed small adjustments and kept morale high every day.',
          authorName: 'Cornelia B.',
          authorInitials: 'CB',
          metaText: 'Tripadvisor • Switzerland',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
      ],
    },
    {
      key: 'trustpilot',
      label: 'Trustpilot',
      iconUrl: 'images/recommended/trustpilot_icon_official.svg',
      cardLogoUrl: 'images/recommended/trustpilot_official.svg',
      bannerTitle: 'Trustpilot reviews',
      bannerSubtitle: 'Rated 5.0/5 Excellent • 100% verified trekker reviews.',
      ctaLabel: 'Leave a Review',
      ctaUrl: 'reviews',
      ctaOpensInquiryModal: true,
      reviews: [
        {
          id: 'trustpilot-1',
          title: 'Pristine wilderness in Manaslu',
          text: 'Crossing Larkya La Pass at 5,106 meters was challenging, yet our Namaste Hiking Trek guide walked beside us patiently through every step. Unbeatable safety protocols, thoughtful acclimatization pacing, and warm smiles every morning made the remote Manaslu valley feel completely welcoming and unforgettable.',
          authorName: 'Felix Weber',
          authorInitials: 'FW',
          metaText: 'Trustpilot • Switzerland',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'trustpilot-2',
          title: 'Transparent local agency in Nepal',
          text: 'There were no hidden extra fees or last-minute surprises. Everything we agreed on before arriving in Kathmandu was delivered one hundred percent, including permits, warm gear, and fair porter treatment. Namaste Hiking Trek is easily one of the most honest and trustworthy local teams we have traveled with.',
          authorName: 'Anna Lindberg',
          authorInitials: 'AL',
          metaText: 'Trustpilot • Sweden',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'trustpilot-3',
          title: 'Family-friendly trekking experience',
          text: 'We trekked Ghorepani Poon Hill with our two teenage children and could not have asked for better company. The Namaste Hiking Trek team was patient, encouraging, and genuinely warm to our whole family—adjusting breaks around sunrise viewpoints and helping our kids connect with local village life along the stone steps.',
          authorName: 'The Miller Family',
          authorInitials: 'BM',
          metaText: 'Trustpilot • USA',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'trustpilot-4',
          title: 'Helicopter rescue peace of mind',
          text: 'Knowing Namaste Hiking Trek had clear emergency plans and direct helicopter insurance coordination gave us immense peace of mind at high altitude. Every teahouse stay was clean and well chosen, and we completed Gokyo Ri safely with views we will cherish for the rest of our lives.',
          authorName: 'Thomas Kim',
          authorInitials: 'TK',
          metaText: 'Trustpilot • South Korea',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'trustpilot-5',
          title: 'Best decision we made in Nepal',
          text: 'Booking directly with a local company instead of an international middleman was completely the right call. Our sleeping bags kept us warm at Gorak Shep, meals were generous, and Namaste Hiking Trek gave us thoughtful daily briefings and real care for our porters from Lukla to Everest Base Camp.',
          authorName: 'Sophie & Liam Taylor',
          authorInitials: 'ST',
          metaText: 'Trustpilot • Australia',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
        {
          id: 'trustpilot-6',
          title: 'Flawless restricted-area logistics',
          text: 'Arranging permits for the Manaslu Circuit and Tsum Valley can feel daunting from abroad, yet Namaste Hiking Trek managed every single document and checkpoint smoothly. Our guide knew Tibetan Buddhist monasteries and mountain weather inside out—truly a five-star local team from arrival to departure.',
          authorName: 'Mark & Claire Davies',
          authorInitials: 'MD',
          metaText: 'Trustpilot • United Kingdom',
          rating: 5,
          verifiedLabel: 'Verified trekker',
        },
      ],
    },
  ],
  customerReviews: [
    {
      id: 'cust-1',
      rating: '5.0',
      dateLabel: '4 September',
      title: 'Delivers on all promises!',
      text: 'The guidance and logistics provided by Namaste Hiking Trek were flawless. From hotel pickups to tea house bookings, our lead Sherpa guide kept us safe and comfortable on Kala Patthar!',
      authorName: 'Jack',
      authorRole: 'Illustrator (USA)',
      avatarUrl:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
      theme: 'brown',
      verified: true,
    },
    {
      id: 'cust-2',
      rating: '5.0',
      dateLabel: '23 June',
      title: 'Actually life-changing',
      text: 'Thanks to Namaste Hiking Trek, my Annapurna Sanctuary trek was a total dream! Their safety protocols and acclimatization pace made Thorong La Pass completely doable for my family.',
      authorName: 'Robin',
      authorRole: 'Photographer (UK)',
      avatarUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
      theme: 'green',
      verified: true,
    },
    {
      id: 'cust-3',
      rating: '4.8',
      dateLabel: '16 September',
      title: 'Excellent Service & Welfare',
      text: "I appreciate their strong Porter Welfare policy. Our porters were provided warm gear and fair wages. The team's care and high-altitude pulse oximeter monitoring gave us total confidence.",
      authorName: 'James',
      authorRole: 'Musician (Canada)',
      avatarUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
      theme: 'brown',
      verified: true,
    },
    {
      id: 'cust-4',
      rating: '5.0',
      dateLabel: '13 October',
      title: 'Best Himalayan Experience',
      text: 'Tailor-made itinerary was smooth and perfectly paced. Flight to Lukla was handled seamlessly by their Thamel team. Will definitely trek with them again for Gokyo Lakes next spring!',
      authorName: 'Brandon',
      authorRole: 'Athlete (Australia)',
      avatarUrl:
        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=100&q=80',
      theme: 'green',
      verified: true,
    },
  ],
  videoReviews: [
    {
      id: 'vid-1',
      rating: '5.0',
      dateLabel: '14 March',
      trekkerName: 'Angelina',
      trekSubtitle: 'Everest Base Camp Trekker',
      thumbnailUrl: 'images/video-thumb-angelina.png',
      avatarUrl:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
      videoUrl: '',
      verified: true,
    },
    {
      id: 'vid-2',
      rating: '4.8',
      dateLabel: '9 May',
      trekkerName: 'David',
      trekSubtitle: 'Annapurna Circuit Group',
      thumbnailUrl: 'images/video-thumb-david.png',
      avatarUrl:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
      videoUrl: '',
      verified: true,
    },
    {
      id: 'vid-3',
      rating: '5.0',
      dateLabel: '28 February',
      trekkerName: 'Emma',
      trekSubtitle: 'Langtang Valley Explorer',
      thumbnailUrl: 'images/video-thumb-emma.png',
      avatarUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      videoUrl: '',
      verified: true,
    },
    {
      id: 'vid-4',
      rating: '5.0',
      dateLabel: '11 January',
      trekkerName: 'Chad',
      trekSubtitle: 'Manaslu Restricted Circuit',
      thumbnailUrl: 'images/video-thumb-chad.png',
      avatarUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
      videoUrl: '',
      verified: true,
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

function normalizePlatformKey(raw: unknown): HomePlatformKey {
  const s = asStr(raw).trim().toLowerCase();
  if (s === 'tripadvisor') return 'tripadvisor';
  if (s === 'trustpilot') return 'trustpilot';
  return 'google';
}

function normalizeCustomerTheme(raw: unknown, idx: number): CustomerCardTheme {
  const s = asStr(raw).trim().toLowerCase();
  if (s === 'brown' || s === 'green' || s === 'navy' || s === 'terracotta') return s;
  return idx % 2 === 0 ? 'brown' : 'green';
}

function normalizePlatformReviewCard(
  raw: unknown,
  idx: number,
  platformKey: HomePlatformKey
): HomePlatformReviewCard {
  const o = asObj(raw);
  const authorName = asStr(o.authorName || o.author).trim() || 'Verified Trekker';
  const ratingNum = Number(o.rating);
  const rating = Number.isFinite(ratingNum) ? Math.min(5, Math.max(1, Math.round(ratingNum))) : 5;
  const platformLabel =
    platformKey === 'tripadvisor'
      ? 'Tripadvisor'
      : platformKey === 'trustpilot'
        ? 'Trustpilot'
        : 'Google';
  return {
    id: asStr(o.id).trim() || `${platformKey}-rev-${idx + 1}`,
    title: asStr(o.title).trim(),
    text: asStr(o.text || o.quote || o.content).trim(),
    authorName,
    authorInitials: asStr(o.authorInitials).trim() || computeInitials(authorName),
    metaText: asStr(o.metaText || o.dateLabel).trim() || `${platformLabel} • Verified`,
    rating,
    verifiedLabel: asStr(o.verifiedLabel).trim() || 'Verified trekker',
  };
}

function normalizeCustomerReviewCard(raw: unknown, idx: number): HomeCustomerReviewCard {
  const o = asObj(raw);
  return {
    id: asStr(o.id).trim() || `cust-${idx + 1}`,
    rating: asStr(o.rating).trim() || '5.0',
    dateLabel: asStr(o.dateLabel).trim() || 'October',
    title: asStr(o.title).trim(),
    text: asStr(o.text || o.quote || o.content).trim(),
    authorName: asStr(o.authorName || o.author).trim() || 'Trekker',
    authorRole: asStr(o.authorRole || o.country).trim(),
    avatarUrl: asStr(o.avatarUrl).trim(),
    theme: normalizeCustomerTheme(o.theme, idx),
    verified: typeof o.verified === 'boolean' ? o.verified : true,
  };
}

function normalizeVideoReviewCard(raw: unknown, idx: number): HomeVideoReviewCard {
  const o = asObj(raw);
  return {
    id: asStr(o.id).trim() || `vid-${idx + 1}`,
    rating: asStr(o.rating).trim() || '5.0',
    dateLabel: asStr(o.dateLabel).trim() || 'March',
    trekkerName: asStr(o.trekkerName || o.trekker || o.authorName).trim() || 'Trekker',
    trekSubtitle: asStr(o.trekSubtitle || o.trekLabel).trim() || 'Himalayan Trekker',
    thumbnailUrl: asStr(o.thumbnailUrl || o.thumbnailSrc).trim(),
    avatarUrl: asStr(o.avatarUrl).trim(),
    videoUrl: asStr(o.videoUrl).trim(),
    verified: typeof o.verified === 'boolean' ? o.verified : true,
  };
}

export function cloneDefaultHomeReviewsData(): HomeReviewsData {
  return {
    ...DEFAULT_HOME_REVIEWS_DATA,
    platforms: DEFAULT_HOME_REVIEWS_DATA.platforms.map((p) => ({
      ...p,
      reviews: p.reviews.map((r) => ({ ...r })),
    })),
    customerReviews: DEFAULT_HOME_REVIEWS_DATA.customerReviews.map((c) => ({ ...c })),
    videoReviews: DEFAULT_HOME_REVIEWS_DATA.videoReviews.map((v) => ({ ...v })),
  };
}

export function createBlankPlatformReviewCard(
  platformKey: HomePlatformKey,
  index: number
): HomePlatformReviewCard {
  const label =
    platformKey === 'tripadvisor'
      ? 'Tripadvisor'
      : platformKey === 'trustpilot'
        ? 'Trustpilot'
        : 'Google';
  return {
    id: `${platformKey}-${Date.now()}-${index}`,
    title: 'Unforgettable Himalayan Trek',
    text: 'Share the traveler story, guide care, acclimatization support, and teahouse hospitality highlights from their Nepal trek.',
    authorName: 'New Trekker',
    authorInitials: 'NT',
    metaText: `${label} • Recent`,
    rating: 5,
    verifiedLabel: 'Verified trekker',
  };
}

export function createBlankCustomerReviewCard(index: number): HomeCustomerReviewCard {
  return {
    id: `cust-${Date.now()}-${index}`,
    rating: '5.0',
    dateLabel: 'October',
    title: 'Amazing Himalayan Journey!',
    text: 'Our guide and porters took incredible care of us from Kathmandu arrival to high-altitude passes.',
    authorName: 'Alex',
    authorRole: 'Traveler (UK)',
    avatarUrl: '',
    theme: index % 2 === 0 ? 'green' : 'brown',
    verified: true,
  };
}

export function createBlankVideoReviewCard(index: number): HomeVideoReviewCard {
  return {
    id: `vid-${Date.now()}-${index}`,
    rating: '5.0',
    dateLabel: 'April',
    trekkerName: 'Maya',
    trekSubtitle: 'Everest Base Camp Trekker',
    thumbnailUrl: 'images/video-thumb-angelina.png',
    avatarUrl: '',
    videoUrl: '',
    verified: true,
  };
}

export function normalizeHomeReviewsData(
  contentJson: Record<string, unknown> | null | undefined
): HomeReviewsData {
  const raw = asObj(contentJson);
  const hasRichStructure =
    raw.layoutStyle === 'home_reviews_showcase' ||
    Array.isArray(raw.platforms) ||
    Array.isArray(raw.customerReviews) ||
    Array.isArray(raw.videoReviews);

  if (!hasRichStructure) {
    return cloneDefaultHomeReviewsData();
  }

  const defaultPlatformsByKey = new Map(
    DEFAULT_HOME_REVIEWS_DATA.platforms.map((p) => [p.key, p])
  );

  const rawPlatforms = Array.isArray(raw.platforms) ? raw.platforms : [];
  const platforms: HomePlatformConfig[] =
    rawPlatforms.length > 0
      ? rawPlatforms.map((entry) => {
          const po = asObj(entry);
          const key = normalizePlatformKey(po.key);
          const fallback = defaultPlatformsByKey.get(key) || DEFAULT_HOME_REVIEWS_DATA.platforms[0];
          const reviews = Array.isArray(po.reviews)
            ? po.reviews.map((r, rIdx) => normalizePlatformReviewCard(r, rIdx, key))
            : fallback.reviews.map((r) => ({ ...r }));
          return {
            key,
            label: asStr(po.label).trim() || fallback.label,
            iconUrl: asStr(po.iconUrl).trim() || fallback.iconUrl,
            cardLogoUrl: asStr(po.cardLogoUrl).trim() || fallback.cardLogoUrl,
            bannerTitle: asStr(po.bannerTitle).trim() || fallback.bannerTitle,
            bannerSubtitle: asStr(po.bannerSubtitle).trim() || fallback.bannerSubtitle,
            ctaLabel: asStr(po.ctaLabel).trim() || fallback.ctaLabel,
            ctaUrl: asStr(po.ctaUrl).trim() || fallback.ctaUrl,
            ctaOpensInquiryModal:
              typeof po.ctaOpensInquiryModal === 'boolean'
                ? po.ctaOpensInquiryModal
                : fallback.ctaOpensInquiryModal,
            reviews,
          };
        })
      : DEFAULT_HOME_REVIEWS_DATA.platforms.map((p) => ({
          ...p,
          reviews: p.reviews.map((r) => ({ ...r })),
        }));

  const customerReviews = Array.isArray(raw.customerReviews)
    ? raw.customerReviews.map((c, idx) => normalizeCustomerReviewCard(c, idx))
    : DEFAULT_HOME_REVIEWS_DATA.customerReviews.map((c) => ({ ...c }));

  const videoReviews = Array.isArray(raw.videoReviews)
    ? raw.videoReviews.map((v, idx) => normalizeVideoReviewCard(v, idx))
    : DEFAULT_HOME_REVIEWS_DATA.videoReviews.map((v) => ({ ...v }));

  const defaultTab: HomeReviewTabKey =
    raw.defaultTab === 'customer' || raw.defaultTab === 'video' ? raw.defaultTab : 'platform';

  return {
    layoutStyle: 'home_reviews_showcase',
    defaultTab,
    platformTabLabel:
      asStr(raw.platformTabLabel).trim() || DEFAULT_HOME_REVIEWS_DATA.platformTabLabel,
    customerTabLabel:
      asStr(raw.customerTabLabel).trim() || DEFAULT_HOME_REVIEWS_DATA.customerTabLabel,
    videoTabLabel: asStr(raw.videoTabLabel).trim() || DEFAULT_HOME_REVIEWS_DATA.videoTabLabel,
    platforms,
    customerReviews,
    videoReviews,
    bottomCtaLabel:
      raw.bottomCtaLabel !== undefined
        ? asStr(raw.bottomCtaLabel)
        : DEFAULT_HOME_REVIEWS_DATA.bottomCtaLabel,
    bottomCtaUrl:
      raw.bottomCtaUrl !== undefined
        ? asStr(raw.bottomCtaUrl)
        : DEFAULT_HOME_REVIEWS_DATA.bottomCtaUrl,
  };
}

export function serializeHomeReviewsContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeReviewsData
): Record<string, unknown> {
  // Keep flat `items` synced for generic feature_grid / testimonial_showcase compatibility
  const flatItems = data.platforms.flatMap((plat) =>
    plat.reviews.slice(0, 4).map((rev) => ({
      badge: plat.label,
      title: rev.title,
      description: rev.text,
      author: rev.authorName,
      country: rev.metaText,
      trip: plat.label,
      rating: rev.rating,
      quote: rev.text,
      linkLabel: data.bottomCtaLabel || 'Explore all verified reviews',
      linkUrl: data.bottomCtaUrl || 'reviews',
    }))
  );

  return {
    ...(existing || {}),
    layoutStyle: 'home_reviews_showcase',
    defaultTab: data.defaultTab,
    platformTabLabel: data.platformTabLabel,
    customerTabLabel: data.customerTabLabel,
    videoTabLabel: data.videoTabLabel,
    platforms: data.platforms,
    customerReviews: data.customerReviews,
    videoReviews: data.videoReviews,
    bottomCtaLabel: data.bottomCtaLabel,
    bottomCtaUrl: data.bottomCtaUrl,
    items: flatItems,
  };
}
