/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 9 visual sections of the Namaste Hiking Trek Privacy Policy page
 * (`privacy-policy.html`):
 *   1. Hero Banner (`privacy_hero_showcase`)
 *   2. Our Commitment to Your Privacy (`privacy_commitment_card`)
 *   3. 1. Information We Collect (`privacy_bullet_card`)
 *   4. 2. How We Use Your Data (`privacy_bullet_card`)
 *   5. 3. Medical Safety & Emergency Evacuation Data (`privacy_narrative_card`)
 *   6. 4. Payment Security & Encryption (`privacy_narrative_card`)
 *   7. 5. Authorized Third-Party Service Providers (`privacy_bullet_card`)
 *   8. 6. Media & Expedition Photography (`privacy_narrative_card`)
 *   9. 7. Your Rights & Data Enquiries (`privacy_rights_contact`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type PrivacyPolicySectionKind =
  | 'privacy_hero_showcase'
  | 'privacy_commitment_card'
  | 'privacy_bullet_card'
  | 'privacy_narrative_card'
  | 'privacy_rights_contact';

export const PRIVACY_POLICY_SECTION_LABELS: Record<PrivacyPolicySectionKind, string> = {
  privacy_hero_showcase: 'Privacy Hero Banner',
  privacy_commitment_card: 'Commitment & Guarantee Card',
  privacy_bullet_card: 'Structured Policy List Card',
  privacy_narrative_card: 'Narrative Policy Card',
  privacy_rights_contact: 'Data Rights & Officer Contact',
};

export type PrivacyIconKey =
  | 'shield'
  | 'file_text'
  | 'layers'
  | 'activity'
  | 'credit_card'
  | 'users'
  | 'camera'
  | 'help_circle'
  | 'lock'
  | 'globe';

export type PrivacyCalloutTone = 'emerald' | 'blue' | 'amber';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolvePrivacyPreviewUrl(src: string): string {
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

function asTone(val: unknown, fallback: PrivacyCalloutTone = 'emerald'): PrivacyCalloutTone {
  return val === 'emerald' || val === 'blue' || val === 'amber' ? val : fallback;
}

function asIcon(val: unknown, fallback: PrivacyIconKey): PrivacyIconKey {
  const v = asStr(val).trim();
  const valid: PrivacyIconKey[] = [
    'shield',
    'file_text',
    'layers',
    'activity',
    'credit_card',
    'users',
    'camera',
    'help_circle',
    'lock',
    'globe',
  ];
  return (valid.includes(v as PrivacyIconKey) ? v : fallback) as PrivacyIconKey;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the dedicated /privacy-policy Studio editors (used by WebsitePageStudio
 * and PageSectionBuilder).
 */
export function resolvePrivacyPolicySectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): PrivacyPolicySectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in PRIVACY_POLICY_SECTION_LABELS) {
    return explicitStyle as PrivacyPolicySectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'privacy-policy' && slug !== 'privacy_policy') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('hero')) {
    return 'privacy_hero_showcase';
  }
  if (key === 'commitment' || /commitment to your privacy/i.test(h)) {
    return 'privacy_commitment_card';
  }
  if (
    key === 'rights-and-contact' ||
    key === 'rights_and_contact' ||
    key === 'data-rights' ||
    sec.blockType === 'contact_info' ||
    /your rights|data enquiries|privacy officer/i.test(h)
  ) {
    return 'privacy_rights_contact';
  }
  if (
    key === 'information-we-collect' ||
    key === 'how-we-use-data' ||
    key === 'third-party-providers' ||
    /information we collect|how we use your data|third-party service providers/i.test(h) ||
    Array.isArray(content.bulletItems)
  ) {
    return 'privacy_bullet_card';
  }
  if (
    key === 'medical-safety-data' ||
    key === 'payment-security' ||
    key === 'media-photography' ||
    /medical safety|payment security|media & expedition photography/i.test(h)
  ) {
    return 'privacy_narrative_card';
  }

  return null;
}

// ============================================================================
// 1. HERO BANNER (section.privacy-hero)
// ============================================================================

export interface PrivacyHeroData {
  layoutStyle: 'privacy_hero_showcase';
  title: string;
  subtitle: string;
  showLastUpdated: boolean;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
  backgroundImageUrl: string;
  overlayStrength: 'deep' | 'balanced' | 'light';
}

export const DEFAULT_PRIVACY_HERO_DATA: PrivacyHeroData = {
  layoutStyle: 'privacy_hero_showcase',
  title: 'Privacy Policy',
  subtitle:
    'Your privacy and data safety are fundamental to how we organize, permit, and lead your Himalayan trekking expeditions.',
  showLastUpdated: true,
  lastUpdatedLabel: 'Last Updated:',
  lastUpdatedDate: 'August 2026',
  backgroundImageUrl:
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80',
  overlayStrength: 'deep',
};

export function normalizePrivacyHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): PrivacyHeroData {
  const raw = asObj(contentJson);
  const strength = asStr(raw.overlayStrength);
  const rawSub = asStr(raw.subtitle) || asStr(subheading);
  // Protect against old importer bug where body intro leaked into hero subheading
  const cleanSubtitle =
    rawSub && !/^Namaste Hiking Trek Pvt\. Ltd\./i.test(rawSub)
      ? rawSub
      : DEFAULT_PRIVACY_HERO_DATA.subtitle;

  return {
    layoutStyle: 'privacy_hero_showcase',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_PRIVACY_HERO_DATA.title,
    subtitle: cleanSubtitle,
    showLastUpdated: asBool(raw.showLastUpdated, true),
    lastUpdatedLabel:
      asStr(raw.lastUpdatedLabel) || DEFAULT_PRIVACY_HERO_DATA.lastUpdatedLabel,
    lastUpdatedDate:
      asStr(raw.lastUpdatedDate) ||
      asStr(raw.effectiveDate) ||
      DEFAULT_PRIVACY_HERO_DATA.lastUpdatedDate,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_PRIVACY_HERO_DATA.backgroundImageUrl,
    overlayStrength:
      strength === 'deep' || strength === 'balanced' || strength === 'light'
        ? strength
        : 'deep',
  };
}

export function serializePrivacyHeroContent(
  existing: Record<string, unknown>,
  data: PrivacyHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'privacy_hero_showcase',
    heroStyle: 'privacy_hero_showcase',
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
// 2. COMMITMENT & CORE GUARANTEE CARD (Intro .privacy-card)
// ============================================================================

export interface PrivacyCommitmentData {
  layoutStyle: 'privacy_commitment_card';
  icon: PrivacyIconKey;
  title: string;
  paragraphs: string[];
  showHighlightBox: boolean;
  highlightTone: PrivacyCalloutTone;
  highlightTitle: string;
  highlightBody: string;
}

export const DEFAULT_PRIVACY_COMMITMENT_DATA: PrivacyCommitmentData = {
  layoutStyle: 'privacy_commitment_card',
  icon: 'shield',
  title: 'Our Commitment to Your Privacy',
  paragraphs: [
    'Namaste Hiking Trek Pvt. Ltd. ("we", "our", or "us") is an officially registered and licensed local trekking agency incorporated under the Companies Act of Nepal (Office of the Company Registrar Reg. No. 391349/82/83, Province Tourism Office Operating License No. 3556/083/84, PAN: 623606649). We operate in full compliance with Nepal Tourism Board regulations, Department of Immigration standards, and international data protection principles.',
    'This Privacy Policy outlines how we collect, process, safeguard, and handle your personal details, travel documentation, medical safety records, and payment information when you browse our website or book a trekking package in Nepal.',
  ],
  showHighlightBox: true,
  highlightTone: 'emerald',
  highlightTitle: 'Core Guarantee:',
  highlightBody:
    'We never sell, rent, or lease trekker personal data to third-party marketing companies. Your information is used exclusively to facilitate official permits, safe mountain logistics, and high-altitude emergency preparedness.',
};

export function normalizePrivacyCommitmentData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): PrivacyCommitmentData {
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
    layoutStyle: 'privacy_commitment_card',
    icon: asIcon(raw.icon, 'shield'),
    title: asStr(raw.title) || asStr(heading) || DEFAULT_PRIVACY_COMMITMENT_DATA.title,
    paragraphs:
      paragraphs.length > 0
        ? paragraphs
        : [...DEFAULT_PRIVACY_COMMITMENT_DATA.paragraphs],
    showHighlightBox: asBool(raw.showHighlightBox, true),
    highlightTone: asTone(raw.highlightTone, 'emerald'),
    highlightTitle:
      asStr(raw.highlightTitle) || DEFAULT_PRIVACY_COMMITMENT_DATA.highlightTitle,
    highlightBody:
      asStr(raw.highlightBody) ||
      asStr(raw.note) ||
      DEFAULT_PRIVACY_COMMITMENT_DATA.highlightBody,
  };
}

export function serializePrivacyCommitmentContent(
  existing: Record<string, unknown>,
  data: PrivacyCommitmentData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'privacy_commitment_card',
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
// 3, 4 & 7. STRUCTURED BULLET POLICY CARDS (.privacy-card with <ul><li><strong>)
// ============================================================================

export interface PrivacyBulletItem {
  label: string;
  description: string;
}

export interface PrivacyBulletCardData {
  layoutStyle: 'privacy_bullet_card';
  icon: PrivacyIconKey;
  title: string;
  introParagraph: string;
  bulletItems: PrivacyBulletItem[];
  showHighlightBox: boolean;
  highlightTone: PrivacyCalloutTone;
  highlightTitle: string;
  highlightBody: string;
}

export const DEFAULT_PRIVACY_COLLECT_DATA: PrivacyBulletCardData = {
  layoutStyle: 'privacy_bullet_card',
  icon: 'file_text',
  title: '1. Information We Collect',
  introParagraph:
    'To organize customized teahouse treks, restricted area permits, domestic mountain flights, and safety operations, we collect the following categories of information:',
  bulletItems: [
    {
      label: 'Personal Identification Data',
      description:
        'Full legal name, date of birth, nationality, gender, passport copy, and passport-size photographs.',
    },
    {
      label: 'Contact Details',
      description:
        'Email address, phone number, WhatsApp contact, and home address.',
    },
    {
      label: 'Travel & Logistics Data',
      description:
        'Arrival/departure flight schedules in Kathmandu, hotel bookings, dietary preferences, and trekking experience level.',
    },
    {
      label: 'High-Altitude Emergency & Medical Data',
      description:
        'Pre-existing medical conditions, emergency contact details, blood group, travel insurance policy details, and altitude evacuation coverage verification.',
    },
    {
      label: 'Payment Details',
      description:
        'Bank deposit receipts, transaction references, or online payment confirmation tokens (credit/debit card numbers are processed directly via secure payment gateways and are never stored on our servers).',
    },
  ],
  showHighlightBox: false,
  highlightTone: 'emerald',
  highlightTitle: '',
  highlightBody: '',
};

export const DEFAULT_PRIVACY_USE_DATA: PrivacyBulletCardData = {
  layoutStyle: 'privacy_bullet_card',
  icon: 'layers',
  title: '2. How We Use Your Data',
  introParagraph:
    'Your information is processed strictly for legitimate operational purposes required to run your expedition safely and legally in Nepal:',
  bulletItems: [
    {
      label: 'Government Permits & Entry Visas',
      description:
        "Submitting official applications for Trekkers' Information Management System (TIMS) cards, Sagarmatha/Annapurna/Langtang National Park permits, and Restricted Area Permits (e.g., Manaslu, Upper Mustang, Dolpo, Nar Phu).",
    },
    {
      label: 'Domestic Flight & Hotel Bookings',
      description:
        'Issuing domestic flight tickets (Kathmandu–Lukla, Pokhara–Jomsom, etc.) and securing teahouse lodge accommodations.',
    },
    {
      label: 'Emergency Helicopter Evacuation',
      description:
        'Sharing critical insurance and medical details with licensed helicopter rescue operators and hospitals in Kathmandu in the event of severe Acute Mountain Sickness (AMS) or injury.',
    },
    {
      label: 'Trip Communication',
      description:
        'Sending pre-departure packing checklists, equipment recommendations, altitude safety briefings, and booking updates.',
    },
  ],
  showHighlightBox: false,
  highlightTone: 'emerald',
  highlightTitle: '',
  highlightBody: '',
};

export const DEFAULT_PRIVACY_THIRD_PARTY_DATA: PrivacyBulletCardData = {
  layoutStyle: 'privacy_bullet_card',
  icon: 'users',
  title: '5. Authorized Third-Party Service Providers',
  introParagraph:
    'We share necessary personal data only with trusted partners directly involved in delivering your trek:',
  bulletItems: [
    {
      label: 'Nepal Tourism Board & Immigration Department',
      description:
        'For mandatory trekking permits and checkpoint registrations.',
    },
    {
      label: 'Domestic Airlines & Transport Companies',
      description:
        'Tara Air, Summit Air, Sita Air, Buddha Air, or private jeep operators.',
    },
    {
      label: 'Emergency Rescue Operators',
      description:
        'Helicopter charter services (Simrik Air, Altitude Air, Kailash Helicopter) and medical clinics (CIWEC Hospital, Era Health).',
    },
  ],
  showHighlightBox: false,
  highlightTone: 'emerald',
  highlightTitle: '',
  highlightBody: '',
};

export function getDefaultPrivacyBulletPreset(
  sectionKey?: string,
  heading?: string | null
): PrivacyBulletCardData {
  const hint = `${sectionKey || ''} ${heading || ''}`.toLowerCase();
  if (/how-we-use|how we use/i.test(hint)) {
    return {
      ...DEFAULT_PRIVACY_USE_DATA,
      bulletItems: DEFAULT_PRIVACY_USE_DATA.bulletItems.map((b) => ({ ...b })),
    };
  }
  if (/third-party|third party|service providers/i.test(hint)) {
    return {
      ...DEFAULT_PRIVACY_THIRD_PARTY_DATA,
      bulletItems: DEFAULT_PRIVACY_THIRD_PARTY_DATA.bulletItems.map((b) => ({ ...b })),
    };
  }
  return {
    ...DEFAULT_PRIVACY_COLLECT_DATA,
    bulletItems: DEFAULT_PRIVACY_COLLECT_DATA.bulletItems.map((b) => ({ ...b })),
  };
}

export function normalizePrivacyBulletCardData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null,
  sectionKey?: string
): PrivacyBulletCardData {
  const raw = asObj(contentJson);
  const fallback = getDefaultPrivacyBulletPreset(sectionKey, heading);

  let bulletItems: PrivacyBulletItem[] = [];
  if (Array.isArray(raw.bulletItems) && raw.bulletItems.length > 0) {
    bulletItems = asArr<Record<string, unknown>>(raw.bulletItems).map((item) => ({
      label: asStr(item.label),
      description: asStr(item.description),
    }));
  } else if (Array.isArray(raw.bullets) && raw.bullets.length > 0) {
    bulletItems = asStrArr(raw.bullets).map((line) => {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0 && colonIdx < 80) {
        return {
          label: line.slice(0, colonIdx).trim(),
          description: line.slice(colonIdx + 1).trim(),
        };
      }
      return { label: '', description: line };
    });
  }

  return {
    layoutStyle: 'privacy_bullet_card',
    icon: asIcon(raw.icon, fallback.icon),
    title: asStr(raw.title) || asStr(heading) || fallback.title,
    introParagraph:
      asStr(raw.introParagraph) ||
      asStr(raw.body) ||
      asStr(subheading) ||
      fallback.introParagraph,
    bulletItems: bulletItems.length > 0 ? bulletItems : fallback.bulletItems,
    showHighlightBox: asBool(raw.showHighlightBox, Boolean(asStr(raw.highlightBody).trim())),
    highlightTone: asTone(raw.highlightTone, 'emerald'),
    highlightTitle: asStr(raw.highlightTitle),
    highlightBody: asStr(raw.highlightBody) || asStr(raw.note),
  };
}

export function serializePrivacyBulletCardContent(
  existing: Record<string, unknown>,
  data: PrivacyBulletCardData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'privacy_bullet_card',
    icon: data.icon,
    title: data.title,
    introParagraph: data.introParagraph,
    bulletItems: data.bulletItems,
    showHighlightBox: data.showHighlightBox,
    highlightTone: data.highlightTone,
    highlightTitle: data.highlightTitle,
    highlightBody: data.highlightBody,
    // Keep standard text_block compatibility
    body: data.introParagraph,
    bullets: data.bulletItems.map((b) =>
      b.label.trim() ? `${b.label.trim()}: ${b.description.trim()}` : b.description.trim()
    ),
    note: data.showHighlightBox
      ? `${data.highlightTitle} ${data.highlightBody}`.trim()
      : '',
  };
}

// ============================================================================
// 5, 6 & 8. NARRATIVE POLICY CARDS (.privacy-card with paragraphs)
// ============================================================================

export interface PrivacyNarrativeCardData {
  layoutStyle: 'privacy_narrative_card';
  icon: PrivacyIconKey;
  title: string;
  paragraphs: string[];
  showHighlightBox: boolean;
  highlightTone: PrivacyCalloutTone;
  highlightTitle: string;
  highlightBody: string;
}

export const DEFAULT_PRIVACY_MEDICAL_DATA: PrivacyNarrativeCardData = {
  layoutStyle: 'privacy_narrative_card',
  icon: 'activity',
  title: '3. Medical Safety & Emergency Evacuation Data',
  paragraphs: [
    'Due to the inherent high-altitude environment of Himalayan trekking (reaching elevations over 5,000 meters / 16,400 feet), trekker health safety is paramount.',
    'Health declarations and daily pulse oximeter readings taken by your Sherpa guide during the trek are kept strictly confidential within your guide and operations team. In medical emergencies requiring helicopter evacuation, relevant insurance policy numbers, rescue authorization codes, and emergency contact details are shared immediately with rescue coordinators to eliminate delays.',
  ],
  showHighlightBox: false,
  highlightTone: 'emerald',
  highlightTitle: '',
  highlightBody: '',
};

export const DEFAULT_PRIVACY_PAYMENT_DATA: PrivacyNarrativeCardData = {
  layoutStyle: 'privacy_narrative_card',
  icon: 'credit_card',
  title: '4. Payment Security & Encryption',
  paragraphs: [
    'All online deposit transactions made via credit card, debit card, or international wire transfer are handled through PCI-DSS Level 1 certified banking partners in Nepal (Himalayan Bank Ltd. / Nabil Bank Ltd.). Our website uses SSL 256-bit encryption for data in transit.',
    'We do not store credit card numbers, CVVs, or bank login credentials on our servers.',
  ],
  showHighlightBox: false,
  highlightTone: 'emerald',
  highlightTitle: '',
  highlightBody: '',
};

export const DEFAULT_PRIVACY_MEDIA_DATA: PrivacyNarrativeCardData = {
  layoutStyle: 'privacy_narrative_card',
  icon: 'camera',
  title: '6. Media & Expedition Photography',
  paragraphs: [
    'During treks, our guides may capture photos or short video clips of trail scenery, mountain peaks, and team moments for promotional use on our official website and social media channels. If you prefer not to appear in any marketing photographs, simply inform your guide or team at the start of your trek, and we will honor your preference completely.',
  ],
  showHighlightBox: false,
  highlightTone: 'emerald',
  highlightTitle: '',
  highlightBody: '',
};

export function getDefaultPrivacyNarrativePreset(
  sectionKey?: string,
  heading?: string | null
): PrivacyNarrativeCardData {
  const hint = `${sectionKey || ''} ${heading || ''}`.toLowerCase();
  if (/payment|encryption/i.test(hint)) {
    return {
      ...DEFAULT_PRIVACY_PAYMENT_DATA,
      paragraphs: [...DEFAULT_PRIVACY_PAYMENT_DATA.paragraphs],
    };
  }
  if (/media|photo/i.test(hint)) {
    return {
      ...DEFAULT_PRIVACY_MEDIA_DATA,
      paragraphs: [...DEFAULT_PRIVACY_MEDIA_DATA.paragraphs],
    };
  }
  return {
    ...DEFAULT_PRIVACY_MEDICAL_DATA,
    paragraphs: [...DEFAULT_PRIVACY_MEDICAL_DATA.paragraphs],
  };
}

export function normalizePrivacyNarrativeCardData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null,
  sectionKey?: string
): PrivacyNarrativeCardData {
  const raw = asObj(contentJson);
  const fallback = getDefaultPrivacyNarrativePreset(sectionKey, heading);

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
    layoutStyle: 'privacy_narrative_card',
    icon: asIcon(raw.icon, fallback.icon),
    title: asStr(raw.title) || asStr(heading) || fallback.title,
    paragraphs: paragraphs.length > 0 ? paragraphs : fallback.paragraphs,
    showHighlightBox: asBool(raw.showHighlightBox, Boolean(asStr(raw.highlightBody).trim())),
    highlightTone: asTone(raw.highlightTone, 'emerald'),
    highlightTitle: asStr(raw.highlightTitle),
    highlightBody: asStr(raw.highlightBody) || asStr(raw.note),
  };
}

export function serializePrivacyNarrativeCardContent(
  existing: Record<string, unknown>,
  data: PrivacyNarrativeCardData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'privacy_narrative_card',
    icon: data.icon,
    title: data.title,
    paragraphs: data.paragraphs,
    showHighlightBox: data.showHighlightBox,
    highlightTone: data.highlightTone,
    highlightTitle: data.highlightTitle,
    highlightBody: data.highlightBody,
    body: data.paragraphs.join('\n\n'),
    note: data.showHighlightBox
      ? `${data.highlightTitle} ${data.highlightBody}`.trim()
      : '',
  };
}

// ============================================================================
// 9. DATA RIGHTS & PRIVACY OFFICER CONTACT CARD (Section 7 .privacy-card)
// ============================================================================

export interface PrivacyRightsContactData {
  layoutStyle: 'privacy_rights_contact';
  icon: PrivacyIconKey;
  title: string;
  paragraphs: string[];
  officerBoxTone: PrivacyCalloutTone;
  officerBoxTitle: string;
  emailLabel: string;
  emailAddress: string;
  phoneLabel: string;
  phoneDisplay: string;
  phoneUrl: string;
  officeLabel: string;
  officeAddress: string;
}

export const DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA: PrivacyRightsContactData = {
  layoutStyle: 'privacy_rights_contact',
  icon: 'help_circle',
  title: '7. Your Rights & Data Enquiries',
  paragraphs: [
    'You have the right to request access to the personal data we hold about you, request corrections to inaccurate information, or request the deletion of your account history after your trek is completed (subject to legal government tax and permit retention requirements).',
  ],
  officerBoxTone: 'blue',
  officerBoxTitle: 'Contact Our Privacy Officer:',
  emailLabel: 'Email:',
  emailAddress: 'info@namastehikingtrek.com',
  phoneLabel: 'WhatsApp / Phone:',
  phoneDisplay: '+977 984-9009919',
  phoneUrl: 'https://wa.me/9779849009919',
  officeLabel: 'Office:',
  officeAddress: 'Ekata Basti Marg, Nayabazar (KMC-16), Kathmandu, Nepal',
};

export function normalizePrivacyRightsContactData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): PrivacyRightsContactData {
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
    layoutStyle: 'privacy_rights_contact',
    icon: asIcon(raw.icon, 'help_circle'),
    title: asStr(raw.title) || asStr(heading) || DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.title,
    paragraphs:
      paragraphs.length > 0
        ? paragraphs
        : [...DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.paragraphs],
    officerBoxTone: asTone(raw.officerBoxTone, 'blue'),
    officerBoxTitle:
      asStr(raw.officerBoxTitle) || DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.officerBoxTitle,
    emailLabel: asStr(raw.emailLabel) || DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.emailLabel,
    emailAddress:
      asStr(raw.emailAddress) ||
      asStr(raw.email) ||
      DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.emailAddress,
    phoneLabel: asStr(raw.phoneLabel) || DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.phoneLabel,
    phoneDisplay:
      asStr(raw.phoneDisplay) ||
      asStr(raw.phone) ||
      asStr(raw.whatsapp) ||
      DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.phoneDisplay,
    phoneUrl: asStr(raw.phoneUrl) || DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.phoneUrl,
    officeLabel:
      asStr(raw.officeLabel) || DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.officeLabel,
    officeAddress:
      asStr(raw.officeAddress) ||
      asStr(raw.address) ||
      DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.officeAddress,
  };
}

export function serializePrivacyRightsContactContent(
  existing: Record<string, unknown>,
  data: PrivacyRightsContactData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'privacy_rights_contact',
    icon: data.icon,
    title: data.title,
    paragraphs: data.paragraphs,
    officerBoxTone: data.officerBoxTone,
    officerBoxTitle: data.officerBoxTitle,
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
// FULL 9-SECTION STARTER LAYOUT FOR `/privacy-policy`
// ============================================================================

export function buildDefaultPrivacyPolicySections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_PRIVACY_HERO_DATA.title,
      subheading: DEFAULT_PRIVACY_HERO_DATA.subtitle,
      contentJson: serializePrivacyHeroContent({}, DEFAULT_PRIVACY_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'commitment',
      blockType: 'text_block',
      heading: DEFAULT_PRIVACY_COMMITMENT_DATA.title,
      subheading: DEFAULT_PRIVACY_COMMITMENT_DATA.paragraphs[0],
      contentJson: serializePrivacyCommitmentContent({}, DEFAULT_PRIVACY_COMMITMENT_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'information-we-collect',
      blockType: 'text_block',
      heading: DEFAULT_PRIVACY_COLLECT_DATA.title,
      subheading: DEFAULT_PRIVACY_COLLECT_DATA.introParagraph,
      contentJson: serializePrivacyBulletCardContent({}, DEFAULT_PRIVACY_COLLECT_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'how-we-use-data',
      blockType: 'text_block',
      heading: DEFAULT_PRIVACY_USE_DATA.title,
      subheading: DEFAULT_PRIVACY_USE_DATA.introParagraph,
      contentJson: serializePrivacyBulletCardContent({}, DEFAULT_PRIVACY_USE_DATA),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'medical-safety-data',
      blockType: 'text_block',
      heading: DEFAULT_PRIVACY_MEDICAL_DATA.title,
      subheading: DEFAULT_PRIVACY_MEDICAL_DATA.paragraphs[0],
      contentJson: serializePrivacyNarrativeCardContent({}, DEFAULT_PRIVACY_MEDICAL_DATA),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'payment-security',
      blockType: 'text_block',
      heading: DEFAULT_PRIVACY_PAYMENT_DATA.title,
      subheading: DEFAULT_PRIVACY_PAYMENT_DATA.paragraphs[0],
      contentJson: serializePrivacyNarrativeCardContent({}, DEFAULT_PRIVACY_PAYMENT_DATA),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'third-party-providers',
      blockType: 'text_block',
      heading: DEFAULT_PRIVACY_THIRD_PARTY_DATA.title,
      subheading: DEFAULT_PRIVACY_THIRD_PARTY_DATA.introParagraph,
      contentJson: serializePrivacyBulletCardContent({}, DEFAULT_PRIVACY_THIRD_PARTY_DATA),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'media-photography',
      blockType: 'text_block',
      heading: DEFAULT_PRIVACY_MEDIA_DATA.title,
      subheading: DEFAULT_PRIVACY_MEDIA_DATA.paragraphs[0],
      contentJson: serializePrivacyNarrativeCardContent({}, DEFAULT_PRIVACY_MEDIA_DATA),
      sortOrder: 7,
      isVisible: true,
    },
    {
      sectionKey: 'rights-and-contact',
      blockType: 'contact_info',
      heading: DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.title,
      subheading: DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA.paragraphs[0],
      contentJson: serializePrivacyRightsContactContent({}, DEFAULT_PRIVACY_RIGHTS_CONTACT_DATA),
      sortOrder: 8,
      isVisible: true,
    },
  ];
}
