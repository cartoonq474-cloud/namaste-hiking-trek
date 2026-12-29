export type HowItWorksIconKey =
  | 'compass'
  | 'sliders'
  | 'file-text'
  | 'users'
  | 'mountain'
  | 'map'
  | 'calendar'
  | 'shield-check'
  | 'backpack'
  | 'plane'
  | 'award'
  | 'heart-handshake';

export interface HowItWorksIconOption {
  value: HowItWorksIconKey;
  label: string;
}

export const HOW_IT_WORKS_ICON_OPTIONS: HowItWorksIconOption[] = [
  { value: 'compass', label: 'Compass (Choose Trail)' },
  { value: 'sliders', label: 'Sliders (Customize Package)' },
  { value: 'file-text', label: 'Checklist / Guide (Get Prepared)' },
  { value: 'users', label: 'Crew / Guides (Meet Your Crew)' },
  { value: 'mountain', label: 'Mountain Peak (Embark & Summit)' },
  { value: 'map', label: 'Trail Map (Route Planning)' },
  { value: 'calendar', label: 'Calendar (Dates & Departures)' },
  { value: 'shield-check', label: 'Safety Shield (Altitude Safety)' },
  { value: 'backpack', label: 'Backpack (Gear & Packing)' },
  { value: 'plane', label: 'Flight / Arrival (Airport Pickup)' },
  { value: 'award', label: 'Certificate / Summit Award' },
  { value: 'heart-handshake', label: 'Local Support / Care' },
];

export interface HomeHowItWorksStep {
  id: string;
  badge: string;
  icon: HowItWorksIconKey;
  title: string;
  description: string;
}

export interface HomeHowItWorksVideoPreview {
  visible: boolean;
  imageUrl: string;
  imageAlt: string;
  tooltip: string;
  opensInquiryModal: boolean;
  actionUrl: string;
}

export interface HomeHowItWorksData {
  layoutStyle: 'home_how_it_works';
  eyebrow: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  ctaLabel: string;
  ctaUrl: string;
  backgroundImageUrl: string;
  videoPreview: HomeHowItWorksVideoPreview;
  steps: HomeHowItWorksStep[];
}

export const DEFAULT_HOME_HOW_IT_WORKS_HEADING = 'How does Namaste Hiking Trek Work?';

export const DEFAULT_HOME_HOW_IT_WORKS_SUBHEADING =
  'Booking your Himalayan adventure is seamless and transparent. Choose your route, customize your itinerary with local Sherpa experts, and embark on your dream journey with complete confidence.';

export const DEFAULT_HOME_HOW_IT_WORKS_DATA: HomeHowItWorksData = {
  layoutStyle: 'home_how_it_works',
  eyebrow: '',
  titlePrefix: 'How does',
  titleHighlight: 'Namaste Hiking Trek',
  titleSuffix: 'Work?',
  ctaLabel: 'Learn More →',
  ctaUrl: 'custom-plan',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  videoPreview: {
    visible: true,
    imageUrl:
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80',
    imageAlt: 'How Booking Works Video Preview',
    tooltip: 'Watch How Booking Works',
    opensInquiryModal: true,
    actionUrl: '',
  },
  steps: [
    {
      id: 'step-1',
      badge: 'Step 01',
      icon: 'compass',
      title: 'Choose Your Trail',
      description: 'Browse by region, difficulty level, or altitude profile.',
    },
    {
      id: 'step-2',
      badge: 'Step 02',
      icon: 'sliders',
      title: 'Customize Package',
      description: 'Select group size, private guides, or upgraded lodge/glamping accommodations.',
    },
    {
      id: 'step-3',
      badge: 'Step 03',
      icon: 'file-text',
      title: 'Get Prepared',
      description: 'Receive our comprehensive gear list, fitness regimen, & pre-trip guide.',
    },
    {
      id: 'step-4',
      badge: 'Step 04',
      icon: 'users',
      title: 'Meet Your Crew',
      description: 'Arrival pickup, safety briefing, and gear check with your lead guide.',
    },
    {
      id: 'step-5',
      badge: 'Step 05',
      icon: 'mountain',
      title: 'Embark & Summit',
      description: 'Hike with confidence supported by expert guides, porters, & fresh meals.',
    },
  ],
};

const VALID_ICON_SET = new Set<HowItWorksIconKey>(HOW_IT_WORKS_ICON_OPTIONS.map((o) => o.value));

const DEFAULT_STEP_ICONS: HowItWorksIconKey[] = [
  'compass',
  'sliders',
  'file-text',
  'users',
  'mountain',
];

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

export function formatStepBadge(indexZeroBased: number): string {
  const num = indexZeroBased + 1;
  return `Step ${num < 10 ? `0${num}` : String(num)}`;
}

export function inferStepIcon(title: string, idx: number, rawIcon?: string): HowItWorksIconKey {
  const normalized = asStr(rawIcon).trim().toLowerCase() as HowItWorksIconKey;
  if (VALID_ICON_SET.has(normalized)) return normalized;
  const hay = title.toLowerCase();
  if (/trail|route|choose|region|browse/.test(hay)) return 'compass';
  if (/custom|package|tailor|plan|option/.test(hay)) return 'sliders';
  if (/prepar|gear|guide|checklist|brief/.test(hay)) return 'file-text';
  if (/crew|team|meet|guide|pickup|arrival/.test(hay)) return 'users';
  if (/summit|embark|hike|peak|climb|trek/.test(hay)) return 'mountain';
  return DEFAULT_STEP_ICONS[idx % DEFAULT_STEP_ICONS.length] || 'compass';
}

export function composeHowItWorksHeading(
  prefix: string,
  highlight: string,
  suffix: string
): string {
  return [prefix.trim(), highlight.trim(), suffix.trim()].filter(Boolean).join(' ');
}

export function splitHowItWorksHeading(
  heading: string | null | undefined,
  existingPrefix?: string,
  existingHighlight?: string,
  existingSuffix?: string
): { titlePrefix: string; titleHighlight: string; titleSuffix: string } {
  if (
    existingPrefix !== undefined ||
    existingHighlight !== undefined ||
    existingSuffix !== undefined
  ) {
    return {
      titlePrefix: existingPrefix ?? '',
      titleHighlight: existingHighlight ?? '',
      titleSuffix: existingSuffix ?? '',
    };
  }
  const full = (heading || '').trim();
  if (!full) {
    return {
      titlePrefix: DEFAULT_HOME_HOW_IT_WORKS_DATA.titlePrefix,
      titleHighlight: DEFAULT_HOME_HOW_IT_WORKS_DATA.titleHighlight,
      titleSuffix: DEFAULT_HOME_HOW_IT_WORKS_DATA.titleSuffix,
    };
  }
  const brandRe = /(Namaste Hiking Trek)/i;
  const match = full.match(brandRe);
  if (match && match.index !== undefined) {
    return {
      titlePrefix: full.slice(0, match.index).trim(),
      titleHighlight: match[1],
      titleSuffix: full.slice(match.index + match[1].length).trim(),
    };
  }
  return {
    titlePrefix: full,
    titleHighlight: '',
    titleSuffix: '',
  };
}

export function cloneDefaultHomeHowItWorksData(): HomeHowItWorksData {
  return {
    ...DEFAULT_HOME_HOW_IT_WORKS_DATA,
    videoPreview: { ...DEFAULT_HOME_HOW_IT_WORKS_DATA.videoPreview },
    steps: DEFAULT_HOME_HOW_IT_WORKS_DATA.steps.map((s) => ({ ...s })),
  };
}

export function createBlankHowItWorksStep(indexZeroBased: number): HomeHowItWorksStep {
  return {
    id: `step-${Date.now()}-${indexZeroBased + 1}`,
    badge: formatStepBadge(indexZeroBased),
    icon: DEFAULT_STEP_ICONS[indexZeroBased % DEFAULT_STEP_ICONS.length] || 'compass',
    title: `New Step ${indexZeroBased + 1}`,
    description: 'Describe what travelers do or receive during this step of the journey.',
  };
}

export function normalizeHomeHowItWorksData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): HomeHowItWorksData {
  const raw = asObj(contentJson);
  const hasRichStructure =
    raw.layoutStyle === 'home_how_it_works' ||
    raw.titleHighlight !== undefined ||
    raw.videoPreview !== undefined ||
    raw.backgroundImageUrl !== undefined;

  const { titlePrefix, titleHighlight, titleSuffix } = splitHowItWorksHeading(
    heading,
    raw.titlePrefix !== undefined ? asStr(raw.titlePrefix) : undefined,
    raw.titleHighlight !== undefined ? asStr(raw.titleHighlight) : undefined,
    raw.titleSuffix !== undefined ? asStr(raw.titleSuffix) : undefined
  );

  const rawVideo = asObj(raw.videoPreview);
  const rawSteps = Array.isArray(raw.steps) ? raw.steps : null;

  const steps: HomeHowItWorksStep[] =
    rawSteps && rawSteps.length > 0
      ? rawSteps.map((st, idx) => {
          const o = asObj(st);
          const title = asStr(o.title).trim();
          const rawBadge = asStr(o.badge || o.marker).trim();
          const normalizedBadge =
            rawBadge && /^step\s+\d$/i.test(rawBadge)
              ? formatStepBadge(Number(rawBadge.replace(/\D+/g, '')) - 1)
              : rawBadge || formatStepBadge(idx);
          return {
            id: asStr(o.id).trim() || `step-${idx + 1}`,
            badge: normalizedBadge,
            icon: inferStepIcon(title, idx, asStr(o.icon)),
            title,
            description: asStr(o.description),
          };
        })
      : DEFAULT_HOME_HOW_IT_WORKS_DATA.steps.map((s) => ({ ...s }));

  return {
    layoutStyle: 'home_how_it_works',
    eyebrow: raw.eyebrow !== undefined ? asStr(raw.eyebrow) : '',
    titlePrefix,
    titleHighlight,
    titleSuffix,
    ctaLabel:
      raw.ctaLabel !== undefined
        ? asStr(raw.ctaLabel)
        : hasRichStructure
          ? ''
          : DEFAULT_HOME_HOW_IT_WORKS_DATA.ctaLabel,
    ctaUrl:
      raw.ctaUrl !== undefined
        ? asStr(raw.ctaUrl)
        : hasRichStructure
          ? ''
          : DEFAULT_HOME_HOW_IT_WORKS_DATA.ctaUrl,
    backgroundImageUrl:
      raw.backgroundImageUrl !== undefined
        ? asStr(raw.backgroundImageUrl)
        : DEFAULT_HOME_HOW_IT_WORKS_DATA.backgroundImageUrl,
    videoPreview: {
      visible:
        typeof rawVideo.visible === 'boolean'
          ? rawVideo.visible
          : DEFAULT_HOME_HOW_IT_WORKS_DATA.videoPreview.visible,
      imageUrl:
        rawVideo.imageUrl !== undefined
          ? asStr(rawVideo.imageUrl)
          : DEFAULT_HOME_HOW_IT_WORKS_DATA.videoPreview.imageUrl,
      imageAlt:
        rawVideo.imageAlt !== undefined
          ? asStr(rawVideo.imageAlt)
          : DEFAULT_HOME_HOW_IT_WORKS_DATA.videoPreview.imageAlt,
      tooltip:
        rawVideo.tooltip !== undefined
          ? asStr(rawVideo.tooltip)
          : DEFAULT_HOME_HOW_IT_WORKS_DATA.videoPreview.tooltip,
      opensInquiryModal:
        typeof rawVideo.opensInquiryModal === 'boolean'
          ? rawVideo.opensInquiryModal
          : DEFAULT_HOME_HOW_IT_WORKS_DATA.videoPreview.opensInquiryModal,
      actionUrl: asStr(rawVideo.actionUrl),
    },
    steps,
  };
}

export function serializeHomeHowItWorksContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeHowItWorksData
): Record<string, unknown> {
  return {
    ...(existing || {}),
    layoutStyle: 'home_how_it_works',
    eyebrow: data.eyebrow,
    titlePrefix: data.titlePrefix,
    titleHighlight: data.titleHighlight,
    titleSuffix: data.titleSuffix,
    ctaLabel: data.ctaLabel,
    ctaUrl: data.ctaUrl,
    backgroundImageUrl: data.backgroundImageUrl,
    videoPreview: data.videoPreview,
    steps: data.steps.map((step, idx) => ({
      id: step.id || `step-${idx + 1}`,
      badge: step.badge || formatStepBadge(idx),
      marker: step.badge || formatStepBadge(idx),
      icon: step.icon,
      title: step.title,
      description: step.description,
    })),
  };
}
