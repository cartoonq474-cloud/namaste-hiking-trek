export type HomeFounderHighlightTone = 'green' | 'yellow' | 'brand';

export interface HomeFounderInlineHighlight {
  text: string;
  tone: HomeFounderHighlightTone;
}

export interface HomeFounderPortrait {
  imageUrl: string;
  imageAlt: string;
  objectPosition: string;
  showBadge: boolean;
  badgeText: string;
  name: string;
  role: string;
  chips: string[];
}

export interface HomeFounderCtaButton {
  label: string;
  url: string;
}

export interface HomeFounderSecondaryCta {
  visible: boolean;
  label: string;
  opensInquiryModal: boolean;
  inquiryTitle: string;
  url: string;
}

export interface HomeFounderMessageData {
  layoutStyle: 'home_founder_message';
  eyebrow: string;
  headingLead: string;
  headingHighlight: string;
  greeting: string;
  storyParagraph: string;
  storyHighlights: HomeFounderInlineHighlight[];
  promiseHeading: string;
  promiseParagraph: string;
  brandEmphasis: string;
  showPromiseCallout: boolean;
  promiseCallout: string;
  closingLine: string;
  portrait: HomeFounderPortrait;
  primaryCta: HomeFounderCtaButton;
  secondaryCta: HomeFounderSecondaryCta;
}

export const DEFAULT_FOUNDER_HEADING_LEAD = 'Message from';
export const DEFAULT_FOUNDER_HEADING_HIGHLIGHT = 'Our Founder';
export const DEFAULT_FOUNDER_HEADING = `${DEFAULT_FOUNDER_HEADING_LEAD} ${DEFAULT_FOUNDER_HEADING_HIGHLIGHT}`;

export const FOUNDER_FOCAL_PRESETS: Array<{ value: string; label: string }> = [
  { value: '26% 22%', label: 'Summit Portrait (Default — 26% 22%)' },
  { value: '50% 20%', label: 'Upper Center (50% 20%)' },
  { value: '50% 35%', label: 'Center Portrait (50% 35%)' },
  { value: '50% 50%', label: 'Exact Center (50% 50%)' },
  { value: '30% 15%', label: 'Left Upper Focus (30% 15%)' },
];

export const FOUNDER_ROUTE_SUGGESTIONS = [
  'team/lal-gurung',
  'about-us',
  'why-us',
  'team',
  'contact',
  'custom-plan',
  'reviews',
];

export const DEFAULT_HOME_FOUNDER_DATA: HomeFounderMessageData = {
  layoutStyle: 'home_founder_message',
  eyebrow: "Founder's Note",
  headingLead: DEFAULT_FOUNDER_HEADING_LEAD,
  headingHighlight: DEFAULT_FOUNDER_HEADING_HIGHLIGHT,
  greeting: 'Namaste & Welcome to Our Mountain Family!',
  storyParagraph:
    'Growing up in the mountain village of Chalish in Dhading, the Himalayas were never just scenery to us—they were our home, our culture, and our daily life. When my brother Kamal and I started guiding high-altitude trails over twenty years ago, we saw how often travelers struggled with unreliable local operators, hidden extra costs, and unresponsive safety backup. We knew there had to be a better, more honest way to guide people into our beloved mountains.',
  storyHighlights: [
    { text: 'unreliable local operators', tone: 'green' },
    { text: 'hidden extra costs', tone: 'yellow' },
    { text: 'unresponsive safety backup', tone: 'green' },
  ],
  promiseHeading: 'Our Lifelong Mountain Promise',
  promiseParagraph:
    "That's why we established Namaste Hiking Trek: an authentic, government-licensed Himalayan agency founded on personal care, transparent local pricing, and uncompromised safety. Every expedition is guided by certified professionals with daily pulse-oximetry monitoring, thoughtful acclimatization pacing, and strict ethical porter welfare. Whether you are trekking to Everest Base Camp, crossing the high passes of Annapurna, or summiting Mera Peak, our family stands beside you every step of the trail.",
  brandEmphasis: 'Namaste Hiking Trek',
  showPromiseCallout: true,
  promiseCallout:
    'Trek smart, trust 20+ years of authentic Himalayan experience, and put mountain safety first.',
  closingLine: "Let's walk these legendary trails together. See you in Kathmandu!",
  portrait: {
    imageUrl: 'images/team/lal-gurung-3.jpeg',
    imageAlt:
      'Lal Gurung - Founder & Head of Trekking Operations on a Himalayan summit ridge',
    objectPosition: '26% 22%',
    showBadge: true,
    badgeText: '20+ Years Guiding · 5.0 ★ Rated',
    name: 'Lal Gurung',
    role: 'Founder & Head of Trekking Operations',
    chips: ['Dhading Native', 'Mera Peak 6,476m', '400+ Treks Led'],
  },
  primaryCta: {
    label: 'View Full Profile',
    url: 'team/lal-gurung',
  },
  secondaryCta: {
    visible: true,
    label: 'Ask Lal a Question',
    opensInquiryModal: true,
    inquiryTitle: 'Ask Lal Gurung (Founder)',
    url: 'contact',
  },
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

export function cloneDefaultHomeFounderData(): HomeFounderMessageData {
  return {
    ...DEFAULT_HOME_FOUNDER_DATA,
    storyHighlights: DEFAULT_HOME_FOUNDER_DATA.storyHighlights.map((h) => ({ ...h })),
    portrait: {
      ...DEFAULT_HOME_FOUNDER_DATA.portrait,
      chips: [...DEFAULT_HOME_FOUNDER_DATA.portrait.chips],
    },
    primaryCta: { ...DEFAULT_HOME_FOUNDER_DATA.primaryCta },
    secondaryCta: { ...DEFAULT_HOME_FOUNDER_DATA.secondaryCta },
  };
}

export function composeFounderHeading(lead: string, highlight: string): string {
  const l = lead.trim();
  const h = highlight.trim();
  if (l && h) return `${l} ${h}`;
  return l || h;
}

export function splitFounderHeading(
  heading: string | null | undefined,
  existingLead?: string,
  existingHighlight?: string
): { headingLead: string; headingHighlight: string } {
  if (existingLead !== undefined || existingHighlight !== undefined) {
    return {
      headingLead: existingLead ?? '',
      headingHighlight: existingHighlight ?? '',
    };
  }
  const full = (heading || '').trim();
  if (!full) {
    return {
      headingLead: DEFAULT_FOUNDER_HEADING_LEAD,
      headingHighlight: DEFAULT_FOUNDER_HEADING_HIGHLIGHT,
    };
  }
  const founderMatch = full.match(/^(.*?)\s+(Our Founder|the Founder|Founder)$/i);
  if (founderMatch && founderMatch[1].trim()) {
    return {
      headingLead: founderMatch[1].trim(),
      headingHighlight: founderMatch[2].trim(),
    };
  }
  const words = full.split(/\s+/);
  if (words.length >= 3) {
    return {
      headingLead: words.slice(0, -2).join(' '),
      headingHighlight: words.slice(-2).join(' '),
    };
  }
  return {
    headingLead: full,
    headingHighlight: '',
  };
}

export interface TextHighlightSegment {
  text: string;
  tone?: HomeFounderHighlightTone;
}

/**
 * Splits plain text into ordered segments matching configured inline highlight phrases.
 * Safe (no raw HTML parsing) and deterministic for both React preview and static HTML rendering.
 */
export function segmentHighlightedText(
  text: string,
  highlights: HomeFounderInlineHighlight[]
): TextHighlightSegment[] {
  if (!text) return [];
  const active = highlights
    .map((h) => ({ text: h.text.trim(), tone: h.tone }))
    .filter((h) => h.text.length > 0);
  if (active.length === 0) return [{ text }];

  const lowerText = text.toLowerCase();
  const segments: TextHighlightSegment[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    let bestIdx = -1;
    let bestMatch: { text: string; tone: HomeFounderHighlightTone } | null = null;

    for (const h of active) {
      const found = lowerText.indexOf(h.text.toLowerCase(), cursor);
      if (found === -1) continue;
      if (
        bestIdx === -1 ||
        found < bestIdx ||
        (found === bestIdx && bestMatch && h.text.length > bestMatch.text.length)
      ) {
        bestIdx = found;
        bestMatch = h;
      }
    }

    if (bestIdx === -1 || !bestMatch) {
      segments.push({ text: text.slice(cursor) });
      break;
    }

    if (bestIdx > cursor) {
      segments.push({ text: text.slice(cursor, bestIdx) });
    }
    segments.push({
      text: text.slice(bestIdx, bestIdx + bestMatch.text.length),
      tone: bestMatch.tone,
    });
    cursor = bestIdx + bestMatch.text.length;
  }

  return segments;
}

export function normalizeHomeFounderData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): HomeFounderMessageData {
  const raw = asObj(contentJson);
  const hasRichStructure =
    raw.layoutStyle === 'home_founder_message' ||
    raw.portrait !== undefined ||
    raw.storyParagraph !== undefined ||
    raw.promiseParagraph !== undefined ||
    raw.greeting !== undefined;

  if (!hasRichStructure) {
    const defaults = cloneDefaultHomeFounderData();
    const { headingLead, headingHighlight } = splitFounderHeading(heading);
    const legacyEyebrow = asStr(raw.eyebrow).trim();
    const legacyNote = asStr(raw.note).trim();
    return {
      ...defaults,
      eyebrow: legacyEyebrow || defaults.eyebrow,
      headingLead,
      headingHighlight,
      promiseCallout: legacyNote || defaults.promiseCallout,
    };
  }

  const { headingLead, headingHighlight } = splitFounderHeading(
    heading,
    raw.headingLead !== undefined ? asStr(raw.headingLead) : undefined,
    raw.headingHighlight !== undefined ? asStr(raw.headingHighlight) : undefined
  );

  const rawPortrait = asObj(raw.portrait);
  const rawPrimary = asObj(raw.primaryCta);
  const rawSecondary = asObj(raw.secondaryCta);

  const storyHighlights: HomeFounderInlineHighlight[] = Array.isArray(raw.storyHighlights)
    ? raw.storyHighlights
        .map((item) => {
          const o = asObj(item);
          const rawTone = asStr(o.tone).toLowerCase();
          const tone: HomeFounderHighlightTone =
            rawTone === 'yellow' ? 'yellow' : rawTone === 'brand' ? 'brand' : 'green';
          return { text: asStr(o.text), tone };
        })
    : DEFAULT_HOME_FOUNDER_DATA.storyHighlights.map((h) => ({ ...h }));

  const chips: string[] = Array.isArray(rawPortrait.chips)
    ? rawPortrait.chips.map((c) => asStr(c)).filter((c) => c.trim().length > 0)
    : [...DEFAULT_HOME_FOUNDER_DATA.portrait.chips];

  return {
    layoutStyle: 'home_founder_message',
    eyebrow:
      raw.eyebrow !== undefined ? asStr(raw.eyebrow) : DEFAULT_HOME_FOUNDER_DATA.eyebrow,
    headingLead,
    headingHighlight,
    greeting:
      raw.greeting !== undefined ? asStr(raw.greeting) : DEFAULT_HOME_FOUNDER_DATA.greeting,
    storyParagraph:
      raw.storyParagraph !== undefined
        ? asStr(raw.storyParagraph)
        : DEFAULT_HOME_FOUNDER_DATA.storyParagraph,
    storyHighlights,
    promiseHeading:
      raw.promiseHeading !== undefined
        ? asStr(raw.promiseHeading)
        : DEFAULT_HOME_FOUNDER_DATA.promiseHeading,
    promiseParagraph:
      raw.promiseParagraph !== undefined
        ? asStr(raw.promiseParagraph)
        : DEFAULT_HOME_FOUNDER_DATA.promiseParagraph,
    brandEmphasis:
      raw.brandEmphasis !== undefined
        ? asStr(raw.brandEmphasis)
        : DEFAULT_HOME_FOUNDER_DATA.brandEmphasis,
    showPromiseCallout:
      typeof raw.showPromiseCallout === 'boolean'
        ? raw.showPromiseCallout
        : DEFAULT_HOME_FOUNDER_DATA.showPromiseCallout,
    promiseCallout:
      raw.promiseCallout !== undefined
        ? asStr(raw.promiseCallout)
        : DEFAULT_HOME_FOUNDER_DATA.promiseCallout,
    closingLine:
      raw.closingLine !== undefined
        ? asStr(raw.closingLine)
        : DEFAULT_HOME_FOUNDER_DATA.closingLine,
    portrait: {
      imageUrl:
        rawPortrait.imageUrl !== undefined
          ? asStr(rawPortrait.imageUrl)
          : DEFAULT_HOME_FOUNDER_DATA.portrait.imageUrl,
      imageAlt:
        rawPortrait.imageAlt !== undefined
          ? asStr(rawPortrait.imageAlt)
          : DEFAULT_HOME_FOUNDER_DATA.portrait.imageAlt,
      objectPosition:
        asStr(rawPortrait.objectPosition).trim() ||
        DEFAULT_HOME_FOUNDER_DATA.portrait.objectPosition,
      showBadge:
        typeof rawPortrait.showBadge === 'boolean'
          ? rawPortrait.showBadge
          : DEFAULT_HOME_FOUNDER_DATA.portrait.showBadge,
      badgeText:
        rawPortrait.badgeText !== undefined
          ? asStr(rawPortrait.badgeText)
          : DEFAULT_HOME_FOUNDER_DATA.portrait.badgeText,
      name:
        rawPortrait.name !== undefined
          ? asStr(rawPortrait.name)
          : DEFAULT_HOME_FOUNDER_DATA.portrait.name,
      role:
        rawPortrait.role !== undefined
          ? asStr(rawPortrait.role)
          : DEFAULT_HOME_FOUNDER_DATA.portrait.role,
      chips,
    },
    primaryCta: {
      label:
        rawPrimary.label !== undefined
          ? asStr(rawPrimary.label)
          : DEFAULT_HOME_FOUNDER_DATA.primaryCta.label,
      url:
        rawPrimary.url !== undefined
          ? asStr(rawPrimary.url)
          : DEFAULT_HOME_FOUNDER_DATA.primaryCta.url,
    },
    secondaryCta: {
      visible:
        typeof rawSecondary.visible === 'boolean'
          ? rawSecondary.visible
          : DEFAULT_HOME_FOUNDER_DATA.secondaryCta.visible,
      label:
        rawSecondary.label !== undefined
          ? asStr(rawSecondary.label)
          : DEFAULT_HOME_FOUNDER_DATA.secondaryCta.label,
      opensInquiryModal:
        typeof rawSecondary.opensInquiryModal === 'boolean'
          ? rawSecondary.opensInquiryModal
          : DEFAULT_HOME_FOUNDER_DATA.secondaryCta.opensInquiryModal,
      inquiryTitle:
        rawSecondary.inquiryTitle !== undefined
          ? asStr(rawSecondary.inquiryTitle)
          : DEFAULT_HOME_FOUNDER_DATA.secondaryCta.inquiryTitle,
      url:
        rawSecondary.url !== undefined
          ? asStr(rawSecondary.url)
          : DEFAULT_HOME_FOUNDER_DATA.secondaryCta.url,
    },
  };
}

export function serializeHomeFounderContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeFounderMessageData
): Record<string, unknown> {
  const combinedBody = [data.storyParagraph.trim(), data.promiseParagraph.trim(), data.closingLine.trim()]
    .filter(Boolean)
    .join('\n\n');

  return {
    ...(existing || {}),
    layoutStyle: 'home_founder_message',
    eyebrow: data.eyebrow,
    headingLead: data.headingLead,
    headingHighlight: data.headingHighlight,
    greeting: data.greeting,
    storyParagraph: data.storyParagraph,
    storyHighlights: data.storyHighlights,
    promiseHeading: data.promiseHeading,
    promiseParagraph: data.promiseParagraph,
    brandEmphasis: data.brandEmphasis,
    showPromiseCallout: data.showPromiseCallout,
    promiseCallout: data.promiseCallout,
    closingLine: data.closingLine,
    portrait: data.portrait,
    primaryCta: data.primaryCta,
    secondaryCta: data.secondaryCta,
    // Keep standard text_block fallback fields synchronized
    body: combinedBody,
    note: data.showPromiseCallout ? data.promiseCallout : '',
    bullets: data.portrait.chips,
  };
}
