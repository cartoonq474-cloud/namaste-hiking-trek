/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 4 sections of the Namaste Hiking Trek Fixed Departures page
 * (`fixed-departures.html` -> `/fixed-departures`).
 *
 * Sections on /fixed-departures:
 *  1. Fixed Departures Hero Banner       (`fixed_departures_hero`)
 *  2. Interactive Schedule & Private CTA (`fixed_departures_workspace`)
 *  3. How Fixed Departures Work (3 Steps)(`fixed_departures_how_it_works`)
 *  4. Fixed Departure FAQs Accordion     (`fixed_departures_faq`)
 */

import type { PageSectionItem } from '../components/ui/PageSectionBuilder';

export type FixedDeparturesSectionKind =
  | 'fixed_departures_hero'
  | 'fixed_departures_workspace'
  | 'fixed_departures_how_it_works'
  | 'fixed_departures_faq';

export const FIXED_DEPARTURES_SECTION_LABELS: Record<FixedDeparturesSectionKind, string> = {
  fixed_departures_hero: 'Fixed Departures Hero',
  fixed_departures_workspace: 'Schedule & Private CTA',
  fixed_departures_how_it_works: 'How Departures Work',
  fixed_departures_faq: 'Fixed Departure FAQs',
};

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

export function resolveFixedDeparturesSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): FixedDeparturesSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in FIXED_DEPARTURES_SECTION_LABELS) {
    return explicitStyle as FixedDeparturesSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'fixed-departures' && slug !== 'fixed_departures') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' || key === 'hero' || key.includes('fd-hero')) {
    return 'fixed_departures_hero';
  }
  if (
    key === 'departures-workspace' ||
    key === 'departures_workspace' ||
    key.includes('workspace') ||
    key.includes('schedule') ||
    sec.blockType === 'feature_grid'
  ) {
    return 'fixed_departures_workspace';
  }
  if (
    key === 'how-it-works' ||
    key === 'how_it_works' ||
    sec.blockType === 'timeline_steps' ||
    /how fixed departures work/i.test(h)
  ) {
    return 'fixed_departures_how_it_works';
  }
  if (key === 'faq' || key.includes('faq') || sec.blockType === 'faq_list') {
    return 'fixed_departures_faq';
  }

  return null;
}

// ============================================================================
// 1. HERO BANNER (section.fd-hero)
// ============================================================================

export type FixedDeparturesTrustIcon = 'shield' | 'users' | 'calendar' | 'star';

export interface FixedDeparturesTrustItem {
  icon: FixedDeparturesTrustIcon;
  label: string;
}

export interface FixedDeparturesHeroData {
  layoutStyle: 'fixed_departures_hero';
  breadcrumbHomeLabel: string;
  breadcrumbHomeUrl: string;
  breadcrumbCurrent: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  trustItems: FixedDeparturesTrustItem[];
  showPopularBar: boolean;
  popularLabel: string;
}

export const DEFAULT_FIXED_DEPARTURES_HERO_DATA: FixedDeparturesHeroData = {
  layoutStyle: 'fixed_departures_hero',
  breadcrumbHomeLabel: 'Home',
  breadcrumbHomeUrl: 'https://www.namastehikingtrek.com/',
  breadcrumbCurrent: 'Fixed Departures',
  eyebrow: 'Live 2027–2028 Group Schedule',
  title: 'Fixed Departure Treks in Nepal',
  subtitle:
    'Pick any trek from the filter bar to instantly see its upcoming guaranteed dates, live seat availability, and group-joining savings. Hold your spot free for 24 hours with zero deposit.',
  trustItems: [
    { icon: 'shield', label: 'Guaranteed to Run' },
    { icon: 'users', label: 'Small Groups (Max 12)' },
    { icon: 'calendar', label: 'Hold 24h · No Deposit' },
    { icon: 'star', label: '5.0 Rated Local Operator' },
  ],
  showPopularBar: true,
  popularLabel: 'Popular:',
};

export function normalizeFixedDeparturesHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): FixedDeparturesHeroData {
  const c = asObj(contentJson);
  const rawTrust = asArr<Record<string, unknown>>(c.trustItems);
  const trustItems: FixedDeparturesTrustItem[] =
    rawTrust.length > 0
      ? rawTrust.map((t, idx) => {
          const rawIcon = asStr(t.icon);
          const icon: FixedDeparturesTrustIcon =
            rawIcon === 'users' || rawIcon === 'calendar' || rawIcon === 'star' || rawIcon === 'shield'
              ? rawIcon
              : (['shield', 'users', 'calendar', 'star'][idx % 4] as FixedDeparturesTrustIcon);
          return { icon, label: asStr(t.label) };
        })
      : DEFAULT_FIXED_DEPARTURES_HERO_DATA.trustItems.map((it) => ({ ...it }));

  return {
    layoutStyle: 'fixed_departures_hero',
    breadcrumbHomeLabel: asStr(c.breadcrumbHomeLabel) || DEFAULT_FIXED_DEPARTURES_HERO_DATA.breadcrumbHomeLabel,
    breadcrumbHomeUrl: asStr(c.breadcrumbHomeUrl) || DEFAULT_FIXED_DEPARTURES_HERO_DATA.breadcrumbHomeUrl,
    breadcrumbCurrent: asStr(c.breadcrumbCurrent) || DEFAULT_FIXED_DEPARTURES_HERO_DATA.breadcrumbCurrent,
    eyebrow: asStr(c.eyebrow || c.badge) || DEFAULT_FIXED_DEPARTURES_HERO_DATA.eyebrow,
    title: asStr(c.title) || asStr(heading) || DEFAULT_FIXED_DEPARTURES_HERO_DATA.title,
    subtitle: asStr(c.subtitle) || asStr(subheading) || DEFAULT_FIXED_DEPARTURES_HERO_DATA.subtitle,
    trustItems,
    showPopularBar: asBool(c.showPopularBar, true),
    popularLabel: asStr(c.popularLabel) || DEFAULT_FIXED_DEPARTURES_HERO_DATA.popularLabel,
  };
}

export function serializeFixedDeparturesHeroContent(
  existing: Record<string, unknown> | null | undefined,
  data: FixedDeparturesHeroData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'fixed_departures_hero',
    heroStyle: 'fixed_departures_hero',
    breadcrumbHomeLabel: data.breadcrumbHomeLabel,
    breadcrumbHomeUrl: data.breadcrumbHomeUrl,
    breadcrumbCurrent: data.breadcrumbCurrent,
    eyebrow: data.eyebrow,
    badge: data.eyebrow,
    title: data.title,
    subtitle: data.subtitle,
    trustItems: data.trustItems,
    showPopularBar: data.showPopularBar,
    popularLabel: data.popularLabel,
  };
}

// ============================================================================
// 2. INTERACTIVE WORKSPACE & PRIVATE BANNER (.fd-layout-section)
// ============================================================================

export interface FixedDeparturesPrivateBanner {
  enabled: boolean;
  heading: string;
  description: string;
  primaryCtaLabel: string;
  inquiryTitle: string;
  whatsappLabel: string;
  whatsappUrl: string;
}

export interface FixedDeparturesWorkspaceData {
  layoutStyle: 'fixed_departures_workspace';
  sidebarTitle: string;
  searchPlaceholder: string;
  mobileFilterLabel: string;
  showAllTreksLabel: string;
  seasonLegend: string;
  resultsTitle: string;
  resultsSub: string;
  loadMoreLabel: string;
  privateBanner: FixedDeparturesPrivateBanner;
}

export const DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA: FixedDeparturesWorkspaceData = {
  layoutStyle: 'fixed_departures_workspace',
  sidebarTitle: 'Filter Departures',
  searchPlaceholder: 'Search trek packages…',
  mobileFilterLabel: 'Filter Packages',
  showAllTreksLabel: 'Show all 39 packages',
  seasonLegend: 'Peak Nepal Trekking Season (Mar–May & Sep–Nov)',
  resultsTitle: 'Upcoming Fixed Departures',
  resultsSub: 'Loading available small-group departures…',
  loadMoreLabel: 'Show More Departures',
  privateBanner: {
    enabled: true,
    heading: "Don't see your ideal departure date?",
    description:
      'Start any of our 39 Nepal treks privately on the exact day you land — tailored to your group size, pace, and lodge comfort.',
    primaryCtaLabel: 'Request Private Date',
    inquiryTitle: 'Custom Private Departure',
    whatsappLabel: 'Chat on WhatsApp',
    whatsappUrl: 'https://wa.me/9779849009919',
  },
};

export function normalizeFixedDeparturesWorkspaceData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): FixedDeparturesWorkspaceData {
  const c = asObj(contentJson);
  const pb = asObj(c.privateBanner);
  const defPb = DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.privateBanner;

  return {
    layoutStyle: 'fixed_departures_workspace',
    sidebarTitle: asStr(c.sidebarTitle) || DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.sidebarTitle,
    searchPlaceholder: asStr(c.searchPlaceholder) || DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.searchPlaceholder,
    mobileFilterLabel: asStr(c.mobileFilterLabel) || DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.mobileFilterLabel,
    showAllTreksLabel: asStr(c.showAllTreksLabel) || DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.showAllTreksLabel,
    seasonLegend: asStr(c.seasonLegend) || DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.seasonLegend,
    resultsTitle: asStr(c.resultsTitle) || asStr(heading) || DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.resultsTitle,
    resultsSub: asStr(c.resultsSub) || asStr(subheading) || DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.resultsSub,
    loadMoreLabel: asStr(c.loadMoreLabel) || DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.loadMoreLabel,
    privateBanner: {
      enabled: asBool(pb.enabled, true),
      heading: asStr(pb.heading) || defPb.heading,
      description: asStr(pb.description) || defPb.description,
      primaryCtaLabel: asStr(pb.primaryCtaLabel) || defPb.primaryCtaLabel,
      inquiryTitle: asStr(pb.inquiryTitle) || defPb.inquiryTitle,
      whatsappLabel: typeof pb.whatsappLabel === 'string' ? pb.whatsappLabel : defPb.whatsappLabel,
      whatsappUrl: asStr(pb.whatsappUrl) || defPb.whatsappUrl,
    },
  };
}

export function serializeFixedDeparturesWorkspaceContent(
  existing: Record<string, unknown> | null | undefined,
  data: FixedDeparturesWorkspaceData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'fixed_departures_workspace',
    sidebarTitle: data.sidebarTitle,
    searchPlaceholder: data.searchPlaceholder,
    mobileFilterLabel: data.mobileFilterLabel,
    showAllTreksLabel: data.showAllTreksLabel,
    seasonLegend: data.seasonLegend,
    resultsTitle: data.resultsTitle,
    resultsSub: data.resultsSub,
    loadMoreLabel: data.loadMoreLabel,
    privateBanner: data.privateBanner,
  };
}

// ============================================================================
// 3. HOW FIXED DEPARTURES WORK (.fd-how-section)
// ============================================================================

export interface FixedDeparturesStepItem {
  stepNumber: string;
  title: string;
  description: string;
}

export interface FixedDeparturesHowItWorksData {
  layoutStyle: 'fixed_departures_how_it_works';
  heading: string;
  subtitle: string;
  steps: FixedDeparturesStepItem[];
}

export const DEFAULT_FIXED_DEPARTURES_HOW_DATA: FixedDeparturesHowItWorksData = {
  layoutStyle: 'fixed_departures_how_it_works',
  heading: 'How Fixed Departures Work',
  subtitle:
    'Book into an existing small group led by our licensed local Sherpa team — from first inquiry to summit sunrise.',
  steps: [
    {
      stepNumber: '1',
      title: 'Choose Your Trek & Date',
      description:
        'Use the sticky filter sidebar to check any trek like Everest Base Camp or Manaslu Circuit, then compare guaranteed dates, spaces left, and group savings.',
    },
    {
      stepNumber: '2',
      title: 'Hold Free 24h or Confirm',
      description:
        'Place a free 24-hour hold with no deposit while you book flights, or lock in your seat right away with a 20% deposit and receive instant trip paperwork.',
    },
    {
      stepNumber: '3',
      title: 'Trek with Licensed Experts',
      description:
        'Meet our Kathmandu operations team before departure, collect your permits and briefing, and hit the trail with NATHM-licensed Sherpa guides and full safety support.',
    },
  ],
};

export function normalizeFixedDeparturesHowData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): FixedDeparturesHowItWorksData {
  const c = asObj(contentJson);
  const rawSteps = asArr<Record<string, unknown>>(c.steps);
  const steps: FixedDeparturesStepItem[] =
    rawSteps.length > 0
      ? rawSteps.map((s, idx) => ({
          stepNumber: asStr(s.stepNumber) || String(idx + 1),
          title: asStr(s.title),
          description: asStr(s.description),
        }))
      : DEFAULT_FIXED_DEPARTURES_HOW_DATA.steps.map((s) => ({ ...s }));

  return {
    layoutStyle: 'fixed_departures_how_it_works',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_FIXED_DEPARTURES_HOW_DATA.heading,
    subtitle: asStr(c.subtitle) || asStr(subheading) || DEFAULT_FIXED_DEPARTURES_HOW_DATA.subtitle,
    steps,
  };
}

export function serializeFixedDeparturesHowContent(
  existing: Record<string, unknown> | null | undefined,
  data: FixedDeparturesHowItWorksData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'fixed_departures_how_it_works',
    heading: data.heading,
    subtitle: data.subtitle,
    steps: data.steps,
  };
}

// ============================================================================
// 4. FIXED DEPARTURE FAQS (#faq.fd-faq-section)
// ============================================================================

export interface FixedDeparturesFaqItem {
  question: string;
  answer: string;
}

export interface FixedDeparturesFaqData {
  layoutStyle: 'fixed_departures_faq';
  heading: string;
  subtitle: string;
  items: FixedDeparturesFaqItem[];
}

export const DEFAULT_FIXED_DEPARTURES_FAQ_DATA: FixedDeparturesFaqData = {
  layoutStyle: 'fixed_departures_faq',
  heading: 'Fixed Departure FAQs',
  subtitle: 'Everything you need to know about joining our guaranteed small-group treks in Nepal.',
  items: [
    {
      question: 'Are Namaste Hiking Trek fixed departures guaranteed to run?',
      answer:
        'Yes. Every departure marked Guaranteed is confirmed to operate even if no additional trekkers join the group, so you can safely purchase international flights.',
    },
    {
      question: 'How does the 24-hour free hold work?',
      answer:
        'Click Hold 24h, no deposit on any date card to submit a zero-deposit hold request. Our Kathmandu team holds your spot for 24 hours while you verify flights or consult friends — no credit card required.',
    },
    {
      question: 'What deposit is required to confirm my seat?',
      answer:
        'Standard treks (Everest, Annapurna, Langtang) require a 20% advance deposit to secure your guide, permits, and lodge rooms. Restricted area treks and peak climbing expeditions may carry a higher permit deposit.',
    },
    {
      question: 'Can solo travelers join a fixed departure group?',
      answer:
        'Yes! Solo travelers regularly join our fixed departures to share the experience with like-minded hikers, benefit from group-joining pricing, and trek in a capped group of 10–12 travelers.',
    },
    {
      question: 'Why do some treks show savings compared to small-group rates?',
      answer:
        "Joining a fixed group spreads guide, transport, and logistics costs across more trekkers. The strikethrough rate reflects our official 2–4 person small-group or solo rate from the trek's tiered price sheet so you can see your exact per-person savings.",
    },
    {
      question: 'What if I want to start on a date not shown here?',
      answer:
        'Every route can be arranged as a private trek on your exact arrival dates. Click Request Private Date or message us on WhatsApp at +977 984-9009919 and we will respond within 4 hours.',
    },
  ],
};

export function normalizeFixedDeparturesFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): FixedDeparturesFaqData {
  const c = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(c.items);
  const items: FixedDeparturesFaqItem[] =
    rawItems.length > 0
      ? rawItems.map((it) => ({
          question: asStr(it.question),
          answer: asStr(it.answer),
        }))
      : DEFAULT_FIXED_DEPARTURES_FAQ_DATA.items.map((it) => ({ ...it }));

  return {
    layoutStyle: 'fixed_departures_faq',
    heading: asStr(c.heading) || asStr(heading) || DEFAULT_FIXED_DEPARTURES_FAQ_DATA.heading,
    subtitle: asStr(c.subtitle) || asStr(subheading) || DEFAULT_FIXED_DEPARTURES_FAQ_DATA.subtitle,
    items,
  };
}

export function serializeFixedDeparturesFaqContent(
  existing: Record<string, unknown> | null | undefined,
  data: FixedDeparturesFaqData
): Record<string, unknown> {
  return {
    ...asObj(existing),
    layoutStyle: 'fixed_departures_faq',
    heading: data.heading,
    subtitle: data.subtitle,
    items: data.items,
  };
}

// ============================================================================
// STARTER LAYOUT BUILDER FOR /fixed-departures
// ============================================================================

export function buildDefaultFixedDeparturesSections(): PageSectionItem[] {
  return [
    {
      sectionKey: 'hero',
      blockType: 'hero_banner',
      heading: DEFAULT_FIXED_DEPARTURES_HERO_DATA.title,
      subheading: DEFAULT_FIXED_DEPARTURES_HERO_DATA.subtitle,
      contentJson: serializeFixedDeparturesHeroContent({}, DEFAULT_FIXED_DEPARTURES_HERO_DATA),
      sortOrder: 0,
      isVisible: true,
    },
    {
      sectionKey: 'departures-workspace',
      blockType: 'feature_grid',
      heading: DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.resultsTitle,
      subheading: DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA.resultsSub,
      contentJson: serializeFixedDeparturesWorkspaceContent({}, DEFAULT_FIXED_DEPARTURES_WORKSPACE_DATA),
      sortOrder: 1,
      isVisible: true,
    },
    {
      sectionKey: 'how-it-works',
      blockType: 'timeline_steps',
      heading: DEFAULT_FIXED_DEPARTURES_HOW_DATA.heading,
      subheading: DEFAULT_FIXED_DEPARTURES_HOW_DATA.subtitle,
      contentJson: serializeFixedDeparturesHowContent({}, DEFAULT_FIXED_DEPARTURES_HOW_DATA),
      sortOrder: 2,
      isVisible: true,
    },
    {
      sectionKey: 'faq',
      blockType: 'faq_list',
      heading: DEFAULT_FIXED_DEPARTURES_FAQ_DATA.heading,
      subheading: DEFAULT_FIXED_DEPARTURES_FAQ_DATA.subtitle,
      contentJson: serializeFixedDeparturesFaqContent({}, DEFAULT_FIXED_DEPARTURES_FAQ_DATA),
      sortOrder: 3,
      isVisible: true,
    },
  ];
}
