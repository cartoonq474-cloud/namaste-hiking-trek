export interface HomeHeroReviewBadge {
  visible: boolean;
  platformLabel: string;
  ratingPrefix: string;
  ratingScore: string;
  ratingSuffix: string;
  starCount: number;
}

export interface HomeHeroVideoThumb {
  visible: boolean;
  imageUrl: string;
  opensInquiryModal: boolean;
  actionUrl: string;
}

export interface HomeHeroProofAvatar {
  url: string;
  alt: string;
}

export interface HomeHeroProofBar {
  visible: boolean;
  text: string;
  avatars: HomeHeroProofAvatar[];
}

export interface HomeHeroTickerItem {
  label: string;
  tooltip: string;
}

export interface HomeHeroVideoClips {
  desktop: string[];
  mobile: string[];
}

export interface HomeHeroData {
  heroStyle: 'home_showcase';
  pillHighlight: string;
  headlineRest: string;
  extraSubheading: string;
  learnMoreLabel: string;
  showLessLabel: string;
  imageUrl: string;
  ctaLabel: string;
  ctaUrl: string;
  ctaOpensInquiryModal: boolean;
  reviewBadge: HomeHeroReviewBadge;
  videoThumb: HomeHeroVideoThumb;
  proofBar: HomeHeroProofBar;
  tickerItems: HomeHeroTickerItem[];
  videoClips: HomeHeroVideoClips;
}

export const DEFAULT_HOME_HERO_HEADING =
  'Best Trekking Agency in Nepal: Authentic Himalayan Treks & Expeditions';

export const DEFAULT_HOME_HERO_SUBHEADING =
  'Official licensed local agency in Nepal offering tailor-made teahouse itineraries, 100% safety-backed expeditions, and direct Sherpa guide leadership across Everest, Annapurna, Manaslu, and Langtang.';

export const DEFAULT_HOME_HERO_DATA: HomeHeroData = {
  heroStyle: 'home_showcase',
  pillHighlight: 'Best Trekking Agency in Nepal:',
  headlineRest: 'Authentic Himalayan Treks & Expeditions',
  extraSubheading:
    'Founded by veteran Himalayan mountaineers, Namaste Hiking Trek guarantees personalized local care, certified medical safety protocols with daily pulse-oximetry checks, ethical porter wages and welfare (TAAN & IPPG compliant), transparent local pricing with zero third-party markups, and instant 24/7 emergency helicopter rescue backup across all Nepalese regions.',
  learnMoreLabel: 'Learn more',
  showLessLabel: 'Show less',
  imageUrl: 'images/hero-clip1-frame0.webp',
  ctaLabel: 'Book Your Trek',
  ctaUrl: '/custom-plan',
  ctaOpensInquiryModal: true,
  reviewBadge: {
    visible: true,
    platformLabel: 'Reviews',
    ratingPrefix: 'Excellent',
    ratingScore: '5.0',
    ratingSuffix: 'out of 5',
    starCount: 5,
  },
  videoThumb: {
    visible: true,
    imageUrl:
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=300&q=80',
    opensInquiryModal: true,
    actionUrl: '',
  },
  proofBar: {
    visible: true,
    text: 'Trusted by 1,200+ Trekkers • 100% Success',
    avatars: [
      {
        url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80',
        alt: 'Trekker',
      },
      {
        url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80',
        alt: 'Trekker',
      },
      {
        url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80',
        alt: 'Trekker',
      },
      {
        url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80',
        alt: 'Trekker',
      },
    ],
  },
  tickerItems: [
    {
      label: '100% High Altitude Safety Guarantee',
      tooltip: 'Equipped with daily oximeter check and oxygen support',
    },
    {
      label: 'Licensed Local Sherpa Guides',
      tooltip: 'Government & IFMGA certified guides',
    },
    {
      label: '24/7 Live Emergency Heli Backup',
      tooltip: 'Fast helicopter rescue coordination',
    },
    {
      label: 'Guaranteed Fair Porter Wages',
      tooltip: 'TAAN & IPPG ethical guidelines enforced',
    },
    {
      label: 'Direct Himalayan Local Operator',
      tooltip: 'No third-party agent markup',
    },
    {
      label: 'Daily Guaranteed Departures',
      tooltip: 'Private and small group trips',
    },
  ],
  videoClips: {
    desktop: [
      'video/desktop/clip-1.mp4',
      'video/desktop/clip-2.mp4',
      'video/desktop/clip-3.mp4',
      'video/desktop/clip-4.mp4',
      'video/desktop/clip-5.mp4',
    ],
    mobile: [
      'video/mobile/clip-1.mp4',
      'video/mobile/clip-2.mp4',
      'video/mobile/clip-3.mp4',
      'video/mobile/clip-4.mp4',
      'video/mobile/clip-5.mp4',
    ],
  },
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : {};
}

export function composeFullHeadline(pillHighlight: string, headlineRest: string): string {
  const pill = pillHighlight.trim();
  const rest = headlineRest.trim();
  if (pill && rest) return `${pill} ${rest}`;
  return pill || rest;
}

export function splitHeadlineForHomeHero(
  heading: string | null | undefined,
  existingPill?: string,
  existingRest?: string
): { pillHighlight: string; headlineRest: string } {
  if (existingPill !== undefined || existingRest !== undefined) {
    return {
      pillHighlight: existingPill ?? '',
      headlineRest: existingRest ?? '',
    };
  }
  const full = (heading || '').trim();
  if (!full) {
    return {
      pillHighlight: DEFAULT_HOME_HERO_DATA.pillHighlight,
      headlineRest: DEFAULT_HOME_HERO_DATA.headlineRest,
    };
  }
  const colonIdx = full.indexOf(':');
  if (colonIdx > 4 && colonIdx < full.length - 4) {
    return {
      pillHighlight: full.slice(0, colonIdx + 1).trim(),
      headlineRest: full.slice(colonIdx + 1).trim(),
    };
  }
  return {
    pillHighlight: '',
    headlineRest: full,
  };
}

export function normalizeHomeHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): HomeHeroData {
  const raw = asObj(contentJson);
  const hasRichStructure =
    raw.heroStyle === 'home_showcase' ||
    raw.pillHighlight !== undefined ||
    raw.reviewBadge !== undefined ||
    raw.proofBar !== undefined ||
    raw.tickerItems !== undefined ||
    raw.videoClips !== undefined;

  const { pillHighlight, headlineRest } = splitHeadlineForHomeHero(
    heading,
    raw.pillHighlight !== undefined ? asStr(raw.pillHighlight) : undefined,
    raw.headlineRest !== undefined ? asStr(raw.headlineRest) : undefined
  );

  const rawBadge = asObj(raw.reviewBadge);
  const rawThumb = asObj(raw.videoThumb);
  const rawProof = asObj(raw.proofBar);
  const rawClips = asObj(raw.videoClips);

  const avatarsRaw = Array.isArray(rawProof.avatars) ? rawProof.avatars : null;
  const avatars: HomeHeroProofAvatar[] = avatarsRaw
    ? avatarsRaw
        .map((item) => {
          if (typeof item === 'string') return { url: item, alt: 'Trekker' };
          const o = asObj(item);
          return { url: asStr(o.url || o.src), alt: asStr(o.alt) || 'Trekker' };
        })
        .filter((a) => a.url.trim().length > 0)
    : DEFAULT_HOME_HERO_DATA.proofBar.avatars.map((a) => ({ ...a }));

  const tickerRaw = Array.isArray(raw.tickerItems) ? raw.tickerItems : null;
  const tickerItems: HomeHeroTickerItem[] = tickerRaw
    ? tickerRaw.map((item) => {
        if (typeof item === 'string') return { label: item, tooltip: '' };
        const o = asObj(item);
        return { label: asStr(o.label || o.text), tooltip: asStr(o.tooltip || o.title) };
      })
    : DEFAULT_HOME_HERO_DATA.tickerItems.map((t) => ({ ...t }));

  const desktopClips = Array.isArray(rawClips.desktop)
    ? rawClips.desktop.map((c) => asStr(c))
    : [...DEFAULT_HOME_HERO_DATA.videoClips.desktop];

  const mobileClips = Array.isArray(rawClips.mobile)
    ? rawClips.mobile.map((c) => asStr(c))
    : [...DEFAULT_HOME_HERO_DATA.videoClips.mobile];

  const starNum = Number(rawBadge.starCount);
  const rawImg = asStr(raw.imageUrl);
  const safePosterImg =
    !hasRichStructure && (!rawImg || /[?&]w=80\b/i.test(rawImg))
      ? DEFAULT_HOME_HERO_DATA.imageUrl
      : rawImg || DEFAULT_HOME_HERO_DATA.imageUrl;

  return {
    heroStyle: 'home_showcase',
    pillHighlight,
    headlineRest,
    extraSubheading:
      raw.extraSubheading !== undefined
        ? asStr(raw.extraSubheading)
        : hasRichStructure
          ? ''
          : DEFAULT_HOME_HERO_DATA.extraSubheading,
    learnMoreLabel: asStr(raw.learnMoreLabel) || DEFAULT_HOME_HERO_DATA.learnMoreLabel,
    showLessLabel: asStr(raw.showLessLabel) || DEFAULT_HOME_HERO_DATA.showLessLabel,
    imageUrl: safePosterImg,
    ctaLabel: asStr(raw.ctaLabel || raw.ctaText) || DEFAULT_HOME_HERO_DATA.ctaLabel,
    ctaUrl:
      hasRichStructure && raw.ctaUrl !== undefined
        ? asStr(raw.ctaUrl)
        : asStr(raw.ctaUrl) || DEFAULT_HOME_HERO_DATA.ctaUrl,
    ctaOpensInquiryModal:
      typeof raw.ctaOpensInquiryModal === 'boolean'
        ? raw.ctaOpensInquiryModal
        : DEFAULT_HOME_HERO_DATA.ctaOpensInquiryModal,
    reviewBadge: {
      visible:
        typeof rawBadge.visible === 'boolean'
          ? rawBadge.visible
          : DEFAULT_HOME_HERO_DATA.reviewBadge.visible,
      platformLabel:
        asStr(rawBadge.platformLabel) || DEFAULT_HOME_HERO_DATA.reviewBadge.platformLabel,
      ratingPrefix:
        asStr(rawBadge.ratingPrefix) || DEFAULT_HOME_HERO_DATA.reviewBadge.ratingPrefix,
      ratingScore:
        asStr(rawBadge.ratingScore) || DEFAULT_HOME_HERO_DATA.reviewBadge.ratingScore,
      ratingSuffix:
        asStr(rawBadge.ratingSuffix) || DEFAULT_HOME_HERO_DATA.reviewBadge.ratingSuffix,
      starCount: Number.isFinite(starNum) && starNum >= 1 && starNum <= 5 ? Math.round(starNum) : 5,
    },
    videoThumb: {
      visible:
        typeof rawThumb.visible === 'boolean'
          ? rawThumb.visible
          : DEFAULT_HOME_HERO_DATA.videoThumb.visible,
      imageUrl:
        rawThumb.imageUrl !== undefined
          ? asStr(rawThumb.imageUrl)
          : DEFAULT_HOME_HERO_DATA.videoThumb.imageUrl,
      opensInquiryModal:
        typeof rawThumb.opensInquiryModal === 'boolean'
          ? rawThumb.opensInquiryModal
          : DEFAULT_HOME_HERO_DATA.videoThumb.opensInquiryModal,
      actionUrl: asStr(rawThumb.actionUrl),
    },
    proofBar: {
      visible:
        typeof rawProof.visible === 'boolean'
          ? rawProof.visible
          : DEFAULT_HOME_HERO_DATA.proofBar.visible,
      text:
        rawProof.text !== undefined
          ? asStr(rawProof.text)
          : DEFAULT_HOME_HERO_DATA.proofBar.text,
      avatars,
    },
    tickerItems,
    videoClips: {
      desktop: desktopClips,
      mobile: mobileClips,
    },
  };
}

export function serializeHomeHeroContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeHeroData
): Record<string, unknown> {
  return {
    ...(existing || {}),
    heroStyle: 'home_showcase',
    badge: data.pillHighlight.trim(),
    pillHighlight: data.pillHighlight,
    headlineRest: data.headlineRest,
    extraSubheading: data.extraSubheading,
    learnMoreLabel: data.learnMoreLabel,
    showLessLabel: data.showLessLabel,
    imageUrl: data.imageUrl,
    ctaLabel: data.ctaLabel,
    ctaText: data.ctaLabel,
    ctaUrl: data.ctaUrl,
    ctaOpensInquiryModal: data.ctaOpensInquiryModal,
    reviewBadge: data.reviewBadge,
    videoThumb: data.videoThumb,
    proofBar: data.proofBar,
    tickerItems: data.tickerItems,
    videoClips: data.videoClips,
  };
}
