/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 8 sections of the Namaste Hiking Trek Nepal Visa Guide page
 * (`nepal-visa.html`).
 *
 * Sections covered 1-to-1:
 *  1. `nepal_visa_hero`          — Full-screen hero banner (.guide-hero-section.visa-fullscreen-hero)
 *  2. `nepal_visa_fees`          — Official Nepal Tourist Visa fee table + Currency Payment Advice callout (#fees)
 *  3. `nepal_visa_airport_steps` — 3-step KTM arrival procedure cards (.visa-step-card) (#airport-procedure)
 *  4. `nepal_visa_documents`     — 2-column mandatory entry documents checklist grid (.visa-req-grid) (#requirements)
 *  5. `nepal_visa_eligibility`   — Nationalities & visa exemptions policy cards (#eligibility)
 *  6. `nepal_visa_extension`     — Extending your visa summary card with icon rows (#extension)
 *  7. `nepal_visa_faqs`          — Frequently Asked Visa Questions accordion (.faq-frame-container) (#faqs)
 *  8. `nepal_visa_sidebar`       — Sticky Visa Guide quick-navigation & Next Travel Guide sidebar (.guide-sidebar-nav)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type NepalVisaSectionKind =
  | 'nepal_visa_hero'
  | 'nepal_visa_fees'
  | 'nepal_visa_airport_steps'
  | 'nepal_visa_documents'
  | 'nepal_visa_eligibility'
  | 'nepal_visa_extension'
  | 'nepal_visa_faqs'
  | 'nepal_visa_sidebar';

export const NEPAL_VISA_SECTION_LABELS: Record<NepalVisaSectionKind, string> = {
  nepal_visa_hero: 'Visa Full-Screen Hero',
  nepal_visa_fees: 'Visa Fees & Payment Advice',
  nepal_visa_airport_steps: 'KTM Airport Arrival Steps',
  nepal_visa_documents: 'Entry Documents Checklist',
  nepal_visa_eligibility: 'Nationalities & Exemptions',
  nepal_visa_extension: 'Visa Extension Rules',
  nepal_visa_faqs: 'Visa FAQ Accordion',
  nepal_visa_sidebar: 'Sticky Sidebar & Guides',
};

export type NepalVisaIconKey =
  | 'passport'
  | 'hotel'
  | 'credit_card'
  | 'plane'
  | 'check_circle'
  | 'globe'
  | 'alert_triangle'
  | 'map_pin'
  | 'clock'
  | 'file_text'
  | 'help_circle'
  | 'info'
  | 'shield'
  | 'calendar';

export type NepalVisaCalloutTone = 'info' | 'warning' | 'success' | 'emergency';
export type NepalVisaEligibilityTone = 'exempt' | 'gratis' | 'restricted' | 'info';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveNepalVisaPreviewUrl(src: string): string {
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

const VALID_ICONS = new Set<NepalVisaIconKey>([
  'passport',
  'hotel',
  'credit_card',
  'plane',
  'check_circle',
  'globe',
  'alert_triangle',
  'map_pin',
  'clock',
  'file_text',
  'help_circle',
  'info',
  'shield',
  'calendar',
]);

export function asNepalVisaIcon(
  val: unknown,
  fallback: NepalVisaIconKey
): NepalVisaIconKey {
  const s = asStr(val).trim() as NepalVisaIconKey;
  return VALID_ICONS.has(s) ? s : fallback;
}

export function asCalloutTone(
  val: unknown,
  fallback: NepalVisaCalloutTone = 'info'
): NepalVisaCalloutTone {
  const s = asStr(val).trim().toLowerCase();
  if (s === 'info' || s === 'warning' || s === 'success' || s === 'emergency') {
    return s;
  }
  return fallback;
}

export function asEligibilityTone(
  val: unknown,
  fallback: NepalVisaEligibilityTone = 'exempt'
): NepalVisaEligibilityTone {
  const s = asStr(val).trim().toLowerCase();
  if (s === 'exempt' || s === 'gratis' || s === 'restricted' || s === 'info') {
    return s;
  }
  return fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 8 dedicated Nepal Visa Guide Studio editors.
 */
export function resolveNepalVisaSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): NepalVisaSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in NEPAL_VISA_SECTION_LABELS) {
    return explicitStyle as NepalVisaSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'nepal-visa' && slug !== 'nepal-tourist-visa') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' && (key === 'hero' || key.includes('hero'))) {
    return 'nepal_visa_hero';
  }
  if (
    sec.blockType === 'comparison_table' ||
    key === 'fees' ||
    key.includes('visa_on_arrival_fees') ||
    key.includes('visa_fees') ||
    /visa.*fee|official.*fee/i.test(h)
  ) {
    return 'nepal_visa_fees';
  }
  if (
    sec.blockType === 'timeline_steps' ||
    key === 'airport-procedure' ||
    key === 'airport_procedure' ||
    key.includes('arrival_procedure') ||
    /arrival procedure|airport.*step|kiosk/i.test(h)
  ) {
    return 'nepal_visa_airport_steps';
  }
  if (
    key === 'requirements' ||
    key.includes('documents') ||
    key.includes('entry_document') ||
    /mandatory.*document|entry.*document|required.*document/i.test(h)
  ) {
    return 'nepal_visa_documents';
  }
  if (
    key === 'eligibility' ||
    key.includes('nationalit') ||
    key.includes('exemption') ||
    /nationalit|visa exemption/i.test(h)
  ) {
    return 'nepal_visa_eligibility';
  }
  if (
    key === 'extension' ||
    key.includes('extending_your_visa') ||
    key.includes('visa_extension') ||
    /extend.*visa/i.test(h)
  ) {
    return 'nepal_visa_extension';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'faqs' ||
    key.includes('faq') ||
    key.includes('visa_questions') ||
    /frequently asked|visa question/i.test(h)
  ) {
    return 'nepal_visa_faqs';
  }
  if (
    key === 'visa-sidebar' ||
    key === 'visa_sidebar' ||
    key.includes('sidebar') ||
    /visa guide sections|quick navigation/i.test(h)
  ) {
    return 'nepal_visa_sidebar';
  }

  return null;
}

// ============================================================================
// 1. FULL-SCREEN HERO (.guide-hero-section.visa-fullscreen-hero)
// ============================================================================

export interface NepalVisaHeroData {
  layoutStyle: 'nepal_visa_hero';
  badge: string;
  title: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  showScrollCue: boolean;
  scrollCueLabel: string;
  scrollCueUrl: string;
}

export const DEFAULT_NEPAL_VISA_HERO_DATA: NepalVisaHeroData = {
  layoutStyle: 'nepal_visa_hero',
  badge: '',
  title: 'Nepal Tourist Visa Guide (2026)',
  description:
    'Everything international travelers need to know about obtaining a Nepal Tourist Visa on Arrival at Tribhuvan International Airport (KTM), online pre-registration, official fees, and visa extensions.',
  backgroundImageUrl: 'images/hero-himalayas.jpg',
  primaryCtaLabel: 'View 2026 Visa Fees',
  primaryCtaUrl: '#fees',
  secondaryCtaLabel: 'KTM Airport Arrival Steps',
  secondaryCtaUrl: '#airport-procedure',
  showScrollCue: true,
  scrollCueLabel: 'Scroll to Visa Fees & Steps',
  scrollCueUrl: '#fees',
};

export function normalizeNepalVisaHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NepalVisaHeroData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'nepal_visa_hero',
    badge: asStr(raw.badge),
    title: asStr(raw.title) || asStr(heading) || DEFAULT_NEPAL_VISA_HERO_DATA.title,
    description:
      asStr(raw.description) ||
      asStr(subheading) ||
      DEFAULT_NEPAL_VISA_HERO_DATA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_NEPAL_VISA_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) ||
      asStr(raw.ctaLabel) ||
      DEFAULT_NEPAL_VISA_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) ||
      asStr(raw.ctaUrl) ||
      DEFAULT_NEPAL_VISA_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(raw.secondaryCtaLabel) ||
      DEFAULT_NEPAL_VISA_HERO_DATA.secondaryCtaLabel,
    secondaryCtaUrl:
      asStr(raw.secondaryCtaUrl) ||
      DEFAULT_NEPAL_VISA_HERO_DATA.secondaryCtaUrl,
    showScrollCue: asBool(raw.showScrollCue, true),
    scrollCueLabel:
      asStr(raw.scrollCueLabel) || DEFAULT_NEPAL_VISA_HERO_DATA.scrollCueLabel,
    scrollCueUrl:
      asStr(raw.scrollCueUrl) || DEFAULT_NEPAL_VISA_HERO_DATA.scrollCueUrl,
  };
}

export function serializeNepalVisaHeroContent(
  existing: Record<string, unknown>,
  data: NepalVisaHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'nepal_visa_hero',
    heroStyle: 'nepal_visa_hero',
    badge: data.badge,
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
    showScrollCue: data.showScrollCue,
    scrollCueLabel: data.scrollCueLabel,
    scrollCueUrl: data.scrollCueUrl,
  };
}

// ============================================================================
// 2. OFFICIAL VISA FEES TABLE & PAYMENT CALLOUT (#fees)
// ============================================================================

export interface NepalVisaFeeTier {
  id: string;
  duration: string;
  fee: string;
  bestSuitedFor: string;
  privilege: string;
}

export interface NepalVisaFeesData {
  layoutStyle: 'nepal_visa_fees';
  anchorId: string;
  heading: string;
  intro: string;
  columns: [string, string, string, string];
  tiers: NepalVisaFeeTier[];
  showCallout: boolean;
  calloutTone: NepalVisaCalloutTone;
  calloutTitle: string;
  calloutBody: string;
}

export const DEFAULT_NEPAL_VISA_FEES_DATA: NepalVisaFeesData = {
  layoutStyle: 'nepal_visa_fees',
  anchorId: 'fees',
  heading: 'Official Nepal Tourist Visa on Arrival Fees (2026)',
  intro:
    'The Department of Immigration of Nepal offers multiple-entry tourist visas on arrival for most foreign passport holders arriving by air at Tribhuvan International Airport (KTM) or designated land borders.',
  columns: ['Visa Duration', 'Official Fee (USD)', 'Best Suited For', 'Privilege'],
  tiers: [
    {
      id: 'tier-15',
      duration: '15 Days Visa',
      fee: 'USD $30',
      bestSuitedFor: 'Short treks (Langtang Valley, Poon Hill, Helambu) & city tours',
      privilege: 'Multiple Entry',
    },
    {
      id: 'tier-30',
      duration: '30 Days Visa',
      fee: 'USD $50',
      bestSuitedFor: 'Classic treks (Everest Base Camp, Annapurna Circuit, Manaslu)',
      privilege: 'Multiple Entry',
    },
    {
      id: 'tier-90',
      duration: '90 Days Visa',
      fee: 'USD $125',
      bestSuitedFor: 'Long expeditions (Kanchenjunga, Dolpo), combined treks & extended stays',
      privilege: 'Multiple Entry',
    },
  ],
  showCallout: true,
  calloutTone: 'info',
  calloutTitle: 'Currency Payment Advice',
  calloutBody:
    'While major foreign currencies (EUR, GBP, AUD, CAD) and credit cards are accepted at the bank payment desk, crisp, unmarked US Dollar cash is universally preferred and guarantees the fastest queue clearance without card processing glitch delays.',
};

export function normalizeNepalVisaFeesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NepalVisaFeesData {
  const raw = asObj(contentJson);
  const rawCols = asArr<unknown>(raw.columns).map((c) => asStr(c).trim());
  const columns: [string, string, string, string] = [
    rawCols[0] || DEFAULT_NEPAL_VISA_FEES_DATA.columns[0],
    rawCols[1] || DEFAULT_NEPAL_VISA_FEES_DATA.columns[1],
    rawCols[2] || DEFAULT_NEPAL_VISA_FEES_DATA.columns[2],
    rawCols[3] || DEFAULT_NEPAL_VISA_FEES_DATA.columns[3],
  ];

  let tiers: NepalVisaFeeTier[] = [];
  const rawTiers = asArr<Record<string, unknown>>(raw.tiers);
  if (rawTiers.length > 0) {
    tiers = rawTiers.map((t, idx) => ({
      id: asStr(t.id) || `tier-${idx + 1}`,
      duration: asStr(t.duration),
      fee: asStr(t.fee),
      bestSuitedFor: asStr(t.bestSuitedFor),
      privilege: asStr(t.privilege) || 'Multiple Entry',
    }));
  } else {
    const rawRows = asArr<unknown>(raw.rows);
    if (rawRows.length > 0) {
      tiers = rawRows
        .filter((r) => Array.isArray(r))
        .map((r, idx) => {
          const cells = r as unknown[];
          return {
            id: `tier-${idx + 1}`,
            duration: asStr(cells[0]),
            fee: asStr(cells[1]),
            bestSuitedFor: asStr(cells[2]),
            privilege: asStr(cells[3]) || 'Multiple Entry',
          };
        });
    }
  }
  if (tiers.length === 0) {
    tiers = DEFAULT_NEPAL_VISA_FEES_DATA.tiers.map((t) => ({ ...t }));
  }

  const hasExplicitCallout =
    typeof raw.calloutTitle === 'string' || typeof raw.calloutBody === 'string';
  const legacyNote = asStr(raw.note).trim();

  return {
    layoutStyle: 'nepal_visa_fees',
    anchorId: asStr(raw.anchorId) || 'fees',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_NEPAL_VISA_FEES_DATA.heading,
    intro: asStr(raw.intro) || asStr(subheading) || DEFAULT_NEPAL_VISA_FEES_DATA.intro,
    columns,
    tiers,
    showCallout: asBool(raw.showCallout, true),
    calloutTone: asCalloutTone(raw.calloutTone, 'info'),
    calloutTitle: hasExplicitCallout
      ? asStr(raw.calloutTitle)
      : DEFAULT_NEPAL_VISA_FEES_DATA.calloutTitle,
    calloutBody: hasExplicitCallout
      ? asStr(raw.calloutBody)
      : legacyNote || DEFAULT_NEPAL_VISA_FEES_DATA.calloutBody,
  };
}

export function serializeNepalVisaFeesContent(
  existing: Record<string, unknown>,
  data: NepalVisaFeesData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'nepal_visa_fees',
    anchorId: data.anchorId || 'fees',
    heading: data.heading,
    intro: data.intro,
    columns: data.columns,
    tiers: data.tiers,
    rows: data.tiers.map((t) => [t.duration, t.fee, t.bestSuitedFor, t.privilege]),
    showCallout: data.showCallout,
    calloutTone: data.calloutTone,
    calloutTitle: data.calloutTitle,
    calloutBody: data.calloutBody,
    note: data.showCallout
      ? [data.calloutTitle, data.calloutBody].filter(Boolean).join(': ')
      : '',
  };
}

// ============================================================================
// 3. STEP-BY-STEP ARRIVAL PROCEDURE AT KTM (#airport-procedure)
// ============================================================================

export interface NepalVisaArrivalStep {
  id: string;
  stepNumber: string;
  title: string;
  primaryOptionLabel: string;
  description: string;
  linkLabel: string;
  linkUrl: string;
  afterLinkText: string;
  secondaryOptionLabel: string;
  secondaryDescription: string;
}

export interface NepalVisaAirportStepsData {
  layoutStyle: 'nepal_visa_airport_steps';
  anchorId: string;
  heading: string;
  intro: string;
  steps: NepalVisaArrivalStep[];
}

export const DEFAULT_NEPAL_VISA_AIRPORT_STEPS_DATA: NepalVisaAirportStepsData = {
  layoutStyle: 'nepal_visa_airport_steps',
  anchorId: 'airport-procedure',
  heading: 'Step-by-Step Arrival Procedure at Kathmandu Airport (KTM)',
  intro:
    'Arriving at Tribhuvan International Airport is straightforward when you know the 3 key stations inside the arrival hall:',
  steps: [
    {
      id: 'step-1',
      stepNumber: '1',
      title: 'Fill the Electronic Visa Application',
      primaryOptionLabel: 'Option A (Recommended):',
      description:
        'Pre-fill the online application form within 14 days of your departure date at the official Nepal Immigration portal:',
      linkLabel: 'nepaliport.immigration.gov.np',
      linkUrl: 'https://nepaliport.immigration.gov.np',
      afterLinkText: 'Print out the confirmation barcode slip.',
      secondaryOptionLabel: 'Option B:',
      secondaryDescription:
        'Use one of the touch-screen electronic kiosk terminals situated immediately inside the airport arrival hall upon exiting the aerobridge. The kiosk will scan your passport and take your digital photo.',
    },
    {
      id: 'step-2',
      stepNumber: '2',
      title: 'Pay the Visa Fee at the Bank Counter',
      primaryOptionLabel: '',
      description:
        'Take your printed barcode slip and proceed to the Rastriya Banijya Bank payment counters located directly beside the kiosk area. Hand over your fee ($30, $50, or $125 USD) and receive your official payment receipt slip.',
      linkLabel: '',
      linkUrl: '',
      afterLinkText: '',
      secondaryOptionLabel: '',
      secondaryDescription: '',
    },
    {
      id: 'step-3',
      stepNumber: '3',
      title: 'Immigration Officer Stamp & Exit',
      primaryOptionLabel: '',
      description:
        'Proceed to the dedicated "Visa on Arrival" immigration desks. Hand the Immigration Officer your passport, the bank payment receipt, and your printed barcode slip. The officer will affix the visa sticker into your passport and stamp your entry date. You\'re ready to collect your baggage!',
      linkLabel: '',
      linkUrl: '',
      afterLinkText: '',
      secondaryOptionLabel: '',
      secondaryDescription: '',
    },
  ],
};

function parseLegacyStep(raw: Record<string, unknown>, idx: number): NepalVisaArrivalStep {
  const numFromMarker = asStr(raw.stepNumber || raw.marker).replace(/[^0-9]/g, '');
  const stepNumber = numFromMarker || String(idx + 1);
  const title = asStr(raw.title);

  // If already structured with our fields
  if (
    'primaryOptionLabel' in raw ||
    'secondaryOptionLabel' in raw ||
    'linkUrl' in raw
  ) {
    return {
      id: asStr(raw.id) || `step-${idx + 1}`,
      stepNumber,
      title,
      primaryOptionLabel: asStr(raw.primaryOptionLabel),
      description: asStr(raw.description),
      linkLabel: asStr(raw.linkLabel),
      linkUrl: asStr(raw.linkUrl),
      afterLinkText: asStr(raw.afterLinkText),
      secondaryOptionLabel: asStr(raw.secondaryOptionLabel),
      secondaryDescription: asStr(raw.secondaryDescription),
    };
  }

  // Upgrade legacy flattened Step 1 containing Option A + nepaliport + Option B
  const desc = asStr(raw.description);
  if (/Option A/i.test(desc) && /Option B/i.test(desc)) {
    const [optAPart, optBPart] = desc.split(/Option B:\s*/i);
    const cleanA = optAPart.replace(/^Option A\s*(\([^)]*\))?:\s*/i, '').trim();
    const portalMatch = cleanA.match(/(nepaliport\.immigration\.gov\.np)/i);
    if (portalMatch && portalMatch.index !== undefined) {
      const before = cleanA.slice(0, portalMatch.index).trim();
      const after = cleanA
        .slice(portalMatch.index + portalMatch[0].length)
        .replace(/^\s*\.\s*/, '')
        .trim();
      return {
        id: `step-${idx + 1}`,
        stepNumber,
        title,
        primaryOptionLabel: 'Option A (Recommended):',
        description: before,
        linkLabel: 'nepaliport.immigration.gov.np',
        linkUrl: 'https://nepaliport.immigration.gov.np',
        afterLinkText: after,
        secondaryOptionLabel: 'Option B:',
        secondaryDescription: (optBPart || '').trim(),
      };
    }
  }

  return {
    id: `step-${idx + 1}`,
    stepNumber,
    title,
    primaryOptionLabel: '',
    description: desc,
    linkLabel: '',
    linkUrl: '',
    afterLinkText: '',
    secondaryOptionLabel: '',
    secondaryDescription: '',
  };
}

export function normalizeNepalVisaAirportStepsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NepalVisaAirportStepsData {
  const raw = asObj(contentJson);
  const rawSteps = asArr<Record<string, unknown>>(raw.steps);
  const steps =
    rawSteps.length > 0
      ? rawSteps.map((s, idx) => parseLegacyStep(s, idx))
      : DEFAULT_NEPAL_VISA_AIRPORT_STEPS_DATA.steps.map((s) => ({ ...s }));

  return {
    layoutStyle: 'nepal_visa_airport_steps',
    anchorId: asStr(raw.anchorId) || 'airport-procedure',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_NEPAL_VISA_AIRPORT_STEPS_DATA.heading,
    intro:
      asStr(raw.intro) ||
      asStr(subheading) ||
      DEFAULT_NEPAL_VISA_AIRPORT_STEPS_DATA.intro,
    steps,
  };
}

export function serializeNepalVisaAirportStepsContent(
  existing: Record<string, unknown>,
  data: NepalVisaAirportStepsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'nepal_visa_airport_steps',
    anchorId: data.anchorId || 'airport-procedure',
    heading: data.heading,
    intro: data.intro,
    steps: data.steps.map((s, idx) => ({
      ...s,
      marker: `Step ${s.stepNumber || idx + 1}`,
    })),
  };
}

// ============================================================================
// 4. MANDATORY ENTRY DOCUMENTS CHECKLIST (.visa-req-grid) (#requirements)
// ============================================================================

export interface NepalVisaDocumentItem {
  id: string;
  icon: NepalVisaIconKey;
  title: string;
  description: string;
}

export interface NepalVisaDocumentsData {
  layoutStyle: 'nepal_visa_documents';
  anchorId: string;
  heading: string;
  intro: string;
  items: NepalVisaDocumentItem[];
}

export const DEFAULT_NEPAL_VISA_DOCUMENTS_DATA: NepalVisaDocumentsData = {
  layoutStyle: 'nepal_visa_documents',
  anchorId: 'requirements',
  heading: 'Mandatory Entry Documents Checklist',
  intro: 'Ensure you have the following items ready in your carry-on luggage:',
  items: [
    {
      id: 'doc-passport',
      icon: 'passport',
      title: '6-Month Valid Passport',
      description:
        'Must have at least 6 months remaining validity from your date of arrival and at least 2 empty pages.',
    },
    {
      id: 'doc-hotel',
      icon: 'hotel',
      title: 'Hotel Address in Kathmandu',
      description:
        'You will need the name and district of your hotel in Kathmandu (e.g., Thamel, Kathmandu) for the immigration form.',
    },
    {
      id: 'doc-cash',
      icon: 'credit_card',
      title: 'Visa Fee in Cash (USD)',
      description:
        'Exact cash in crisp, unmarked US Dollars ($30, $50, or $125) avoids electronic card reader surcharges.',
    },
    {
      id: 'doc-flight',
      icon: 'plane',
      title: 'Return / Onward Flight Ticket',
      description:
        'Immigration officials may occasionally ask for proof of outbound travel from Nepal.',
    },
  ],
};

export function normalizeNepalVisaDocumentsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NepalVisaDocumentsData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items);

  let items: NepalVisaDocumentItem[] = [];
  if (rawItems.length > 0) {
    items = rawItems.map((it, idx) => ({
      id: asStr(it.id) || `doc-${idx + 1}`,
      icon: asNepalVisaIcon(
        it.icon,
        DEFAULT_NEPAL_VISA_DOCUMENTS_DATA.items[idx]?.icon || 'file_text'
      ),
      title:
        asStr(it.title) ||
        DEFAULT_NEPAL_VISA_DOCUMENTS_DATA.items[idx]?.title ||
        `Document ${idx + 1}`,
      description: asStr(it.description),
    }));
  } else {
    // Gracefully recover descriptions if imported as legacy flattened text_block paragraphs
    const bodyParas = asStr(raw.body)
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (bodyParas.length > 0) {
      items = bodyParas.map((desc, idx) => {
        const def = DEFAULT_NEPAL_VISA_DOCUMENTS_DATA.items[idx];
        return {
          id: def?.id || `doc-${idx + 1}`,
          icon: def?.icon || 'file_text',
          title: def?.title || `Entry Requirement ${idx + 1}`,
          description: desc,
        };
      });
    } else {
      items = DEFAULT_NEPAL_VISA_DOCUMENTS_DATA.items.map((it) => ({ ...it }));
    }
  }

  return {
    layoutStyle: 'nepal_visa_documents',
    anchorId: asStr(raw.anchorId) || 'requirements',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_NEPAL_VISA_DOCUMENTS_DATA.heading,
    intro:
      asStr(raw.intro) ||
      asStr(subheading) ||
      DEFAULT_NEPAL_VISA_DOCUMENTS_DATA.intro,
    items,
  };
}

export function serializeNepalVisaDocumentsContent(
  existing: Record<string, unknown>,
  data: NepalVisaDocumentsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'nepal_visa_documents',
    anchorId: data.anchorId || 'requirements',
    heading: data.heading,
    intro: data.intro,
    items: data.items,
    bullets: data.items.map((it) => `${it.title}: ${it.description}`),
    body: data.items.map((it) => it.description).join('\n\n'),
  };
}

// ============================================================================
// 5. NATIONALITIES & VISA EXEMPTIONS (#eligibility)
// ============================================================================

export interface NepalVisaEligibilityRule {
  id: string;
  tone: NepalVisaEligibilityTone;
  icon: NepalVisaIconKey;
  label: string;
  description: string;
}

export interface NepalVisaEligibilityData {
  layoutStyle: 'nepal_visa_eligibility';
  anchorId: string;
  heading: string;
  intro: string;
  rules: NepalVisaEligibilityRule[];
}

export const DEFAULT_NEPAL_VISA_ELIGIBILITY_DATA: NepalVisaEligibilityData = {
  layoutStyle: 'nepal_visa_eligibility',
  anchorId: 'eligibility',
  heading: 'Nationalities & Visa Exemptions',
  intro: 'Almost all travelers can obtain a visa on arrival. Notable exceptions include:',
  rules: [
    {
      id: 'elig-indian',
      tone: 'exempt',
      icon: 'check_circle',
      label: 'Indian Nationals',
      description:
        'Do not require a visa. Indian citizens entering Nepal by air must present either a valid Indian Passport or an official Election Commission Voter ID card.',
    },
    {
      id: 'elig-saarc',
      tone: 'gratis',
      icon: 'globe',
      label: 'SAARC Nationals',
      description:
        'Citizens of SAARC member countries (Bhutan, Bangladesh, Sri Lanka, Maldives, Pakistan) receive a gratis (free of charge) 30-day visa on arrival once per calendar year.',
    },
    {
      id: 'elig-advance',
      tone: 'restricted',
      icon: 'alert_triangle',
      label: 'Advance Visa Required',
      description:
        'Passports from Nigeria, Ghana, Zimbabwe, Swaziland, Cameroon, Somalia, Liberia, Ethiopia, Iraq, Palestine, Syria, and Afghanistan are not eligible for visa on arrival and must secure their visa through a Nepalese Embassy before travel.',
    },
  ],
};

function inferEligibilityTone(label: string): {
  tone: NepalVisaEligibilityTone;
  icon: NepalVisaIconKey;
} {
  if (/advance|restrict|not eligible|embassy/i.test(label)) {
    return { tone: 'restricted', icon: 'alert_triangle' };
  }
  if (/saarc|gratis/i.test(label)) {
    return { tone: 'gratis', icon: 'globe' };
  }
  return { tone: 'exempt', icon: 'check_circle' };
}

export function normalizeNepalVisaEligibilityData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NepalVisaEligibilityData {
  const raw = asObj(contentJson);
  const rawRules = asArr<Record<string, unknown>>(raw.rules);
  let rules: NepalVisaEligibilityRule[] = [];

  if (rawRules.length > 0) {
    rules = rawRules.map((r, idx) => {
      const label = asStr(r.label);
      const inferred = inferEligibilityTone(label);
      return {
        id: asStr(r.id) || `elig-${idx + 1}`,
        tone: asEligibilityTone(r.tone, inferred.tone),
        icon: asNepalVisaIcon(r.icon, inferred.icon),
        label,
        description: asStr(r.description),
      };
    });
  } else {
    const legacyBullets = asArr<unknown>(raw.bullets)
      .map((b) => asStr(b).trim())
      .filter(Boolean);
    if (legacyBullets.length > 0) {
      rules = legacyBullets.map((line, idx) => {
        const colonIdx = line.indexOf(':');
        const label =
          colonIdx > 0 && colonIdx < 48
            ? line.slice(0, colonIdx).trim()
            : `Nationality Policy ${idx + 1}`;
        const description =
          colonIdx > 0 && colonIdx < 48 ? line.slice(colonIdx + 1).trim() : line;
        const inferred = inferEligibilityTone(label);
        return {
          id: `elig-${idx + 1}`,
          tone: inferred.tone,
          icon: inferred.icon,
          label,
          description,
        };
      });
    } else {
      rules = DEFAULT_NEPAL_VISA_ELIGIBILITY_DATA.rules.map((r) => ({ ...r }));
    }
  }

  return {
    layoutStyle: 'nepal_visa_eligibility',
    anchorId: asStr(raw.anchorId) || 'eligibility',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_NEPAL_VISA_ELIGIBILITY_DATA.heading,
    intro:
      asStr(raw.intro) ||
      asStr(subheading) ||
      asStr(raw.body) ||
      DEFAULT_NEPAL_VISA_ELIGIBILITY_DATA.intro,
    rules,
  };
}

export function serializeNepalVisaEligibilityContent(
  existing: Record<string, unknown>,
  data: NepalVisaEligibilityData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'nepal_visa_eligibility',
    anchorId: data.anchorId || 'eligibility',
    heading: data.heading,
    intro: data.intro,
    body: data.intro,
    rules: data.rules,
    bullets: data.rules.map((r) => `${r.label}: ${r.description}`),
  };
}

// ============================================================================
// 6. EXTENDING YOUR VISA IN NEPAL (#extension)
// ============================================================================

export interface NepalVisaExtensionRow {
  id: string;
  icon: NepalVisaIconKey;
  label: string;
  description: string;
}

export interface NepalVisaExtensionData {
  layoutStyle: 'nepal_visa_extension';
  anchorId: string;
  heading: string;
  intro: string;
  rows: NepalVisaExtensionRow[];
}

export const DEFAULT_NEPAL_VISA_EXTENSION_DATA: NepalVisaExtensionData = {
  layoutStyle: 'nepal_visa_extension',
  anchorId: 'extension',
  heading: 'Extending Your Visa in Nepal',
  intro:
    'Falling in love with the Himalayas and wanting to extend your stay? You can easily extend your tourist visa in Nepal:',
  rows: [
    {
      id: 'ext-where',
      icon: 'map_pin',
      label: 'Where',
      description:
        'Department of Immigration in Kalikasthan, Kathmandu or Immigration Office in Pokhara.',
    },
    {
      id: 'ext-cost',
      icon: 'credit_card',
      label: 'Cost',
      description:
        'Minimum extension is 15 days for USD $45. Additional days cost $3 USD per day thereafter.',
    },
    {
      id: 'ext-max',
      icon: 'clock',
      label: 'Maximum Duration',
      description:
        'Foreign tourists are permitted to stay a maximum of 150 days per calendar year (Jan 1 to Dec 31).',
    },
  ],
};

function inferExtensionIcon(label: string): NepalVisaIconKey {
  if (/where|office|location/i.test(label)) return 'map_pin';
  if (/cost|fee|price|pay/i.test(label)) return 'credit_card';
  if (/duration|max|time|day/i.test(label)) return 'clock';
  return 'info';
}

export function normalizeNepalVisaExtensionData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NepalVisaExtensionData {
  const raw = asObj(contentJson);
  const rawRows = asArr<Record<string, unknown>>(raw.rows);
  let rows: NepalVisaExtensionRow[] = [];

  if (rawRows.length > 0 && !Array.isArray(rawRows[0])) {
    rows = rawRows.map((r, idx) => {
      const label = asStr(r.label);
      return {
        id: asStr(r.id) || `ext-${idx + 1}`,
        icon: asNepalVisaIcon(r.icon, inferExtensionIcon(label)),
        label,
        description: asStr(r.description),
      };
    });
  } else {
    const bodyParas = asStr(raw.body)
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (bodyParas.length > 0) {
      rows = bodyParas.map((line, idx) => {
        const colonIdx = line.indexOf(':');
        const label =
          colonIdx > 0 && colonIdx < 36
            ? line.slice(0, colonIdx).trim()
            : `Detail ${idx + 1}`;
        const description =
          colonIdx > 0 && colonIdx < 36
            ? line.slice(colonIdx + 1).trim().replace(/\s+\./g, '.')
            : line;
        return {
          id: `ext-${idx + 1}`,
          icon: inferExtensionIcon(label),
          label,
          description,
        };
      });
    } else {
      rows = DEFAULT_NEPAL_VISA_EXTENSION_DATA.rows.map((r) => ({ ...r }));
    }
  }

  return {
    layoutStyle: 'nepal_visa_extension',
    anchorId: asStr(raw.anchorId) || 'extension',
    heading:
      asStr(raw.heading) ||
      asStr(heading) ||
      DEFAULT_NEPAL_VISA_EXTENSION_DATA.heading,
    intro:
      asStr(raw.intro) ||
      asStr(subheading) ||
      DEFAULT_NEPAL_VISA_EXTENSION_DATA.intro,
    rows,
  };
}

export function serializeNepalVisaExtensionContent(
  existing: Record<string, unknown>,
  data: NepalVisaExtensionData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'nepal_visa_extension',
    anchorId: data.anchorId || 'extension',
    heading: data.heading,
    intro: data.intro,
    rows: data.rows,
    body: data.rows.map((r) => `${r.label}: ${r.description}`).join('\n\n'),
  };
}

// ============================================================================
// 7. FREQUENTLY ASKED VISA QUESTIONS (.faq-frame-container) (#faqs)
// ============================================================================

export interface NepalVisaFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface NepalVisaFaqsData {
  layoutStyle: 'nepal_visa_faqs';
  anchorId: string;
  heading: string;
  intro: string;
  items: NepalVisaFaqItem[];
}

export const DEFAULT_NEPAL_VISA_FAQS_DATA: NepalVisaFaqsData = {
  layoutStyle: 'nepal_visa_faqs',
  anchorId: 'faqs',
  heading: 'Frequently Asked Visa Questions',
  intro: '',
  items: [
    {
      id: 'visa-faq-1',
      question: 'How far in advance can I fill out the online visa pre-application?',
      answer:
        'The online application at nepaliport.immigration.gov.np remains active in the immigration database for 14 days from submission. We advise completing it within 3 to 7 days before your flight to Kathmandu.',
    },
    {
      id: 'visa-faq-2',
      question: 'Can I pay for my visa with a credit card at Kathmandu Airport?',
      answer:
        'Yes, Visa and Mastercard credit/debit cards are officially accepted at the Rastriya Banijya Bank counters. However, banking server interruptions and POS terminal timeouts occur frequently. Having exact cash in US Dollars or Euros ensures you never get stranded at the payment counter.',
    },
    {
      id: 'visa-faq-3',
      question: 'Can I leave and re-enter Nepal on the same tourist visa?',
      answer:
        'Yes! All tourist visas issued on arrival are multiple-entry by default, meaning you can take short trips to Bhutan, Tibet, or India and return to Nepal without paying for a brand-new visa, provided your original validity period has not expired.',
    },
  ],
};

function cleanLegacyFaqAnswer(question: string, answer: string): string {
  let clean = answer.trim();
  const q = question.trim();
  if (q && clean.startsWith(q)) {
    clean = clean.slice(q.length).replace(/^[\s▼▾]+/, '').trim();
  }
  return clean;
}

export function normalizeNepalVisaFaqsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): NepalVisaFaqsData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items);
  const items: NepalVisaFaqItem[] =
    rawItems.length > 0
      ? rawItems.map((it, idx) => {
          const question = asStr(it.question).trim();
          const answer = cleanLegacyFaqAnswer(question, asStr(it.answer));
          return {
            id: asStr(it.id) || `visa-faq-${idx + 1}`,
            question,
            answer,
          };
        })
      : DEFAULT_NEPAL_VISA_FAQS_DATA.items.map((it) => ({ ...it }));

  // Ignore legacy bug where subheading accidentally duplicated the first FAQ answer
  const sub = asStr(raw.intro || subheading).trim();
  const firstAns = items[0]?.answer?.trim() || '';
  const intro = sub && sub !== firstAns ? sub : '';

  return {
    layoutStyle: 'nepal_visa_faqs',
    anchorId: asStr(raw.anchorId) || 'faqs',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_NEPAL_VISA_FAQS_DATA.heading,
    intro,
    items,
  };
}

export function serializeNepalVisaFaqsContent(
  existing: Record<string, unknown>,
  data: NepalVisaFaqsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'nepal_visa_faqs',
    anchorId: data.anchorId || 'faqs',
    heading: data.heading,
    intro: data.intro,
    items: data.items.map((it) => ({
      id: it.id,
      question: it.question,
      answer: it.answer,
    })),
  };
}

// ============================================================================
// 8. STICKY VISA GUIDE SIDEBAR (.guide-sidebar-nav)
// ============================================================================

export interface NepalVisaSidebarNavItem {
  id: string;
  label: string;
  href: string;
  icon: NepalVisaIconKey;
}

export interface NepalVisaRelatedGuideLink {
  id: string;
  label: string;
  href: string;
}

export interface NepalVisaSidebarData {
  layoutStyle: 'nepal_visa_sidebar';
  title: string;
  navLinks: NepalVisaSidebarNavItem[];
  relatedHeading: string;
  relatedLinks: NepalVisaRelatedGuideLink[];
}

export const DEFAULT_NEPAL_VISA_SIDEBAR_DATA: NepalVisaSidebarData = {
  layoutStyle: 'nepal_visa_sidebar',
  title: 'Visa Guide Sections',
  navLinks: [
    { id: 'nav-fees', label: '2026 Visa Fees Table', href: '#fees', icon: 'credit_card' },
    { id: 'nav-airport', label: 'KTM Airport Step-by-Step', href: '#airport-procedure', icon: 'plane' },
    { id: 'nav-docs', label: 'Mandatory Documents', href: '#requirements', icon: 'file_text' },
    { id: 'nav-elig', label: 'Eligible Nationalities', href: '#eligibility', icon: 'globe' },
    { id: 'nav-ext', label: 'Extending Your Visa', href: '#extension', icon: 'clock' },
    { id: 'nav-faqs', label: 'Visa FAQs', href: '#faqs', icon: 'help_circle' },
  ],
  relatedHeading: 'Next Travel Guide',
  relatedLinks: [
    { id: 'rel-equip', label: 'Equipment Packing Checklist', href: 'equipment-checklist' },
    { id: 'rel-ins', label: 'Heli & Travel Insurance', href: 'travel-insurance' },
  ],
};

export function normalizeNepalVisaSidebarData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): NepalVisaSidebarData {
  const raw = asObj(contentJson);
  const rawNav = asArr<Record<string, unknown>>(raw.navLinks);
  const navLinks: NepalVisaSidebarNavItem[] =
    rawNav.length > 0
      ? rawNav.map((n, idx) => ({
          id: asStr(n.id) || `nav-${idx + 1}`,
          label: asStr(n.label),
          href: asStr(n.href) || '#',
          icon: asNepalVisaIcon(
            n.icon,
            DEFAULT_NEPAL_VISA_SIDEBAR_DATA.navLinks[idx]?.icon || 'file_text'
          ),
        }))
      : DEFAULT_NEPAL_VISA_SIDEBAR_DATA.navLinks.map((n) => ({ ...n }));

  const rawRelated = asArr<Record<string, unknown>>(raw.relatedLinks);
  const relatedLinks: NepalVisaRelatedGuideLink[] =
    rawRelated.length > 0
      ? rawRelated.map((r, idx) => ({
          id: asStr(r.id) || `rel-${idx + 1}`,
          label: asStr(r.label).replace(/^→\s*/, ''),
          href: asStr(r.href),
        }))
      : DEFAULT_NEPAL_VISA_SIDEBAR_DATA.relatedLinks.map((r) => ({ ...r }));

  return {
    layoutStyle: 'nepal_visa_sidebar',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_NEPAL_VISA_SIDEBAR_DATA.title,
    navLinks,
    relatedHeading:
      asStr(raw.relatedHeading) || DEFAULT_NEPAL_VISA_SIDEBAR_DATA.relatedHeading,
    relatedLinks,
  };
}

export function serializeNepalVisaSidebarContent(
  existing: Record<string, unknown>,
  data: NepalVisaSidebarData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'nepal_visa_sidebar',
    title: data.title,
    navLinks: data.navLinks,
    relatedHeading: data.relatedHeading,
    relatedLinks: data.relatedLinks,
    items: data.navLinks.map((n) => ({
      badge: 'Section',
      title: n.label,
      description: `Jumps to ${n.href}`,
      linkLabel: 'Jump to section',
      linkUrl: n.href,
    })),
  };
}

// ============================================================================
// DEFAULT FULL 8-SECTION STARTER FOR /nepal-visa
// ============================================================================

export function buildDefaultNepalVisaSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_NEPAL_VISA_HERO_DATA.title,
      subheading: DEFAULT_NEPAL_VISA_HERO_DATA.description,
      contentJson: serializeNepalVisaHeroContent({}, DEFAULT_NEPAL_VISA_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'fees',
      blockType: 'comparison_table',
      heading: DEFAULT_NEPAL_VISA_FEES_DATA.heading,
      subheading: DEFAULT_NEPAL_VISA_FEES_DATA.intro,
      contentJson: serializeNepalVisaFeesContent({}, DEFAULT_NEPAL_VISA_FEES_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'airport-procedure',
      blockType: 'timeline_steps',
      heading: DEFAULT_NEPAL_VISA_AIRPORT_STEPS_DATA.heading,
      subheading: DEFAULT_NEPAL_VISA_AIRPORT_STEPS_DATA.intro,
      contentJson: serializeNepalVisaAirportStepsContent(
        {},
        DEFAULT_NEPAL_VISA_AIRPORT_STEPS_DATA
      ),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'requirements',
      blockType: 'feature_grid',
      heading: DEFAULT_NEPAL_VISA_DOCUMENTS_DATA.heading,
      subheading: DEFAULT_NEPAL_VISA_DOCUMENTS_DATA.intro,
      contentJson: serializeNepalVisaDocumentsContent(
        {},
        DEFAULT_NEPAL_VISA_DOCUMENTS_DATA
      ),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'eligibility',
      blockType: 'text_block',
      heading: DEFAULT_NEPAL_VISA_ELIGIBILITY_DATA.heading,
      subheading: DEFAULT_NEPAL_VISA_ELIGIBILITY_DATA.intro,
      contentJson: serializeNepalVisaEligibilityContent(
        {},
        DEFAULT_NEPAL_VISA_ELIGIBILITY_DATA
      ),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'extension',
      blockType: 'text_block',
      heading: DEFAULT_NEPAL_VISA_EXTENSION_DATA.heading,
      subheading: DEFAULT_NEPAL_VISA_EXTENSION_DATA.intro,
      contentJson: serializeNepalVisaExtensionContent(
        {},
        DEFAULT_NEPAL_VISA_EXTENSION_DATA
      ),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'faqs',
      blockType: 'faq_list',
      heading: DEFAULT_NEPAL_VISA_FAQS_DATA.heading,
      subheading: null,
      contentJson: serializeNepalVisaFaqsContent({}, DEFAULT_NEPAL_VISA_FAQS_DATA),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'visa-sidebar',
      blockType: 'feature_grid',
      heading: DEFAULT_NEPAL_VISA_SIDEBAR_DATA.title,
      subheading: 'Sticky quick-navigation links and related Nepal travel guides.',
      contentJson: serializeNepalVisaSidebarContent(
        {},
        DEFAULT_NEPAL_VISA_SIDEBAR_DATA
      ),
      sortOrder: 7,
      isVisible: true,
    },
  ];
}
