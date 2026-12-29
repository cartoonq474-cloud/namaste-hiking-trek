/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 9 visual sections of the Namaste Hiking Trek Terms & Conditions page
 * (`terms-and-conditions.html`):
 *   1. Hero Banner (`terms_hero_showcase`)
 *   2. Contract Agreement (`terms_contract_card`)
 *   3. 1. Booking & Deposit Terms (`terms_bullet_card`)
 *   4. 2. Cancellation & Refund Policy (`terms_bullet_card`, anchor `#cancellation`)
 *   5. 3. Mandatory High-Altitude Insurance (`terms_narrative_card`, red alert box + follow-up)
 *   6. 4. Weather Delays & Itinerary Flexibility (`terms_bullet_card`)
 *   7. 5. Porter & Staff Welfare Standard (`terms_bullet_card`)
 *   8. 6. Passport, Visa & Health Responsibilities (`terms_narrative_card`)
 *   9. 7. Governing Law & Dispute Resolution (`terms_governing_law_contact`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type TermsConditionsSectionKind =
  | 'terms_hero_showcase'
  | 'terms_contract_card'
  | 'terms_bullet_card'
  | 'terms_narrative_card'
  | 'terms_governing_law_contact';

export const TERMS_CONDITIONS_SECTION_LABELS: Record<TermsConditionsSectionKind, string> = {
  terms_hero_showcase: 'Terms Hero Banner',
  terms_contract_card: 'Contract Agreement Card',
  terms_bullet_card: 'Structured Terms List Card',
  terms_narrative_card: 'Policy & Alert Narrative Card',
  terms_governing_law_contact: 'Governing Law & Operations Contact',
};

export type TermsIconKey =
  | 'file_text'
  | 'credit_card'
  | 'x_circle'
  | 'shield'
  | 'cloud'
  | 'heart'
  | 'globe'
  | 'landmark'
  | 'alert_triangle'
  | 'check_circle';

export type TermsCalloutTone = 'emerald' | 'red' | 'blue' | 'amber';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveTermsPreviewUrl(src: string): string {
  const s = String(src || '').trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asBool(val: unknown, fallback: boolean): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function asArr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function asStrArr(val: unknown): string[] {
  return Array.isArray(val)
    ? val.map((x) => asStr(x).trim()).filter(Boolean)
    : [];
}

function asTone(val: unknown, fallback: TermsCalloutTone = 'emerald'): TermsCalloutTone {
  return val === 'emerald' || val === 'red' || val === 'blue' || val === 'amber'
    ? val
    : fallback;
}

function asIcon(val: unknown, fallback: TermsIconKey): TermsIconKey {
  const v = asStr(val).trim();
  const valid: TermsIconKey[] = [
    'file_text',
    'credit_card',
    'x_circle',
    'shield',
    'cloud',
    'heart',
    'globe',
    'landmark',
    'alert_triangle',
    'check_circle',
  ];
  return (valid.includes(v as TermsIconKey) ? v : fallback) as TermsIconKey;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the dedicated /terms-and-conditions Studio editors (used by both
 * WebsitePageStudio and PageSectionBuilder).
 */
export function resolveTermsConditionsSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): TermsConditionsSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in TERMS_CONDITIONS_SECTION_LABELS) {
    return explicitStyle as TermsConditionsSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'terms-and-conditions' && slug !== 'terms_and_conditions') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('hero')) {
    return 'terms_hero_showcase';
  }
  if (key === 'contract-agreement' || key === 'contract_agreement' || /contract agreement/i.test(h)) {
    return 'terms_contract_card';
  }
  if (
    key === 'governing-law-dispute' ||
    key === 'governing_law_dispute' ||
    key === 'governing-law' ||
    sec.blockType === 'contact_info' ||
    /governing law|dispute resolution/i.test(h)
  ) {
    return 'terms_governing_law_contact';
  }
  if (
    key === 'booking-deposit-terms' ||
    key === 'booking_deposit_terms' ||
    key === 'cancellation' ||
    key === 'cancellation-refund' ||
    key === 'weather-itinerary-flexibility' ||
    key === 'weather_itinerary_flexibility' ||
    key === 'porter-staff-welfare' ||
    key === 'porter_staff_welfare' ||
    /booking & deposit|cancellation & refund|weather delays|porter & staff welfare/i.test(h) ||
    Array.isArray(content.bulletItems)
  ) {
    return 'terms_bullet_card';
  }
  if (
    key === 'mandatory-insurance' ||
    key === 'mandatory_insurance' ||
    key === 'passport-visa-health' ||
    key === 'passport_visa_health' ||
    /high-altitude insurance|mandatory.*insurance|passport, visa|health responsibilities/i.test(h)
  ) {
    return 'terms_narrative_card';
  }

  return null;
}

// ============================================================================
// 1. HERO BANNER (section.terms-hero)
// ============================================================================

export interface TermsHeroData {
  layoutStyle: 'terms_hero_showcase';
  title: string;
  subtitle: string;
  showLastUpdated: boolean;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
  backgroundImageUrl: string;
  overlayStrength: 'deep' | 'balanced' | 'light';
}

export const DEFAULT_TERMS_HERO_DATA: TermsHeroData = {
  layoutStyle: 'terms_hero_showcase',
  title: 'Terms & Conditions',
  subtitle:
    'Clear booking agreements, safety responsibilities, and operational policies for your Himalayan trekking expedition.',
  showLastUpdated: true,
  lastUpdatedLabel: 'Last Updated:',
  lastUpdatedDate: 'August 2026',
  backgroundImageUrl:
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80',
  overlayStrength: 'deep',
};

export function normalizeTermsHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TermsHeroData {
  const raw = asObj(contentJson);
  const strength = asStr(raw.overlayStrength);
  const rawSub = asStr(raw.subtitle) || asStr(subheading);
  // Protect against legacy importer where Contract Agreement intro leaked into hero subheading
  const cleanSubtitle =
    rawSub && !/^Welcome to Namaste Hiking Trek Pvt\. Ltd\./i.test(rawSub)
      ? rawSub
      : DEFAULT_TERMS_HERO_DATA.subtitle;

  return {
    layoutStyle: 'terms_hero_showcase',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_TERMS_HERO_DATA.title,
    subtitle: cleanSubtitle,
    showLastUpdated: asBool(raw.showLastUpdated, true),
    lastUpdatedLabel:
      asStr(raw.lastUpdatedLabel) || DEFAULT_TERMS_HERO_DATA.lastUpdatedLabel,
    lastUpdatedDate:
      asStr(raw.lastUpdatedDate) ||
      asStr(raw.effectiveDate) ||
      DEFAULT_TERMS_HERO_DATA.lastUpdatedDate,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_TERMS_HERO_DATA.backgroundImageUrl,
    overlayStrength:
      strength === 'deep' || strength === 'balanced' || strength === 'light'
        ? strength
        : 'deep',
  };
}

export function serializeTermsHeroContent(
  existing: Record<string, unknown>,
  data: TermsHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'terms_hero_showcase',
    heroStyle: 'terms_hero_showcase',
    title: data.title,
    subtitle: data.subtitle,
    showLastUpdated: data.showLastUpdated,
    lastUpdatedLabel: data.lastUpdatedLabel,
    lastUpdatedDate: data.lastUpdatedDate,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    overlayStrength: data.overlayStrength,
    badge: data.showLastUpdated
      ? `${data.lastUpdatedLabel} ${data.lastUpdatedDate}`.trim()
      : '',
  };
}

// ============================================================================
// 2. CONTRACT AGREEMENT INTRO CARD (Intro .terms-card + Emerald License Box)
// ============================================================================

export interface TermsContractCardData {
  layoutStyle: 'terms_contract_card';
  icon: TermsIconKey;
  title: string;
  paragraphs: string[];
  showHighlightBox: boolean;
  highlightTone: TermsCalloutTone;
  highlightTitle: string;
  highlightBody: string;
}

export const DEFAULT_TERMS_CONTRACT_DATA: TermsContractCardData = {
  layoutStyle: 'terms_contract_card',
  icon: 'file_text',
  title: 'Contract Agreement',
  paragraphs: [
    'Welcome to Namaste Hiking Trek Pvt. Ltd., an officially licensed local trekking and mountaineering agency incorporated under the Companies Act of Nepal (Office of the Company Registrar Reg. No. 391349/82/83, Province Tourism Office Operating License No. 3556/083/84, PAN: 623606649). By booking a trekking, mountaineering, or touring package with us, you enter into a binding agreement governed by the following Terms and Conditions.',
    'Please read these terms carefully before confirming your booking deposit. Booking any service with Namaste Hiking Trek constitutes full acceptance of these terms.',
  ],
  showHighlightBox: true,
  highlightTone: 'emerald',
  highlightTitle: 'Operational License:',
  highlightBody:
    "We operate strictly under the laws of Nepal, adhering to safety guidelines set by the Nepal Mountaineering Association (NMA) and the Trekking Agencies' Association of Nepal (TAAN).",
};

export function normalizeTermsContractData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TermsContractCardData {
  const raw = asObj(contentJson);
  let paragraphs = asStrArr(raw.paragraphs);
  if (paragraphs.length === 0) {
    const body = asStr(raw.body).trim();
    if (body) {
      paragraphs = body
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
    } else if (asStr(subheading).trim()) {
      paragraphs = [asStr(subheading).trim()];
    }
  }

  return {
    layoutStyle: 'terms_contract_card',
    icon: asIcon(raw.icon, 'file_text'),
    title: asStr(raw.title) || asStr(heading) || DEFAULT_TERMS_CONTRACT_DATA.title,
    paragraphs:
      paragraphs.length > 0
        ? paragraphs
        : [...DEFAULT_TERMS_CONTRACT_DATA.paragraphs],
    showHighlightBox: asBool(raw.showHighlightBox, true),
    highlightTone: asTone(raw.highlightTone, 'emerald'),
    highlightTitle:
      asStr(raw.highlightTitle) || DEFAULT_TERMS_CONTRACT_DATA.highlightTitle,
    highlightBody:
      asStr(raw.highlightBody) ||
      asStr(raw.note) ||
      DEFAULT_TERMS_CONTRACT_DATA.highlightBody,
  };
}

export function serializeTermsContractContent(
  existing: Record<string, unknown>,
  data: TermsContractCardData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'terms_contract_card',
    icon: data.icon,
    title: data.title,
    paragraphs: data.paragraphs,
    showHighlightBox: data.showHighlightBox,
    highlightTone: data.highlightTone,
    highlightTitle: data.highlightTitle,
    highlightBody: data.highlightBody,
    // Keep generic text_block compatibility in sync
    body: data.paragraphs.join('\n\n'),
    note: data.showHighlightBox
      ? `${data.highlightTitle} ${data.highlightBody}`.trim()
      : '',
  };
}

// ============================================================================
// 3, 4, 6 & 7. STRUCTURED BULLET POLICY CARDS (.terms-card with <ul><li><strong>)
// ============================================================================

export interface TermsBulletItem {
  label: string;
  description: string;
}

export interface TermsBulletCardData {
  layoutStyle: 'terms_bullet_card';
  icon: TermsIconKey;
  anchorId: string;
  title: string;
  introParagraph: string;
  inlineEmailAddress: string;
  bulletItems: TermsBulletItem[];
  showHighlightBox: boolean;
  highlightTone: TermsCalloutTone;
  highlightTitle: string;
  highlightBody: string;
}

export const DEFAULT_TERMS_BOOKING_DEPOSIT_DATA: TermsBulletCardData = {
  layoutStyle: 'terms_bullet_card',
  icon: 'credit_card',
  anchorId: 'booking-deposit',
  title: '1. Booking & Deposit Terms',
  introParagraph:
    'To confirm your trekking reservation, we require an advance booking deposit:',
  inlineEmailAddress: '',
  bulletItems: [
    {
      label: 'Standard Treks (Everest, Annapurna, Langtang)',
      description:
        'A 20% non-refundable deposit per trekker is required at the time of booking to secure domestic flights (Kathmandu–Lukla / Pokhara–Jomsom), teahouse lodge allocations, and TIMS permits.',
    },
    {
      label: 'Restricted Area Treks & Peak Climbing (Manaslu, Upper Mustang, Dolpo, Island Peak)',
      description:
        'A 30% advance deposit is required to obtain government Restricted Area Permits and climbing permits from the Department of Immigration.',
    },
    {
      label: 'Remaining Balance',
      description:
        'The remaining 80% (or 70%) balance must be settled upon arrival in Kathmandu prior to departure for the trail, payable in USD, EUR, GBP cash, or credit card (subject to a 3.5% bank processing fee).',
    },
  ],
  showHighlightBox: false,
  highlightTone: 'emerald',
  highlightTitle: '',
  highlightBody: '',
};

export const DEFAULT_TERMS_CANCELLATION_DATA: TermsBulletCardData = {
  layoutStyle: 'terms_bullet_card',
  icon: 'x_circle',
  anchorId: 'cancellation',
  title: '2. Cancellation & Refund Policy',
  introParagraph:
    'If you need to cancel your trek, written notification must be submitted to info@namastehikingtrek.com. Cancellation fees apply as follows:',
  inlineEmailAddress: 'info@namastehikingtrek.com',
  bulletItems: [
    {
      label: 'More than 30 Days Prior to Departure',
      description:
        'Your 20% deposit remains non-refundable due to pre-purchased flight tickets and government permit fees; however, your deposit can be transferred to any future trek date within 24 months.',
    },
    {
      label: '15 to 30 Days Prior to Departure',
      description: '30% of total trip cost is retained.',
    },
    {
      label: '7 to 14 Days Prior to Departure',
      description: '50% of total trip cost is retained.',
    },
    {
      label: 'Less than 7 Days or No Show',
      description: '100% of total trip cost is retained.',
    },
    {
      label: 'Voluntary Early Departure During Trek',
      description:
        'No refunds are issued if you choose to leave the trek early, or if medical issues require altitude descent. Unused accommodation, food, or guide services cannot be refunded.',
    },
  ],
  showHighlightBox: false,
  highlightTone: 'amber',
  highlightTitle: '',
  highlightBody: '',
};

export const DEFAULT_TERMS_WEATHER_DATA: TermsBulletCardData = {
  layoutStyle: 'terms_bullet_card',
  icon: 'cloud',
  anchorId: 'weather-flexibility',
  title: '4. Weather Delays & Itinerary Flexibility',
  introParagraph:
    'Himalayan weather patterns can be unpredictable. Mountain flights to Lukla (Everest region) or Jomsom (Mustang region) are subject to sudden weather delays or cancellations.',
  inlineEmailAddress: '',
  bulletItems: [
    {
      label: 'Flight Delays',
      description:
        'Additional hotel accommodation, food, or alternative transport costs resulting from flight delays in Lukla or Kathmandu are the financial responsibility of the trekker (or covered by travel insurance).',
    },
    {
      label: 'Guide Authority',
      description:
        'Your assigned Sherpa Sirdar / Lead Guide holds ultimate authority on the trail regarding safety decisions, route detours, or altitude acclimatization adjustments.',
    },
  ],
  showHighlightBox: false,
  highlightTone: 'amber',
  highlightTitle: '',
  highlightBody: '',
};

export const DEFAULT_TERMS_PORTER_WELFARE_DATA: TermsBulletCardData = {
  layoutStyle: 'terms_bullet_card',
  icon: 'heart',
  anchorId: 'porter-welfare',
  title: '5. Porter & Staff Welfare Standard',
  introParagraph:
    'Namaste Hiking Trek is committed to 100% ethical porter treatment and fair labor standards:',
  inlineEmailAddress: '',
  bulletItems: [
    {
      label: 'Weight Limits',
      description:
        'Porters carry a maximum limit of 20 kg (44 lbs) total, supporting 2 trekkers (10 kg max per trekker duffel bag).',
    },
    {
      label: 'Wages & Gear',
      description:
        'All porters and guides receive guaranteed fair wages above industry minimums, full medical insurance, warm high-altitude clothing, footwear, and teahouse shelter.',
    },
  ],
  showHighlightBox: false,
  highlightTone: 'emerald',
  highlightTitle: '',
  highlightBody: '',
};

export function getTermsBulletDefaultForSection(
  sectionKey?: string,
  heading?: string | null
): TermsBulletCardData {
  const probe = `${sectionKey || ''} ${heading || ''}`.toLowerCase();
  if (/cancellation|refund/i.test(probe)) {
    return {
      ...DEFAULT_TERMS_CANCELLATION_DATA,
      bulletItems: DEFAULT_TERMS_CANCELLATION_DATA.bulletItems.map((b) => ({ ...b })),
    };
  }
  if (/weather|itinerary|flexibility/i.test(probe)) {
    return {
      ...DEFAULT_TERMS_WEATHER_DATA,
      bulletItems: DEFAULT_TERMS_WEATHER_DATA.bulletItems.map((b) => ({ ...b })),
    };
  }
  if (/porter|staff|welfare/i.test(probe)) {
    return {
      ...DEFAULT_TERMS_PORTER_WELFARE_DATA,
      bulletItems: DEFAULT_TERMS_PORTER_WELFARE_DATA.bulletItems.map((b) => ({ ...b })),
    };
  }
  return {
    ...DEFAULT_TERMS_BOOKING_DEPOSIT_DATA,
    bulletItems: DEFAULT_TERMS_BOOKING_DEPOSIT_DATA.bulletItems.map((b) => ({ ...b })),
  };
}

export function normalizeTermsBulletCardData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null,
  sectionKey?: string
): TermsBulletCardData {
  const raw = asObj(contentJson);
  const fallback = getTermsBulletDefaultForSection(sectionKey, heading);

  let bulletItems: TermsBulletItem[] = [];
  if (Array.isArray(raw.bulletItems) && raw.bulletItems.length > 0) {
    bulletItems = asArr<Record<string, unknown>>(raw.bulletItems)
      .map((item) => ({
        label: asStr(item.label),
        description: asStr(item.description),
      }))
      .filter((item) => item.label || item.description);
  } else if (Array.isArray(raw.bullets) && raw.bullets.length > 0) {
    bulletItems = asStrArr(raw.bullets).map((line) => {
      const idx = line.indexOf(':');
      if (idx > 0 && idx < 95) {
        return {
          label: line.slice(0, idx).trim(),
          description: line.slice(idx + 1).trim(),
        };
      }
      return { label: '', description: line };
    });
  }

  return {
    layoutStyle: 'terms_bullet_card',
    icon: asIcon(raw.icon, fallback.icon),
    anchorId: asStr(raw.anchorId) || fallback.anchorId,
    title: asStr(raw.title) || asStr(heading) || fallback.title,
    introParagraph:
      asStr(raw.introParagraph) ||
      asStr(raw.body) ||
      asStr(subheading) ||
      fallback.introParagraph,
    inlineEmailAddress:
      raw.inlineEmailAddress !== undefined
        ? asStr(raw.inlineEmailAddress)
        : fallback.inlineEmailAddress,
    bulletItems: bulletItems.length > 0 ? bulletItems : fallback.bulletItems,
    showHighlightBox: asBool(raw.showHighlightBox, Boolean(asStr(raw.highlightBody).trim())),
    highlightTone: asTone(raw.highlightTone, fallback.highlightTone),
    highlightTitle: asStr(raw.highlightTitle),
    highlightBody: asStr(raw.highlightBody) || asStr(raw.note),
  };
}

export function serializeTermsBulletCardContent(
  existing: Record<string, unknown>,
  data: TermsBulletCardData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'terms_bullet_card',
    icon: data.icon,
    anchorId: data.anchorId,
    title: data.title,
    introParagraph: data.introParagraph,
    inlineEmailAddress: data.inlineEmailAddress,
    bulletItems: data.bulletItems,
    showHighlightBox: data.showHighlightBox,
    highlightTone: data.highlightTone,
    highlightTitle: data.highlightTitle,
    highlightBody: data.highlightBody,
    // Keep generic text_block fields synchronized
    body: data.introParagraph,
    bullets: data.bulletItems.map((b) =>
      b.label ? `${b.label}: ${b.description}` : b.description
    ),
    note: data.showHighlightBox
      ? `${data.highlightTitle} ${data.highlightBody}`.trim()
      : '',
  };
}

// ============================================================================
// 5 & 8. NARRATIVE & ALERT POLICY CARDS (.terms-card with paragraphs + callout)
// ============================================================================

export interface TermsNarrativeCardData {
  layoutStyle: 'terms_narrative_card';
  icon: TermsIconKey;
  anchorId: string;
  title: string;
  paragraphs: string[];
  showHighlightBox: boolean;
  highlightTone: TermsCalloutTone;
  highlightTitle: string;
  highlightBody: string;
  closingParagraphs: string[];
}

export const DEFAULT_TERMS_INSURANCE_DATA: TermsNarrativeCardData = {
  layoutStyle: 'terms_narrative_card',
  icon: 'shield',
  anchorId: 'insurance',
  title: '3. Mandatory High-Altitude Insurance',
  paragraphs: [
    'Comprehensive travel insurance is mandatory for all trekkers joining our expeditions in Nepal.',
  ],
  showHighlightBox: true,
  highlightTone: 'red',
  highlightTitle: 'Insurance Requirement:',
  highlightBody:
    'Your policy MUST explicitly cover high-altitude mountain trekking up to 5,500 meters (18,000 ft) and include emergency helicopter rescue evacuation and medical repatriation. Proof of insurance must be provided before starting the trek.',
  closingParagraphs: [
    'In emergencies where helicopter evacuation is required, Namaste Hiking Trek coordinates immediate rescue with helicopter operators based on your insurance policy details.',
  ],
};

export const DEFAULT_TERMS_PASSPORT_VISA_DATA: TermsNarrativeCardData = {
  layoutStyle: 'terms_narrative_card',
  icon: 'globe',
  anchorId: 'passport-visa',
  title: '6. Passport, Visa & Health Responsibilities',
  paragraphs: [
    'Trekkers are responsible for holding a valid passport with at least 6 months of validity remaining from the date of entry into Nepal. Nepal entry visas can be obtained upon arrival at Tribhuvan International Airport (Kathmandu) or online prior to travel.',
    'Trekkers must disclose any pre-existing medical conditions, allergies, or physical limitations prior to departure.',
  ],
  showHighlightBox: false,
  highlightTone: 'emerald',
  highlightTitle: '',
  highlightBody: '',
  closingParagraphs: [],
};

export function getTermsNarrativeDefaultForSection(
  sectionKey?: string,
  heading?: string | null
): TermsNarrativeCardData {
  const probe = `${sectionKey || ''} ${heading || ''}`.toLowerCase();
  if (/passport|visa|health/i.test(probe)) {
    return {
      ...DEFAULT_TERMS_PASSPORT_VISA_DATA,
      paragraphs: [...DEFAULT_TERMS_PASSPORT_VISA_DATA.paragraphs],
      closingParagraphs: [...DEFAULT_TERMS_PASSPORT_VISA_DATA.closingParagraphs],
    };
  }
  return {
    ...DEFAULT_TERMS_INSURANCE_DATA,
    paragraphs: [...DEFAULT_TERMS_INSURANCE_DATA.paragraphs],
    closingParagraphs: [...DEFAULT_TERMS_INSURANCE_DATA.closingParagraphs],
  };
}

export function normalizeTermsNarrativeCardData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null,
  sectionKey?: string
): TermsNarrativeCardData {
  const raw = asObj(contentJson);
  const fallback = getTermsNarrativeDefaultForSection(sectionKey, heading);

  let paragraphs = asStrArr(raw.paragraphs);
  if (paragraphs.length === 0) {
    const body = asStr(raw.body).trim();
    if (body) {
      paragraphs = body
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
    } else if (asStr(subheading).trim()) {
      paragraphs = [asStr(subheading).trim()];
    }
  }

  const closingParagraphs =
    raw.closingParagraphs !== undefined
      ? asStrArr(raw.closingParagraphs)
      : fallback.closingParagraphs;

  const hasExplicitHighlight = raw.showHighlightBox !== undefined;
  const showHighlightBox = hasExplicitHighlight
    ? asBool(raw.showHighlightBox, fallback.showHighlightBox)
    : Boolean(asStr(raw.highlightBody).trim()) || fallback.showHighlightBox;

  return {
    layoutStyle: 'terms_narrative_card',
    icon: asIcon(raw.icon, fallback.icon),
    anchorId: asStr(raw.anchorId) || fallback.anchorId,
    title: asStr(raw.title) || asStr(heading) || fallback.title,
    paragraphs: paragraphs.length > 0 ? paragraphs : fallback.paragraphs,
    showHighlightBox,
    highlightTone: asTone(raw.highlightTone, fallback.highlightTone),
    highlightTitle:
      raw.highlightTitle !== undefined ? asStr(raw.highlightTitle) : fallback.highlightTitle,
    highlightBody:
      raw.highlightBody !== undefined
        ? asStr(raw.highlightBody)
        : asStr(raw.note) || fallback.highlightBody,
    closingParagraphs,
  };
}

export function serializeTermsNarrativeCardContent(
  existing: Record<string, unknown>,
  data: TermsNarrativeCardData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'terms_narrative_card',
    icon: data.icon,
    anchorId: data.anchorId,
    title: data.title,
    paragraphs: data.paragraphs,
    showHighlightBox: data.showHighlightBox,
    highlightTone: data.highlightTone,
    highlightTitle: data.highlightTitle,
    highlightBody: data.highlightBody,
    closingParagraphs: data.closingParagraphs,
    // Keep generic text_block compatibility in sync
    body: [...data.paragraphs, ...data.closingParagraphs].join('\n\n'),
    note: data.showHighlightBox
      ? `${data.highlightTitle} ${data.highlightBody}`.trim()
      : '',
  };
}

// ============================================================================
// 9. GOVERNING LAW & OPERATIONS TEAM CONTACT CARD (Section 7 .terms-card)
// ============================================================================

export interface TermsGoverningLawContactData {
  layoutStyle: 'terms_governing_law_contact';
  icon: TermsIconKey;
  anchorId: string;
  title: string;
  paragraphs: string[];
  contactBoxTone: TermsCalloutTone;
  contactBoxTitle: string;
  emailLabel: string;
  emailAddress: string;
  phoneLabel: string;
  phoneDisplay: string;
  phoneUrl: string;
  officeLabel: string;
  officeAddress: string;
}

export const DEFAULT_TERMS_GOVERNING_LAW_DATA: TermsGoverningLawContactData = {
  layoutStyle: 'terms_governing_law_contact',
  icon: 'landmark',
  anchorId: 'governing-law',
  title: '7. Governing Law & Dispute Resolution',
  paragraphs: [
    'This agreement is governed strictly by the laws of Nepal. Any legal dispute, claim, or controversy arising out of or relating to your trip with Namaste Hiking Trek shall be settled exclusively under the jurisdiction of the district courts of Kathmandu, Nepal.',
  ],
  contactBoxTone: 'blue',
  contactBoxTitle: 'Contact Operations Team:',
  emailLabel: 'Email:',
  emailAddress: 'info@namastehikingtrek.com',
  phoneLabel: 'WhatsApp / Phone:',
  phoneDisplay: '+977 984-9009919',
  phoneUrl: 'https://wa.me/9779849009919',
  officeLabel: 'Head Office:',
  officeAddress: 'Ekata Basti Marg, Nayabazar (KMC-16), Kathmandu, Nepal',
};

export function normalizeTermsGoverningLawData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TermsGoverningLawContactData {
  const raw = asObj(contentJson);
  let paragraphs = asStrArr(raw.paragraphs);
  if (paragraphs.length === 0) {
    const body = asStr(raw.body).trim() || asStr(subheading).trim();
    if (body) {
      paragraphs = body
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
    }
  }

  return {
    layoutStyle: 'terms_governing_law_contact',
    icon: asIcon(raw.icon, 'landmark'),
    anchorId: asStr(raw.anchorId) || DEFAULT_TERMS_GOVERNING_LAW_DATA.anchorId,
    title: asStr(raw.title) || asStr(heading) || DEFAULT_TERMS_GOVERNING_LAW_DATA.title,
    paragraphs:
      paragraphs.length > 0
        ? paragraphs
        : [...DEFAULT_TERMS_GOVERNING_LAW_DATA.paragraphs],
    contactBoxTone: asTone(raw.contactBoxTone, 'blue'),
    contactBoxTitle:
      asStr(raw.contactBoxTitle) || DEFAULT_TERMS_GOVERNING_LAW_DATA.contactBoxTitle,
    emailLabel: asStr(raw.emailLabel) || DEFAULT_TERMS_GOVERNING_LAW_DATA.emailLabel,
    emailAddress:
      asStr(raw.emailAddress) ||
      asStr(raw.email) ||
      DEFAULT_TERMS_GOVERNING_LAW_DATA.emailAddress,
    phoneLabel: asStr(raw.phoneLabel) || DEFAULT_TERMS_GOVERNING_LAW_DATA.phoneLabel,
    phoneDisplay:
      asStr(raw.phoneDisplay) ||
      asStr(raw.phone) ||
      asStr(raw.whatsapp) ||
      DEFAULT_TERMS_GOVERNING_LAW_DATA.phoneDisplay,
    phoneUrl: asStr(raw.phoneUrl) || DEFAULT_TERMS_GOVERNING_LAW_DATA.phoneUrl,
    officeLabel:
      asStr(raw.officeLabel) || DEFAULT_TERMS_GOVERNING_LAW_DATA.officeLabel,
    officeAddress:
      asStr(raw.officeAddress) ||
      asStr(raw.address) ||
      DEFAULT_TERMS_GOVERNING_LAW_DATA.officeAddress,
  };
}

export function serializeTermsGoverningLawContent(
  existing: Record<string, unknown>,
  data: TermsGoverningLawContactData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'terms_governing_law_contact',
    icon: data.icon,
    anchorId: data.anchorId,
    title: data.title,
    paragraphs: data.paragraphs,
    contactBoxTone: data.contactBoxTone,
    contactBoxTitle: data.contactBoxTitle,
    emailLabel: data.emailLabel,
    emailAddress: data.emailAddress,
    phoneLabel: data.phoneLabel,
    phoneDisplay: data.phoneDisplay,
    phoneUrl: data.phoneUrl,
    officeLabel: data.officeLabel,
    officeAddress: data.officeAddress,
    // Keep standard contact_info compatibility
    email: data.emailAddress,
    phone: data.phoneDisplay,
    whatsapp: data.phoneDisplay,
    address: data.officeAddress,
  };
}

// ============================================================================
// FULL 9-SECTION STARTER LAYOUT FOR `/terms-and-conditions`
// ============================================================================

export function buildDefaultTermsConditionsSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_TERMS_HERO_DATA.title,
      subheading: DEFAULT_TERMS_HERO_DATA.subtitle,
      contentJson: serializeTermsHeroContent({}, DEFAULT_TERMS_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'contract-agreement',
      blockType: 'text_block',
      heading: DEFAULT_TERMS_CONTRACT_DATA.title,
      subheading: DEFAULT_TERMS_CONTRACT_DATA.paragraphs[0],
      contentJson: serializeTermsContractContent({}, DEFAULT_TERMS_CONTRACT_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'booking-deposit-terms',
      blockType: 'text_block',
      heading: DEFAULT_TERMS_BOOKING_DEPOSIT_DATA.title,
      subheading: DEFAULT_TERMS_BOOKING_DEPOSIT_DATA.introParagraph,
      contentJson: serializeTermsBulletCardContent({}, DEFAULT_TERMS_BOOKING_DEPOSIT_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'cancellation',
      blockType: 'text_block',
      heading: DEFAULT_TERMS_CANCELLATION_DATA.title,
      subheading: DEFAULT_TERMS_CANCELLATION_DATA.introParagraph,
      contentJson: serializeTermsBulletCardContent({}, DEFAULT_TERMS_CANCELLATION_DATA),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'mandatory-insurance',
      blockType: 'text_block',
      heading: DEFAULT_TERMS_INSURANCE_DATA.title,
      subheading: DEFAULT_TERMS_INSURANCE_DATA.paragraphs[0],
      contentJson: serializeTermsNarrativeCardContent({}, DEFAULT_TERMS_INSURANCE_DATA),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'weather-itinerary-flexibility',
      blockType: 'text_block',
      heading: DEFAULT_TERMS_WEATHER_DATA.title,
      subheading: DEFAULT_TERMS_WEATHER_DATA.introParagraph,
      contentJson: serializeTermsBulletCardContent({}, DEFAULT_TERMS_WEATHER_DATA),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'porter-staff-welfare',
      blockType: 'text_block',
      heading: DEFAULT_TERMS_PORTER_WELFARE_DATA.title,
      subheading: DEFAULT_TERMS_PORTER_WELFARE_DATA.introParagraph,
      contentJson: serializeTermsBulletCardContent({}, DEFAULT_TERMS_PORTER_WELFARE_DATA),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'passport-visa-health',
      blockType: 'text_block',
      heading: DEFAULT_TERMS_PASSPORT_VISA_DATA.title,
      subheading: DEFAULT_TERMS_PASSPORT_VISA_DATA.paragraphs[0],
      contentJson: serializeTermsNarrativeCardContent({}, DEFAULT_TERMS_PASSPORT_VISA_DATA),
      sortOrder: 7,
      isVisible: true,
    },
    {
      sectionKey: 'governing-law-dispute',
      blockType: 'contact_info',
      heading: DEFAULT_TERMS_GOVERNING_LAW_DATA.title,
      subheading: DEFAULT_TERMS_GOVERNING_LAW_DATA.paragraphs[0],
      contentJson: serializeTermsGoverningLawContent({}, DEFAULT_TERMS_GOVERNING_LAW_DATA),
      sortOrder: 8,
      isVisible: true,
    },
  ];
}
