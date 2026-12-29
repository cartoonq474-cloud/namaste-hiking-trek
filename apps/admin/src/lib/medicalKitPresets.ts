/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 8 sections of the Namaste Hiking Trek Recommended Medical Kit page
 * (`recommended-medical-kit.html`).
 *
 * Sections covered 1-to-1:
 *  1. `medkit_hero_showcase`       — Full-Screen Hero + 4 Quick Directory cards (.medkit-hero)
 *  2. `medkit_overview_disclaimer` — Band 0: Medical Disclaimer & 4-Pillar Kit Architecture (#overview)
 *  3. `medkit_altitude_meds`       — Band 1: High-Altitude Medications & Diamox + Emergency Guide Panel (#altitude-meds)
 *  4. `medkit_pain_relief`         — Band 2: Pain Relief & Anti-Inflammatories (2-col with dosage pills & notes, #pain-relief)
 *  5. `medkit_stomach_care`        — Band 3: Gastrointestinal Health & Stomach Remedies (2x2 4-card grid, #stomach)
 *  6. `medkit_blister_care`        — Band 4: Blister Prevention & Wound Care (2x2 4-card grid, #blisters)
 *  7. `medkit_water_sanitation`    — Band 5: Water Sanitation & Purification (2-col with wait/freeze tips, #water)
 *  8. `medkit_faq_cta`             — Band 6: Health & Medical FAQs Accordion + Support CTA Card (#faqs)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type MedicalKitSectionKind =
  | 'medkit_hero_showcase'
  | 'medkit_overview_disclaimer'
  | 'medkit_altitude_meds'
  | 'medkit_pain_relief'
  | 'medkit_stomach_care'
  | 'medkit_blister_care'
  | 'medkit_water_sanitation'
  | 'medkit_faq_cta';

export type MedicalKitGridSectionKind =
  | 'medkit_pain_relief'
  | 'medkit_stomach_care'
  | 'medkit_blister_care'
  | 'medkit_water_sanitation';

export const MEDICAL_KIT_SECTION_LABELS: Record<MedicalKitSectionKind, string> = {
  medkit_hero_showcase: 'Medical Kit Hero',
  medkit_overview_disclaimer: 'Disclaimer & Kit Overview',
  medkit_altitude_meds: 'Altitude Meds & Diamox',
  medkit_pain_relief: 'Pain Relief Cards',
  medkit_stomach_care: 'Stomach & GI Remedies',
  medkit_blister_care: 'Blisters & Wound Care',
  medkit_water_sanitation: 'Water Sanitation',
  medkit_faq_cta: 'Medical FAQs & CTA',
};

export type MedicalKitHeroIconKey =
  | 'pill'
  | 'activity'
  | 'first_aid'
  | 'droplet'
  | 'shield_plus'
  | 'stethoscope'
  | 'thermometer'
  | 'heart_pulse';

export type MedicalKitPillTone = 'emerald' | 'blue' | 'amber' | 'red' | 'slate';

export type MedicalKitNoteIconKey = 'info' | 'check' | 'clock' | 'alert';

export type MedicalKitBandTheme = 'white' | 'soft';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveMedicalKitPreviewUrl(src: string): string {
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

const VALID_HERO_ICONS = new Set<MedicalKitHeroIconKey>([
  'pill',
  'activity',
  'first_aid',
  'droplet',
  'shield_plus',
  'stethoscope',
  'thermometer',
  'heart_pulse',
]);

function asHeroIcon(val: unknown, fallback: MedicalKitHeroIconKey): MedicalKitHeroIconKey {
  const s = asStr(val).trim() as MedicalKitHeroIconKey;
  return VALID_HERO_ICONS.has(s) ? s : fallback;
}

function asPillTone(val: unknown, fallback: MedicalKitPillTone): MedicalKitPillTone {
  const s = asStr(val).trim().toLowerCase();
  if (s === 'emerald' || s === 'blue' || s === 'amber' || s === 'red' || s === 'slate') {
    return s;
  }
  return fallback;
}

function asNoteIcon(val: unknown, fallback: MedicalKitNoteIconKey): MedicalKitNoteIconKey {
  const s = asStr(val).trim().toLowerCase();
  if (s === 'info' || s === 'check' || s === 'clock' || s === 'alert') return s;
  return fallback;
}

function asBandTheme(val: unknown, fallback: MedicalKitBandTheme): MedicalKitBandTheme {
  return val === 'white' || val === 'soft' ? val : fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 8 dedicated Recommended Medical Kit visual section studios.
 */
export function resolveMedicalKitSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): MedicalKitSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in MEDICAL_KIT_SECTION_LABELS) {
    return explicitStyle as MedicalKitSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'recommended-medical-kit' && slug !== 'recommended_medical_kit') {
    return null;
  }

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('hero')) {
    return 'medkit_hero_showcase';
  }
  if (
    key === 'overview' ||
    key === 'disclaimer' ||
    key === 'kit-architecture' ||
    /how to prepare|medical disclaimer|personal trekking medical kit/i.test(h)
  ) {
    return 'medkit_overview_disclaimer';
  }
  if (
    key === 'altitude-meds' ||
    key === 'altitude_meds' ||
    key === 'altitude' ||
    /high-altitude medication|diamox|acetazolamide/i.test(h)
  ) {
    return 'medkit_altitude_meds';
  }
  if (
    key === 'pain-relief' ||
    key === 'pain_relief' ||
    key === 'pain' ||
    /pain relief|anti-inflammator/i.test(h)
  ) {
    return 'medkit_pain_relief';
  }
  if (
    key === 'stomach' ||
    key === 'gi' ||
    key === 'gastrointestinal' ||
    /gastrointestinal|stomach remed/i.test(h)
  ) {
    return 'medkit_stomach_care';
  }
  if (
    key === 'blisters' ||
    key === 'blister' ||
    key === 'wound-care' ||
    key === 'wound_care' ||
    /blister|wound care/i.test(h)
  ) {
    return 'medkit_blister_care';
  }
  if (
    key === 'water' ||
    key === 'water-sanitation' ||
    key === 'water_sanitation' ||
    /water sanitation|purification/i.test(h)
  ) {
    return 'medkit_water_sanitation';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'faqs' ||
    key === 'faq' ||
    /health.*faq|medical faq/i.test(h)
  ) {
    return 'medkit_faq_cta';
  }

  return null;
}

// ============================================================================
// 1. HERO & QUICK DIRECTORY (.medkit-hero)
// ============================================================================

export interface MedicalKitHeroQuickCard {
  title: string;
  subtitle: string;
  href: string;
  icon: MedicalKitHeroIconKey;
}

export interface MedicalKitHeroData {
  layoutStyle: 'medkit_hero_showcase';
  title: string;
  description: string;
  backgroundImageUrl: string;
  quickCards: MedicalKitHeroQuickCard[];
}

export const DEFAULT_MEDKIT_HERO_DATA: MedicalKitHeroData = {
  layoutStyle: 'medkit_hero_showcase',
  title: 'Recommended Nepal Trekking Medical Kit',
  description:
    "Doctor-approved personal high-altitude first aid guide. Essential medications for altitude acclimatization, traveler's diarrhea, pain relief, blister care, and water sanitation.",
  backgroundImageUrl: 'images/hero-himalayas.jpg',
  quickCards: [
    {
      title: 'Altitude & Diamox',
      subtitle: 'Preventive dosing above 2,800m & guide emergency drugs',
      href: '#altitude-meds',
      icon: 'pill',
    },
    {
      title: 'Pain & Stomach Care',
      subtitle: 'Ibuprofen, Paracetamol, ORS sachets, Imodium & Rx',
      href: '#stomach',
      icon: 'activity',
    },
    {
      title: 'Blisters & Wounds',
      subtitle: 'Compeed plasters, zinc oxide tape, Betadine & crepe wrap',
      href: '#blisters',
      icon: 'first_aid',
    },
    {
      title: 'Water Sanitation',
      subtitle: 'Chlorine dioxide tabs, UV sterilizer & squeeze filters',
      href: '#water',
      icon: 'droplet',
    },
  ],
};

export function normalizeMedkitHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): MedicalKitHeroData {
  const raw = asObj(contentJson);
  const iconFallback: MedicalKitHeroIconKey[] = ['pill', 'activity', 'first_aid', 'droplet'];
  const rawCards = asArr<Record<string, unknown>>(raw.quickCards)
    .map((c, idx) => ({
      title: asStr(c.title),
      subtitle: asStr(c.subtitle || c.description),
      href: asStr(c.href || c.url || '#overview'),
      icon: asHeroIcon(c.icon, iconFallback[idx % iconFallback.length]),
    }))
    .filter((c) => c.title || c.subtitle);

  return {
    layoutStyle: 'medkit_hero_showcase',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_MEDKIT_HERO_DATA.title,
    description:
      asStr(raw.description) || asStr(subheading) || DEFAULT_MEDKIT_HERO_DATA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_MEDKIT_HERO_DATA.backgroundImageUrl,
    quickCards:
      rawCards.length > 0
        ? rawCards
        : DEFAULT_MEDKIT_HERO_DATA.quickCards.map((c) => ({ ...c })),
  };
}

export function serializeMedkitHeroContent(
  existing: Record<string, unknown>,
  data: MedicalKitHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'medkit_hero_showcase',
    heroStyle: 'medkit_hero_showcase',
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    quickCards: data.quickCards,
  };
}

// ============================================================================
// 2. BAND 0 — MEDICAL DISCLAIMER & KIT ARCHITECTURE (#overview)
// ============================================================================

export interface MedicalKitOverviewPillar {
  title: string;
  description: string;
}

export interface MedicalKitOverviewData {
  layoutStyle: 'medkit_overview_disclaimer';
  heading: string;
  lead: string;
  disclaimerTitle: string;
  disclaimerBody: string;
  pillars: MedicalKitOverviewPillar[];
}

export const DEFAULT_MEDKIT_OVERVIEW_DATA: MedicalKitOverviewData = {
  layoutStyle: 'medkit_overview_disclaimer',
  heading: 'How to Prepare Your Personal Trekking Medical Kit',
  lead: 'Combine your personal daypack medicines with our guide-carried group first aid kit and pre-trek consultation with your physician.',
  disclaimerTitle: 'Important Medical Disclaimer',
  disclaimerBody:
    'This guide is intended for educational purposes only and does not substitute for personalized medical advice from a licensed physician. Always consult your doctor or a specialized travel medicine clinic prior to departure to review your prescription medicines, contraindications, and known allergies.',
  pillars: [
    {
      title: 'Physician Consultation',
      description:
        'Review sulfa allergies before taking Diamox and request any prescription antibiotics (Ciprofloxacin or Azithromycin) from your home doctor.',
    },
    {
      title: 'Local Pharmacy Top-Up',
      description:
        'Generic Acetazolamide (Diamox 250mg), ORS sachets, ibuprofen, and blister patches are widely available over the counter in Thamel.',
    },
    {
      title: 'Personal Daypack Pouch',
      description:
        'Keep water purification, blister tape, pain relief, and stomach remedies in your daypack for immediate access during walking hours.',
    },
    {
      title: 'Guide Medical Equipment',
      description:
        'Every Namaste Hiking Trek lead guide carries a wilderness first aid kit, digital pulse oximeter, emergency altitude drugs, and satellite comms.',
    },
  ],
};

export function normalizeMedkitOverviewData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): MedicalKitOverviewData {
  const raw = asObj(contentJson);
  const rawPillars = asArr<Record<string, unknown>>(raw.pillars || raw.items)
    .map((p) => ({
      title: asStr(p.title),
      description: asStr(p.description),
    }))
    .filter((p) => p.title || p.description);

  // Gracefully separate a legacy imported "Important Medical Disclaimer" card if present in raw.items
  let disclaimerTitle = asStr(raw.disclaimerTitle);
  let disclaimerBody = asStr(raw.disclaimerBody);
  const filteredPillars = rawPillars.filter((p) => {
    if (!disclaimerTitle && /medical disclaimer/i.test(p.title)) {
      disclaimerTitle = p.title;
      disclaimerBody = p.description;
      return false;
    }
    return true;
  });

  return {
    layoutStyle: 'medkit_overview_disclaimer',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_MEDKIT_OVERVIEW_DATA.heading,
    lead: asStr(raw.lead) || asStr(subheading) || DEFAULT_MEDKIT_OVERVIEW_DATA.lead,
    disclaimerTitle: disclaimerTitle || DEFAULT_MEDKIT_OVERVIEW_DATA.disclaimerTitle,
    disclaimerBody: disclaimerBody || DEFAULT_MEDKIT_OVERVIEW_DATA.disclaimerBody,
    pillars:
      filteredPillars.length > 0
        ? filteredPillars
        : DEFAULT_MEDKIT_OVERVIEW_DATA.pillars.map((p) => ({ ...p })),
  };
}

export function serializeMedkitOverviewContent(
  existing: Record<string, unknown>,
  data: MedicalKitOverviewData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'medkit_overview_disclaimer',
    heading: data.heading,
    lead: data.lead,
    disclaimerTitle: data.disclaimerTitle,
    disclaimerBody: data.disclaimerBody,
    pillars: data.pillars,
    items: data.pillars.map((p) => ({
      title: p.title,
      description: p.description,
    })),
  };
}

// ============================================================================
// 3. BAND 1 — HIGH-ALTITUDE MEDICATIONS & DIAMOX (#altitude-meds)
// ============================================================================

export interface MedicalKitDetailTile {
  title: string;
  text: string;
  fullSpan: boolean;
}

export interface MedicalKitEmergencyDrug {
  name: string;
  description: string;
}

export interface MedicalKitAltitudeMedsData {
  layoutStyle: 'medkit_altitude_meds';
  heading: string;
  lead: string;
  primaryDrugTitle: string;
  detailTiles: MedicalKitDetailTile[];
  allergyAlertLabel: string;
  allergyAlertText: string;
  emergencyPanelTitle: string;
  emergencyDrugs: MedicalKitEmergencyDrug[];
  guideFooterNote: string;
}

export const DEFAULT_MEDKIT_ALTITUDE_DATA: MedicalKitAltitudeMedsData = {
  layoutStyle: 'medkit_altitude_meds',
  heading: '1. High-Altitude Medications & Diamox',
  lead: 'Proper acclimatization is the primary cure for altitude, but pharmacological aids are invaluable in high-altitude environments.',
  primaryDrugTitle: 'Acetazolamide (Diamox)',
  detailTiles: [
    {
      title: 'How It Works',
      text: "Diamox is a carbonic anhydrase inhibitor that acidifies the blood, stimulating your brain's respiratory center to breathe deeper and faster—especially while sleeping at high elevations. It speeds up natural acclimatization by 24–48 hours.",
      fullSpan: false,
    },
    {
      title: 'Standard Preventive Dosage',
      text: '125mg to 250mg taken orally twice daily (morning and evening), beginning 24 hours before ascending past 2,800m–3,000m (e.g., starting in Namche Bazaar or Manang).',
      fullSpan: false,
    },
    {
      title: 'Common Side Effects',
      text: 'Harmless tingling sensation in fingers, toes, and lips (paresthesia), increased urination frequency, and altered taste for carbonated drinks (beer and soda taste flat).',
      fullSpan: true,
    },
  ],
  allergyAlertLabel: 'Sulfa Allergy Warning:',
  allergyAlertText:
    'Diamox is a sulfonamide derivative. Trekkers with confirmed sulfa drug allergies should never take Diamox without express consultation with their allergist.',
  emergencyPanelTitle: 'Emergency Altitude Drugs',
  emergencyDrugs: [
    {
      name: 'Dexamethasone (4mg)',
      description:
        'Powerful steroid used strictly as emergency treatment for HACE (High Altitude Cerebral Edema) to reduce brain swelling while descending.',
    },
    {
      name: 'Nifedipine',
      description:
        'Calcium channel blocker used as an emergency vasodilator for HAPE (High Altitude Pulmonary Edema).',
    },
  ],
  guideFooterNote:
    'Our lead guides also monitor daily oxygen saturation with a digital pulse oximeter and carry satellite communication devices for emergency evacuations.',
};

export function normalizeMedkitAltitudeData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): MedicalKitAltitudeMedsData {
  const raw = asObj(contentJson);
  const rawTiles = asArr<Record<string, unknown>>(raw.detailTiles)
    .map((t, idx) => ({
      title: asStr(t.title),
      text: asStr(t.text || t.description),
      fullSpan: asBool(t.fullSpan, idx === 2),
    }))
    .filter((t) => t.title || t.text);

  const rawEmergency = asArr<Record<string, unknown>>(raw.emergencyDrugs)
    .map((d) => ({
      name: asStr(d.name || d.title),
      description: asStr(d.description),
    }))
    .filter((d) => d.name || d.description);

  return {
    layoutStyle: 'medkit_altitude_meds',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_MEDKIT_ALTITUDE_DATA.heading,
    lead: asStr(raw.lead) || asStr(subheading) || DEFAULT_MEDKIT_ALTITUDE_DATA.lead,
    primaryDrugTitle:
      asStr(raw.primaryDrugTitle) || DEFAULT_MEDKIT_ALTITUDE_DATA.primaryDrugTitle,
    detailTiles:
      rawTiles.length > 0
        ? rawTiles
        : DEFAULT_MEDKIT_ALTITUDE_DATA.detailTiles.map((t) => ({ ...t })),
    allergyAlertLabel:
      asStr(raw.allergyAlertLabel) || DEFAULT_MEDKIT_ALTITUDE_DATA.allergyAlertLabel,
    allergyAlertText:
      asStr(raw.allergyAlertText) || DEFAULT_MEDKIT_ALTITUDE_DATA.allergyAlertText,
    emergencyPanelTitle:
      asStr(raw.emergencyPanelTitle) || DEFAULT_MEDKIT_ALTITUDE_DATA.emergencyPanelTitle,
    emergencyDrugs:
      rawEmergency.length > 0
        ? rawEmergency
        : DEFAULT_MEDKIT_ALTITUDE_DATA.emergencyDrugs.map((d) => ({ ...d })),
    guideFooterNote:
      asStr(raw.guideFooterNote) || DEFAULT_MEDKIT_ALTITUDE_DATA.guideFooterNote,
  };
}

export function serializeMedkitAltitudeContent(
  existing: Record<string, unknown>,
  data: MedicalKitAltitudeMedsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'medkit_altitude_meds',
    heading: data.heading,
    lead: data.lead,
    primaryDrugTitle: data.primaryDrugTitle,
    detailTiles: data.detailTiles,
    allergyAlertLabel: data.allergyAlertLabel,
    allergyAlertText: data.allergyAlertText,
    emergencyPanelTitle: data.emergencyPanelTitle,
    emergencyDrugs: data.emergencyDrugs,
    guideFooterNote: data.guideFooterNote,
    items: [
      {
        badge: 'Primary Preventive',
        title: data.primaryDrugTitle,
        description: data.detailTiles.map((t) => `${t.title}: ${t.text}`).join(' | '),
      },
      ...data.emergencyDrugs.map((d) => ({
        badge: 'Guide Emergency',
        title: d.name,
        description: d.description,
      })),
    ],
  };
}

// ============================================================================
// 4–7. BANDS 2–5 — MEDICATION & KIT ITEM GRIDS (#pain-relief, #stomach, #blisters, #water)
// ============================================================================

export interface MedicalKitItemCard {
  title: string;
  pillText: string;
  pillTone: MedicalKitPillTone;
  description: string;
  noteLabel: string;
  noteText: string;
  noteIcon: MedicalKitNoteIconKey;
}

export interface MedicalKitCategoryGridData {
  layoutStyle: MedicalKitGridSectionKind;
  anchorId: string;
  bandTheme: MedicalKitBandTheme;
  gridVariant: 'grid-2' | 'grid-4';
  heading: string;
  lead: string;
  cards: MedicalKitItemCard[];
}

export const DEFAULT_MEDKIT_CATEGORY_GRIDS: Record<
  MedicalKitGridSectionKind,
  MedicalKitCategoryGridData
> = {
  medkit_pain_relief: {
    layoutStyle: 'medkit_pain_relief',
    anchorId: 'pain-relief',
    bandTheme: 'white',
    gridVariant: 'grid-2',
    heading: '2. Pain Relief & Anti-Inflammatories',
    lead: 'Muscle soreness and mild tension headaches are common during strenuous ascents. Pack both an anti-inflammatory and a stomach-gentle analgesic.',
    cards: [
      {
        title: 'Ibuprofen',
        pillText: '200mg / 400mg',
        pillTone: 'emerald',
        description:
          'Excellent anti-inflammatory for altitude-induced headaches, knee strain, and joint inflammation during long ascent and descent days.',
        noteLabel: 'Administration:',
        noteText: 'Always take with food to protect your stomach lining.',
        noteIcon: 'info',
      },
      {
        title: 'Paracetamol / Acetaminophen',
        pillText: '500mg',
        pillTone: 'blue',
        description:
          'Gentle on the stomach for reducing fever, mild headaches, and general body aches after full trekking days.',
        noteLabel: 'Key Advantage:',
        noteText: 'Suitable option when your stomach is sensitive or between meals.',
        noteIcon: 'check',
      },
    ],
  },
  medkit_stomach_care: {
    layoutStyle: 'medkit_stomach_care',
    anchorId: 'stomach',
    bandTheme: 'soft',
    gridVariant: 'grid-4',
    heading: '3. Gastrointestinal Health & Stomach Remedies',
    lead: 'Changes in diet, spices, and high altitude affect gut motility. Carry a dedicated stomach pouch in your daypack:',
    cards: [
      {
        title: 'Oral Rehydration Salts (ORS / Electral Sachets)',
        pillText: '',
        pillTone: 'emerald',
        description:
          'Crucial for restoring electrolytes lost to sweat and diarrhea. Mix 1 sachet into 1 liter of drinking water every afternoon.',
        noteLabel: '',
        noteText: '',
        noteIcon: 'info',
      },
      {
        title: 'Loperamide (Imodium)',
        pillText: '',
        pillTone: 'amber',
        description:
          "Anti-motility medication for symptomatic relief of sudden traveler's diarrhea during active walking hours.",
        noteLabel: '',
        noteText: '',
        noteIcon: 'info',
      },
      {
        title: 'Prescription Antibiotic (Ciprofloxacin or Azithromycin)',
        pillText: '',
        pillTone: 'blue',
        description:
          'Ask your physician for a single emergency 3-day course for severe bacterial gastroenteritis accompanied by high fever.',
        noteLabel: '',
        noteText: '',
        noteIcon: 'info',
      },
      {
        title: 'Antacids (Tums / Omeprazole)',
        pillText: '',
        pillTone: 'slate',
        description:
          'Helps settle acid reflux, heartburn, and stomach upset from unfamiliar spices or elevation changes.',
        noteLabel: '',
        noteText: '',
        noteIcon: 'info',
      },
    ],
  },
  medkit_blister_care: {
    layoutStyle: 'medkit_blister_care',
    anchorId: 'blisters',
    bandTheme: 'white',
    gridVariant: 'grid-4',
    heading: '4. Blister Prevention & Wound Care',
    lead: 'Blisters are the #1 trek-disrupting condition. Treat hotspots immediately before a blister bubbles up!',
    cards: [
      {
        title: 'Compeed Hydrocolloid Plasters',
        pillText: '',
        pillTone: 'emerald',
        description:
          'Acts as an artificial skin barrier. Stays on for multiple days even in wet boots.',
        noteLabel: '',
        noteText: '',
        noteIcon: 'info',
      },
      {
        title: 'Zinc Oxide Strapping Tape / Moleskin',
        pillText: '',
        pillTone: 'blue',
        description:
          'Apply directly over friction hot spots on heels or toes before putting your boots on in the morning.',
        noteLabel: '',
        noteText: '',
        noteIcon: 'info',
      },
      {
        title: 'Antiseptic Betadine / Iodine Ointment',
        pillText: '',
        pillTone: 'amber',
        description:
          'Prevents superficial cuts and popped blisters from developing bacterial infections in cold trail dust.',
        noteLabel: '',
        noteText: '',
        noteIcon: 'info',
      },
      {
        title: 'Elastic Crepe Bandage',
        pillText: '',
        pillTone: 'slate',
        description:
          'For wrapping sprained ankles or stabilizing weak knees during long mountain descents.',
        noteLabel: '',
        noteText: '',
        noteIcon: 'info',
      },
    ],
  },
  medkit_water_sanitation: {
    layoutStyle: 'medkit_water_sanitation',
    anchorId: 'water',
    bandTheme: 'soft',
    gridVariant: 'grid-2',
    heading: '5. Water Sanitation & Purification',
    lead: 'Never drink untreated tap or stream water. Protect yourself against giardia, cryptosporidium, and waterborne bacteria:',
    cards: [
      {
        title: 'Chlorine Dioxide Tablets (Aquatabs / Micropur)',
        pillText: '',
        pillTone: 'emerald',
        description:
          'The gold standard for chemical disinfection. Neutralizes all viruses, bacteria, and hard cysts with virtually zero chemical aftertaste.',
        noteLabel: 'Wait Time:',
        noteText: 'Allow 30 minutes after dropping tablet before drinking.',
        noteIcon: 'clock',
      },
      {
        title: 'UV Sterilizer (SteriPen) or Squeeze Filter (Sawyer / Katadyn)',
        pillText: '',
        pillTone: 'blue',
        description:
          'Provides instant drinking water from clean taps in teahouses without waiting for chemical contact time.',
        noteLabel: 'Freeze Tip:',
        noteText:
          'Freezing high-altitude nights can damage hollow-fiber filter membranes—sleep with your filter inside your sleeping bag.',
        noteIcon: 'info',
      },
    ],
  },
};

export const MEDKIT_GRID_SECTION_META: Record<
  MedicalKitGridSectionKind,
  { sectionNumber: number; studioTitle: string; studioDesc: string }
> = {
  medkit_pain_relief: {
    sectionNumber: 4,
    studioTitle: 'Section 4 · Pain Relief & Anti-Inflammatories Studio',
    studioDesc:
      'Mirrors #pain-relief (.medkit-band-white) on recommended-medical-kit.html — 2-column analgesic cards with dosage pills (emerald/blue) and stomach/administration guidance notes.',
  },
  medkit_stomach_care: {
    sectionNumber: 5,
    studioTitle: 'Section 5 · Gastrointestinal Health & Stomach Remedies Studio',
    studioDesc:
      'Mirrors #stomach (.medkit-band-soft) on recommended-medical-kit.html — 2×2 4-card daypack gut-health grid covering ORS sachets, Loperamide, Rx antibiotics, and antacids.',
  },
  medkit_blister_care: {
    sectionNumber: 6,
    studioTitle: 'Section 6 · Blister Prevention & Wound Care Studio',
    studioDesc:
      'Mirrors #blisters (.medkit-band-white) on recommended-medical-kit.html — 2×2 4-card foot & trail wound grid covering Compeed plasters, zinc oxide tape, Betadine, and crepe wrap.',
  },
  medkit_water_sanitation: {
    sectionNumber: 7,
    studioTitle: 'Section 7 · Water Sanitation & Purification Studio',
    studioDesc:
      'Mirrors #water (.medkit-band-soft) on recommended-medical-kit.html — 2-column purification method cards with wait-time and freezing-altitude care notes.',
  },
};

export function normalizeMedkitCategoryGridData(
  kind: MedicalKitGridSectionKind,
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): MedicalKitCategoryGridData {
  const fallback = DEFAULT_MEDKIT_CATEGORY_GRIDS[kind];
  const raw = asObj(contentJson);

  const sourceList = Array.isArray(raw.cards)
    ? asArr<Record<string, unknown>>(raw.cards)
    : Array.isArray(raw.items)
      ? asArr<Record<string, unknown>>(raw.items)
      : [];

  const cards = sourceList
    .map((c, idx) => {
      const fbCard = fallback.cards[idx];
      return {
        title: asStr(c.title),
        pillText: asStr(c.pillText ?? c.badge ?? ''),
        pillTone: asPillTone(c.pillTone, fbCard?.pillTone || 'emerald'),
        description: asStr(c.description),
        noteLabel: asStr(c.noteLabel ?? (fbCard && !raw.cards ? fbCard.noteLabel : '')),
        noteText: asStr(c.noteText ?? (fbCard && !raw.cards ? fbCard.noteText : '')),
        noteIcon: asNoteIcon(c.noteIcon, fbCard?.noteIcon || 'info'),
      };
    })
    .filter((c) => c.title || c.description);

  const gridVariant =
    raw.gridVariant === 'grid-2' || raw.gridVariant === 'grid-4'
      ? raw.gridVariant
      : fallback.gridVariant;

  return {
    layoutStyle: kind,
    anchorId: asStr(raw.anchorId) || fallback.anchorId,
    bandTheme: asBandTheme(raw.bandTheme, fallback.bandTheme),
    gridVariant,
    heading: asStr(raw.heading) || asStr(heading) || fallback.heading,
    lead: asStr(raw.lead) || asStr(subheading) || fallback.lead,
    cards: cards.length > 0 ? cards : fallback.cards.map((c) => ({ ...c })),
  };
}

export function serializeMedkitCategoryGridContent(
  existing: Record<string, unknown>,
  data: MedicalKitCategoryGridData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: data.layoutStyle,
    anchorId: data.anchorId,
    bandTheme: data.bandTheme,
    gridVariant: data.gridVariant,
    heading: data.heading,
    lead: data.lead,
    cards: data.cards,
    items: data.cards.map((c) => ({
      badge: c.pillText,
      title: c.title,
      description: c.noteText
        ? `${c.description}${c.noteLabel ? ` (${c.noteLabel} ${c.noteText})` : ` (${c.noteText})`}`
        : c.description,
    })),
  };
}

// ============================================================================
// 8. BAND 6 — HEALTH & MEDICAL FAQS + SUPPORT CTA (#faqs)
// ============================================================================

export interface MedicalKitFaqItem {
  question: string;
  answer: string;
}

export interface MedicalKitSupportCta {
  visible: boolean;
  title: string;
  description: string;
  whatsappLabel: string;
  whatsappUrl: string;
  inquiryLabel: string;
  inquiryActionType: 'modal' | 'link';
  inquiryUrl: string;
}

export interface MedicalKitFaqCtaData {
  layoutStyle: 'medkit_faq_cta';
  heading: string;
  lead: string;
  items: MedicalKitFaqItem[];
  cta: MedicalKitSupportCta;
}

export const DEFAULT_MEDKIT_FAQ_CTA_DATA: MedicalKitFaqCtaData = {
  layoutStyle: 'medkit_faq_cta',
  heading: 'Health & Medical FAQs',
  lead: 'Common questions about buying medicines in Kathmandu, Diamox safety, and what your guide carries.',
  items: [
    {
      question: 'Can I buy Diamox and basic medicines over the counter in Kathmandu?',
      answer:
        'Yes. Pharmacies in Thamel, Kathmandu carry generic Acetazolamide (Diamox 250mg) as well as rehydration salts, ibuprofen, and blister patches over the counter at very economical prices (approx. NPR 200–300 per strip of 10 tablets). However, specialized prescription antibiotics should preferably be sourced from your home doctor.',
    },
    {
      question: 'Does Diamox mask altitude sickness symptoms?',
      answer:
        'No! This is a widespread myth. Diamox does not act as a painkiller or mask symptoms. It actively accelerates your physiological acclimatization. If you ascend too fast and experience AMS, symptoms will break right through Diamox, serving as a clear warning to halt ascent.',
    },
    {
      question: 'What medical equipment does my Namaste Hiking Trek guide carry?',
      answer:
        'Every lead guide carries a comprehensive group wilderness first aid kit, digital pulse oximeter for daily SpO2 tracking, emergency medical trauma dressings, sterile burn care, splints, and satellite communication devices to coordinate emergency evacuations.',
    },
  ],
  cta: {
    visible: true,
    title: 'Questions about high-altitude preparation?',
    description:
      'Ask our Kathmandu operations team about trek acclimatization schedules, guide medical kits, or pre-trek pharmacy stops in Thamel.',
    whatsappLabel: 'Chat on WhatsApp',
    whatsappUrl: 'https://wa.me/9779849009919',
    inquiryLabel: 'Send Inquiry',
    inquiryActionType: 'modal',
    inquiryUrl: '/contact',
  },
};

export function normalizeMedkitFaqCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): MedicalKitFaqCtaData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items)
    .map((it) => ({
      question: asStr(it.question),
      answer: asStr(it.answer),
    }))
    .filter((it) => it.question || it.answer);

  const rawCta = asObj(raw.cta);
  const defaultCta = DEFAULT_MEDKIT_FAQ_CTA_DATA.cta;

  return {
    layoutStyle: 'medkit_faq_cta',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_MEDKIT_FAQ_CTA_DATA.heading,
    lead: asStr(raw.lead) || asStr(subheading) || DEFAULT_MEDKIT_FAQ_CTA_DATA.lead,
    items:
      rawItems.length > 0
        ? rawItems
        : DEFAULT_MEDKIT_FAQ_CTA_DATA.items.map((it) => ({ ...it })),
    cta: {
      visible: asBool(rawCta.visible, defaultCta.visible),
      title: asStr(rawCta.title) || defaultCta.title,
      description: asStr(rawCta.description) || defaultCta.description,
      whatsappLabel: asStr(rawCta.whatsappLabel) || defaultCta.whatsappLabel,
      whatsappUrl: asStr(rawCta.whatsappUrl) || defaultCta.whatsappUrl,
      inquiryLabel: asStr(rawCta.inquiryLabel) || defaultCta.inquiryLabel,
      inquiryActionType: rawCta.inquiryActionType === 'link' ? 'link' : 'modal',
      inquiryUrl: asStr(rawCta.inquiryUrl) || defaultCta.inquiryUrl,
    },
  };
}

export function serializeMedkitFaqCtaContent(
  existing: Record<string, unknown>,
  data: MedicalKitFaqCtaData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'medkit_faq_cta',
    heading: data.heading,
    lead: data.lead,
    items: data.items,
    cta: data.cta,
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER (All 8 Sections)
// ============================================================================

export function buildMedicalKitStarterSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_MEDKIT_HERO_DATA.title,
      subheading: DEFAULT_MEDKIT_HERO_DATA.description,
      contentJson: serializeMedkitHeroContent({}, DEFAULT_MEDKIT_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'overview',
      blockType: 'feature_grid',
      heading: DEFAULT_MEDKIT_OVERVIEW_DATA.heading,
      subheading: DEFAULT_MEDKIT_OVERVIEW_DATA.lead,
      contentJson: serializeMedkitOverviewContent({}, DEFAULT_MEDKIT_OVERVIEW_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'altitude-meds',
      blockType: 'feature_grid',
      heading: DEFAULT_MEDKIT_ALTITUDE_DATA.heading,
      subheading: DEFAULT_MEDKIT_ALTITUDE_DATA.lead,
      contentJson: serializeMedkitAltitudeContent({}, DEFAULT_MEDKIT_ALTITUDE_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'pain-relief',
      blockType: 'feature_grid',
      heading: DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_pain_relief.heading,
      subheading: DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_pain_relief.lead,
      contentJson: serializeMedkitCategoryGridContent(
        {},
        DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_pain_relief
      ),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'stomach',
      blockType: 'feature_grid',
      heading: DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_stomach_care.heading,
      subheading: DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_stomach_care.lead,
      contentJson: serializeMedkitCategoryGridContent(
        {},
        DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_stomach_care
      ),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'blisters',
      blockType: 'feature_grid',
      heading: DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_blister_care.heading,
      subheading: DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_blister_care.lead,
      contentJson: serializeMedkitCategoryGridContent(
        {},
        DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_blister_care
      ),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'water',
      blockType: 'feature_grid',
      heading: DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_water_sanitation.heading,
      subheading: DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_water_sanitation.lead,
      contentJson: serializeMedkitCategoryGridContent(
        {},
        DEFAULT_MEDKIT_CATEGORY_GRIDS.medkit_water_sanitation
      ),
      sortOrder: 6,
      isVisible: true,
    },
    {
      sectionKey: 'faqs',
      blockType: 'faq_list',
      heading: DEFAULT_MEDKIT_FAQ_CTA_DATA.heading,
      subheading: DEFAULT_MEDKIT_FAQ_CTA_DATA.lead,
      contentJson: serializeMedkitFaqCtaContent({}, DEFAULT_MEDKIT_FAQ_CTA_DATA),
      sortOrder: 7,
      isVisible: true,
    },
  ];
}
