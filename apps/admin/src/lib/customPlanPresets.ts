/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 4 sections of the Namaste Hiking Trek Custom Trip Planner page (/custom-plan / custom-plan.html).
 */

export type CustomPlanSectionKind =
  | 'custom_plan_hero'
  | 'custom_plan_form'
  | 'custom_plan_destinations'
  | 'custom_plan_journey_guide';

export const CUSTOM_PLAN_SECTION_LABELS: Record<CustomPlanSectionKind, string> = {
  custom_plan_hero: 'Custom Plan Hero',
  custom_plan_form: 'Trip Inquiry Form',
  custom_plan_destinations: 'Destination Picker Catalog',
  custom_plan_journey_guide: 'Journey Guide Card',
};

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveCustomPlanPreviewUrl(src: string): string {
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

function asNum(val: unknown, fallback: number): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function asArr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 4 dedicated Custom Plan Studio editors (used by WebsitePageStudio
 * and PageSectionBuilder).
 */
export function resolveCustomPlanSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): CustomPlanSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in CUSTOM_PLAN_SECTION_LABELS) {
    return explicitStyle as CustomPlanSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'custom-plan' && slug !== 'custom_plan') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (
    sec.blockType === 'hero_banner' ||
    key === 'hero' ||
    key.includes('hero') ||
    /plan your himalayan adventure/i.test(h)
  ) {
    return 'custom_plan_hero';
  }
  if (
    sec.blockType === 'contact_info' ||
    key === 'inquiry-form' ||
    key === 'inquiry_form' ||
    key === 'custom-trip-form' ||
    /inquiry form|trip details/i.test(h)
  ) {
    return 'custom_plan_form';
  }
  if (
    sec.blockType === 'feature_grid' ||
    key === 'destination-catalog' ||
    key === 'destination_catalog' ||
    key === 'destinations' ||
    /destination|trip picker|package catalog/i.test(h)
  ) {
    return 'custom_plan_destinations';
  }
  if (
    sec.blockType === 'timeline_steps' ||
    key === 'journey-guide' ||
    key === 'journey_guide' ||
    /plan your journey|how planning works/i.test(h)
  ) {
    return 'custom_plan_journey_guide';
  }

  return null;
}

// ============================================================================
// 1. CUSTOM PLAN HERO (section.inquiry-hero-stage > header.inquiry-heading-wrap)
// ============================================================================

export interface CustomPlanHeroData {
  layoutStyle: 'custom_plan_hero';
  title: string;
  subtitle: string;
  backgroundImageUrl: string;
  showMistOverlay: boolean;
  showBrandDivider: boolean;
  dividerLogoUrl: string;
  dividerLogoAlt: string;
  stageBackgroundColor: string;
}

export const DEFAULT_CUSTOM_PLAN_HERO_DATA: CustomPlanHeroData = {
  layoutStyle: 'custom_plan_hero',
  title: 'Plan Your Himalayan Adventure',
  subtitle: 'Tell us a little about your trip. Our team will help you plan the right journey.',
  backgroundImageUrl: 'images/hero-himalayas.jpg',
  showMistOverlay: true,
  showBrandDivider: true,
  dividerLogoUrl: 'images/favicon-96x96.png',
  dividerLogoAlt: 'Namaste Hiking Trek emblem',
  stageBackgroundColor: '#F4F8FC',
};

export function normalizeCustomPlanHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CustomPlanHeroData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'custom_plan_hero',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_CUSTOM_PLAN_HERO_DATA.title,
    subtitle: asStr(raw.subtitle) || asStr(subheading) || DEFAULT_CUSTOM_PLAN_HERO_DATA.subtitle,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_CUSTOM_PLAN_HERO_DATA.backgroundImageUrl,
    showMistOverlay: asBool(raw.showMistOverlay, true),
    showBrandDivider: asBool(raw.showBrandDivider, true),
    dividerLogoUrl: asStr(raw.dividerLogoUrl) || DEFAULT_CUSTOM_PLAN_HERO_DATA.dividerLogoUrl,
    dividerLogoAlt: asStr(raw.dividerLogoAlt) || DEFAULT_CUSTOM_PLAN_HERO_DATA.dividerLogoAlt,
    stageBackgroundColor:
      asStr(raw.stageBackgroundColor) || DEFAULT_CUSTOM_PLAN_HERO_DATA.stageBackgroundColor,
  };
}

export function serializeCustomPlanHeroContent(
  existing: Record<string, unknown>,
  data: CustomPlanHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'custom_plan_hero',
    heroStyle: 'custom_plan_hero',
    title: data.title,
    subtitle: data.subtitle,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    showMistOverlay: data.showMistOverlay,
    showBrandDivider: data.showBrandDivider,
    dividerLogoUrl: data.dividerLogoUrl,
    dividerLogoAlt: data.dividerLogoAlt,
    stageBackgroundColor: data.stageBackgroundColor,
  };
}

// ============================================================================
// 2. CUSTOM TRIP INQUIRY FORM CARD (.inquiry-form-card / #custom-trip-form)
// ============================================================================

export interface CustomPlanPickerOption {
  value: string;
  label: string;
  tag: string;
}

export interface CustomPlanFormData {
  layoutStyle: 'custom_plan_form';
  sectionHeading: string;
  sectionSubheading: string;
  // Row 1-2: Personal & Contact Fields
  fullNameLabel: string;
  fullNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  defaultDialCode: string;
  defaultCountryIso: string;
  defaultCountryName: string;
  countryLabel: string;
  countryPlaceholder: string;
  countrySearchPlaceholder: string;
  // Row 3: Destination Trigger
  destinationLabel: string;
  destinationPlaceholder: string;
  destinationSearchPlaceholder: string;
  // Row 4-5: Date, Travelers, Duration, Budget
  startDateLabel: string;
  startDatePlaceholder: string;
  calendarYearsAhead: number;
  travelersLabel: string;
  travelersPlaceholder: string;
  travelerOptions: CustomPlanPickerOption[];
  enableExactTravelerStepper: boolean;
  exactStepperLabel: string;
  exactStepperDefault: number;
  durationLabel: string;
  durationPlaceholder: string;
  durationOptions: CustomPlanPickerOption[];
  budgetLabel: string;
  budgetPlaceholder: string;
  budgetOptions: CustomPlanPickerOption[];
  // Row 6: Message, Submit, Privacy
  messageLabel: string;
  messagePlaceholder: string;
  messageRows: number;
  submitButtonLabel: string;
  privacyNote: string;
  // Contact / delivery metadata (keeps compatibility with contact_info block)
  email: string;
  whatsapp: string;
}

export const DEFAULT_TRAVELER_OPTIONS: CustomPlanPickerOption[] = [
  { value: '1 Traveler (Solo)', label: '1 Traveler (Solo)', tag: 'Solo' },
  { value: '2 Travelers', label: '2 Travelers', tag: 'Pair / Couple' },
  { value: '3-4 Travelers', label: '3 – 4 Travelers', tag: 'Small Group' },
  { value: '5-8 Travelers', label: '5 – 8 Travelers', tag: 'Group Discount' },
  { value: '9-12 Travelers', label: '9 – 12 Travelers', tag: 'Large Group' },
  { value: '13+ Travelers', label: '13+ Travelers (Custom Group)', tag: 'Expedition' },
];

export const DEFAULT_DURATION_OPTIONS: CustomPlanPickerOption[] = [
  { value: '1-5 Days', label: '1 – 5 Days (Short Trek / Tour)', tag: 'Short' },
  { value: '6-9 Days', label: '6 – 9 Days (1 Week Trek)', tag: '1 Week' },
  { value: '10-14 Days', label: '10 – 14 Days (Classic 2-Week Trek)', tag: 'Classic' },
  { value: '15-20 Days', label: '15 – 20 Days (High Pass / Expedition)', tag: 'Extended' },
  { value: '21+ Days', label: '21+ Days (Remote Wilderness)', tag: 'Expedition' },
  { value: 'Flexible', label: 'Flexible Duration', tag: 'Open' },
];

export const DEFAULT_BUDGET_OPTIONS: CustomPlanPickerOption[] = [
  { value: 'Under $600 USD', label: 'Under $600 USD', tag: 'Short / Budget' },
  { value: '$600 - $1,000 USD', label: '$600 – $1,000 USD', tag: 'Standard' },
  { value: '$1,000 - $1,600 USD', label: '$1,000 – $1,600 USD', tag: 'Popular' },
  { value: '$1,600 - $2,500 USD', label: '$1,600 – $2,500 USD', tag: 'Comfort / Peak' },
  { value: '$2,500+ USD (Luxury / Heli)', label: '$2,500+ USD (Luxury / Helicopter)', tag: 'Luxury' },
  { value: 'Flexible / Need Quote', label: 'Flexible / Need Quote', tag: 'Custom' },
];

export const DEFAULT_CUSTOM_PLAN_FORM_DATA: CustomPlanFormData = {
  layoutStyle: 'custom_plan_form',
  sectionHeading: 'Custom Trip Inquiry Form',
  sectionSubheading: 'Left workspace card capturing traveler details, destination, dates, group size, duration, and budget.',
  fullNameLabel: 'Full Name',
  fullNamePlaceholder: 'Enter your full name',
  emailLabel: 'Email Address',
  emailPlaceholder: 'Enter your email address',
  phoneLabel: 'WhatsApp / Phone Number',
  phonePlaceholder: 'Enter phone number',
  defaultDialCode: '+977',
  defaultCountryIso: 'NP',
  defaultCountryName: 'Nepal',
  countryLabel: 'Country',
  countryPlaceholder: 'Select your country',
  countrySearchPlaceholder: 'Search country...',
  destinationLabel: 'Destination / Trip',
  destinationPlaceholder: 'Select your destination',
  destinationSearchPlaceholder: 'Search all treks, peak climbs & tours...',
  startDateLabel: 'Preferred Start Date',
  startDatePlaceholder: 'Select date',
  calendarYearsAhead: 3,
  travelersLabel: 'Number of Travelers',
  travelersPlaceholder: 'Select number',
  travelerOptions: DEFAULT_TRAVELER_OPTIONS.map((o) => ({ ...o })),
  enableExactTravelerStepper: true,
  exactStepperLabel: 'Exact size',
  exactStepperDefault: 2,
  durationLabel: 'Trip Duration',
  durationPlaceholder: 'Select duration',
  durationOptions: DEFAULT_DURATION_OPTIONS.map((o) => ({ ...o })),
  budgetLabel: 'Budget per Person',
  budgetPlaceholder: 'Select budget range',
  budgetOptions: DEFAULT_BUDGET_OPTIONS.map((o) => ({ ...o })),
  messageLabel: 'Message / Special Requirements',
  messagePlaceholder: 'Tell us more about your trip...',
  messageRows: 3,
  submitButtonLabel: 'SEND MY INQUIRY',
  privacyNote: 'Your details are only used to respond to your inquiry.',
  email: 'info@namastehikingtrek.com',
  whatsapp: '+977 984-9009919',
};

function normalizePickerList(
  rawList: unknown,
  fallback: CustomPlanPickerOption[]
): CustomPlanPickerOption[] {
  const parsed = asArr<Record<string, unknown>>(rawList)
    .map((item) => ({
      value: asStr(item.value) || asStr(item.label),
      label: asStr(item.label) || asStr(item.value),
      tag: asStr(item.tag),
    }))
    .filter((item) => item.label || item.value);
  return parsed.length > 0 ? parsed : fallback.map((o) => ({ ...o }));
}

export function normalizeCustomPlanFormData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CustomPlanFormData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'custom_plan_form',
    sectionHeading:
      asStr(raw.sectionHeading) || asStr(heading) || DEFAULT_CUSTOM_PLAN_FORM_DATA.sectionHeading,
    sectionSubheading:
      asStr(raw.sectionSubheading) ||
      asStr(subheading) ||
      DEFAULT_CUSTOM_PLAN_FORM_DATA.sectionSubheading,
    fullNameLabel: asStr(raw.fullNameLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.fullNameLabel,
    fullNamePlaceholder:
      asStr(raw.fullNamePlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.fullNamePlaceholder,
    emailLabel: asStr(raw.emailLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.emailLabel,
    emailPlaceholder:
      asStr(raw.emailPlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.emailPlaceholder,
    phoneLabel: asStr(raw.phoneLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.phoneLabel,
    phonePlaceholder:
      asStr(raw.phonePlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.phonePlaceholder,
    defaultDialCode: asStr(raw.defaultDialCode) || DEFAULT_CUSTOM_PLAN_FORM_DATA.defaultDialCode,
    defaultCountryIso:
      asStr(raw.defaultCountryIso) || DEFAULT_CUSTOM_PLAN_FORM_DATA.defaultCountryIso,
    defaultCountryName:
      asStr(raw.defaultCountryName) || DEFAULT_CUSTOM_PLAN_FORM_DATA.defaultCountryName,
    countryLabel: asStr(raw.countryLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.countryLabel,
    countryPlaceholder:
      asStr(raw.countryPlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.countryPlaceholder,
    countrySearchPlaceholder:
      asStr(raw.countrySearchPlaceholder) ||
      DEFAULT_CUSTOM_PLAN_FORM_DATA.countrySearchPlaceholder,
    destinationLabel: asStr(raw.destinationLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.destinationLabel,
    destinationPlaceholder:
      asStr(raw.destinationPlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.destinationPlaceholder,
    destinationSearchPlaceholder:
      asStr(raw.destinationSearchPlaceholder) ||
      DEFAULT_CUSTOM_PLAN_FORM_DATA.destinationSearchPlaceholder,
    startDateLabel: asStr(raw.startDateLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.startDateLabel,
    startDatePlaceholder:
      asStr(raw.startDatePlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.startDatePlaceholder,
    calendarYearsAhead: Math.max(1, Math.min(10, asNum(raw.calendarYearsAhead, 3))),
    travelersLabel: asStr(raw.travelersLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.travelersLabel,
    travelersPlaceholder:
      asStr(raw.travelersPlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.travelersPlaceholder,
    travelerOptions: normalizePickerList(raw.travelerOptions, DEFAULT_TRAVELER_OPTIONS),
    enableExactTravelerStepper: asBool(raw.enableExactTravelerStepper, true),
    exactStepperLabel:
      asStr(raw.exactStepperLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.exactStepperLabel,
    exactStepperDefault: Math.max(1, Math.min(50, asNum(raw.exactStepperDefault, 2))),
    durationLabel: asStr(raw.durationLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.durationLabel,
    durationPlaceholder:
      asStr(raw.durationPlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.durationPlaceholder,
    durationOptions: normalizePickerList(raw.durationOptions, DEFAULT_DURATION_OPTIONS),
    budgetLabel: asStr(raw.budgetLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.budgetLabel,
    budgetPlaceholder:
      asStr(raw.budgetPlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.budgetPlaceholder,
    budgetOptions: normalizePickerList(raw.budgetOptions, DEFAULT_BUDGET_OPTIONS),
    messageLabel: asStr(raw.messageLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.messageLabel,
    messagePlaceholder:
      asStr(raw.messagePlaceholder) || DEFAULT_CUSTOM_PLAN_FORM_DATA.messagePlaceholder,
    messageRows: Math.max(2, Math.min(8, asNum(raw.messageRows, 3))),
    submitButtonLabel:
      asStr(raw.submitButtonLabel) || DEFAULT_CUSTOM_PLAN_FORM_DATA.submitButtonLabel,
    privacyNote: asStr(raw.privacyNote) || DEFAULT_CUSTOM_PLAN_FORM_DATA.privacyNote,
    email: asStr(raw.email) || DEFAULT_CUSTOM_PLAN_FORM_DATA.email,
    whatsapp: asStr(raw.whatsapp) || DEFAULT_CUSTOM_PLAN_FORM_DATA.whatsapp,
  };
}

export function serializeCustomPlanFormContent(
  existing: Record<string, unknown>,
  data: CustomPlanFormData
): Record<string, unknown> {
  return {
    ...existing,
    ...data,
    layoutStyle: 'custom_plan_form',
    showInquiryForm: true,
  };
}

// ============================================================================
// 3. DESTINATION / TRIP PICKER CATALOG (#cust-dest-menu / DESTINATIONS)
// ============================================================================

export type CustomPlanDestinationCategory = 'trek' | 'tour' | 'peak' | 'all';

export interface CustomPlanDestinationTab {
  key: CustomPlanDestinationCategory;
  label: string;
}

export interface CustomPlanDestinationItem {
  group: string;
  cat: CustomPlanDestinationCategory;
  name: string;
  days: string;
}

export interface CustomPlanDestinationsData {
  layoutStyle: 'custom_plan_destinations';
  heading: string;
  subheading: string;
  searchPlaceholder: string;
  emptyStateText: string;
  tabs: CustomPlanDestinationTab[];
  destinations: CustomPlanDestinationItem[];
}

export const DEFAULT_CUSTOM_PLAN_DEST_TABS: CustomPlanDestinationTab[] = [
  { key: 'all', label: 'All' },
  { key: 'trek', label: 'Treks' },
  { key: 'tour', label: 'Tours' },
  { key: 'peak', label: 'Peak Climbing' },
];

export const DEFAULT_CUSTOM_PLAN_DESTINATIONS: CustomPlanDestinationItem[] = [
  // Everest Region Treks
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Base Camp Trek', days: '14 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Base Camp Luxury Trek', days: '12 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Base Camp with Cho La Pass Trek', days: '19 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Base Camp via Gokyo Lakes Trek', days: '18 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest Three High Passes Trek', days: '21 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Gokyo Lake Trek', days: '15 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Gokyo Lakes & Cho La Pass Trek', days: '19 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Everest View Trek', days: '7 Days' },
  { group: 'Everest Region Treks', cat: 'trek', name: 'Pikey Peak Trek', days: '9 Days' },

  // Annapurna Region Treks
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Base Camp Trek', days: '12 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Base Camp Luxury Trek', days: '13 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Sanctuary Trek', days: '11 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Circuit Trek', days: '16 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Annapurna Circuit Trek with Tilicho Lake', days: '15 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Poon Hill & ABC Trek', days: '14 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Ghorepani Poon Hill Trek', days: '5 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Mardi Himal Trek', days: '8 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Khopra Ridge Trek', days: '15 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Mohare Danda Trek', days: '6 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Panchase Trek', days: '5 Days' },
  { group: 'Annapurna Region Treks', cat: 'trek', name: 'Nar Phu Valley Trek', days: '16 Days' },

  // Manaslu & Langtang Region Treks
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Manaslu Circuit Trek', days: '14 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Manaslu Tsum Valley Trek', days: '21 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Tsum Valley Trek', days: '16 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Langtang Valley Trek', days: '11 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Langtang Gosaikunda Trek', days: '15 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Gosaikunda Lake Trek', days: '8 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Tamang Heritage Trail Trek', days: '11 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Helambu Trek', days: '6 Days' },
  { group: 'Manaslu & Langtang Treks', cat: 'trek', name: 'Ruby Valley Trek (Ganesh Himal)', days: '10 Days' },

  // Mustang, Dolpo & Remote Wilderness
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Upper Mustang Trek', days: '17 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Lower Mustang Trek', days: '8 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Kanchenjunga Base Camp Trek', days: '26 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Makalu Base Camp Trek', days: '18 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Dhaulagiri Circuit Trek', days: '20 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Rolwaling Valley Trek', days: '19 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Rara Lake Trek', days: '10 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Upper Dolpo & Shey Gompa Trek', days: '24 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Lower Dolpo Circuit Trek', days: '15 Days' },
  { group: 'Mustang, Dolpo & Remote Treks', cat: 'trek', name: 'Shey Phoksundo Lake Short Trek', days: '10 Days' },

  // Peak Climbing Expeditions
  { group: 'Peak Climbing Expeditions', cat: 'peak', name: 'Mera Peak Climbing', days: '18 Days' },
  { group: 'Peak Climbing Expeditions', cat: 'peak', name: 'Island Peak with Everest Base Camp', days: '19 Days' },
  { group: 'Peak Climbing Expeditions', cat: 'peak', name: 'Lobuche East Peak & EBC', days: '18 Days' },
  { group: 'Peak Climbing Expeditions', cat: 'peak', name: 'Yala Peak Climbing (Langtang)', days: '14 Days' },

  // Nepal Tour Packages
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Best of Nepal: Kathmandu, Pokhara & Chitwan Wildlife Tour', days: '8 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Kathmandu Valley UNESCO World Heritage Cultural Tour', days: '4 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Pokhara Lakes, Caves & Sarangkot Himalayan Sunrise Tour', days: '4 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Chitwan National Park Jungle Safari & Tharu Cultural Tour', days: '3 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Nagarkot Himalayan Sunrise & Bhaktapur Ancient City Tour', days: '3 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Lumbini Birthplace of Buddha Sacred Tour', days: '4 Days' },
  { group: 'Nepal Tour Packages', cat: 'tour', name: 'Nepal Everest & Annapurna Luxury Helicopter Sightseeing Tour', days: '5 Days' },

  // Custom / Tailor-Made
  { group: 'Custom Trip', cat: 'all', name: 'Not sure yet — help me choose', days: 'Custom' },
];

export const DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA: CustomPlanDestinationsData = {
  layoutStyle: 'custom_plan_destinations',
  heading: 'Destination & Package Picker Catalog',
  subheading: 'Searchable treks, peak climbing expeditions, and Nepal tours shown inside the Destination / Trip dropdown.',
  searchPlaceholder: 'Search all treks, peak climbs & tours...',
  emptyStateText: 'No matching trek or tour package found',
  tabs: DEFAULT_CUSTOM_PLAN_DEST_TABS.map((t) => ({ ...t })),
  destinations: DEFAULT_CUSTOM_PLAN_DESTINATIONS.map((d) => ({ ...d })),
};

function asDestCat(val: unknown): CustomPlanDestinationCategory {
  return val === 'trek' || val === 'tour' || val === 'peak' || val === 'all' ? val : 'trek';
}

export function normalizeCustomPlanDestinationsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CustomPlanDestinationsData {
  const raw = asObj(contentJson);
  const rawTabs = asArr<Record<string, unknown>>(raw.tabs)
    .map((t) => ({ key: asDestCat(t.key), label: asStr(t.label) }))
    .filter((t) => t.label);
  const rawDests = asArr<Record<string, unknown>>(raw.destinations)
    .map((d) => ({
      group: asStr(d.group) || 'Custom Trip',
      cat: asDestCat(d.cat),
      name: asStr(d.name),
      days: asStr(d.days),
    }))
    .filter((d) => d.name);

  return {
    layoutStyle: 'custom_plan_destinations',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA.subheading,
    searchPlaceholder:
      asStr(raw.searchPlaceholder) || DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA.searchPlaceholder,
    emptyStateText:
      asStr(raw.emptyStateText) || DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA.emptyStateText,
    tabs:
      rawTabs.length > 0 ? rawTabs : DEFAULT_CUSTOM_PLAN_DEST_TABS.map((t) => ({ ...t })),
    destinations:
      rawDests.length > 0
        ? rawDests
        : DEFAULT_CUSTOM_PLAN_DESTINATIONS.map((d) => ({ ...d })),
  };
}

export function serializeCustomPlanDestinationsContent(
  existing: Record<string, unknown>,
  data: CustomPlanDestinationsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'custom_plan_destinations',
    heading: data.heading,
    subheading: data.subheading,
    searchPlaceholder: data.searchPlaceholder,
    emptyStateText: data.emptyStateText,
    tabs: data.tabs,
    destinations: data.destinations,
  };
}

// ============================================================================
// 4. JOURNEY GUIDE SIDEBAR CARD (aside.inquiry-guide-card)
// ============================================================================

export interface CustomPlanJourneyStep {
  marker: string;
  text: string;
}

export interface CustomPlanJourneyGuideData {
  layoutStyle: 'custom_plan_journey_guide';
  title: string;
  showAccentUnderline: boolean;
  steps: CustomPlanJourneyStep[];
  showDivider: boolean;
  helperLine1: string;
  helperLine2: string;
  showMountainArtwork: boolean;
  cardTheme: 'ice_blue' | 'alpine_white';
  showQuickContacts: boolean;
  whatsappLabel: string;
  whatsappUrl: string;
  emailLabel: string;
  emailUrl: string;
}

export const DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA: CustomPlanJourneyGuideData = {
  layoutStyle: 'custom_plan_journey_guide',
  title: "Let’s plan your journey",
  showAccentUnderline: true,
  steps: [
    { marker: '1', text: 'Share your travel plans' },
    { marker: '2', text: 'Our trek expert contacts you' },
    { marker: '3', text: 'Receive a tailored itinerary' },
  ],
  showDivider: true,
  helperLine1: 'Need help choosing a trek?',
  helperLine2: 'Our team can guide you.',
  showMountainArtwork: true,
  cardTheme: 'ice_blue',
  showQuickContacts: false,
  whatsappLabel: 'Chat on WhatsApp',
  whatsappUrl: 'https://wa.me/9779849009919',
  emailLabel: 'info@namastehikingtrek.com',
  emailUrl: 'mailto:info@namastehikingtrek.com',
};

export function normalizeCustomPlanJourneyGuideData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): CustomPlanJourneyGuideData {
  const raw = asObj(contentJson);
  const rawSteps = asArr<Record<string, unknown>>(raw.steps)
    .map((s, idx) => ({
      marker: asStr(s.marker) || String(idx + 1),
      text: asStr(s.text) || asStr(s.title) || asStr(s.description),
    }))
    .filter((s) => s.text);

  return {
    layoutStyle: 'custom_plan_journey_guide',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.title,
    showAccentUnderline: asBool(raw.showAccentUnderline, true),
    steps:
      rawSteps.length > 0
        ? rawSteps
        : DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.steps.map((s) => ({ ...s })),
    showDivider: asBool(raw.showDivider, true),
    helperLine1: asStr(raw.helperLine1) || DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.helperLine1,
    helperLine2: asStr(raw.helperLine2) || DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.helperLine2,
    showMountainArtwork: asBool(raw.showMountainArtwork, true),
    cardTheme: raw.cardTheme === 'alpine_white' ? 'alpine_white' : 'ice_blue',
    showQuickContacts: asBool(raw.showQuickContacts, false),
    whatsappLabel:
      asStr(raw.whatsappLabel) || DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.whatsappLabel,
    whatsappUrl: asStr(raw.whatsappUrl) || DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.whatsappUrl,
    emailLabel: asStr(raw.emailLabel) || DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.emailLabel,
    emailUrl: asStr(raw.emailUrl) || DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.emailUrl,
  };
}

export function serializeCustomPlanJourneyGuideContent(
  existing: Record<string, unknown>,
  data: CustomPlanJourneyGuideData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'custom_plan_journey_guide',
    title: data.title,
    showAccentUnderline: data.showAccentUnderline,
    steps: data.steps.map((s) => ({
      marker: s.marker,
      text: s.text,
      title: s.text,
      description: '',
    })),
    showDivider: data.showDivider,
    helperLine1: data.helperLine1,
    helperLine2: data.helperLine2,
    showMountainArtwork: data.showMountainArtwork,
    cardTheme: data.cardTheme,
    showQuickContacts: data.showQuickContacts,
    whatsappLabel: data.whatsappLabel,
    whatsappUrl: data.whatsappUrl,
    emailLabel: data.emailLabel,
    emailUrl: data.emailUrl,
  };
}

export function buildCustomPlanStarterSections() {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_CUSTOM_PLAN_HERO_DATA.title,
      subheading: DEFAULT_CUSTOM_PLAN_HERO_DATA.subtitle,
      contentJson: serializeCustomPlanHeroContent({}, DEFAULT_CUSTOM_PLAN_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'inquiry-form',
      blockType: 'contact_info',
      heading: DEFAULT_CUSTOM_PLAN_FORM_DATA.sectionHeading,
      subheading: DEFAULT_CUSTOM_PLAN_FORM_DATA.sectionSubheading,
      contentJson: serializeCustomPlanFormContent({}, DEFAULT_CUSTOM_PLAN_FORM_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'destination-catalog',
      blockType: 'feature_grid',
      heading: DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA.heading,
      subheading: DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA.subheading,
      contentJson: serializeCustomPlanDestinationsContent({}, DEFAULT_CUSTOM_PLAN_DESTINATIONS_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'journey-guide',
      blockType: 'timeline_steps',
      heading: DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.title,
      subheading: `${DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.helperLine1} ${DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA.helperLine2}`,
      contentJson: serializeCustomPlanJourneyGuideContent({}, DEFAULT_CUSTOM_PLAN_JOURNEY_GUIDE_DATA),
      sortOrder: 3,
      isVisible: true,
    },
  ];
}
