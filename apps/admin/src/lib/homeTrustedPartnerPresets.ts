export type TrustedPartnerBadgeIcon =
  | 'tripadvisor_award'
  | 'eco_leaf'
  | 'confidence_shield'
  | 'mountain_guide'
  | 'safety_heart'
  | 'star_rating';

export type TrustedPartnerVideoTargetMode = 'reviews_video_tab' | 'custom_url';

export interface TrustedPartnerBadge {
  id: string;
  icon: TrustedPartnerBadgeIcon;
  awardYear?: string;
  title: string;
  description: string;
}

export interface HomeTrustedPartnerData {
  layoutStyle: 'home_trusted_partner';
  imageUrl: string;
  imageAlt: string;
  imageFocalPosition: string;
  showVideoPill: boolean;
  videoPillLabel: string;
  videoPillTargetMode: TrustedPartnerVideoTargetMode;
  videoPillUrl: string;
  paragraphs: string[];
  showReadMoreToggle: boolean;
  readMoreLabel: string;
  readLessLabel: string;
  aboutLinkLabel: string;
  aboutLinkUrl: string;
  badges: TrustedPartnerBadge[];
}

export const DEFAULT_TRUSTED_PARTNER_HEADING =
  'Your Trusted Partner for Himalayan Treks & Tours';

export const TRUSTED_PARTNER_ICON_OPTIONS: Array<{
  value: TrustedPartnerBadgeIcon;
  label: string;
  desc: string;
}> = [
  {
    value: 'tripadvisor_award',
    label: 'TripAdvisor Gold Award',
    desc: 'Golden crest badge with owl icon and year stamp',
  },
  {
    value: 'eco_leaf',
    label: 'Eco-Responsible Leaf',
    desc: 'Emerald botanical leaf for sustainability & ethics',
  },
  {
    value: 'confidence_shield',
    label: 'Mountain Confidence Shield',
    desc: 'Blue alpine shield with emerald verified checkmark',
  },
  {
    value: 'mountain_guide',
    label: 'Himalayan Summit Peaks',
    desc: 'Snow-capped peaks badge for certified local guiding',
  },
  {
    value: 'safety_heart',
    label: 'High-Altitude Safety',
    desc: 'Medical & rescue readiness emblem',
  },
  {
    value: 'star_rating',
    label: '5-Star Excellence',
    desc: 'Golden star emblem for top-rated service',
  },
];

export const TRUSTED_PARTNER_FOCAL_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'center 20%', label: 'Upper Frame (20%)' },
  { value: 'center 35%', label: 'Homepage Default (35%)' },
  { value: 'center center', label: 'Centered (50%)' },
  { value: 'center 70%', label: 'Lower Frame (70%)' },
];

export const TRUSTED_PARTNER_ROUTE_SUGGESTIONS = [
  'about-us',
  'why-us',
  'team',
  'legal-documents',
  'csr',
  'reviews',
  'contact',
  'custom-plan',
];

export const DEFAULT_HOME_TRUSTED_PARTNER_DATA: HomeTrustedPartnerData = {
  layoutStyle: 'home_trusted_partner',
  imageUrl:
    'images/treks/everest-base-camp/everest-base-camp-trekkers-team-circle-02.jpg',
  imageAlt:
    'Namaste Hiking Trek group huddling together on the Everest Base Camp trail with snow-capped Himalayan peaks behind',
  imageFocalPosition: 'center 35%',
  showVideoPill: true,
  videoPillLabel: 'What our travelers say',
  videoPillTargetMode: 'reviews_video_tab',
  videoPillUrl: '#reviews-section',
  paragraphs: [
    '**Namaste Hiking Trek** is a premier, award-winning and government-licensed local trekking company in Nepal, founded in 2016 by **Lal Gurung**, a veteran mountain guide with over 20 years of Himalayan leadership. Dedicated to creating safe, authentic and unforgettable Himalayan journeys, we are known for exceptional service with NATHM-certified local guides, strict high-altitude safety standards and 24/7 customer support. We proudly maintain a **5.0-star rating across 1,200+ international trekkers**.',
    'With **123+ verified 5-star TripAdvisor reviews** and consecutive **TripAdvisor Travelers’ Choice Best of the Best** honors, our locally owned team—led by Founder **Lal Gurung** and Managing Director **Kamal Gurung**—operates 49+ trekking and peak-climbing itineraries and 50+ cultural tours across Everest, Annapurna, Manaslu, Langtang, Mustang and beyond.',
    'Every expedition upholds fair porter wages, strict porter load limits, eco-conscious Leave No Trace trekking, and transparent all-inclusive local pricing with zero middleman markups.',
  ],
  showReadMoreToggle: true,
  readMoreLabel: 'Read more',
  readLessLabel: 'Read less',
  aboutLinkLabel: 'Read more about us',
  aboutLinkUrl: 'about-us',
  badges: [
    {
      id: 'tripadvisor-best-of-the-best',
      icon: 'tripadvisor_award',
      awardYear: '2025',
      title: 'TripAdvisor Best of the Best',
      description:
        'Winner in 2025 & 2024, plus Travelers’ Choice 2021–2023. Rated 5.0 stars across TripAdvisor, Google, and Trustpilot.',
    },
    {
      id: 'licensed-eco-responsible',
      icon: 'eco_leaf',
      title: 'Licensed & Eco-Responsible',
      description:
        'Government-licensed by NTB, TAAN & NMA. Committed to Leave No Trace eco-trekking and fair ethical porter welfare.',
    },
    {
      id: 'book-with-confidence',
      icon: 'confidence_shield',
      title: 'Book with Confidence',
      description:
        'Flexible travel dates, transparent local pricing, secure payments, and 24/7 support before, during and after your trip.',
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

const VALID_ICONS = new Set<TrustedPartnerBadgeIcon>([
  'tripadvisor_award',
  'eco_leaf',
  'confidence_shield',
  'mountain_guide',
  'safety_heart',
  'star_rating',
]);

function inferBadgeIcon(
  rawIcon: unknown,
  title: string,
  idx: number
): TrustedPartnerBadgeIcon {
  const s = asStr(rawIcon).trim() as TrustedPartnerBadgeIcon;
  if (VALID_ICONS.has(s)) return s;
  const lower = title.toLowerCase();
  if (lower.includes('tripadvisor') || lower.includes('award') || lower.includes('best')) {
    return 'tripadvisor_award';
  }
  if (lower.includes('eco') || lower.includes('license') || lower.includes('green') || lower.includes('porter')) {
    return 'eco_leaf';
  }
  if (lower.includes('confidence') || lower.includes('book') || lower.includes('safe') || lower.includes('support')) {
    return 'confidence_shield';
  }
  const fallbackOrder: TrustedPartnerBadgeIcon[] = [
    'tripadvisor_award',
    'eco_leaf',
    'confidence_shield',
  ];
  return fallbackOrder[idx % fallbackOrder.length];
}

function normalizeBadge(raw: unknown, idx: number): TrustedPartnerBadge {
  const o = asObj(raw);
  const title = asStr(o.title).trim();
  const icon = inferBadgeIcon(o.icon, title, idx);
  return {
    id: asStr(o.id).trim() || `tp-badge-${idx + 1}`,
    icon,
    awardYear:
      o.awardYear !== undefined
        ? asStr(o.awardYear).trim()
        : icon === 'tripadvisor_award'
          ? '2025'
          : undefined,
    title,
    description: asStr(o.description || o.text),
  };
}

export function cloneDefaultHomeTrustedPartnerData(): HomeTrustedPartnerData {
  return {
    ...DEFAULT_HOME_TRUSTED_PARTNER_DATA,
    paragraphs: [...DEFAULT_HOME_TRUSTED_PARTNER_DATA.paragraphs],
    badges: DEFAULT_HOME_TRUSTED_PARTNER_DATA.badges.map((b) => ({ ...b })),
  };
}

export function createBlankTrustedPartnerBadge(index: number): TrustedPartnerBadge {
  const fallbackIcons: TrustedPartnerBadgeIcon[] = [
    'mountain_guide',
    'safety_heart',
    'star_rating',
    'confidence_shield',
  ];
  return {
    id: `tp-pillar-${Date.now()}-${index}`,
    icon: fallbackIcons[index % fallbackIcons.length],
    title: 'New Trust Pillar',
    description: 'Explain the credential, safety standard, or traveler guarantee.',
  };
}

export function normalizeHomeTrustedPartnerData(
  contentJson: Record<string, unknown> | null | undefined
): HomeTrustedPartnerData {
  const raw = asObj(contentJson);
  const hasRichData =
    raw.layoutStyle === 'home_trusted_partner' ||
    Array.isArray(raw.paragraphs) ||
    Array.isArray(raw.badges) ||
    typeof raw.imageUrl === 'string';

  if (!hasRichData) {
    // Gracefully hydrate from legacy generic feature_grid `items` if present
    const legacyItems = Array.isArray(raw.items) ? raw.items : [];
    const base = cloneDefaultHomeTrustedPartnerData();
    if (legacyItems.length > 0) {
      base.badges = legacyItems.map((it, idx) => normalizeBadge(it, idx));
    }
    return base;
  }

  const paragraphs = Array.isArray(raw.paragraphs)
    ? raw.paragraphs.map((p) => asStr(p))
    : typeof raw.body === 'string' && raw.body.trim()
      ? raw.body
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
      : [...DEFAULT_HOME_TRUSTED_PARTNER_DATA.paragraphs];

  const badgesSource = Array.isArray(raw.badges)
    ? raw.badges
    : Array.isArray(raw.items)
      ? raw.items
      : DEFAULT_HOME_TRUSTED_PARTNER_DATA.badges;

  const badges = badgesSource.map((b, idx) => normalizeBadge(b, idx));

  return {
    layoutStyle: 'home_trusted_partner',
    imageUrl:
      raw.imageUrl !== undefined
        ? asStr(raw.imageUrl)
        : DEFAULT_HOME_TRUSTED_PARTNER_DATA.imageUrl,
    imageAlt:
      raw.imageAlt !== undefined
        ? asStr(raw.imageAlt)
        : DEFAULT_HOME_TRUSTED_PARTNER_DATA.imageAlt,
    imageFocalPosition:
      asStr(raw.imageFocalPosition).trim() ||
      DEFAULT_HOME_TRUSTED_PARTNER_DATA.imageFocalPosition,
    showVideoPill: raw.showVideoPill !== false,
    videoPillLabel:
      raw.videoPillLabel !== undefined
        ? asStr(raw.videoPillLabel)
        : DEFAULT_HOME_TRUSTED_PARTNER_DATA.videoPillLabel,
    videoPillTargetMode:
      raw.videoPillTargetMode === 'custom_url' ? 'custom_url' : 'reviews_video_tab',
    videoPillUrl:
      raw.videoPillUrl !== undefined
        ? asStr(raw.videoPillUrl)
        : DEFAULT_HOME_TRUSTED_PARTNER_DATA.videoPillUrl,
    paragraphs,
    showReadMoreToggle: raw.showReadMoreToggle !== false,
    readMoreLabel:
      raw.readMoreLabel !== undefined
        ? asStr(raw.readMoreLabel)
        : DEFAULT_HOME_TRUSTED_PARTNER_DATA.readMoreLabel,
    readLessLabel:
      raw.readLessLabel !== undefined
        ? asStr(raw.readLessLabel)
        : DEFAULT_HOME_TRUSTED_PARTNER_DATA.readLessLabel,
    aboutLinkLabel:
      raw.aboutLinkLabel !== undefined
        ? asStr(raw.aboutLinkLabel)
        : DEFAULT_HOME_TRUSTED_PARTNER_DATA.aboutLinkLabel,
    aboutLinkUrl:
      raw.aboutLinkUrl !== undefined
        ? asStr(raw.aboutLinkUrl)
        : DEFAULT_HOME_TRUSTED_PARTNER_DATA.aboutLinkUrl,
    badges,
  };
}

export function serializeHomeTrustedPartnerContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeTrustedPartnerData
): Record<string, unknown> {
  return {
    ...(existing || {}),
    layoutStyle: 'home_trusted_partner',
    imageUrl: data.imageUrl,
    imageAlt: data.imageAlt,
    imageFocalPosition: data.imageFocalPosition,
    showVideoPill: data.showVideoPill,
    videoPillLabel: data.videoPillLabel,
    videoPillTargetMode: data.videoPillTargetMode,
    videoPillUrl: data.videoPillUrl,
    paragraphs: data.paragraphs,
    showReadMoreToggle: data.showReadMoreToggle,
    readMoreLabel: data.readMoreLabel,
    readLessLabel: data.readLessLabel,
    aboutLinkLabel: data.aboutLinkLabel,
    aboutLinkUrl: data.aboutLinkUrl,
    badges: data.badges,
    // Keep flat `items` synced for generic feature_grid fallback compatibility
    items: data.badges.map((b) => ({
      badge: b.awardYear || '',
      title: b.title,
      description: b.description,
      linkLabel: '',
      linkUrl: '',
    })),
  };
}

export interface InlineBoldSegment {
  text: string;
  bold: boolean;
}

/**
 * Safely splits text containing **bold** markers into plain and bold segments
 * without parsing raw HTML.
 */
export function parseInlineBoldSegments(text: string): InlineBoldSegment[] {
  const input = String(text || '');
  if (!input) return [];
  const parts: InlineBoldSegment[] = [];
  const regex = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: input.slice(lastIndex, match.index), bold: false });
    }
    parts.push({ text: match[1], bold: true });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < input.length) {
    parts.push({ text: input.slice(lastIndex), bold: false });
  }
  return parts;
}
