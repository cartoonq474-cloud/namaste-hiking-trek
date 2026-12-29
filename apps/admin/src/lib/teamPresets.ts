/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 7 sections of the Namaste Hiking Trek Team page (team.html).
 */
import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type TeamSectionKind =
  | 'team_hero_showcase'
  | 'team_leadership_grid'
  | 'team_guides_grid'
  | 'team_porter_welfare'
  | 'team_support_operations'
  | 'team_certifications_safety'
  | 'team_reserve_cta';

export const TEAM_SECTION_LABELS: Record<TeamSectionKind, string> = {
  team_hero_showcase: 'Team Hero & Trust Metrics',
  team_leadership_grid: 'Expedition Leadership (4-Col)',
  team_guides_grid: 'Senior Licensed Guides (3-Col)',
  team_porter_welfare: 'Ethical Porter Welfare',
  team_support_operations: 'Logistics, Support & HQ Hub',
  team_certifications_safety: 'Certifications & Safety Cards',
  team_reserve_cta: 'Reserve Specific Guide CTA',
};

export type TeamIconKey =
  | 'calendar_check'
  | 'award'
  | 'users'
  | 'shield_check'
  | 'shield_plus'
  | 'map_pin'
  | 'mountain'
  | 'graduation_cap'
  | 'compass'
  | 'globe'
  | 'star'
  | 'scale'
  | 'tent'
  | 'banknote'
  | 'clipboard_check'
  | 'plane'
  | 'headset'
  | 'leaf'
  | 'check_circle';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveTeamPreviewUrl(src: string): string {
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

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 7 dedicated Team Page Studio editors (used by WebsitePageStudio
 * and PageSectionBuilder).
 */
export function resolveTeamSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): TeamSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in TEAM_SECTION_LABELS) {
    return explicitStyle as TeamSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'team' && slug !== 'our-team' && slug !== 'meet-our-team') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('hero')) {
    return 'team_hero_showcase';
  }
  if (
    key === 'leadership-section' ||
    key === 'leadership_section' ||
    key === 'leadership' ||
    /expedition leadership/i.test(h)
  ) {
    return 'team_leadership_grid';
  }
  if (
    key === 'guides-section' ||
    key === 'guides_section' ||
    key === 'guides' ||
    /senior licensed mountain guides|licensed mountain guides/i.test(h)
  ) {
    return 'team_guides_grid';
  }
  if (
    key === 'porter-welfare' ||
    key === 'porter_welfare' ||
    key === 'our_field_support_crew_porters' ||
    /field support crew|porter/i.test(h)
  ) {
    return 'team_porter_welfare';
  }
  if (
    key === 'support-section' ||
    key === 'support_section' ||
    key === 'support' ||
    /logistics.*culture|field support specialists/i.test(h)
  ) {
    return 'team_support_operations';
  }
  if (
    key === 'certifications-safety' ||
    key === 'certifications_safety' ||
    key === 'guide_certifications_safety_standards' ||
    /certifications?\s*&?\s*safety/i.test(h)
  ) {
    return 'team_certifications_safety';
  }
  if (
    sec.blockType === 'cta_banner' ||
    key === 'reserve-guide-cta' ||
    key === 'reserve_guide_cta' ||
    key === 'cta' ||
    /specific guide|reserve your guide/i.test(h)
  ) {
    return 'team_reserve_cta';
  }

  return null;
}

// ============================================================================
// 1. TEAM HERO & KEY TRUST METRICS (.team-hero-section)
// ============================================================================

export interface TeamTrustMetricItem {
  icon: TeamIconKey;
  value: string;
  label: string;
}

export interface TeamHeroData {
  layoutStyle: 'team_hero_showcase';
  title: string;
  description: string;
  backgroundImageUrl: string;
  trustMetrics: TeamTrustMetricItem[];
}

export const DEFAULT_TEAM_HERO_DATA: TeamHeroData = {
  layoutStyle: 'team_hero_showcase',
  title: 'Meet the Mountain Professionals Behind Namaste Hiking Trek',
  description:
    'Career expedition leaders, NATHM & NMA-certified mountain guides, wilderness first-responders, and an ethical porter team with decades of combined Himalayan experience.',
  backgroundImageUrl:
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80',
  trustMetrics: [
    { icon: 'calendar_check', value: '20+ Years', label: 'Operating Longevity' },
    { icon: 'award', value: '100% Licensed', label: 'Govt of Nepal & NATHM' },
    { icon: 'users', value: '13 Core Leaders', label: 'Permanent Field Staff' },
    { icon: 'shield_check', value: '100% Insured', label: 'Ethical Porter Welfare' },
  ],
};

const HERO_METRIC_ICON_FALLBACKS: TeamIconKey[] = [
  'calendar_check',
  'award',
  'users',
  'shield_check',
];

export function normalizeTeamHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TeamHeroData {
  const raw = asObj(contentJson);
  const rawMetrics = asArr<Record<string, unknown>>(raw.trustMetrics);
  const trustMetrics: TeamTrustMetricItem[] = rawMetrics
    .map((m, idx) => ({
      icon:
        (asStr(m.icon) as TeamIconKey) ||
        HERO_METRIC_ICON_FALLBACKS[idx % HERO_METRIC_ICON_FALLBACKS.length],
      value: asStr(m.value),
      label: asStr(m.label),
    }))
    .filter((m) => m.value || m.label);

  return {
    layoutStyle: 'team_hero_showcase',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_TEAM_HERO_DATA.title,
    description:
      asStr(raw.description) ||
      asStr(subheading) ||
      DEFAULT_TEAM_HERO_DATA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_TEAM_HERO_DATA.backgroundImageUrl,
    trustMetrics:
      trustMetrics.length > 0
        ? trustMetrics
        : DEFAULT_TEAM_HERO_DATA.trustMetrics.map((m) => ({ ...m })),
  };
}

export function serializeTeamHeroContent(
  existing: Record<string, unknown>,
  data: TeamHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'team_hero_showcase',
    heroStyle: 'team_hero_showcase',
    title: data.title,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    trustMetrics: data.trustMetrics,
  };
}

// ============================================================================
// 2 & 3. EXPEDITION LEADERSHIP (4-COL) & SENIOR GUIDES (3-COL)
// ============================================================================

export interface TeamProfileDetailRow {
  icon: TeamIconKey;
  label: string;
  value: string;
}

export interface TeamProfileCardItem {
  name: string;
  role: string;
  photoUrl: string;
  photoPosition: string;
  badgeLabel: string;
  badgeIcon: TeamIconKey;
  details: TeamProfileDetailRow[];
  quote: string;
  profileLabel: string;
  profileUrl: string;
  bookLabel: string;
  bookOpensInquiry: boolean;
  bookUrl: string;
}

export interface TeamProfileGridData {
  layoutStyle: 'team_leadership_grid' | 'team_guides_grid';
  heading: string;
  subheading: string;
  columns: 2 | 3 | 4;
  surface: 'slate' | 'white';
  members: TeamProfileCardItem[];
}

export const DEFAULT_TEAM_LEADERSHIP_DATA: TeamProfileGridData = {
  layoutStyle: 'team_leadership_grid',
  heading: 'Expedition Leadership',
  subheading:
    'Veteran high-altitude mountaineers overseeing guide training, emergency response protocols, and field operations.',
  columns: 4,
  surface: 'slate',
  members: [
    {
      name: 'Lal Gurung',
      role: 'Founder & Head of Trekking Operations',
      photoUrl: 'images/team/lal-gurung.avif',
      photoPosition: 'center 15%',
      badgeLabel: 'Dhading Native',
      badgeIcon: 'map_pin',
      details: [
        { icon: 'mountain', label: 'Experience', value: '20+ Years (100+ EBC, 80+ ABC, 80+ Mustang)' },
        { icon: 'shield_check', label: 'Certifications', value: 'NATHM & NMA Certified, Mountain Safety' },
        { icon: 'compass', label: 'Specialties', value: 'Guiding Standards, Route Planning, Mera Peak' },
        { icon: 'globe', label: 'Languages', value: 'English, Nepali, Hindi, Gurung' },
      ],
      quote:
        'Every Himalayan expedition begins with meticulous preparation and honest guidance from our home roots in Dhading.',
      profileLabel: 'View Profile →',
      profileUrl: 'team/lal-gurung',
      bookLabel: 'Book Lal →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
    {
      name: 'Kamal Gurung',
      role: 'Managing Director & Lead Guide',
      photoUrl: 'images/team/kamal-gurung.avif',
      photoPosition: 'center 25%',
      badgeLabel: 'Dhading Native',
      badgeIcon: 'map_pin',
      details: [
        { icon: 'mountain', label: 'Experience', value: '12+ Years (100+ EBC, 80+ Annapurna)' },
        { icon: 'shield_check', label: 'Certifications', value: 'NATHM Licensed, Wilderness First Aid' },
        { icon: 'compass', label: 'Specialties', value: 'Company Governance, Custom Itineraries, Lead Guiding' },
        { icon: 'globe', label: 'Languages', value: 'English, Nepali, Hindi' },
      ],
      quote:
        "We craft journeys that respect the mountain tempo and create lifelong connections with Nepal's local communities.",
      profileLabel: 'View Profile →',
      profileUrl: 'team/kamal-gurung',
      bookLabel: 'Book Kamal →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
    {
      name: 'Bhagawan Kumal',
      role: 'Senior Trekking Guide & Team Leader',
      photoUrl: 'images/team/bhagawan-kumal.avif',
      photoPosition: 'center 15%',
      badgeLabel: '22+ Yrs Veteran',
      badgeIcon: 'award',
      details: [
        { icon: 'mountain', label: 'Experience', value: '22+ Years (150+ EBC, 200+ ABC)' },
        { icon: 'graduation_cap', label: 'Education', value: "Bachelor's Degree in Humanities" },
        { icon: 'compass', label: 'Specialties', value: 'High Himalayan Passes, Group Dynamics' },
        { icon: 'globe', label: 'Languages', value: 'English, Nepali, Hindi, Korean' },
      ],
      quote:
        'Two decades on the trails taught me that patient leadership and unwavering safety are the keys to every summit.',
      profileLabel: 'View Profile →',
      profileUrl: 'team/bhagawan-kumal',
      bookLabel: 'Book Bhagawan →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
    {
      name: 'Bir Gurung ("Prince")',
      role: 'Mountain Guide & Trek Leader',
      photoUrl: 'images/team/bir-gurung.avif',
      photoPosition: 'center 20%',
      badgeLabel: 'Dhading Native',
      badgeIcon: 'map_pin',
      details: [
        { icon: 'mountain', label: 'Experience', value: '12+ Years (100+ EBC, 200+ Annapurna)' },
        { icon: 'graduation_cap', label: 'Education', value: "Bachelor's Degree, NATHM Licensed" },
        { icon: 'compass', label: 'Specialties', value: 'Thorong La, Cho La, Mountain Triage' },
        { icon: 'globe', label: 'Languages', value: 'English, Nepali, Hindi' },
      ],
      quote:
        'True mountain leadership is staying calm when conditions change and guiding every trekker safely across the pass.',
      profileLabel: 'View Profile →',
      profileUrl: 'team/bir-gurung',
      bookLabel: 'Book Bir →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
  ],
};

export const DEFAULT_TEAM_GUIDES_DATA: TeamProfileGridData = {
  layoutStyle: 'team_guides_grid',
  heading: 'Senior Licensed Mountain Guides',
  subheading:
    'Government-licensed lead guides with wilderness medical certifications, daily SpO2 health tracking, and decades of high-altitude experience.',
  columns: 3,
  surface: 'white',
  members: [
    {
      name: 'David Gurung',
      role: 'Adventure Trekking Guide',
      photoUrl: 'images/team/david-gurung.avif',
      photoPosition: 'center center',
      badgeLabel: 'B.A. Tourism Graduate',
      badgeIcon: 'graduation_cap',
      details: [
        { icon: 'mountain', label: 'Experience', value: '7 Years (Everest, ABC, Poon Hill)' },
        { icon: 'shield_check', label: 'Certifications', value: 'NATHM, B.A. in Tourism' },
        { icon: 'compass', label: 'Specialties', value: 'Solo Trekkers, Pacing, Photography' },
        { icon: 'globe', label: 'Languages', value: 'English, Nepali, Hindi' },
      ],
      quote: 'Trekking should feel inspiring, never rushed. I focus on comfortable pacing.',
      profileLabel: 'View Profile →',
      profileUrl: 'team/david-gurung',
      bookLabel: 'Book David →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
    {
      name: 'Hemlal Gurung',
      role: 'Adventure Mountain Guide',
      photoUrl: 'images/team/hemlal-gurung.avif',
      photoPosition: 'center center',
      badgeLabel: 'Top-Rated Leader',
      badgeIcon: 'star',
      details: [
        { icon: 'mountain', label: 'Experience', value: '9 Years (25+ EBC, 15+ Annapurna)' },
        { icon: 'graduation_cap', label: 'Education', value: '+2 in Business Studies' },
        { icon: 'compass', label: 'Specialties', value: 'Teahouse Logistics, Crisis Calm' },
        { icon: 'globe', label: 'Languages', value: 'English, Nepali, Hindi' },
      ],
      quote:
        'When flight delays hit, staying calm and caring for our guests makes all the difference.',
      profileLabel: 'View Profile →',
      profileUrl: 'team/hemlal-gurung',
      bookLabel: 'Book Hemlal →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
    {
      name: 'Ganga Gurung',
      role: 'Mountain Trekking Guide',
      photoUrl: 'images/team/ganga-gurung.avif',
      photoPosition: 'center center',
      badgeLabel: 'Dhading Native',
      badgeIcon: 'map_pin',
      details: [
        { icon: 'mountain', label: 'Experience', value: '8+ Years (30+ EBC, 15+ ABC)' },
        { icon: 'shield_check', label: 'Certifications', value: 'Wilderness First Aid, NATHM' },
        { icon: 'compass', label: 'Specialties', value: 'Client Comfort, Pacing Support' },
        { icon: 'globe', label: 'Languages', value: 'English, Nepali, Hindi' },
      ],
      quote: "True hospitality in the Himalayas means listening to every trekker's needs.",
      profileLabel: 'View Profile →',
      profileUrl: 'team/ganga-gurung',
      bookLabel: 'Book Ganga →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
    {
      name: 'Surya Bahadur Kumal',
      role: 'Adventure Mountain Guide',
      photoUrl: 'images/team/surya-bahadur-kumal.avif',
      photoPosition: 'center center',
      badgeLabel: 'Korean Specialist',
      badgeIcon: 'globe',
      details: [
        { icon: 'mountain', label: 'Experience', value: '8+ Years (20+ EBC, 15+ ABC)' },
        { icon: 'graduation_cap', label: 'Education', value: '+2 Education' },
        { icon: 'compass', label: 'Specialties', value: 'Korean Clients, Porter Coordination' },
        { icon: 'globe', label: 'Languages', value: 'English, Korean, Nepali, Hindi' },
      ],
      quote: 'Clear communication across cultures ensures everyone feels respected on the trail.',
      profileLabel: 'View Profile →',
      profileUrl: 'team/surya-bahadur-kumal',
      bookLabel: 'Book Surya →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
    {
      name: 'Suman Gurung',
      role: 'Adventure Trekking Guide',
      photoUrl: 'images/team/suman-gurung.avif',
      photoPosition: 'center center',
      badgeLabel: 'Remote Route Expert',
      badgeIcon: 'compass',
      details: [
        { icon: 'mountain', label: 'Experience', value: '7 Years (Kanchenjunga, Manaslu)' },
        { icon: 'shield_check', label: 'Certifications', value: 'High-Altitude Safety' },
        { icon: 'compass', label: 'Specialties', value: 'Remote Camping, Wild Pass Crossings' },
        { icon: 'globe', label: 'Languages', value: 'Nepali, English, Hindi' },
      ],
      quote: 'On rugged trails like Kanchenjunga, meticulous preparation is everything.',
      profileLabel: 'View Profile →',
      profileUrl: 'team/suman-gurung',
      bookLabel: 'Book Suman →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
    {
      name: 'Ram Gurung',
      role: 'Mountain Trekking Guide',
      photoUrl: 'images/team/ram-gurung.avif',
      photoPosition: 'center center',
      badgeLabel: 'Dhading Native',
      badgeIcon: 'map_pin',
      details: [
        { icon: 'mountain', label: 'Experience', value: '6+ Years (Everest, Annapurna)' },
        { icon: 'compass', label: 'Specialties', value: 'High Alpine Pacing, Safety Checks' },
        { icon: 'globe', label: 'Languages', value: 'Nepali, English, Hindi' },
      ],
      quote: 'The safety of every guest and porter is our shared responsibility every single day.',
      profileLabel: 'View Profile →',
      profileUrl: 'team/ram-gurung',
      bookLabel: 'Book Ram →',
      bookOpensInquiry: true,
      bookUrl: '/custom-plan',
    },
  ],
};

function inferDetailIcon(label: string, idx: number): TeamIconKey {
  const l = label.toLowerCase();
  if (l.includes('exp')) return 'mountain';
  if (l.includes('cert')) return 'shield_check';
  if (l.includes('edu')) return 'graduation_cap';
  if (l.includes('spec')) return 'compass';
  if (l.includes('lang')) return 'globe';
  const order: TeamIconKey[] = ['mountain', 'shield_check', 'compass', 'globe'];
  return order[idx % order.length];
}

export function normalizeTeamProfileGridData(
  variant: 'team_leadership_grid' | 'team_guides_grid',
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TeamProfileGridData {
  const defaults =
    variant === 'team_leadership_grid'
      ? DEFAULT_TEAM_LEADERSHIP_DATA
      : DEFAULT_TEAM_GUIDES_DATA;
  const raw = asObj(contentJson);
  const rawMembers = asArr<Record<string, unknown>>(raw.members);

  const members: TeamProfileCardItem[] = rawMembers
    .map((m) => {
      const name = asStr(m.name);
      const firstName = name.split(/\s+/)[0] || 'Guide';
      const rawDetails = asArr<Record<string, unknown>>(m.details);
      let details: TeamProfileDetailRow[] = rawDetails
        .map((d, idx) => ({
          icon: (asStr(d.icon) as TeamIconKey) || inferDetailIcon(asStr(d.label), idx),
          label: asStr(d.label),
          value: asStr(d.value),
        }))
        .filter((d) => d.label || d.value);

      if (details.length === 0) {
        const exp = asStr(m.experience);
        if (exp) details.push({ icon: 'mountain', label: 'Experience', value: exp });
      }

      return {
        name,
        role: asStr(m.role) || 'Mountain Guide',
        photoUrl: asStr(m.photoUrl),
        photoPosition: asStr(m.photoPosition) || 'center 20%',
        badgeLabel: asStr(m.badgeLabel) || 'Certified Guide',
        badgeIcon: (asStr(m.badgeIcon) as TeamIconKey) || 'map_pin',
        details:
          details.length > 0
            ? details
            : ([
                { icon: 'mountain', label: 'Experience', value: '' },
                { icon: 'shield_check', label: 'Certifications', value: '' },
                { icon: 'compass', label: 'Specialties', value: '' },
                { icon: 'globe', label: 'Languages', value: '' },
              ] as TeamProfileDetailRow[]),
        quote: asStr(m.quote) || asStr(m.bio),
        profileLabel: asStr(m.profileLabel) || 'View Profile →',
        profileUrl: asStr(m.profileUrl),
        bookLabel: asStr(m.bookLabel) || `Book ${firstName} →`,
        bookOpensInquiry: asBool(m.bookOpensInquiry, true),
        bookUrl: asStr(m.bookUrl) || '/custom-plan',
      };
    })
    .filter((m) => m.name || m.role || m.photoUrl);

  const rawCols = Number(raw.columns);
  const columns: 2 | 3 | 4 =
    rawCols === 2 || rawCols === 3 || rawCols === 4 ? rawCols : defaults.columns;
  const surface: 'slate' | 'white' =
    raw.surface === 'slate' || raw.surface === 'white' ? raw.surface : defaults.surface;

  return {
    layoutStyle: variant,
    heading: asStr(raw.heading) || asStr(heading) || defaults.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || defaults.subheading,
    columns,
    surface,
    members:
      members.length > 0
        ? members
        : defaults.members.map((m) => ({
            ...m,
            details: m.details.map((d) => ({ ...d })),
          })),
  };
}

export function serializeTeamProfileGridContent(
  existing: Record<string, unknown>,
  data: TeamProfileGridData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: data.layoutStyle,
    heading: data.heading,
    subheading: data.subheading,
    columns: data.columns,
    surface: data.surface,
    members: data.members.map((m) => ({
      ...m,
      experience: m.details.find((d) => /exp/i.test(d.label))?.value || '',
      bio: m.quote,
    })),
  };
}

// ============================================================================
// 4. ETHICAL PORTER WELFARE (.porter-welfare)
// ============================================================================

export interface TeamPorterStandardItem {
  icon: TeamIconKey;
  title: string;
  description: string;
}

export interface TeamPorterWelfareData {
  layoutStyle: 'team_porter_welfare';
  heading: string;
  subheading: string;
  standards: TeamPorterStandardItem[];
}

export const DEFAULT_TEAM_PORTER_WELFARE_DATA: TeamPorterWelfareData = {
  layoutStyle: 'team_porter_welfare',
  heading: 'Our Field Support Crew & Porters',
  subheading:
    'Porters and assistant crew are the true backbone of Himalayan expeditions. We enforce non-negotiable ethical standards for every member of our trail family.',
  standards: [
    {
      icon: 'scale',
      title: '20–25 kg Load Cap',
      description:
        'Strict load limitations checked and weighed before leaving trailheads. Never overloaded.',
    },
    {
      icon: 'shield_plus',
      title: 'Medical & Evacuation Insurance',
      description:
        'Every porter is insured for medical treatment and emergency helicopter evacuation up to 6,000m.',
    },
    {
      icon: 'tent',
      title: 'Alpine Gear & Lodging',
      description:
        'Windproof jackets, insulated boots, warm sleeping gear, and paid teahouse beds and meals.',
    },
    {
      icon: 'banknote',
      title: 'Fair & Direct Wages',
      description:
        'Wages paid above the TAAN minimum directly to porters without middleman deductions.',
    },
  ],
};

const PORTER_ICON_FALLBACKS: TeamIconKey[] = ['scale', 'shield_plus', 'tent', 'banknote'];

export function normalizeTeamPorterWelfareData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TeamPorterWelfareData {
  const raw = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(raw.standards).length > 0
      ? asArr<Record<string, unknown>>(raw.standards)
      : asArr<Record<string, unknown>>(raw.items);

  const standards: TeamPorterStandardItem[] = rawList
    .map((item, idx) => ({
      icon:
        (asStr(item.icon || item.badge) as TeamIconKey) ||
        PORTER_ICON_FALLBACKS[idx % PORTER_ICON_FALLBACKS.length],
      title: asStr(item.title),
      description: asStr(item.description),
    }))
    .filter((s) => s.title || s.description);

  return {
    layoutStyle: 'team_porter_welfare',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_TEAM_PORTER_WELFARE_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_TEAM_PORTER_WELFARE_DATA.subheading,
    standards:
      standards.length > 0
        ? standards
        : DEFAULT_TEAM_PORTER_WELFARE_DATA.standards.map((s) => ({ ...s })),
  };
}

export function serializeTeamPorterWelfareContent(
  existing: Record<string, unknown>,
  data: TeamPorterWelfareData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'team_porter_welfare',
    heading: data.heading,
    subheading: data.subheading,
    standards: data.standards,
    items: data.standards.map((s) => ({
      badge: s.icon,
      title: s.title,
      description: s.description,
    })),
  };
}

// ============================================================================
// 5. LOGISTICS, CULTURE & FIELD SUPPORT SPECIALISTS + KATHMANDU OPS HUB
// ============================================================================

export interface TeamSupportSpecialistItem {
  name: string;
  role: string;
  photoUrl: string;
  bio: string;
  statsLine: string;
  profileLabel: string;
  profileUrl: string;
}

export interface TeamOpsHubItem {
  icon: TeamIconKey;
  title: string;
  description: string;
}

export interface TeamSupportOperationsData {
  layoutStyle: 'team_support_operations';
  heading: string;
  subheading: string;
  specialists: TeamSupportSpecialistItem[];
  operationsHub: TeamOpsHubItem[];
}

export const DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA: TeamSupportOperationsData = {
  layoutStyle: 'team_support_operations',
  heading: 'Logistics, Culture & Field Support Specialists',
  subheading:
    'The essential professionals managing trail permits, equipment staging, cultural immersions, and 24/7 Kathmandu crisis coordination.',
  specialists: [
    {
      name: 'Jiban Gurung',
      role: 'Route Logistics & Guide',
      photoUrl: 'images/team/jiban-gurung.avif',
      bio: '8 years experience. Specialist in Tibet overland tour logistics, teahouse reservations, and managing porter team rotations across high passes.',
      statsLine: '40+ EBC · 30+ ABC · 20+ Mustang',
      profileLabel: 'View Full Profile →',
      profileUrl: 'team/jiban-gurung',
    },
    {
      name: 'Kapil Jung Kunwar',
      role: 'Cultural City & Heritage Guide',
      photoUrl: 'images/team/kapil-jung-kunwar.avif',
      bio: '14 years experience. Expert storyteller leading immersions through UNESCO World Heritage sites across Kathmandu, Patan, and Bhaktapur.',
      statsLine: 'Kathmandu Valley Native · English & Hindi',
      profileLabel: 'View Full Profile →',
      profileUrl: 'team/kapil-jung-kunwar',
    },
    {
      name: 'Nishan Gurung',
      role: 'Field Operations & Gear Logistics',
      photoUrl: 'images/team/nishan-gurung.avif',
      bio: '5+ years experience. Coordinates medical kit staging, gear dispatch, and mountain flight contingencies for Everest and Annapurna expeditions.',
      statsLine: 'Trail Operations Crew Leader',
      profileLabel: 'View Full Profile →',
      profileUrl: 'team/nishan-gurung',
    },
  ],
  operationsHub: [
    {
      icon: 'clipboard_check',
      title: 'Permit & TIMS Desk',
      description:
        'Direct government processing for Sagarmatha, Annapurna, and Restricted Area Permits.',
    },
    {
      icon: 'compass',
      title: 'Trip Planners & Advisers',
      description:
        'Pre-trip consultations, personalized packing checks, and realistic fitness planning.',
    },
    {
      icon: 'plane',
      title: 'Lukla Flight Dispatch',
      description:
        'Daily radar tracking and overland 4WD vehicle staging when flights face weather delays.',
    },
    {
      icon: 'headset',
      title: '24/7 Rescue Coordinator',
      description:
        'Immediate liaison with insurance providers and helicopter operators for rapid mountain evacuation.',
    },
  ],
};

const OPS_ICON_FALLBACKS: TeamIconKey[] = ['clipboard_check', 'compass', 'plane', 'headset'];

export function normalizeTeamSupportOperationsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TeamSupportOperationsData {
  const raw = asObj(contentJson);
  const rawSpec =
    asArr<Record<string, unknown>>(raw.specialists).length > 0
      ? asArr<Record<string, unknown>>(raw.specialists)
      : asArr<Record<string, unknown>>(raw.members);

  const specialists: TeamSupportSpecialistItem[] = rawSpec
    .map((m) => ({
      name: asStr(m.name),
      role: asStr(m.role),
      photoUrl: asStr(m.photoUrl),
      bio: asStr(m.bio),
      statsLine: asStr(m.statsLine) || asStr(m.experience),
      profileLabel: asStr(m.profileLabel) || 'View Full Profile →',
      profileUrl: asStr(m.profileUrl),
    }))
    .filter((m) => m.name || m.role);

  const rawOps = asArr<Record<string, unknown>>(raw.operationsHub);
  const operationsHub: TeamOpsHubItem[] = rawOps
    .map((o, idx) => ({
      icon:
        (asStr(o.icon) as TeamIconKey) ||
        OPS_ICON_FALLBACKS[idx % OPS_ICON_FALLBACKS.length],
      title: asStr(o.title),
      description: asStr(o.description),
    }))
    .filter((o) => o.title || o.description);

  return {
    layoutStyle: 'team_support_operations',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA.subheading,
    specialists:
      specialists.length > 0
        ? specialists
        : DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA.specialists.map((s) => ({ ...s })),
    operationsHub:
      operationsHub.length > 0
        ? operationsHub
        : DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA.operationsHub.map((o) => ({ ...o })),
  };
}

export function serializeTeamSupportOperationsContent(
  existing: Record<string, unknown>,
  data: TeamSupportOperationsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'team_support_operations',
    heading: data.heading,
    subheading: data.subheading,
    specialists: data.specialists,
    operationsHub: data.operationsHub,
    members: data.specialists.map((s) => ({
      name: s.name,
      role: s.role,
      experience: s.statsLine,
      bio: s.bio,
      photoUrl: s.photoUrl,
      profileUrl: s.profileUrl,
    })),
  };
}

// ============================================================================
// 6. GUIDE CERTIFICATIONS & SAFETY STANDARDS (.cert-section / .cert-grid)
// ============================================================================

export interface TeamCertificationItem {
  icon: TeamIconKey;
  code: string;
  title: string;
  description: string;
  footerLabel: string;
}

export interface TeamCertificationsData {
  layoutStyle: 'team_certifications_safety';
  heading: string;
  subheading: string;
  certifications: TeamCertificationItem[];
}

export const DEFAULT_TEAM_CERTIFICATIONS_DATA: TeamCertificationsData = {
  layoutStyle: 'team_certifications_safety',
  heading: 'Guide Certifications & Safety Standards',
  subheading:
    'Every guide on our team holds verified government licenses and wilderness medical certifications.',
  certifications: [
    {
      icon: 'award',
      code: 'NATHM',
      title: 'Licensed Trekking Guide',
      description:
        'Certified by National Academy of Tourism and Hotel Management (Govt of Nepal).',
      footerLabel: 'Govt. of Nepal Certified',
    },
    {
      icon: 'shield_plus',
      code: 'WFR',
      title: 'Wilderness First Responder',
      description:
        'Trained in mountain medical emergencies, acute altitude sickness triage, and hypothermia care.',
      footerLabel: 'Altitude & Trauma Triage',
    },
    {
      icon: 'mountain',
      code: 'NMA',
      title: 'Alpine Mountain Rescue',
      description:
        'Trained by Nepal Mountaineering Association in rope rescue and alpine evacuation techniques.',
      footerLabel: 'Nepal Mountaineering Assoc.',
    },
    {
      icon: 'leaf',
      code: 'TAAN',
      title: 'Responsible Tourism',
      description:
        'Certified environmental stewardship, Leave No Trace practices, and trail cultural ethics.',
      footerLabel: 'Leave No Trace Standard',
    },
  ],
};

const CERT_ICON_FALLBACKS: TeamIconKey[] = ['award', 'shield_plus', 'mountain', 'leaf'];
const CERT_CODES_FALLBACK = ['NATHM', 'WFR', 'NMA', 'TAAN'];

export function normalizeTeamCertificationsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TeamCertificationsData {
  const raw = asObj(contentJson);
  const rawList =
    asArr<Record<string, unknown>>(raw.certifications).length > 0
      ? asArr<Record<string, unknown>>(raw.certifications)
      : asArr<Record<string, unknown>>(raw.items);

  const certifications: TeamCertificationItem[] = rawList
    .map((c, idx) => ({
      icon:
        (asStr(c.icon) as TeamIconKey) ||
        CERT_ICON_FALLBACKS[idx % CERT_ICON_FALLBACKS.length],
      code:
        asStr(c.code) ||
        asStr(c.badge) ||
        CERT_CODES_FALLBACK[idx % CERT_CODES_FALLBACK.length],
      title: asStr(c.title),
      description: asStr(c.description),
      footerLabel: asStr(c.footerLabel) || 'Verified Standard',
    }))
    .filter((c) => c.title || c.code);

  return {
    layoutStyle: 'team_certifications_safety',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_TEAM_CERTIFICATIONS_DATA.heading,
    subheading:
      asStr(raw.subheading) ||
      asStr(subheading) ||
      DEFAULT_TEAM_CERTIFICATIONS_DATA.subheading,
    certifications:
      certifications.length > 0
        ? certifications
        : DEFAULT_TEAM_CERTIFICATIONS_DATA.certifications.map((c) => ({ ...c })),
  };
}

export function serializeTeamCertificationsContent(
  existing: Record<string, unknown>,
  data: TeamCertificationsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'team_certifications_safety',
    heading: data.heading,
    subheading: data.subheading,
    certifications: data.certifications,
    items: data.certifications.map((c) => ({
      badge: c.code,
      title: c.title,
      description: c.description,
    })),
  };
}

// ============================================================================
// 7. RESERVE A SPECIFIC GUIDE CTA BANNER
// ============================================================================

export interface TeamReserveCtaData {
  layoutStyle: 'team_reserve_cta';
  heading: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaOpensInquiry: boolean;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  secondaryCtaNewTab: boolean;
}

export const DEFAULT_TEAM_RESERVE_CTA_DATA: TeamReserveCtaData = {
  layoutStyle: 'team_reserve_cta',
  heading: 'Want a Specific Guide for Your Trek?',
  description:
    'Whether you want senior leader Bhagawan Kumal for Everest Base Camp, high-pass specialist Bir Gurung for the Three Passes, or Korean-speaking guide Surya Kumal, contact us to reserve your guide.',
  backgroundImageUrl:
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80',
  primaryCtaLabel: 'Reserve Your Guide Today',
  primaryCtaOpensInquiry: true,
  primaryCtaUrl: '/custom-plan',
  secondaryCtaLabel: 'WhatsApp Us Now',
  secondaryCtaUrl: 'https://wa.me/9779849009919',
  secondaryCtaNewTab: true,
};

export function normalizeTeamReserveCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): TeamReserveCtaData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'team_reserve_cta',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_TEAM_RESERVE_CTA_DATA.heading,
    description:
      asStr(raw.description) ||
      asStr(raw.body) ||
      asStr(subheading) ||
      DEFAULT_TEAM_RESERVE_CTA_DATA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_TEAM_RESERVE_CTA_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) ||
      asStr(raw.ctaLabel) ||
      DEFAULT_TEAM_RESERVE_CTA_DATA.primaryCtaLabel,
    primaryCtaOpensInquiry: asBool(raw.primaryCtaOpensInquiry, true),
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) ||
      asStr(raw.ctaUrl) ||
      DEFAULT_TEAM_RESERVE_CTA_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(raw.secondaryCtaLabel) || DEFAULT_TEAM_RESERVE_CTA_DATA.secondaryCtaLabel,
    secondaryCtaUrl:
      asStr(raw.secondaryCtaUrl) || DEFAULT_TEAM_RESERVE_CTA_DATA.secondaryCtaUrl,
    secondaryCtaNewTab: asBool(raw.secondaryCtaNewTab, true),
  };
}

export function serializeTeamReserveCtaContent(
  existing: Record<string, unknown>,
  data: TeamReserveCtaData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'team_reserve_cta',
    heading: data.heading,
    description: data.description,
    body: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaOpensInquiry: data.primaryCtaOpensInquiry,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
    secondaryCtaNewTab: data.secondaryCtaNewTab,
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER FOR /team
// ============================================================================

export function buildTeamStarterSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_TEAM_HERO_DATA.title,
      subheading: DEFAULT_TEAM_HERO_DATA.description,
      contentJson: serializeTeamHeroContent({}, DEFAULT_TEAM_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'leadership-section',
      blockType: 'team_list',
      heading: DEFAULT_TEAM_LEADERSHIP_DATA.heading,
      subheading: DEFAULT_TEAM_LEADERSHIP_DATA.subheading,
      contentJson: serializeTeamProfileGridContent({}, DEFAULT_TEAM_LEADERSHIP_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'guides-section',
      blockType: 'team_list',
      heading: DEFAULT_TEAM_GUIDES_DATA.heading,
      subheading: DEFAULT_TEAM_GUIDES_DATA.subheading,
      contentJson: serializeTeamProfileGridContent({}, DEFAULT_TEAM_GUIDES_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'porter-welfare',
      blockType: 'feature_grid',
      heading: DEFAULT_TEAM_PORTER_WELFARE_DATA.heading,
      subheading: DEFAULT_TEAM_PORTER_WELFARE_DATA.subheading,
      contentJson: serializeTeamPorterWelfareContent({}, DEFAULT_TEAM_PORTER_WELFARE_DATA),
      sortOrder: 3,
      isVisible: true,
    },
    {
      sectionKey: 'support-section',
      blockType: 'team_list',
      heading: DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA.heading,
      subheading: DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA.subheading,
      contentJson: serializeTeamSupportOperationsContent({}, DEFAULT_TEAM_SUPPORT_OPERATIONS_DATA),
      sortOrder: 4,
      isVisible: true,
    },
    {
      sectionKey: 'certifications-safety',
      blockType: 'feature_grid',
      heading: DEFAULT_TEAM_CERTIFICATIONS_DATA.heading,
      subheading: DEFAULT_TEAM_CERTIFICATIONS_DATA.subheading,
      contentJson: serializeTeamCertificationsContent({}, DEFAULT_TEAM_CERTIFICATIONS_DATA),
      sortOrder: 5,
      isVisible: true,
    },
    {
      sectionKey: 'reserve-guide-cta',
      blockType: 'cta_banner',
      heading: DEFAULT_TEAM_RESERVE_CTA_DATA.heading,
      subheading: DEFAULT_TEAM_RESERVE_CTA_DATA.description,
      contentJson: serializeTeamReserveCtaContent({}, DEFAULT_TEAM_RESERVE_CTA_DATA),
      sortOrder: 6,
      isVisible: true,
    },
  ];
}
