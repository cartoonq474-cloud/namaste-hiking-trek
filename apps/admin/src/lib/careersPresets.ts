/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 7 sections of the Namaste Hiking Trek Careers page (careers.html).
 */

export type CareersSectionKind =
  | 'careers_hero_showcase'
  | 'careers_values_grid'
  | 'careers_open_positions'
  | 'careers_perks_benefits'
  | 'careers_team_testimonials'
  | 'careers_hiring_faq'
  | 'careers_application_modal';

export const CAREERS_SECTION_LABELS: Record<CareersSectionKind, string> = {
  careers_hero_showcase: 'Careers Hero Banner',
  careers_values_grid: 'Why Work With Us Grid',
  careers_open_positions: 'Open Positions Board',
  careers_perks_benefits: 'Perks & Compensation',
  careers_team_testimonials: 'Life at Namaste Quotes',
  careers_hiring_faq: 'Hiring FAQ Accordion',
  careers_application_modal: 'Job Application Modal',
};

export type CareersIconKey =
  | 'scale'
  | 'shield_plus'
  | 'graduation_cap'
  | 'leaf'
  | 'credit_card'
  | 'activity'
  | 'package'
  | 'mountain'
  | 'calendar'
  | 'check_circle'
  | 'compass'
  | 'heart'
  | 'users'
  | 'award'
  | 'briefcase'
  | 'sparkles';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveCareersPreviewUrl(src: string): string {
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

export function deriveInitials(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 7 dedicated Careers Studio editors (used by WebsitePageStudio
 * and PageSectionBuilder).
 */
export function resolveCareersSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): CareersSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in CAREERS_SECTION_LABELS) {
    return explicitStyle as CareersSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'careers' && slug !== 'career') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' && (key === 'hero' || key.includes('hero'))) {
    return 'careers_hero_showcase';
  }
  if (
    key === 'why-work-with-us' ||
    key === 'why_work_with_us' ||
    key === 'why_work_with_namaste_hiking_trek' ||
    /why work with/i.test(h)
  ) {
    return 'careers_values_grid';
  }
  if (
    sec.blockType === 'job_listings' ||
    key === 'open-positions' ||
    key === 'open_positions' ||
    /open positions/i.test(h)
  ) {
    return 'careers_open_positions';
  }
  if (
    key === 'perks-benefits' ||
    key === 'perks_benefits' ||
    key === 'perks_compensation' ||
    /perks\s*&?\s*(compensation|benefits)/i.test(h)
  ) {
    return 'careers_perks_benefits';
  }
  if (
    sec.blockType === 'testimonial_showcase' ||
    key === 'team-testimonials' ||
    key === 'team_testimonials' ||
    key === 'life_at_namaste_hiking_trek' ||
    /life at namaste/i.test(h)
  ) {
    return 'careers_team_testimonials';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'hiring-faq' ||
    key === 'hiring_faq' ||
    /hiring faq/i.test(h)
  ) {
    return 'careers_hiring_faq';
  }
  if (
    sec.blockType === 'contact_info' ||
    key === 'application-modal' ||
    key === 'application_modal' ||
    /job application/i.test(h)
  ) {
    return 'careers_application_modal';
  }

  return null;
}

// ============================================================================
// 1. CAREERS HERO SHOWCASE (.careers-hero-section)
// ============================================================================

export interface CareersHeroData {
  layoutStyle: 'careers_hero_showcase';
  title: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaOpensModal: boolean;
  secondaryCtaJobTitle: string;
  secondaryCtaUrl: string;
}

export const DEFAULT_CAREERS_HERO_DATA: CareersHeroData = {
  layoutStyle: 'careers_hero_showcase',
  title: 'Build Your Career in the Heart of the Himalayas',
  description:
    'We are looking for passionate trekking guides, mountain leaders, travel operations specialists, and digital marketers to shape unforgettable Himalayan adventures across Nepal.',
  backgroundImageUrl:
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80',
  primaryCtaLabel: 'View Open Positions ↓',
  primaryCtaUrl: '#open-positions',
  secondaryCtaLabel: 'General Application ↗',
  secondaryCtaOpensModal: true,
  secondaryCtaJobTitle: 'General Application',
  secondaryCtaUrl: '#career-application-modal',
};

export function normalizeCareersHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CareersHeroData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'careers_hero_showcase',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_CAREERS_HERO_DATA.title,
    description:
      asStr(raw.description) ||
      asStr(subheading) ||
      DEFAULT_CAREERS_HERO_DATA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_CAREERS_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) ||
      asStr(raw.ctaLabel) ||
      DEFAULT_CAREERS_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) ||
      asStr(raw.ctaUrl) ||
      DEFAULT_CAREERS_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(raw.secondaryCtaLabel) || DEFAULT_CAREERS_HERO_DATA.secondaryCtaLabel,
    secondaryCtaOpensModal: asBool(raw.secondaryCtaOpensModal, true),
    secondaryCtaJobTitle:
      asStr(raw.secondaryCtaJobTitle) || DEFAULT_CAREERS_HERO_DATA.secondaryCtaJobTitle,
    secondaryCtaUrl:
      asStr(raw.secondaryCtaUrl) || DEFAULT_CAREERS_HERO_DATA.secondaryCtaUrl,
  };
}

export function serializeCareersHeroContent(
  existing: Record<string, unknown>,
  data: CareersHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'careers_hero_showcase',
    heroStyle: 'careers_hero_showcase',
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaOpensModal: data.secondaryCtaOpensModal,
    secondaryCtaJobTitle: data.secondaryCtaJobTitle,
    secondaryCtaUrl: data.secondaryCtaUrl,
  };
}

// ============================================================================
// 2. WHY WORK WITH US (.careers-values-grid)
// ============================================================================

export interface CareersValueItem {
  icon: CareersIconKey;
  title: string;
  description: string;
}

export interface CareersValuesData {
  layoutStyle: 'careers_values_grid';
  heading: string;
  subheading: string;
  values: CareersValueItem[];
}

export const DEFAULT_CAREERS_VALUES_DATA: CareersValuesData = {
  layoutStyle: 'careers_values_grid',
  heading: 'Why Work With Namaste Hiking Trek?',
  subheading:
    'We believe that extraordinary guest experiences start with a valued, well-supported team on the trail and in the office.',
  values: [
    {
      icon: 'scale',
      title: 'Fair Pay & Porter Welfare',
      description:
        'We enforce strict load limits (20kg max), provide full high-altitude insurance, supply warm technical gear, and pay well above industry standards.',
    },
    {
      icon: 'shield_plus',
      title: 'Safety First & Insurance',
      description:
        'Every field guide and staff member is covered under comprehensive emergency medical and helicopter evacuation insurance on all expeditions.',
    },
    {
      icon: 'graduation_cap',
      title: 'Training & Certification',
      description:
        'We sponsor NMA/TAAN mountaineering courses, Wilderness First Responder (WFR) training, and language enrichment programs for our team.',
    },
    {
      icon: 'leaf',
      title: 'Eco-Trekking & Conservation',
      description:
        'Join an organization committed to Leave No Trace principles, trail cleanup projects, and economic empowerment of Himalayan mountain villages.',
    },
  ],
};

const VALUE_ICON_FALLBACKS: CareersIconKey[] = [
  'scale',
  'shield_plus',
  'graduation_cap',
  'leaf',
];

export function normalizeCareersValuesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CareersValuesData {
  const raw = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(raw.values).length > 0
      ? asArr<Record<string, unknown>>(raw.values)
      : asArr<Record<string, unknown>>(raw.items);

  const values: CareersValueItem[] = rawList
    .map((item, idx) => ({
      icon: (asStr(item.icon) as CareersIconKey) || VALUE_ICON_FALLBACKS[idx % VALUE_ICON_FALLBACKS.length],
      title: asStr(item.title),
      description: asStr(item.description),
    }))
    .filter((v) => v.title || v.description);

  return {
    layoutStyle: 'careers_values_grid',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CAREERS_VALUES_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_CAREERS_VALUES_DATA.subheading,
    values:
      values.length > 0
        ? values
        : DEFAULT_CAREERS_VALUES_DATA.values.map((v) => ({ ...v })),
  };
}

export function serializeCareersValuesContent(
  existing: Record<string, unknown>,
  data: CareersValuesData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'careers_values_grid',
    heading: data.heading,
    subheading: data.subheading,
    values: data.values,
    items: data.values.map((v) => ({
      badge: v.icon,
      title: v.title,
      description: v.description,
    })),
  };
}

// ============================================================================
// 3. EXPLORE OPEN POSITIONS (#open-positions, .job-listings-list)
// ============================================================================

export interface CareersJobPosition {
  title: string;
  department: string;
  type: string;
  location: string;
  qualification: string;
  compensation: string;
  applyButtonLabel: string;
  isActive: boolean;
}

export interface CareersOpenPositionsData {
  layoutStyle: 'careers_open_positions';
  heading: string;
  subheading: string;
  positions: CareersJobPosition[];
}

export const DEFAULT_CAREERS_OPEN_POSITIONS_DATA: CareersOpenPositionsData = {
  layoutStyle: 'careers_open_positions',
  heading: 'Explore Open Positions',
  subheading:
    "Find your next role with our expedition team in Kathmandu or across Nepal's trekking regions.",
  positions: [
    {
      title: 'Lead High-Altitude Trekking Guide',
      department: 'Field Guiding',
      type: 'Full-Time / Seasonal',
      location: 'Everest, Annapurna & Manaslu Regions',
      qualification: 'Valid NMA / TAAN License Required',
      compensation: 'Competitive Pay + Summit Bonuses',
      applyButtonLabel: 'Apply Now →',
      isActive: true,
    },
    {
      title: 'Assistant Guide & Wilderness First Responder',
      department: 'Field Guiding',
      type: 'Seasonal',
      location: 'Himalayan Trails (Langtang, Mardi, Everest)',
      qualification: 'WFR First Aid Certification',
      compensation: 'Daily Allowance + Full Gear Support',
      applyButtonLabel: 'Apply Now →',
      isActive: true,
    },
    {
      title: 'Senior Trek Operations Manager',
      department: 'Operations',
      type: 'Full-Time',
      location: 'Kathmandu Head Office',
      qualification: '3+ Yrs Expedition Logistics Experience',
      compensation: 'Monthly Salary + Performance Bonus',
      applyButtonLabel: 'Apply Now →',
      isActive: true,
    },
    {
      title: 'Digital Content Creator & Travel Marketer',
      department: 'Marketing',
      type: 'Full-Time / Hybrid',
      location: 'Kathmandu / Field Photography',
      qualification: 'SEO, Photography & Video Editing',
      compensation: 'Salary + Mountain Travel Perks',
      applyButtonLabel: 'Apply Now →',
      isActive: true,
    },
    {
      title: 'Porter Welfare & Field Logistics Coordinator',
      department: 'Logistics',
      type: 'Full-Time',
      location: 'Lukla / Pokhara / Arughat Hubs',
      qualification: 'Strong Communication & Sherpa Dialect',
      compensation: 'Fixed Salary + Field Allowance',
      applyButtonLabel: 'Apply Now →',
      isActive: true,
    },
  ],
};

export function normalizeCareersOpenPositionsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CareersOpenPositionsData {
  const raw = asObj(contentJson);
  const rawPositions = asArr<Record<string, unknown>>(raw.positions);

  const positions: CareersJobPosition[] = rawPositions
    .map((p) => {
      // Gracefully parse legacy `summary` ("Location • Qualification • Compensation")
      const legacyParts = asStr(p.summary)
        .split(/\s*[•|]\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
      return {
        title: asStr(p.title),
        department: asStr(p.department) || 'Field Guiding',
        type: asStr(p.type) || 'Full-Time',
        location: asStr(p.location) || legacyParts[0] || '',
        qualification: asStr(p.qualification) || legacyParts[1] || '',
        compensation: asStr(p.compensation) || legacyParts[2] || '',
        applyButtonLabel: asStr(p.applyButtonLabel) || 'Apply Now →',
        isActive: asBool(p.isActive, true),
      };
    })
    .filter((p) => p.title || p.department);

  return {
    layoutStyle: 'careers_open_positions',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_CAREERS_OPEN_POSITIONS_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_CAREERS_OPEN_POSITIONS_DATA.subheading,
    positions:
      positions.length > 0
        ? positions
        : DEFAULT_CAREERS_OPEN_POSITIONS_DATA.positions.map((p) => ({ ...p })),
  };
}

export function serializeCareersOpenPositionsContent(
  existing: Record<string, unknown>,
  data: CareersOpenPositionsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'careers_open_positions',
    heading: data.heading,
    subheading: data.subheading,
    positions: data.positions.map((p) => ({
      title: p.title,
      department: p.department,
      type: p.type,
      location: p.location,
      qualification: p.qualification,
      compensation: p.compensation,
      applyButtonLabel: p.applyButtonLabel,
      isActive: p.isActive,
      // Backward-compatible summary for generic consumers
      summary: [p.qualification, p.compensation].filter(Boolean).join(' • '),
      applyUrl: '#career-application-modal',
    })),
  };
}

// ============================================================================
// 4. PERKS & COMPENSATION (.benefits-grid)
// ============================================================================

export interface CareersBenefitItem {
  icon: CareersIconKey;
  title: string;
  description: string;
}

export interface CareersPerksBenefitsData {
  layoutStyle: 'careers_perks_benefits';
  heading: string;
  subheading: string;
  benefits: CareersBenefitItem[];
}

export const DEFAULT_CAREERS_PERKS_DATA: CareersPerksBenefitsData = {
  layoutStyle: 'careers_perks_benefits',
  heading: 'Perks & Compensation',
  subheading: '',
  benefits: [
    {
      icon: 'credit_card',
      title: 'Competitive Salary & Tips',
      description:
        'Industry-leading baseline daily wages plus 100% guide/porter tip retention.',
    },
    {
      icon: 'activity',
      title: 'Heli Evacuation Cover',
      description:
        'Full medical evacuation and high-altitude emergency coverage for all staff.',
    },
    {
      icon: 'package',
      title: 'Technical Gear Stipend',
      description:
        'Annual equipment allowance for down jackets, boots, crampons, and GPS gear.',
    },
    {
      icon: 'mountain',
      title: 'Summit & Peak Bonuses',
      description:
        'Generous performance bonuses for successful high-pass and peak climbs.',
    },
    {
      icon: 'calendar',
      title: 'Monsoon Paid Leave',
      description:
        'Guaranteed stipend and paid time off during non-trekking monsoon months.',
    },
    {
      icon: 'check_circle',
      title: 'Sponsored Certifications',
      description:
        'Company-funded enrollment in wilderness first aid and advanced climbing courses.',
    },
  ],
};

const BENEFIT_ICON_FALLBACKS: CareersIconKey[] = [
  'credit_card',
  'activity',
  'package',
  'mountain',
  'calendar',
  'check_circle',
];

export function normalizeCareersPerksData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CareersPerksBenefitsData {
  const raw = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(raw.benefits).length > 0
      ? asArr<Record<string, unknown>>(raw.benefits)
      : asArr<Record<string, unknown>>(raw.items);

  const benefits: CareersBenefitItem[] = rawList
    .map((item, idx) => ({
      icon:
        (asStr(item.icon) as CareersIconKey) ||
        BENEFIT_ICON_FALLBACKS[idx % BENEFIT_ICON_FALLBACKS.length],
      title: asStr(item.title),
      description: asStr(item.description),
    }))
    .filter((b) => b.title || b.description);

  return {
    layoutStyle: 'careers_perks_benefits',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CAREERS_PERKS_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || '',
    benefits:
      benefits.length > 0
        ? benefits
        : DEFAULT_CAREERS_PERKS_DATA.benefits.map((b) => ({ ...b })),
  };
}

export function serializeCareersPerksContent(
  existing: Record<string, unknown>,
  data: CareersPerksBenefitsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'careers_perks_benefits',
    heading: data.heading,
    subheading: data.subheading,
    benefits: data.benefits,
    items: data.benefits.map((b) => ({
      badge: b.icon,
      title: b.title,
      description: b.description,
    })),
  };
}

// ============================================================================
// 5. LIFE AT NAMASTE HIKING TREK (Team Testimonials)
// ============================================================================

export interface CareersTeamQuoteItem {
  name: string;
  initials: string;
  roleTenure: string;
  quote: string;
}

export interface CareersTeamTestimonialsData {
  layoutStyle: 'careers_team_testimonials';
  heading: string;
  subheading: string;
  testimonials: CareersTeamQuoteItem[];
}

export const DEFAULT_CAREERS_TESTIMONIALS_DATA: CareersTeamTestimonialsData = {
  layoutStyle: 'careers_team_testimonials',
  heading: 'Life at Namaste Hiking Trek',
  subheading: '',
  testimonials: [
    {
      name: 'Pemba Sherpa',
      initials: 'PS',
      roleTenure: 'Senior Lead Guide (8 Years with Namaste)',
      quote:
        'Namaste Hiking Trek treats guides and porters like real family. Having proper gear, insurance, and clear medical protocols makes leading teams in the high Himalayas feel safe and rewarding.',
    },
    {
      name: 'Mingma Sherpa',
      initials: 'MS',
      roleTenure: 'Expedition Logistics Lead (5 Years with Namaste)',
      quote:
        'Working here has allowed me to grow from an assistant guide to managing large group operations across Manaslu and Kanchenjunga. The company truly invests in our professional future.',
    },
  ],
};

export function normalizeCareersTestimonialsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CareersTeamTestimonialsData {
  const raw = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(raw.testimonials).length > 0
      ? asArr<Record<string, unknown>>(raw.testimonials)
      : asArr<Record<string, unknown>>(raw.items);

  const testimonials: CareersTeamQuoteItem[] = rawList
    .map((item) => {
      const name = asStr(item.name || item.author);
      return {
        name,
        initials: asStr(item.initials) || deriveInitials(name),
        roleTenure: asStr(item.roleTenure || item.role || item.trip),
        quote: asStr(item.quote).replace(/^[“"]+|[”"]+$/g, ''),
      };
    })
    .filter((t) => t.name || t.quote);

  return {
    layoutStyle: 'careers_team_testimonials',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_CAREERS_TESTIMONIALS_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || '',
    testimonials:
      testimonials.length > 0
        ? testimonials
        : DEFAULT_CAREERS_TESTIMONIALS_DATA.testimonials.map((t) => ({ ...t })),
  };
}

export function serializeCareersTestimonialsContent(
  existing: Record<string, unknown>,
  data: CareersTeamTestimonialsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'careers_team_testimonials',
    heading: data.heading,
    subheading: data.subheading,
    testimonials: data.testimonials,
    items: data.testimonials.map((t) => ({
      author: t.name,
      country: t.roleTenure,
      trip: t.initials || deriveInitials(t.name),
      rating: 5,
      quote: t.quote,
    })),
  };
}

// ============================================================================
// 6. HIRING FAQ ACCORDION (.faq-frame-container)
// ============================================================================

export interface CareersFaqItem {
  question: string;
  answer: string;
}

export interface CareersHiringFaqData {
  layoutStyle: 'careers_hiring_faq';
  heading: string;
  subheading: string;
  items: CareersFaqItem[];
}

export const DEFAULT_CAREERS_HIRING_FAQ_DATA: CareersHiringFaqData = {
  layoutStyle: 'careers_hiring_faq',
  heading: 'Hiring FAQ',
  subheading: '',
  items: [
    {
      question: 'What qualifications are required to become a trekking guide?',
      answer:
        'Lead guides must hold a valid Trekking Guide License issued by the Nepal Academy of Tourism and Hotel Management (NATHM) / TAAN, have a minimum of 3 years of high-altitude leading experience, and possess valid Wilderness First Responder (WFR) certification.',
    },
    {
      question: 'Do you accept spontaneous applications for unlisted roles?',
      answer:
        'Yes! If you are a licensed guide, photographer, camp cook, or travel professional interested in joining us, select "General Application" in our form and submit your credentials, or email your CV to info@namastehikingtrek.com.',
    },
    {
      question: 'How does Namaste Hiking Trek handle off-season months?',
      answer:
        'During the non-peak monsoon months (July-August) and mid-winter (January), we offer training programs, gear maintenance stipends, and optional rain-shadow guiding opportunities in Upper Mustang and Dolpo.',
    },
    {
      question: 'What is the hiring process timeline?',
      answer:
        'Our HR team reviews applications within 3 to 5 business days. Shortlisted candidates are invited for an interview at our Kathmandu office or via video call, followed by a field safety assessment for mountain personnel.',
    },
  ],
};

export function normalizeCareersHiringFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CareersHiringFaqData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items)
    .map((it) => ({
      question: asStr(it.question),
      answer: asStr(it.answer),
    }))
    .filter((it) => it.question || it.answer);

  return {
    layoutStyle: 'careers_hiring_faq',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_CAREERS_HIRING_FAQ_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || '',
    items:
      rawItems.length > 0
        ? rawItems
        : DEFAULT_CAREERS_HIRING_FAQ_DATA.items.map((i) => ({ ...i })),
  };
}

export function serializeCareersHiringFaqContent(
  existing: Record<string, unknown>,
  data: CareersHiringFaqData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'careers_hiring_faq',
    heading: data.heading,
    subheading: data.subheading,
    items: data.items,
  };
}

// ============================================================================
// 7. INTERACTIVE JOB APPLICATION MODAL (#career-application-modal)
// ============================================================================

export interface CareersApplicationModalData {
  layoutStyle: 'careers_application_modal';
  badge: string;
  heading: string;
  introPrefix: string;
  targetEmail: string;
  introSuffix: string;
  generalOptionLabel: string;
  positionOptions: string[];
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  positionLabel: string;
  experienceLabel: string;
  experiencePlaceholder: string;
  cvLabel: string;
  cvPlaceholder: string;
  notesLabel: string;
  notesPlaceholder: string;
  submitLabel: string;
  successHeading: string;
  successMessage: string;
}

export const DEFAULT_CAREERS_MODAL_DATA: CareersApplicationModalData = {
  layoutStyle: 'careers_application_modal',
  badge: 'Join Our Expedition Team',
  heading: 'Job Application Form',
  introPrefix: 'Fill out your details below (routed directly to',
  targetEmail: 'info@namastehikingtrek.com',
  introSuffix: ') and our team will get in touch with you.',
  generalOptionLabel: 'General Application (Unlisted Role)',
  positionOptions: [
    'Lead High-Altitude Trekking Guide',
    'Assistant Guide & Wilderness First Responder',
    'Senior Trek Operations Manager',
    'Digital Content Creator & Travel Marketer',
    'Porter Welfare & Field Logistics Coordinator',
  ],
  nameLabel: 'Full Name *',
  namePlaceholder: 'e.g. Pemba Dorje Sherpa',
  emailLabel: 'Email Address *',
  emailPlaceholder: 'e.g. pemba@example.com',
  phoneLabel: 'Phone / WhatsApp *',
  phonePlaceholder: '+977 984-9009919',
  positionLabel: 'Position Applied For *',
  experienceLabel: 'Years of Experience',
  experiencePlaceholder: 'e.g. 5 Years in Solukhumbu',
  cvLabel: 'CV / Portfolio Link',
  cvPlaceholder: 'https://linkedin.com/in/... or Drive Link',
  notesLabel: 'Short Introduction / Experience Overview',
  notesPlaceholder:
    'Tell us briefly about your trekking certifications, key mountain routes, or operational experience...',
  submitLabel: 'Submit Application',
  successHeading: 'Application Submitted Successfully!',
  successMessage:
    'Thank you for applying to Namaste Hiking Trek. Your application has been sent to our HR & Expedition team and we will reach out shortly.',
};

export function normalizeCareersModalData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CareersApplicationModalData {
  const raw = asObj(contentJson);
  const rawOptions = Array.isArray(raw.positionOptions)
    ? raw.positionOptions.map((o) => asStr(o).trim()).filter(Boolean)
    : [];

  return {
    layoutStyle: 'careers_application_modal',
    badge: asStr(raw.badge) || DEFAULT_CAREERS_MODAL_DATA.badge,
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CAREERS_MODAL_DATA.heading,
    introPrefix: asStr(raw.introPrefix) || DEFAULT_CAREERS_MODAL_DATA.introPrefix,
    targetEmail:
      asStr(raw.targetEmail) ||
      asStr(raw.email) ||
      DEFAULT_CAREERS_MODAL_DATA.targetEmail,
    introSuffix: asStr(raw.introSuffix) || DEFAULT_CAREERS_MODAL_DATA.introSuffix,
    generalOptionLabel:
      asStr(raw.generalOptionLabel) || DEFAULT_CAREERS_MODAL_DATA.generalOptionLabel,
    positionOptions:
      rawOptions.length > 0
        ? rawOptions
        : [...DEFAULT_CAREERS_MODAL_DATA.positionOptions],
    nameLabel: asStr(raw.nameLabel) || DEFAULT_CAREERS_MODAL_DATA.nameLabel,
    namePlaceholder:
      asStr(raw.namePlaceholder) || DEFAULT_CAREERS_MODAL_DATA.namePlaceholder,
    emailLabel: asStr(raw.emailLabel) || DEFAULT_CAREERS_MODAL_DATA.emailLabel,
    emailPlaceholder:
      asStr(raw.emailPlaceholder) || DEFAULT_CAREERS_MODAL_DATA.emailPlaceholder,
    phoneLabel: asStr(raw.phoneLabel) || DEFAULT_CAREERS_MODAL_DATA.phoneLabel,
    phonePlaceholder:
      asStr(raw.phonePlaceholder) || DEFAULT_CAREERS_MODAL_DATA.phonePlaceholder,
    positionLabel: asStr(raw.positionLabel) || DEFAULT_CAREERS_MODAL_DATA.positionLabel,
    experienceLabel:
      asStr(raw.experienceLabel) || DEFAULT_CAREERS_MODAL_DATA.experienceLabel,
    experiencePlaceholder:
      asStr(raw.experiencePlaceholder) ||
      DEFAULT_CAREERS_MODAL_DATA.experiencePlaceholder,
    cvLabel: asStr(raw.cvLabel) || DEFAULT_CAREERS_MODAL_DATA.cvLabel,
    cvPlaceholder: asStr(raw.cvPlaceholder) || DEFAULT_CAREERS_MODAL_DATA.cvPlaceholder,
    notesLabel: asStr(raw.notesLabel) || DEFAULT_CAREERS_MODAL_DATA.notesLabel,
    notesPlaceholder:
      asStr(raw.notesPlaceholder) ||
      asStr(subheading) ||
      DEFAULT_CAREERS_MODAL_DATA.notesPlaceholder,
    submitLabel: asStr(raw.submitLabel) || DEFAULT_CAREERS_MODAL_DATA.submitLabel,
    successHeading:
      asStr(raw.successHeading) || DEFAULT_CAREERS_MODAL_DATA.successHeading,
    successMessage:
      asStr(raw.successMessage) || DEFAULT_CAREERS_MODAL_DATA.successMessage,
  };
}

export function serializeCareersModalContent(
  existing: Record<string, unknown>,
  data: CareersApplicationModalData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'careers_application_modal',
    badge: data.badge,
    heading: data.heading,
    introPrefix: data.introPrefix,
    targetEmail: data.targetEmail,
    email: data.targetEmail,
    introSuffix: data.introSuffix,
    generalOptionLabel: data.generalOptionLabel,
    positionOptions: data.positionOptions,
    nameLabel: data.nameLabel,
    namePlaceholder: data.namePlaceholder,
    emailLabel: data.emailLabel,
    emailPlaceholder: data.emailPlaceholder,
    phoneLabel: data.phoneLabel,
    phonePlaceholder: data.phonePlaceholder,
    positionLabel: data.positionLabel,
    experienceLabel: data.experienceLabel,
    experiencePlaceholder: data.experiencePlaceholder,
    cvLabel: data.cvLabel,
    cvPlaceholder: data.cvPlaceholder,
    notesLabel: data.notesLabel,
    notesPlaceholder: data.notesPlaceholder,
    submitLabel: data.submitLabel,
    successHeading: data.successHeading,
    successMessage: data.successMessage,
  };
}
