export type TrustSafetyIconKey =
  | 'users'
  | 'medical'
  | 'thumbs-up'
  | 'star'
  | 'leaf'
  | 'calendar-check'
  | 'shield-check'
  | 'headphones'
  | 'compass'
  | 'mountain'
  | 'award'
  | 'heart-handshake';

export type TrustSafetyActionType = 'link' | 'inquiry';

export interface HomeTrustSafetyPhotoStat {
  value: string;
  label: string;
}

export interface HomeTrustSafetyPhotoCard {
  imageUrl: string;
  imageAlt: string;
  cornerHref: string;
  cornerAriaLabel: string;
  stats: HomeTrustSafetyPhotoStat[];
}

export interface HomeTrustSafetyPoint {
  id: string;
  icon: TrustSafetyIconKey;
  title: string;
  description: string;
  linkLabel: string;
  actionType: TrustSafetyActionType;
  linkUrl: string;
  inquiryTitle: string;
}

export interface HomeTrustSafetyCtaBar {
  ctaLabel: string;
  actionType: TrustSafetyActionType;
  ctaUrl: string;
  inquiryTitle: string;
  note: string;
}

export interface HomeTrustSafetyData {
  layoutStyle: 'home_trust_safety';
  headingLine1: string;
  headingLine2Prefix: string;
  headingHighlight: string;
  photoCard: HomeTrustSafetyPhotoCard;
  points: HomeTrustSafetyPoint[];
  ctaBar: HomeTrustSafetyCtaBar;
}

export const DEFAULT_HOME_TRUST_SAFETY_HEADING = 'Why Choose Namaste Hiking Trek?';

export const DEFAULT_HOME_TRUST_SAFETY_SUBHEADING =
  'We have been helping adventurers explore the Himalayas with authentic local Sherpa expertise, uncompromised safety protocols, and sustainable eco-friendly tourism for your unforgettable mountain journey.';

export const TRUST_SAFETY_ICON_OPTIONS: Array<{ value: TrustSafetyIconKey; label: string }> = [
  { value: 'users', label: 'Local Guides / Team' },
  { value: 'medical', label: 'Medical / Safety Kit' },
  { value: 'thumbs-up', label: 'Value / Quality' },
  { value: 'star', label: '5-Star Service' },
  { value: 'leaf', label: 'Eco / CSR' },
  { value: 'calendar-check', label: 'Guaranteed Dates' },
  { value: 'shield-check', label: 'Charter / Shield' },
  { value: 'headphones', label: '24/7 Support' },
  { value: 'compass', label: 'Route Expertise' },
  { value: 'mountain', label: 'Himalayan Summit' },
  { value: 'award', label: 'Award / License' },
  { value: 'heart-handshake', label: 'Fair Welfare' },
];

export const TRUST_SAFETY_ROUTE_SUGGESTIONS = [
  'why-us',
  'why-us#safety-care',
  'why-us#porter-charter',
  'team',
  'nepal-trekking-packages',
  'nepal-tour-packages',
  'reviews',
  'csr',
  'legal-documents',
  'about-us',
  'custom-plan',
  'contact',
];

export const DEFAULT_HOME_TRUST_SAFETY_DATA: HomeTrustSafetyData = {
  layoutStyle: 'home_trust_safety',
  headingLine1: 'Why Choose',
  headingLine2Prefix: 'Namaste',
  headingHighlight: 'Hiking Trek?',
  photoCard: {
    imageUrl: 'images/namaste-kathmandu-office.jpg',
    imageAlt: 'Namaste Hiking Trek Pvt. Ltd. licensed local office in Kathmandu, Nepal',
    cornerHref: 'why-us',
    cornerAriaLabel: 'Discover why trekkers choose Namaste Hiking Trek',
    stats: [
      { value: '20+', label: 'Years of Himalayan guiding' },
      { value: '5.0 ★', label: 'TripAdvisor Best of the Best' },
    ],
  },
  points: [
    {
      id: 'local-himalayan-experts',
      icon: 'users',
      title: 'Local Himalayan Experts',
      description:
        'Dedicated local Sherpas and professional guides based in Nepal, offering authentic insider knowledge and deep cultural connection.',
      linkLabel: 'Meet our local guides',
      actionType: 'link',
      linkUrl: 'team',
      inquiryTitle: 'Local Himalayan Experts',
    },
    {
      id: 'high-safety-standard',
      icon: 'medical',
      title: 'High Safety Standard',
      description:
        'Your safe trip is our top priority. Fully health-trained wilderness guides, O2 kits, and medical monitoring care throughout your journey.',
      linkLabel: 'Explore safety protocols',
      actionType: 'link',
      linkUrl: 'why-us#safety-care',
      inquiryTitle: 'High Safety Standard',
    },
    {
      id: 'unbeatable-value',
      icon: 'thumbs-up',
      title: 'Unbeatable Value',
      description:
        'Carefully curated itineraries with transparent pricing, best tea-house lodges, and premier equipment ensuring maximum value for money.',
      linkLabel: 'Browse trek packages',
      actionType: 'link',
      linkUrl: 'nepal-trekking-packages',
      inquiryTitle: 'Unbeatable Value',
    },
    {
      id: 'top-notch-service',
      icon: 'star',
      title: 'Top-Notch Service',
      description:
        'Experienced mountain staff and personal concierges are at your service 24/7 to deliver a seamless, high-quality expedition experience.',
      linkLabel: 'Read 5.0★ guest reviews',
      actionType: 'link',
      linkUrl: 'reviews',
      inquiryTitle: 'Top-Notch Service',
    },
    {
      id: 'socially-responsible',
      icon: 'leaf',
      title: 'Socially Responsible',
      description:
        'Committed to zero-trace eco-trekking, supporting mountain schools, and giving back to local Himalayan trail communities.',
      linkLabel: 'Explore our CSR impact',
      actionType: 'link',
      linkUrl: 'csr',
      inquiryTitle: 'Socially Responsible',
    },
    {
      id: 'guaranteed-departures',
      icon: 'calendar-check',
      title: 'Guaranteed Departures',
      description:
        'Our trips feature 100% guaranteed departure dates. Once confirmed, your trek is guaranteed to run regardless of group size.',
      linkLabel: 'Check departure dates',
      actionType: 'inquiry',
      linkUrl: 'custom-plan',
      inquiryTitle: 'Guaranteed Departures',
    },
    {
      id: 'ethical-porter-welfare',
      icon: 'shield-check',
      title: 'Ethical Porter Welfare',
      description:
        'Strict 20kg weight limits, fair living wages, medical insurance, and warm high-altitude gear provided for all our hard-working porters.',
      linkLabel: 'Read our porter charter',
      actionType: 'link',
      linkUrl: 'why-us#porter-charter',
      inquiryTitle: 'Ethical Porter Welfare',
    },
    {
      id: 'emergency-support',
      icon: 'headphones',
      title: '24/7 Emergency Support',
      description:
        'Round-the-clock satellite communication, instant high-altitude helicopter evacuation dispatch, and dedicated office assistance.',
      linkLabel: 'Ask about rescue standby',
      actionType: 'inquiry',
      linkUrl: 'contact',
      inquiryTitle: '24/7 Emergency Support',
    },
  ],
  ctaBar: {
    ctaLabel: 'Plan Your Himalayan Trek',
    actionType: 'inquiry',
    ctaUrl: 'custom-plan',
    inquiryTitle: 'Plan Your Himalayan Trek',
    note: 'Direct local pricing, guaranteed departures & 24/7 Kathmandu support.',
  },
};

const VALID_ICONS = new Set<TrustSafetyIconKey>(
  TRUST_SAFETY_ICON_OPTIONS.map((opt) => opt.value)
);

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function normalizeIcon(val: unknown, fallback: TrustSafetyIconKey = 'shield-check'): TrustSafetyIconKey {
  const s = asStr(val).trim().toLowerCase() as TrustSafetyIconKey;
  return VALID_ICONS.has(s) ? s : fallback;
}

function inferIconFromTitle(title: string, idx: number): TrustSafetyIconKey {
  const t = title.toLowerCase();
  if (/expert|guide|sherpa|team|local/.test(t)) return 'users';
  if (/safety|medical|health|oxygen|o2/.test(t)) return 'medical';
  if (/value|price|pricing|transparent/.test(t)) return 'thumbs-up';
  if (/service|star|review|concierge/.test(t)) return 'star';
  if (/social|eco|csr|sustain|responsible/.test(t)) return 'leaf';
  if (/depart|date|calendar|guarantee/.test(t)) return 'calendar-check';
  if (/porter|welfare|ethical|charter/.test(t)) return 'shield-check';
  if (/emergency|24\/7|rescue|support|helicopter/.test(t)) return 'headphones';
  return DEFAULT_HOME_TRUST_SAFETY_DATA.points[idx % DEFAULT_HOME_TRUST_SAFETY_DATA.points.length].icon;
}

export function composeTrustSafetyHeading(
  line1: string,
  line2Prefix: string,
  highlight: string
): string {
  return [line1.trim(), line2Prefix.trim(), highlight.trim()].filter(Boolean).join(' ');
}

export function cloneDefaultHomeTrustSafetyData(): HomeTrustSafetyData {
  return {
    ...DEFAULT_HOME_TRUST_SAFETY_DATA,
    photoCard: {
      ...DEFAULT_HOME_TRUST_SAFETY_DATA.photoCard,
      stats: DEFAULT_HOME_TRUST_SAFETY_DATA.photoCard.stats.map((s) => ({ ...s })),
    },
    points: DEFAULT_HOME_TRUST_SAFETY_DATA.points.map((p) => ({ ...p })),
    ctaBar: { ...DEFAULT_HOME_TRUST_SAFETY_DATA.ctaBar },
  };
}

export function createBlankTrustSafetyPoint(index: number): HomeTrustSafetyPoint {
  return {
    id: `trust-point-${Date.now()}-${index}`,
    icon: 'shield-check',
    title: 'New Trust Pillar',
    description:
      'Explain how Namaste Hiking Trek delivers safety, reliability, or authentic local value for trekkers.',
    linkLabel: 'Learn more',
    actionType: 'link',
    linkUrl: 'why-us',
    inquiryTitle: 'New Trust Pillar',
  };
}

function normalizePoint(raw: unknown, idx: number): HomeTrustSafetyPoint {
  const o = asObj(raw);
  const title = asStr(o.title).trim();
  const defaultMatch = DEFAULT_HOME_TRUST_SAFETY_DATA.points.find(
    (p) => p.title.toLowerCase() === title.toLowerCase()
  );
  const fallback = defaultMatch || DEFAULT_HOME_TRUST_SAFETY_DATA.points[idx];
  const rawAction = asStr(o.actionType).trim().toLowerCase();
  const rawLinkUrl = asStr(o.linkUrl || o.href).trim();
  const actionType: TrustSafetyActionType =
    rawAction === 'inquiry' || rawAction === 'link'
      ? rawAction
      : !rawLinkUrl && fallback?.actionType === 'inquiry'
        ? 'inquiry'
        : 'link';

  const cleanLinkLabel = asStr(o.linkLabel)
    .replace(/[↗→]+$/g, '')
    .trim();

  return {
    id:
      asStr(o.id).trim() ||
      (title
        ? title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
        : `trust-point-${idx + 1}`),
    icon: normalizeIcon(o.icon, fallback?.icon || inferIconFromTitle(title, idx)),
    title,
    description: asStr(o.description),
    linkLabel: cleanLinkLabel || fallback?.linkLabel || 'Learn more',
    actionType,
    linkUrl: rawLinkUrl || fallback?.linkUrl || '',
    inquiryTitle: asStr(o.inquiryTitle).trim() || title || fallback?.inquiryTitle || 'Trek Inquiry',
  };
}

export function normalizeHomeTrustSafetyData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): HomeTrustSafetyData {
  const raw = asObj(contentJson);
  const hasRich =
    raw.layoutStyle === 'home_trust_safety' ||
    Array.isArray(raw.points) ||
    Boolean(raw.photoCard) ||
    Boolean(raw.ctaBar);

  if (!hasRich) {
    const base = cloneDefaultHomeTrustSafetyData();
    const flatItems = Array.isArray(raw.items) ? raw.items : [];
    if (flatItems.length > 0) {
      base.points = flatItems.map((it, idx) => normalizePoint(it, idx));
    }
    return base;
  }

  const rawPhoto = asObj(raw.photoCard);
  const rawStats = Array.isArray(rawPhoto.stats)
    ? rawPhoto.stats
        .map((st) => {
          const s = asObj(st);
          return {
            value: asStr(s.value),
            label: asStr(s.label),
          };
        })
        .filter((s) => s.value || s.label)
    : DEFAULT_HOME_TRUST_SAFETY_DATA.photoCard.stats.map((s) => ({ ...s }));

  const photoCard: HomeTrustSafetyPhotoCard = {
    imageUrl:
      rawPhoto.imageUrl !== undefined
        ? asStr(rawPhoto.imageUrl)
        : DEFAULT_HOME_TRUST_SAFETY_DATA.photoCard.imageUrl,
    imageAlt:
      rawPhoto.imageAlt !== undefined
        ? asStr(rawPhoto.imageAlt)
        : DEFAULT_HOME_TRUST_SAFETY_DATA.photoCard.imageAlt,
    cornerHref:
      rawPhoto.cornerHref !== undefined
        ? asStr(rawPhoto.cornerHref)
        : DEFAULT_HOME_TRUST_SAFETY_DATA.photoCard.cornerHref,
    cornerAriaLabel:
      rawPhoto.cornerAriaLabel !== undefined
        ? asStr(rawPhoto.cornerAriaLabel)
        : DEFAULT_HOME_TRUST_SAFETY_DATA.photoCard.cornerAriaLabel,
    stats: rawStats,
  };

  const points = Array.isArray(raw.points)
    ? raw.points.map((p, idx) => normalizePoint(p, idx))
    : Array.isArray(raw.items) && raw.items.length > 0
      ? raw.items.map((p, idx) => normalizePoint(p, idx))
      : DEFAULT_HOME_TRUST_SAFETY_DATA.points.map((p) => ({ ...p }));

  const rawCta = asObj(raw.ctaBar);
  const ctaBar: HomeTrustSafetyCtaBar = {
    ctaLabel:
      rawCta.ctaLabel !== undefined
        ? asStr(rawCta.ctaLabel)
        : DEFAULT_HOME_TRUST_SAFETY_DATA.ctaBar.ctaLabel,
    actionType: rawCta.actionType === 'link' ? 'link' : 'inquiry',
    ctaUrl:
      rawCta.ctaUrl !== undefined
        ? asStr(rawCta.ctaUrl)
        : DEFAULT_HOME_TRUST_SAFETY_DATA.ctaBar.ctaUrl,
    inquiryTitle:
      rawCta.inquiryTitle !== undefined
        ? asStr(rawCta.inquiryTitle)
        : DEFAULT_HOME_TRUST_SAFETY_DATA.ctaBar.inquiryTitle,
    note:
      rawCta.note !== undefined ? asStr(rawCta.note) : DEFAULT_HOME_TRUST_SAFETY_DATA.ctaBar.note,
  };

  const headingFallback = asStr(heading).trim();
  const hasExplicitHeadingParts =
    raw.headingLine1 !== undefined ||
    raw.headingLine2Prefix !== undefined ||
    raw.headingHighlight !== undefined;

  return {
    layoutStyle: 'home_trust_safety',
    headingLine1: hasExplicitHeadingParts
      ? asStr(raw.headingLine1)
      : headingFallback && headingFallback !== DEFAULT_HOME_TRUST_SAFETY_HEADING
        ? headingFallback
        : DEFAULT_HOME_TRUST_SAFETY_DATA.headingLine1,
    headingLine2Prefix: hasExplicitHeadingParts
      ? asStr(raw.headingLine2Prefix)
      : DEFAULT_HOME_TRUST_SAFETY_DATA.headingLine2Prefix,
    headingHighlight: hasExplicitHeadingParts
      ? asStr(raw.headingHighlight)
      : DEFAULT_HOME_TRUST_SAFETY_DATA.headingHighlight,
    photoCard,
    points,
    ctaBar,
  };
}

export function serializeHomeTrustSafetyContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeTrustSafetyData
): Record<string, unknown> {
  return {
    ...(existing || {}),
    layoutStyle: 'home_trust_safety',
    headingLine1: data.headingLine1,
    headingLine2Prefix: data.headingLine2Prefix,
    headingHighlight: data.headingHighlight,
    photoCard: data.photoCard,
    points: data.points,
    ctaBar: data.ctaBar,
    // Keep flat `items` synced for generic feature_grid fallback compatibility
    items: data.points.map((pt) => ({
      title: pt.title,
      description: pt.description,
      linkLabel: pt.linkLabel ? `${pt.linkLabel} ↗` : '',
      linkUrl: pt.actionType === 'link' ? pt.linkUrl : '',
    })),
  };
}
