/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 15 sections of the Namaste Hiking Trek About Us page (about-us.html).
 */

export type AboutUsSectionKind =
  | 'about_hero_showcase'
  | 'about_quick_facts'
  | 'about_why_us'
  | 'about_our_story'
  | 'about_our_team'
  | 'about_routes_explorer'
  | 'about_how_we_work'
  | 'about_safety_welfare'
  | 'about_responsible_travel'
  | 'about_pricing_breakdown'
  | 'about_reviews_showcase'
  | 'about_official_registrations'
  | 'about_booking_confidence'
  | 'about_faq_showcase'
  | 'about_contact_kathmandu';

export const ABOUT_US_SECTION_LABELS: Record<AboutUsSectionKind, string> = {
  about_hero_showcase: 'About Split Hero',
  about_quick_facts: 'Quick Facts & CTA',
  about_why_us: 'Why Travel With Us',
  about_our_story: 'Story & Milestones',
  about_our_team: 'Founder & Team Grid',
  about_routes_explorer: 'Routes & Regions',
  about_how_we_work: '5-Step Planning Flow',
  about_safety_welfare: 'Safety & Crew Welfare',
  about_responsible_travel: 'Responsible Travel',
  about_pricing_breakdown: 'Price Breakdown',
  about_reviews_showcase: 'Reviews & Protocol',
  about_official_registrations: 'Legal Registrations',
  about_booking_confidence: 'Booking Essentials',
  about_faq_showcase: 'About FAQ Accordion',
  about_contact_kathmandu: 'Kathmandu Office & Form',
};

export type AboutAccentTone = 'emerald' | 'alpine' | 'amber' | 'navy';

export type AboutIconKey =
  | 'user'
  | 'calendar'
  | 'clock'
  | 'map_pin'
  | 'message'
  | 'compass'
  | 'file_text'
  | 'heart'
  | 'sunrise'
  | 'mountain'
  | 'flag'
  | 'landmark'
  | 'waves'
  | 'sun'
  | 'map'
  | 'home'
  | 'leaf'
  | 'lifebuoy'
  | 'users'
  | 'file_check'
  | 'plane'
  | 'shield'
  | 'headphones'
  | 'credit_card'
  | 'refresh'
  | 'cloud_sun'
  | 'building';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveAboutPreviewUrl(src: string): string {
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

function asTone(val: unknown, fallback: AboutAccentTone): AboutAccentTone {
  return val === 'emerald' || val === 'alpine' || val === 'amber' || val === 'navy'
    ? val
    : fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 15 dedicated About Us Studio editors (used by both WebsitePageStudio
 * and PageSectionBuilder).
 */
export function resolveAboutUsSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): AboutUsSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in ABOUT_US_SECTION_LABELS) {
    return explicitStyle as AboutUsSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'about-us' && slug !== 'about') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' && (key === 'hero' || key.includes('hero'))) {
    return 'about_hero_showcase';
  }
  if (key === 'quick-facts' || key === 'quick_facts' || /who we are/i.test(h)) {
    return 'about_quick_facts';
  }
  if (key === 'why-us' || key === 'why_us' || /why travel with our team/i.test(h)) {
    return 'about_why_us';
  }
  if (key === 'our-story' || key === 'our_story' || /from dhading to namaste/i.test(h)) {
    return 'about_our_story';
  }
  if (key === 'our-team' || key === 'our_team' || /meet the people behind/i.test(h)) {
    return 'about_our_team';
  }
  if (key === 'routes' || key === 'routes_explorer' || /find a journey that fits/i.test(h)) {
    return 'about_routes_explorer';
  }
  if (key === 'how-we-work' || key === 'how_we_work' || /how we plan and support/i.test(h)) {
    return 'about_how_we_work';
  }
  if (
    key === 'safety-welfare' ||
    key === 'safety_welfare' ||
    /safety and support in the mountains/i.test(h)
  ) {
    return 'about_safety_welfare';
  }
  if (
    key === 'responsible-travel' ||
    key === 'responsible_travel' ||
    /responsible travel in daily practice/i.test(h)
  ) {
    return 'about_responsible_travel';
  }
  if (
    key === 'pricing-breakdown' ||
    key === 'pricing_breakdown' ||
    /what your trekking price supports/i.test(h)
  ) {
    return 'about_pricing_breakdown';
  }
  if (key === 'reviews' || /verified reviews & field experiences/i.test(h)) {
    return 'about_reviews_showcase';
  }
  if (
    key === 'official-registrations' ||
    key === 'official_registrations' ||
    /official registrations & legal/i.test(h)
  ) {
    return 'about_official_registrations';
  }
  if (
    key === 'booking-confidence' ||
    key === 'booking_confidence' ||
    /booking essentials/i.test(h)
  ) {
    return 'about_booking_confidence';
  }
  if (sec.blockType === 'faq_list' || key === 'faq' || /questions before you book/i.test(h)) {
    return 'about_faq_showcase';
  }
  if (key === 'contact' || /meet us in kathmandu/i.test(h)) {
    return 'about_contact_kathmandu';
  }

  return null;
}

// ============================================================================
// 1. ABOUT HERO SHOWCASE (section.about-hero-fullscreen)
// ============================================================================

export interface AboutHeroTrustItem {
  value: string;
  label: string;
}

export interface AboutHeroData {
  layoutStyle: 'about_hero_showcase';
  title: string;
  lead: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaOpensInquiry: boolean;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  trustItems: AboutHeroTrustItem[];
  portraitImageUrl: string;
  portraitAlt: string;
  portraitObjectPosition: string;
  portraitShowStatusDot: boolean;
  portraitName: string;
  portraitRole: string;
}

export const DEFAULT_ABOUT_HERO_DATA: AboutHeroData = {
  layoutStyle: 'about_hero_showcase',
  title: 'About Namaste Hiking Trek — The Local Team Behind Your Journey',
  lead: 'Locally owned trekking and adventure company in Kathmandu, Nepal. Launched in 2026 on a decade of Himalayan experience since 2016, led by Dhading mountain guide Lal Gurung and managing director Kamal Gurung.',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  primaryCtaLabel: 'Plan With Our Team',
  primaryCtaOpensInquiry: true,
  primaryCtaUrl: '#contact',
  secondaryCtaLabel: 'Meet Our Mountain Guides',
  secondaryCtaUrl: '#our-team',
  trustItems: [
    { value: '20+ Years', label: 'Founder on Trail' },
    { value: 'Since 2016', label: 'Himalayan Roots' },
    { value: 'DoT · TAAN', label: 'Govt. Licensed' },
    { value: '4.9★ / 5.0★', label: 'Verified Reviews' },
  ],
  portraitImageUrl: 'images/team/lal-gurung-3.jpeg',
  portraitAlt: 'Founder Lal Gurung on a high Himalayan ridge in climbing gear',
  portraitObjectPosition: 'center 18%',
  portraitShowStatusDot: true,
  portraitName: 'Lal Gurung — Founder & Head of Operations',
  portraitRole:
    'Dhading Native · NATHM Licensed Mountain Guide · 320+ Everest, Annapurna, Manaslu & Mustang Expeditions',
};

export function normalizeAboutHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): AboutHeroData {
  const raw = asObj(contentJson);
  const rawTrust = asArr<Record<string, unknown>>(raw.trustItems)
    .map((t) => ({ value: asStr(t.value), label: asStr(t.label) }))
    .filter((t) => t.value || t.label);
  return {
    layoutStyle: 'about_hero_showcase',
    title: asStr(raw.title) || asStr(heading) || DEFAULT_ABOUT_HERO_DATA.title,
    lead: asStr(raw.lead) || asStr(subheading) || DEFAULT_ABOUT_HERO_DATA.lead,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) || DEFAULT_ABOUT_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) || asStr(raw.ctaLabel) || DEFAULT_ABOUT_HERO_DATA.primaryCtaLabel,
    primaryCtaOpensInquiry: asBool(raw.primaryCtaOpensInquiry, true),
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) || asStr(raw.ctaUrl) || DEFAULT_ABOUT_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(raw.secondaryCtaLabel) || DEFAULT_ABOUT_HERO_DATA.secondaryCtaLabel,
    secondaryCtaUrl:
      asStr(raw.secondaryCtaUrl) || DEFAULT_ABOUT_HERO_DATA.secondaryCtaUrl,
    trustItems:
      rawTrust.length > 0
        ? rawTrust
        : DEFAULT_ABOUT_HERO_DATA.trustItems.map((i) => ({ ...i })),
    portraitImageUrl:
      asStr(raw.portraitImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_ABOUT_HERO_DATA.portraitImageUrl,
    portraitAlt: asStr(raw.portraitAlt) || DEFAULT_ABOUT_HERO_DATA.portraitAlt,
    portraitObjectPosition:
      asStr(raw.portraitObjectPosition) || DEFAULT_ABOUT_HERO_DATA.portraitObjectPosition,
    portraitShowStatusDot: asBool(raw.portraitShowStatusDot, true),
    portraitName: asStr(raw.portraitName) || DEFAULT_ABOUT_HERO_DATA.portraitName,
    portraitRole: asStr(raw.portraitRole) || DEFAULT_ABOUT_HERO_DATA.portraitRole,
  };
}

export function serializeAboutHeroContent(
  existing: Record<string, unknown>,
  data: AboutHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_hero_showcase',
    heroStyle: 'about_hero_showcase',
    title: data.title,
    lead: data.lead,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.portraitImageUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaOpensInquiry: data.primaryCtaOpensInquiry,
    primaryCtaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
    trustItems: data.trustItems,
    portraitImageUrl: data.portraitImageUrl,
    portraitAlt: data.portraitAlt,
    portraitObjectPosition: data.portraitObjectPosition,
    portraitShowStatusDot: data.portraitShowStatusDot,
    portraitName: data.portraitName,
    portraitRole: data.portraitRole,
  };
}

// ============================================================================
// 2. QUICK FACTS (#quick-facts)
// ============================================================================

export interface AboutQuickFactCard {
  icon: AboutIconKey;
  label: string;
  value: string;
  detail: string;
}

export interface AboutQuickFactsData {
  layoutStyle: 'about_quick_facts';
  heading: string;
  leadParagraph: string;
  secondaryParagraph: string;
  facts: AboutQuickFactCard[];
  ctaPromptStrong: string;
  ctaPromptBody: string;
  whatsappLabel: string;
  whatsappUrl: string;
  emailLabel: string;
  emailUrl: string;
}

export const DEFAULT_ABOUT_QUICK_FACTS_DATA: AboutQuickFactsData = {
  layoutStyle: 'about_quick_facts',
  heading: 'Who We Are: Namaste Hiking Trek',
  leadParagraph:
    'Namaste Hiking Trek is a locally owned trekking and adventure company based in Kathmandu, Nepal. Launched in 2026, it builds on experience gained through Nepal Intrepid Treks since 2016. Led by Lal Gurung, a mountain guide from Dhading, our team organizes Himalayan treks, cultural journeys, and peak-climbing adventures with personal planning and support.',
  secondaryParagraph:
    'We bring together route planning, guides, porters, accommodation, permits, and transport so you can understand your journey before you arrive. Whether you are preparing for your first trek in Nepal or returning for a more demanding route, we help you explore the options and choose a journey that suits your experience, interests, and available time.',
  facts: [
    {
      icon: 'user',
      label: 'Company Name',
      value: 'Namaste Hiking Trek',
      detail: 'Locally owned & operated in Nepal',
    },
    {
      icon: 'calendar',
      label: 'Launch Year & Roots',
      value: 'Namaste Launched: 2026',
      detail: 'Earlier Foundation: Nepal Intrepid Treks (since 2016)',
    },
    {
      icon: 'clock',
      label: 'Founder & Guiding Background',
      value: 'Lal Gurung, from Dhading',
      detail: 'More than 20 years on Himalayan trails',
    },
    {
      icon: 'map_pin',
      label: 'Headquarters Location',
      value: 'Ekata Basti Marg, Kathmandu',
      detail: 'Bagmati Province 44600 – Nepal',
    },
  ],
  ctaPromptStrong: 'Start planning with our Kathmandu team:',
  ctaPromptBody: 'Speak directly with Lal and Kamal Gurung about your Himalayan journey.',
  whatsappLabel: 'Message on WhatsApp',
  whatsappUrl: 'https://wa.me/9779849009919',
  emailLabel: 'Send Us an Email',
  emailUrl: 'mailto:info@namastehikingtrek.com',
};

export function normalizeAboutQuickFactsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): AboutQuickFactsData {
  const raw = asObj(contentJson);
  const rawFacts = asArr<Record<string, unknown>>(raw.facts)
    .map((f, idx) => ({
      icon: (asStr(f.icon) || DEFAULT_ABOUT_QUICK_FACTS_DATA.facts[idx % 4].icon) as AboutIconKey,
      label: asStr(f.label),
      value: asStr(f.value),
      detail: asStr(f.detail),
    }))
    .filter((f) => f.label || f.value);

  const bodyParas = asStr(raw.body)
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    layoutStyle: 'about_quick_facts',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_QUICK_FACTS_DATA.heading,
    leadParagraph:
      asStr(raw.leadParagraph) ||
      bodyParas[0] ||
      DEFAULT_ABOUT_QUICK_FACTS_DATA.leadParagraph,
    secondaryParagraph:
      asStr(raw.secondaryParagraph) ||
      bodyParas[1] ||
      DEFAULT_ABOUT_QUICK_FACTS_DATA.secondaryParagraph,
    facts:
      rawFacts.length > 0
        ? rawFacts
        : DEFAULT_ABOUT_QUICK_FACTS_DATA.facts.map((f) => ({ ...f })),
    ctaPromptStrong:
      asStr(raw.ctaPromptStrong) || DEFAULT_ABOUT_QUICK_FACTS_DATA.ctaPromptStrong,
    ctaPromptBody: asStr(raw.ctaPromptBody) || DEFAULT_ABOUT_QUICK_FACTS_DATA.ctaPromptBody,
    whatsappLabel: asStr(raw.whatsappLabel) || DEFAULT_ABOUT_QUICK_FACTS_DATA.whatsappLabel,
    whatsappUrl: asStr(raw.whatsappUrl) || DEFAULT_ABOUT_QUICK_FACTS_DATA.whatsappUrl,
    emailLabel: asStr(raw.emailLabel) || DEFAULT_ABOUT_QUICK_FACTS_DATA.emailLabel,
    emailUrl: asStr(raw.emailUrl) || DEFAULT_ABOUT_QUICK_FACTS_DATA.emailUrl,
  };
}

export function serializeAboutQuickFactsContent(
  existing: Record<string, unknown>,
  data: AboutQuickFactsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_quick_facts',
    heading: data.heading,
    leadParagraph: data.leadParagraph,
    secondaryParagraph: data.secondaryParagraph,
    body: [data.leadParagraph, data.secondaryParagraph].filter(Boolean).join('\n\n'),
    facts: data.facts,
    ctaPromptStrong: data.ctaPromptStrong,
    ctaPromptBody: data.ctaPromptBody,
    whatsappLabel: data.whatsappLabel,
    whatsappUrl: data.whatsappUrl,
    emailLabel: data.emailLabel,
    emailUrl: data.emailUrl,
  };
}

// ============================================================================
// 3. WHY TRAVEL WITH OUR TEAM (#why-us)
// ============================================================================

export interface AboutWhyUsPillar {
  icon: AboutIconKey;
  tone: AboutAccentTone;
  title: string;
  description: string;
}

export interface AboutWhyUsData {
  layoutStyle: 'about_why_us';
  heading: string;
  subheading: string;
  pillars: AboutWhyUsPillar[];
}

export const DEFAULT_ABOUT_WHY_US_DATA: AboutWhyUsData = {
  layoutStyle: 'about_why_us',
  heading: 'Why Travel With Our Team?',
  subheading:
    'When you book with Namaste Hiking Trek, you connect directly with the career mountain professionals who plan, oversee, and guide your journey.',
  pillars: [
    {
      icon: 'message',
      tone: 'emerald',
      title: 'Direct Conversations with Local Planners',
      description:
        'Speak with the people organizing your trip. Lal and Kamal Gurung help you discuss routes, walking days, travel dates, and the practical details that shape your time in Nepal.',
    },
    {
      icon: 'compass',
      tone: 'alpine',
      title: 'A Route Chosen Around You',
      description:
        'Your previous walking experience, preferred pace, interests, and fitness all matter. We talk through these details before recommending an itinerary and explain what the route involves.',
    },
    {
      icon: 'file_text',
      tone: 'emerald',
      title: 'Clear Information About Your Trip',
      description:
        'We explain the planned services, inclusions, exclusions, and possible additional expenses in writing. You can ask about accommodation, transport, equipment, and staffing before deciding to book.',
    },
    {
      icon: 'heart',
      tone: 'alpine',
      title: 'Care for Travelers and Mountain Crews',
      description:
        'Guiding is a responsibility to everyone on the journey. Our approach brings together traveler preparation, practical support on the trail, porter welfare, and respect for the communities welcoming us.',
    },
  ],
};

export function normalizeAboutWhyUsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): AboutWhyUsData {
  const raw = asObj(contentJson);
  const srcList = asArr<Record<string, unknown>>(
    Array.isArray(raw.pillars) && raw.pillars.length > 0 ? raw.pillars : raw.items
  );
  const pillars = srcList
    .map((p, idx) => ({
      icon: (asStr(p.icon) || DEFAULT_ABOUT_WHY_US_DATA.pillars[idx % 4].icon) as AboutIconKey,
      tone: asTone(p.tone, idx % 2 === 0 ? 'emerald' : 'alpine'),
      title: asStr(p.title),
      description: asStr(p.description),
    }))
    .filter((p) => p.title || p.description);

  return {
    layoutStyle: 'about_why_us',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_WHY_US_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_ABOUT_WHY_US_DATA.subheading,
    pillars:
      pillars.length > 0
        ? pillars
        : DEFAULT_ABOUT_WHY_US_DATA.pillars.map((p) => ({ ...p })),
  };
}

export function serializeAboutWhyUsContent(
  existing: Record<string, unknown>,
  data: AboutWhyUsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_why_us',
    heading: data.heading,
    subheading: data.subheading,
    pillars: data.pillars,
    items: data.pillars.map((p) => ({
      badge: p.tone,
      title: p.title,
      description: p.description,
    })),
  };
}

// ============================================================================
// 4. OUR STORY & MILESTONES (#our-story)
// ============================================================================

export interface AboutStoryMilestone {
  year: string;
  title: string;
  description: string;
  highlighted?: boolean;
}

export interface AboutOurStoryData {
  layoutStyle: 'about_our_story';
  heading: string;
  paragraphs: string[];
  missionQuote: string;
  photoUrl: string;
  photoAlt: string;
  timelineHeading: string;
  timelineSubheading: string;
  milestones: AboutStoryMilestone[];
}

export const DEFAULT_ABOUT_OUR_STORY_DATA: AboutOurStoryData = {
  layoutStyle: 'about_our_story',
  heading: 'From Dhading to Namaste Hiking Trek',
  paragraphs: [
    'Lal Gurung grew up in Dhading and built his career carrying packs and guiding travelers through Nepal’s mountain regions. Over more than 20 years, his work has taken him along the trails of Everest, Annapurna, Manaslu, Mustang, and Langtang.',
    'Those years shaped the kind of company he wanted to build: a local team where travelers could speak directly with people who understood the route, and where the work of guides and porters was treated with care and respect.',
    'Namaste Hiking Trek launched in 2026 as the next chapter of work developed through Nepal Intrepid Treks, whose history began in 2016. We bring that earlier experience into a company focused on personal trip planning, local knowledge, and the relationships that make a mountain journey possible from the guide walking beside you to the family preparing your evening meal.',
    'Today, Lal remains involved in itinerary planning, pre-trek briefings, and coordination with our mountain team. Together with Kamal and our guides, he helps travelers prepare for their journey and supports the practical decisions that arise along the way.',
  ],
  missionQuote:
    '"Our purpose is to make Himalayan travel personal, well organized, and considerate of the people and places involved. We want mountain communities to benefit from the journeys we organize and future travelers to experience the landscapes and cultures of our mountain regions."',
  photoUrl: 'images/team/lal-gurung-4.jpeg',
  photoAlt: 'Lal Gurung guiding trekkers at Everest Base Camp with Khumbu Icefall behind',
  timelineHeading: 'Our Growth & Track Record (2016 – 2025)',
  timelineSubheading:
    'A steady, deliberate expansion built on safety, word-of-mouth traveler recommendations, and ethical staff welfare.',
  milestones: [
    {
      year: '2016',
      title: 'Company Establishment & Technical Peak Launch',
      description:
        'Officially registered as a licensed trekking and climbing operator under Nepal Department of Industry. Operated 30+ custom trips and successfully launched Island Peak, Mera Peak, and Lobuche East technical ascents.',
    },
    {
      year: '2017',
      title: 'Regional Expansion & First TripAdvisor Award',
      description:
        "Expanded scheduled departures across the Everest and Annapurna ranges, guiding 150+ international travelers. Awarded first TripAdvisor Travelers' Choice Certificate of Excellence.",
    },
    {
      year: '2019',
      title: 'Cross-Border Himalayan Expeditions',
      description:
        'Organized 100+ departures for 350+ adventurers, launching custom overland itineraries and sacred expeditions across Tibet, Bhutan, and Sikkim (India).',
    },
    {
      year: '2021',
      title: 'Kailash Mansarovar & Diverse Circuit Routes',
      description:
        'Successfully operated 110+ departures including high-altitude Kailash Mansarovar tours, serving over 400 guests from 25+ countries with zero safety incidents.',
    },
    {
      year: '2024',
      title: 'Catalog Expansion to 49 Treks & 50 Tours',
      description:
        "Expanded comprehensive route portfolio to 49 trekking itineraries and 50 cultural tour packages. Awarded TripAdvisor Travelers' Choice Best of the Best 2024.",
    },
    {
      year: '2025',
      title: 'TripAdvisor Best of the Best 2025',
      description:
        "Honored with TripAdvisor's highest international hospitality accolade—Travelers' Choice Best of the Best 2025—ranking in the top 1% of independent tour agencies worldwide.",
      highlighted: true,
    },
  ],
};

export function normalizeAboutOurStoryData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): AboutOurStoryData {
  const raw = asObj(contentJson);
  const rawParas = asArr<unknown>(raw.paragraphs)
    .map((p) => asStr(p).trim())
    .filter(Boolean);
  const rawMilestones = asArr<Record<string, unknown>>(raw.milestones)
    .map((m) => ({
      year: asStr(m.year),
      title: asStr(m.title),
      description: asStr(m.description),
      highlighted: Boolean(m.highlighted),
    }))
    .filter((m) => m.year || m.title);

  return {
    layoutStyle: 'about_our_story',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_OUR_STORY_DATA.heading,
    paragraphs:
      rawParas.length > 0 ? rawParas : [...DEFAULT_ABOUT_OUR_STORY_DATA.paragraphs],
    missionQuote: asStr(raw.missionQuote) || DEFAULT_ABOUT_OUR_STORY_DATA.missionQuote,
    photoUrl: asStr(raw.photoUrl) || DEFAULT_ABOUT_OUR_STORY_DATA.photoUrl,
    photoAlt: asStr(raw.photoAlt) || DEFAULT_ABOUT_OUR_STORY_DATA.photoAlt,
    timelineHeading:
      asStr(raw.timelineHeading) || DEFAULT_ABOUT_OUR_STORY_DATA.timelineHeading,
    timelineSubheading:
      asStr(raw.timelineSubheading) || DEFAULT_ABOUT_OUR_STORY_DATA.timelineSubheading,
    milestones:
      rawMilestones.length > 0
        ? rawMilestones
        : DEFAULT_ABOUT_OUR_STORY_DATA.milestones.map((m) => ({ ...m })),
  };
}

export function serializeAboutOurStoryContent(
  existing: Record<string, unknown>,
  data: AboutOurStoryData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_our_story',
    heading: data.heading,
    paragraphs: data.paragraphs,
    body: data.paragraphs.join('\n\n'),
    note: data.missionQuote,
    missionQuote: data.missionQuote,
    photoUrl: data.photoUrl,
    photoAlt: data.photoAlt,
    timelineHeading: data.timelineHeading,
    timelineSubheading: data.timelineSubheading,
    milestones: data.milestones,
  };
}

// ============================================================================
// 5. OUR TEAM (#our-team)
// ============================================================================

export type AboutTeamCategory = 'leadership' | 'guide' | 'logistics';

export interface AboutFounderSpotlight {
  name: string;
  badge: string;
  quoteHeading: string;
  bioParagraph1: string;
  bioParagraph2: string;
  qualifications: string;
  languages: string;
  photoUrl: string;
  photoAlt: string;
  profileLabel: string;
  profileUrl: string;
}

export interface AboutTeamMemberCard {
  name: string;
  role: string;
  category: AboutTeamCategory;
  experience: string;
  specialty: string;
  bio: string;
  languages: string;
  photoUrl: string;
  profileUrl: string;
}

export interface AboutOurTeamData {
  layoutStyle: 'about_our_team';
  heading: string;
  subheading: string;
  founder: AboutFounderSpotlight;
  members: AboutTeamMemberCard[];
  trainingTitle: string;
  trainingBody: string;
  trainingNote: string;
}

export const DEFAULT_ABOUT_OUR_TEAM_DATA: AboutOurTeamData = {
  layoutStyle: 'about_our_team',
  heading: 'Meet the People Behind Your Journey',
  subheading:
    'When you book with Namaste Hiking Trek, you are guided by career mountain professionals licensed by the Government of Nepal and trained in wilderness medical response.',
  founder: {
    name: 'Lal Gurung',
    badge: 'Founder & Head of Trekking Operations · Dhading Native',
    quoteHeading: '"Mountains Are Our Home. Safety, Respect & Honest Care Are Our Promise."',
    bioParagraph1:
      'Lal brings his Dhading roots and long guiding career to trip planning and team coordination. Over more than 20 years on Himalayan trails, he has guided travelers across Everest, Annapurna, Manaslu, Mustang, and Langtang.',
    bioParagraph2:
      'He helps shape itineraries, takes part in traveler briefings, and works closely with our guides and Kathmandu office on trip logistics, emergency response, and daily weather monitoring.',
    qualifications: 'NATHM Guide License, NMA Alpine Climbing, Wilderness First Aid',
    languages: 'English, Nepali, Hindi, Gurung',
    photoUrl: 'images/team/lal-gurung-2.jpeg',
    photoAlt: 'Lal Gurung - Founder & Head of Trekking Operations',
    profileLabel: "View Lal's Full Profile",
    profileUrl: 'team/lal-gurung',
  },
  members: [
    {
      name: 'Kamal Gurung',
      role: 'Managing Director & Lead Guide',
      category: 'leadership',
      experience: '12+ Years Experience · Dhading',
      specialty: 'Everest · Annapurna · Manaslu Specialist',
      bio: 'Kamal combines company governance, statutory registration oversight, and business administration with active lead trail guidance. He works on custom itineraries for Everest, Annapurna, and Manaslu, connecting planning with practical field logistics before departure.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/kamal-gurung.avif',
      profileUrl: 'team/kamal-gurung',
    },
    {
      name: 'Bhagawan Kumal',
      role: 'Senior Guide & Team Leader',
      category: 'leadership',
      experience: "22 Years Experience · Bachelor's Degree",
      specialty: '150+ Everest · 200+ Annapurna · Kanchenjunga',
      bio: 'Bhagawan brings extensive experience in the Everest and Annapurna regions. His guiding combines steady pacing with cultural storytelling, ensuring travelers feel confident and cared for across high mountain passes.',
      languages: 'English, Nepali, Hindi, Korean',
      photoUrl: 'images/team/bhagawan-kumal.avif',
      profileUrl: 'team/bhagawan-kumal',
    },
    {
      name: 'Bir Gurung ("Prince")',
      role: 'Trek Leader & Guide',
      category: 'leadership',
      experience: "12+ Years Experience · Bachelor's Degree",
      specialty: '100+ Everest · 200+ Annapurna · 30+ Manaslu',
      bio: 'Bir’s experience includes Everest, Annapurna, and Manaslu. He brings familiarity with demanding walking days and high passes, helping travelers understand the route ahead and prepare for changing trail conditions.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/bir-gurung.avif',
      profileUrl: 'team/bir-gurung',
    },
    {
      name: 'David Gurung',
      role: 'Adventure Trekking Guide',
      category: 'guide',
      experience: '7 Years Experience · Tourism Degree',
      specialty: 'First-Timers & Solo Trekkers Specialist',
      bio: 'David works with solo travelers and people visiting the Himalayas for the first time. His approach emphasizes patient pacing, local connections, and time to appreciate and photograph the journey.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/david-gurung.avif',
      profileUrl: 'team/david-gurung',
    },
    {
      name: 'Hemlal Gurung',
      role: 'Adventure Mountain Guide',
      category: 'guide',
      experience: '9 Years Experience · +2 Business',
      specialty: 'Teahouse Logistics & Weather Adaptability',
      bio: 'Hemlal brings a calm approach to trail logistics, teahouse arrangements, and the changes that mountain weather can bring. His work includes helping travelers through disrupted plans and keeping attention on their comfort during the trek.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/hemlal-gurung.avif',
      profileUrl: 'team/hemlal-gurung',
    },
    {
      name: 'Ganga Gurung',
      role: 'Adventure Mountain Guide',
      category: 'guide',
      experience: '8+ Years Experience · Dhading Native',
      specialty: '30+ Everest · 15+ Annapurna · 10+ Manaslu',
      bio: 'Renowned for friendly group guidance, warm hospitality, and mountain navigation. Highly praised for attentive pacing support that keeps trekkers feeling comfortable on long ascents.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/ganga-gurung.avif',
      profileUrl: 'team/ganga-gurung',
    },
    {
      name: 'Surya Bahadur Kumal',
      role: 'Adventure Mountain Guide',
      category: 'guide',
      experience: '10+ Years Experience · +2 Education',
      specialty: '20+ Everest · 15+ Annapurna · 10+ Mustang',
      bio: 'Specialist in cross-cultural communication and high-altitude trail safety. Fluent in Korean and English, bringing deep warmth and exceptional porter team coordination on every departure.',
      languages: 'English, Korean, Nepali, Hindi',
      photoUrl: 'images/team/surya-bahadur-kumal.avif',
      profileUrl: 'team/surya-bahadur-kumal',
    },
    {
      name: 'Suman Gurung',
      role: 'Adventure Trekking Guide',
      category: 'guide',
      experience: '7 Years Experience · High-Altitude Safety',
      specialty: 'Everest · Annapurna · Manaslu · Kanchenjunga',
      bio: 'Specialist in technical equipment handling and remote wilderness logistics. Brings meticulous attention to gear checks and trail pacing across remote pass crossings.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/suman-gurung.avif',
      profileUrl: 'team/suman-gurung',
    },
    {
      name: 'Ram Gurung',
      role: 'Mountain Trekking Guide',
      category: 'logistics',
      experience: '8+ Years Experience · Remote Routes',
      specialty: 'High-Pass Specialist & Group Safety',
      bio: 'Expert on rugged high-altitude routes with exceptional trail instincts. Dedicated to ensuring group cohesion, fair porter distribution, and safe acclimatization.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/ram-gurung.avif',
      profileUrl: 'team/ram-gurung',
    },
    {
      name: 'Jiban Gurung',
      role: 'Guide Cum Porter / Trek Leader',
      category: 'logistics',
      experience: '8 Years Experience · Remote Logistics',
      specialty: '40+ Everest · 30+ Annapurna · Tibet Tours',
      bio: 'Trail leader bridging remote logistics with patient guest care. Known for seamless teahouse arrangements and attentive support on long walking days.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/jiban-gurung.avif',
      profileUrl: 'team/jiban-gurung',
    },
    {
      name: 'Kapil Jung Kunwar',
      role: 'Tour & City Guide',
      category: 'logistics',
      experience: '14 Years Experience · Heritage Expert',
      specialty: 'UNESCO Heritage · Cultural Storytelling',
      bio: 'Expert on Kathmandu Valley heritage sites, Newari architecture, and Buddhist iconography. Enriches traveler pre-trek briefings with captivating historical depth.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/kapil-jung-kunwar.avif',
      profileUrl: 'team/kapil-jung-kunwar',
    },
    {
      name: 'Nishan Gurung',
      role: 'Adventure Mountain Guide',
      category: 'logistics',
      experience: '5 Years Experience · Trail Specialist',
      specialty: 'Annapurna & Mustang Trail Support',
      bio: 'Dynamic youth guide bringing infectious enthusiasm, attentive trail pacing, and diligent support to groups exploring the Annapurna and Mustang valleys.',
      languages: 'English, Nepali, Hindi',
      photoUrl: 'images/team/nishan-gurung.avif',
      profileUrl: 'team/nishan-gurung',
    },
  ],
  trainingTitle: 'Professional Training & Route Experience',
  trainingBody:
    'Our mountain team includes trekking and climbing professionals with training through NATHM, TAAN, and the Nepal Mountaineering Association. Areas of training include trekking skills, first aid, altitude awareness, responsible tourism, and rescue coordination, with qualifications varying by role.',
  trainingNote:
    'Our guides work alongside Kathmandu logistics staff, porters, and, where required, camping crews. Before departure, ask us about the experience and qualifications of the guide or climbing staff supporting your particular journey.',
};

export function normalizeAboutOurTeamData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): AboutOurTeamData {
  const raw = asObj(contentJson);
  const f = asObj(raw.founder);
  const hasRichTeam = raw.layoutStyle === 'about_our_team' || Boolean(raw.founder);
  const rawMembers = asArr<Record<string, unknown>>(raw.members)
    .map((m) => {
      const cat = asStr(m.category);
      const category: AboutTeamCategory =
        cat === 'leadership' || cat === 'guide' || cat === 'logistics' ? cat : 'guide';
      return {
        name: asStr(m.name),
        role: asStr(m.role),
        category,
        experience: asStr(m.experience),
        specialty: asStr(m.specialty),
        bio: asStr(m.bio),
        languages: asStr(m.languages),
        photoUrl: asStr(m.photoUrl),
        profileUrl: asStr(m.profileUrl),
      };
    })
    .filter((m) => m.name);

  return {
    layoutStyle: 'about_our_team',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_OUR_TEAM_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_ABOUT_OUR_TEAM_DATA.subheading,
    founder: {
      name: asStr(f.name) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.name,
      badge: asStr(f.badge) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.badge,
      quoteHeading: asStr(f.quoteHeading) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.quoteHeading,
      bioParagraph1: asStr(f.bioParagraph1) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.bioParagraph1,
      bioParagraph2: asStr(f.bioParagraph2) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.bioParagraph2,
      qualifications:
        asStr(f.qualifications) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.qualifications,
      languages: asStr(f.languages) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.languages,
      photoUrl: asStr(f.photoUrl) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.photoUrl,
      photoAlt: asStr(f.photoAlt) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.photoAlt,
      profileLabel: asStr(f.profileLabel) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.profileLabel,
      profileUrl: asStr(f.profileUrl) || DEFAULT_ABOUT_OUR_TEAM_DATA.founder.profileUrl,
    },
    members:
      hasRichTeam && rawMembers.length > 0
        ? rawMembers
        : DEFAULT_ABOUT_OUR_TEAM_DATA.members.map((m) => ({ ...m })),
    trainingTitle: asStr(raw.trainingTitle) || DEFAULT_ABOUT_OUR_TEAM_DATA.trainingTitle,
    trainingBody: asStr(raw.trainingBody) || DEFAULT_ABOUT_OUR_TEAM_DATA.trainingBody,
    trainingNote: asStr(raw.trainingNote) || DEFAULT_ABOUT_OUR_TEAM_DATA.trainingNote,
  };
}

export function serializeAboutOurTeamContent(
  existing: Record<string, unknown>,
  data: AboutOurTeamData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_our_team',
    heading: data.heading,
    subheading: data.subheading,
    founder: data.founder,
    members: data.members,
    trainingTitle: data.trainingTitle,
    trainingBody: data.trainingBody,
    trainingNote: data.trainingNote,
  };
}

// ============================================================================
// 6. ROUTES & REGIONS EXPLORER (#routes)
// ============================================================================

export interface AboutRouteTierCard {
  icon: AboutIconKey;
  tone: AboutAccentTone;
  tierBadge: string;
  title: string;
  elevation: string;
  description: string;
  bullets: string[];
  ctaLabel: string;
  ctaUrl: string;
  featured: boolean;
  featuredBadge: string;
}

export interface AboutRegionItem {
  icon: AboutIconKey;
  tone: AboutAccentTone;
  name: string;
  summary: string;
}

export interface AboutRoutesExplorerData {
  layoutStyle: 'about_routes_explorer';
  heading: string;
  subheading: string;
  tiers: AboutRouteTierCard[];
  regionsHeading: string;
  regions: AboutRegionItem[];
  groupNote: string;
}

export const DEFAULT_ABOUT_ROUTES_DATA: AboutRoutesExplorerData = {
  layoutStyle: 'about_routes_explorer',
  heading: 'Find a Journey That Fits You',
  subheading:
    'A useful recommendation starts with a conversation. Tell us about your previous walks, how much time you have, the pace you enjoy, and what you hope to experience. Let us know about your budget and any dietary, mobility, or other requirements you would like to discuss before booking.',
  tiers: [
    {
      icon: 'sunrise',
      tone: 'emerald',
      tierBadge: 'Tier 1 · Moderate',
      title: 'Scenic Foothills & Cultural Walks',
      elevation: 'Max Elevation: 3,200m – 3,800m',
      description:
        'Designed for active walkers, families, and first-time Himalayan visitors wanting spectacular mountain vistas without extreme altitude risk.',
      bullets: [
        'Comfortable teahouses with heated dining halls',
        'Daily walking: 4–6 hours at relaxed pace',
        'Ideal Routes: Ghorepani Poon Hill, Langtang Valley, Pikey Peak',
      ],
      ctaLabel: 'View Scenic Treks',
      ctaUrl: 'nepal-trekking-packages',
      featured: false,
      featuredBadge: '',
    },
    {
      icon: 'mountain',
      tone: 'amber',
      tierBadge: 'Tier 2 · Challenging',
      title: 'Classic High-Altitude Routes',
      elevation: 'Max Elevation: 5,160m – 5,416m',
      description:
        'For regular hikers with solid aerobic stamina. Includes built-in acclimatization rest days and gradual elevation pacing.',
      bullets: [
        'Established teahouse trails with mountain cuisine',
        'Daily walking: 5–7 hours on rocky terrain',
        'Ideal Routes: Everest Base Camp, Annapurna Circuit, Manaslu Circuit',
      ],
      ctaLabel: 'Explore Classic Treks',
      ctaUrl: 'nepal-trekking-packages',
      featured: true,
      featuredBadge: 'Most Popular',
    },
    {
      icon: 'flag',
      tone: 'alpine',
      tierBadge: 'Tier 3 · Strenuous',
      title: 'Wilderness High Passes & Peaks',
      elevation: 'Max Elevation: 5,500m – 6,476m',
      description:
        'Demanding high-altitude routes involving moraine crossings, scree slopes, fixed ropes, and technical mountaineering gear.',
      bullets: [
        'Remote teahouses, alpine wilderness camps, and high passes',
        'Daily walking: 7–9 hours, cold summit pushes',
        'Ideal Routes: Everest Three Passes, Dhaulagiri Circuit, Mera Peak, Island Peak',
      ],
      ctaLabel: 'View Wilderness Treks',
      ctaUrl: 'peak-climbing-nepal',
      featured: false,
      featuredBadge: '',
    },
  ],
  regionsHeading: 'The Regions We Explore',
  regions: [
    {
      icon: 'mountain',
      tone: 'alpine',
      name: 'Everest and Khumbu',
      summary: 'Everest Base Camp, Gokyo Lakes, high passes, and peak climbing itineraries.',
    },
    {
      icon: 'compass',
      tone: 'emerald',
      name: 'Annapurna',
      summary:
        'Annapurna Base Camp, the Circuit, Mardi Himal, Ghorepani Poon Hill, and Tilicho Lake.',
    },
    {
      icon: 'landmark',
      tone: 'alpine',
      name: 'Manaslu and Tsum Valley',
      summary: 'Circuit routes, remote mountain villages, and sacred Tibetan Buddhist monastery visits.',
    },
    {
      icon: 'waves',
      tone: 'emerald',
      name: 'Langtang and Gosaikunda',
      summary: 'Valley trails, Tamang heritage, sacred alpine lakes, and panoramic border peaks.',
    },
    {
      icon: 'sun',
      tone: 'amber',
      name: 'Upper Mustang',
      summary:
        'Lo Manthang walled city, historic settlements, cave dwellings, and distinctive arid landscapes.',
    },
    {
      icon: 'map',
      tone: 'emerald',
      name: 'Remote Nepal',
      summary:
        'Dhaulagiri, Kanchenjunga, Dolpo, and other journeys requiring more detailed preparation.',
    },
  ],
  groupNote:
    'Traveling alone, with family, or with friends? Tell us how many people will travel so we can discuss the route, departure options, accommodation, and staffing arrangements for your group.',
};

export function normalizeAboutRoutesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): AboutRoutesExplorerData {
  const raw = asObj(contentJson);
  const rawTiers = asArr<Record<string, unknown>>(raw.tiers)
    .map((t, idx) => ({
      icon: (asStr(t.icon) || DEFAULT_ABOUT_ROUTES_DATA.tiers[idx % 3].icon) as AboutIconKey,
      tone: asTone(t.tone, DEFAULT_ABOUT_ROUTES_DATA.tiers[idx % 3].tone),
      tierBadge: asStr(t.tierBadge),
      title: asStr(t.title),
      elevation: asStr(t.elevation),
      description: asStr(t.description),
      bullets: asArr<unknown>(t.bullets).map((b) => asStr(b)).filter(Boolean),
      ctaLabel: asStr(t.ctaLabel),
      ctaUrl: asStr(t.ctaUrl),
      featured: Boolean(t.featured),
      featuredBadge: asStr(t.featuredBadge),
    }))
    .filter((t) => t.title);

  const rawRegions = asArr<Record<string, unknown>>(raw.regions)
    .map((r, idx) => ({
      icon: (asStr(r.icon) || DEFAULT_ABOUT_ROUTES_DATA.regions[idx % 6].icon) as AboutIconKey,
      tone: asTone(r.tone, DEFAULT_ABOUT_ROUTES_DATA.regions[idx % 6].tone),
      name: asStr(r.name),
      summary: asStr(r.summary),
    }))
    .filter((r) => r.name);

  return {
    layoutStyle: 'about_routes_explorer',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_ROUTES_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_ABOUT_ROUTES_DATA.subheading,
    tiers:
      rawTiers.length > 0
        ? rawTiers
        : DEFAULT_ABOUT_ROUTES_DATA.tiers.map((t) => ({ ...t, bullets: [...t.bullets] })),
    regionsHeading: asStr(raw.regionsHeading) || DEFAULT_ABOUT_ROUTES_DATA.regionsHeading,
    regions:
      rawRegions.length > 0
        ? rawRegions
        : DEFAULT_ABOUT_ROUTES_DATA.regions.map((r) => ({ ...r })),
    groupNote: asStr(raw.groupNote) || DEFAULT_ABOUT_ROUTES_DATA.groupNote,
  };
}

export function serializeAboutRoutesContent(
  existing: Record<string, unknown>,
  data: AboutRoutesExplorerData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_routes_explorer',
    heading: data.heading,
    subheading: data.subheading,
    tiers: data.tiers,
    regionsHeading: data.regionsHeading,
    regions: data.regions,
    groupNote: data.groupNote,
    items: data.tiers.map((t) => ({
      badge: t.tierBadge,
      title: t.title,
      description: t.description,
      linkLabel: t.ctaLabel,
      linkUrl: t.ctaUrl,
    })),
  };
}

// ============================================================================
// 7. HOW WE PLAN AND SUPPORT YOUR TRIP (#how-we-work)
// ============================================================================

export interface AboutWorkStep {
  marker: string;
  title: string;
  description: string;
  highlighted?: boolean;
}

export interface AboutHowWeWorkData {
  layoutStyle: 'about_how_we_work';
  heading: string;
  subheading: string;
  steps: AboutWorkStep[];
}

export const DEFAULT_ABOUT_HOW_WE_WORK_DATA: AboutHowWeWorkData = {
  layoutStyle: 'about_how_we_work',
  heading: 'How We Plan and Support Your Trip',
  subheading:
    'From your first message to your safe return to Kathmandu, here is how our direct local team guides your journey.',
  steps: [
    {
      marker: '1',
      title: 'Talk Through Your Plans',
      description:
        'Contact Lal or Kamal with your preferred dates, route ideas, group size, and walking experience. We discuss the journey you have in mind and help you compare suitable options.',
    },
    {
      marker: '2',
      title: 'Review Itinerary & Quote',
      description:
        'We set out the proposed route, daily arrangements, included services, and exclusions. Ask us about walking days, rest days, accommodation, permits, transport, baggage, and separate expenses.',
    },
    {
      marker: '3',
      title: 'Prepare Before Traveling',
      description:
        'We help you work through packing and equipment questions. You can arrange a WhatsApp call with our team. Confirm your deposit, payment schedule, booking conditions, and insurance.',
    },
    {
      marker: '4',
      title: 'Meet Us in Kathmandu',
      description:
        'Your pre-trek briefing reviews route, gear checks, and current arrangements face to face. Our office provides complimentary luggage storage and sturdy trekking duffel bags.',
    },
    {
      marker: '5',
      title: 'Stay Connected on Trail',
      description:
        'Your guide leads walking days and coordinates with our Kathmandu office on trail conditions. If weather, access, or group health affects the itinerary, we discuss adjustments with you.',
      highlighted: true,
    },
  ],
};

export function normalizeAboutHowWeWorkData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): AboutHowWeWorkData {
  const raw = asObj(contentJson);
  const rawSteps = asArr<Record<string, unknown>>(raw.steps)
    .map((s, idx, arr) => ({
      marker: asStr(s.marker) || String(idx + 1),
      title: asStr(s.title),
      description: asStr(s.description),
      highlighted:
        typeof s.highlighted === 'boolean' ? s.highlighted : idx === arr.length - 1,
    }))
    .filter((s) => s.title || s.description);

  return {
    layoutStyle: 'about_how_we_work',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_HOW_WE_WORK_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_ABOUT_HOW_WE_WORK_DATA.subheading,
    steps:
      rawSteps.length > 0
        ? rawSteps
        : DEFAULT_ABOUT_HOW_WE_WORK_DATA.steps.map((s) => ({ ...s })),
  };
}

export function serializeAboutHowWeWorkContent(
  existing: Record<string, unknown>,
  data: AboutHowWeWorkData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_how_we_work',
    heading: data.heading,
    subheading: data.subheading,
    steps: data.steps,
  };
}

// ============================================================================
// 8. SAFETY & MOUNTAIN CREW WELFARE (#safety-welfare)
// ============================================================================

export interface AboutCrewStandard {
  label: string;
  detail: string;
}

export interface AboutSafetyWelfareData {
  layoutStyle: 'about_safety_welfare';
  heading: string;
  safetyParagraphs: string[];
  insuranceTitle: string;
  insuranceText: string;
  crewHeading: string;
  crewIntro: string;
  crewStandards: AboutCrewStandard[];
  crewClosingNote: string;
}

export const DEFAULT_ABOUT_SAFETY_WELFARE_DATA: AboutSafetyWelfareData = {
  layoutStyle: 'about_safety_welfare',
  heading: 'Safety and Support in the Mountains',
  safetyParagraphs: [
    'Mountain travel requires preparation and decisions that respond to the conditions. We discuss the demands of your route before booking and include acclimatization days in our high-altitude itineraries.',
    'On the trail, your guide checks on how you are feeling and has the authority to adjust the pace, change the route, arrange descent, or stop a journey when conditions or someone’s health make that necessary. Tell your guide promptly if you feel unwell or have concerns about continuing.',
    'Our Kathmandu team helps coordinate medical and transport support when needed. The available response and its timing depend on the circumstances, access, and assistance available.',
  ],
  insuranceTitle: 'Insurance Requirement:',
  insuranceText:
    'Travel insurance is required for your journey. Before traveling, check the planned activities and highest point on your itinerary against your policy, including its medical treatment and evacuation provisions. Ask us for itinerary details to share with your insurer.',
  crewHeading: 'Respect and Care for Our Mountain Crews',
  crewIntro:
    'Porters, guides, and camping staff make these journeys possible. Their welfare is an essential part of how we plan and operate every trip.',
  crewStandards: [
    {
      label: 'Manageable Loads',
      detail: 'We allocate bags for up to two trekkers per porter with strict weight caps.',
    },
    {
      label: 'Warm Winter Gear',
      detail: 'Appropriate mountain clothing, sturdy footwear, and high-altitude equipment provided.',
    },
    {
      label: 'Medical & Evacuation Insurance',
      detail: 'Comprehensive policy covering medical care and emergency extraction.',
    },
    {
      label: 'Fair Payment',
      detail: 'Living wages paid promptly, respecting national industry standards and fair trail treatment.',
    },
  ],
  crewClosingNote:
    'Please follow the luggage allowance confirmed for your trip. If you need extra equipment or have questions about how your bags will be carried, tell us during planning so we can discuss the staffing required.',
};

export function normalizeAboutSafetyWelfareData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): AboutSafetyWelfareData {
  const raw = asObj(contentJson);
  const rawParas = asArr<unknown>(raw.safetyParagraphs)
    .map((p) => asStr(p).trim())
    .filter(Boolean);
  const rawStandards = asArr<Record<string, unknown>>(raw.crewStandards)
    .map((s) => ({ label: asStr(s.label), detail: asStr(s.detail) }))
    .filter((s) => s.label || s.detail);

  return {
    layoutStyle: 'about_safety_welfare',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_SAFETY_WELFARE_DATA.heading,
    safetyParagraphs:
      rawParas.length > 0
        ? rawParas
        : [...DEFAULT_ABOUT_SAFETY_WELFARE_DATA.safetyParagraphs],
    insuranceTitle:
      asStr(raw.insuranceTitle) || DEFAULT_ABOUT_SAFETY_WELFARE_DATA.insuranceTitle,
    insuranceText:
      asStr(raw.insuranceText) || DEFAULT_ABOUT_SAFETY_WELFARE_DATA.insuranceText,
    crewHeading: asStr(raw.crewHeading) || DEFAULT_ABOUT_SAFETY_WELFARE_DATA.crewHeading,
    crewIntro: asStr(raw.crewIntro) || DEFAULT_ABOUT_SAFETY_WELFARE_DATA.crewIntro,
    crewStandards:
      rawStandards.length > 0
        ? rawStandards
        : DEFAULT_ABOUT_SAFETY_WELFARE_DATA.crewStandards.map((s) => ({ ...s })),
    crewClosingNote:
      asStr(raw.crewClosingNote) || DEFAULT_ABOUT_SAFETY_WELFARE_DATA.crewClosingNote,
  };
}

export function serializeAboutSafetyWelfareContent(
  existing: Record<string, unknown>,
  data: AboutSafetyWelfareData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_safety_welfare',
    heading: data.heading,
    safetyParagraphs: data.safetyParagraphs,
    body: data.safetyParagraphs.join('\n\n'),
    insuranceTitle: data.insuranceTitle,
    insuranceText: data.insuranceText,
    note: `${data.insuranceTitle} ${data.insuranceText}`.trim(),
    crewHeading: data.crewHeading,
    crewIntro: data.crewIntro,
    crewStandards: data.crewStandards,
    bullets: data.crewStandards.map((s) => `${s.label}: ${s.detail}`),
    crewClosingNote: data.crewClosingNote,
  };
}

// ============================================================================
// 9. RESPONSIBLE TRAVEL (#responsible-travel)
// ============================================================================

export interface AboutResponsiblePillar {
  icon: AboutIconKey;
  title: string;
  description: string;
}

export interface AboutResponsibleTravelData {
  layoutStyle: 'about_responsible_travel';
  heading: string;
  subheading: string;
  pillars: AboutResponsiblePillar[];
}

export const DEFAULT_ABOUT_RESPONSIBLE_DATA: AboutResponsibleTravelData = {
  layoutStyle: 'about_responsible_travel',
  heading: 'Responsible Travel in Daily Practice',
  subheading:
    'How we protect mountain ecosystems, support local villages, and honor sacred Himalayan traditions on every trail.',
  pillars: [
    {
      icon: 'home',
      title: 'Spend Locally',
      description:
        'We use family-run teahouses and mountain lodges and encourage meals made with locally grown ingredients. Accommodation, meals, guiding, and porter work connect your trip directly with the households and businesses along the route.',
    },
    {
      icon: 'leaf',
      title: 'Reduce Waste',
      description:
        'Our teams carry non-biodegradable packaging to appropriate disposal points and encourage water refills to reduce disposable plastic bottles. Ask your planner about water arrangements and what filtration to bring for your chosen trek.',
    },
    {
      icon: 'lifebuoy',
      title: 'Respect Local Life',
      description:
        'Our guides explain customs around monasteries, sacred sites, village life, and photography. They help you understand the Sherpa, Tamang, Gurung, and other communities you encounter and approach visits with consideration for local expectations.',
    },
  ],
};

export function normalizeAboutResponsibleData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): AboutResponsibleTravelData {
  const raw = asObj(contentJson);
  const srcList = asArr<Record<string, unknown>>(
    Array.isArray(raw.pillars) && raw.pillars.length > 0 ? raw.pillars : raw.items
  );
  const pillars = srcList
    .map((p, idx) => ({
      icon: (asStr(p.icon) || DEFAULT_ABOUT_RESPONSIBLE_DATA.pillars[idx % 3].icon) as AboutIconKey,
      title: asStr(p.title),
      description: asStr(p.description),
    }))
    .filter((p) => p.title || p.description);

  return {
    layoutStyle: 'about_responsible_travel',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_RESPONSIBLE_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_ABOUT_RESPONSIBLE_DATA.subheading,
    pillars:
      pillars.length > 0
        ? pillars
        : DEFAULT_ABOUT_RESPONSIBLE_DATA.pillars.map((p) => ({ ...p })),
  };
}

export function serializeAboutResponsibleContent(
  existing: Record<string, unknown>,
  data: AboutResponsibleTravelData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_responsible_travel',
    heading: data.heading,
    subheading: data.subheading,
    pillars: data.pillars,
    items: data.pillars.map((p) => ({ title: p.title, description: p.description })),
  };
}

// ============================================================================
// 10. PRICING BREAKDOWN (#pricing-breakdown)
// ============================================================================

export interface AboutPricingInclusionItem {
  icon: AboutIconKey;
  tone: AboutAccentTone;
  label: string;
}

export interface AboutPricingBreakdownData {
  layoutStyle: 'about_pricing_breakdown';
  heading: string;
  introParagraph1: string;
  introParagraph2: string;
  inclusions: AboutPricingInclusionItem[];
  noteStrong: string;
  noteBody: string;
}

export const DEFAULT_ABOUT_PRICING_DATA: AboutPricingBreakdownData = {
  layoutStyle: 'about_pricing_breakdown',
  heading: 'What Your Trekking Price Supports',
  introParagraph1:
    'The cost of a trek depends on the route, duration, group size, accommodation, transport, and support required. Your quotation explains which services are included and which expenses remain separate.',
  introParagraph2:
    'Depending on your package, the price can include licensed guides and porters, accommodation and meals, relevant national park and conservation permits, domestic flights or overland transport, safety equipment, and 24/7 Kathmandu office coordination. Camping and climbing journeys involve different technical arrangements from teahouse treks.',
  inclusions: [
    { icon: 'users', tone: 'emerald', label: 'Licensed Guides & Porters' },
    { icon: 'home', tone: 'alpine', label: 'Accommodation & Meals' },
    { icon: 'file_check', tone: 'emerald', label: 'National Park & Conservation Permits' },
    { icon: 'plane', tone: 'alpine', label: 'Domestic Flights & Overland Transport' },
    { icon: 'shield', tone: 'amber', label: 'Safety Equipment' },
    { icon: 'headphones', tone: 'alpine', label: '24/7 Kathmandu Office Coordination' },
  ],
  noteStrong: 'Comparing quotations?',
  noteBody:
    'Ask us to explain the exact services behind the price so you can make an informed, confident decision.',
};

export function normalizeAboutPricingData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): AboutPricingBreakdownData {
  const raw = asObj(contentJson);
  const rawInclusions = asArr<Record<string, unknown>>(raw.inclusions)
    .map((item, idx) => ({
      icon: (asStr(item.icon) || DEFAULT_ABOUT_PRICING_DATA.inclusions[idx % 6].icon) as AboutIconKey,
      tone: asTone(item.tone, DEFAULT_ABOUT_PRICING_DATA.inclusions[idx % 6].tone),
      label: asStr(item.label),
    }))
    .filter((i) => i.label);

  return {
    layoutStyle: 'about_pricing_breakdown',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_PRICING_DATA.heading,
    introParagraph1:
      asStr(raw.introParagraph1) || DEFAULT_ABOUT_PRICING_DATA.introParagraph1,
    introParagraph2:
      asStr(raw.introParagraph2) || DEFAULT_ABOUT_PRICING_DATA.introParagraph2,
    inclusions:
      rawInclusions.length > 0
        ? rawInclusions
        : DEFAULT_ABOUT_PRICING_DATA.inclusions.map((i) => ({ ...i })),
    noteStrong: asStr(raw.noteStrong) || DEFAULT_ABOUT_PRICING_DATA.noteStrong,
    noteBody: asStr(raw.noteBody) || DEFAULT_ABOUT_PRICING_DATA.noteBody,
  };
}

export function serializeAboutPricingContent(
  existing: Record<string, unknown>,
  data: AboutPricingBreakdownData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_pricing_breakdown',
    heading: data.heading,
    introParagraph1: data.introParagraph1,
    introParagraph2: data.introParagraph2,
    body: [data.introParagraph1, data.introParagraph2].filter(Boolean).join('\n\n'),
    inclusions: data.inclusions,
    bullets: data.inclusions.map((i) => i.label),
    noteStrong: data.noteStrong,
    noteBody: data.noteBody,
    note: `${data.noteStrong} ${data.noteBody}`.trim(),
  };
}

// ============================================================================
// 11. VERIFIED REVIEWS & FIELD EXPERIENCES (#reviews)
// ============================================================================

export type AboutReviewPlatform = 'google' | 'tripadvisor';

export interface AboutReviewCardItem {
  platform: AboutReviewPlatform;
  author: string;
  country: string;
  date: string;
  rating: number;
  quote: string;
  trekTag: string;
}

export interface AboutReviewsShowcaseData {
  layoutStyle: 'about_reviews_showcase';
  heading: string;
  subheading: string;
  googleScore: string;
  googleReviewCount: string;
  tripadvisorScore: string;
  tripadvisorReviewCount: string;
  reviews: AboutReviewCardItem[];
  protocolTitle: string;
  protocolParagraph1: string;
  protocolParagraph2: string;
  ctaLabel: string;
  ctaUrl: string;
}

export const DEFAULT_ABOUT_REVIEWS_DATA: AboutReviewsShowcaseData = {
  layoutStyle: 'about_reviews_showcase',
  heading: 'Verified Reviews & Field Experiences',
  subheading:
    'Authentic traveler feedback from international adventurers guided across the Himalayas by Namaste Hiking Trek.',
  googleScore: '4.9',
  googleReviewCount: '121 reviews',
  tripadvisorScore: '5.0',
  tripadvisorReviewCount: '19 reviews',
  reviews: [
    {
      platform: 'google',
      author: 'Ibe',
      country: 'United Kingdom',
      date: 'Apr 2026',
      rating: 5,
      quote:
        'I cannot recommend this trekking company highly enough. From the very first inquiry to the completion of our Annapurna Circuit trek, everything was handled professionally and seamlessly. Communication during the booking process was excellent—every question was answered promptly, clearly, and thoroughly, which gave us confidence before we even arrived in Nepal.',
      trekTag: 'Annapurna Circuit Trek',
    },
    {
      platform: 'google',
      author: 'Rachel Attya',
      country: 'Germany',
      date: 'Feb 2026',
      rating: 5,
      quote:
        'We had an incredible experience with Namaste Hiking Trek on our 17-day Annapurna Circuit trek. From the moment we arrived until the end of the trip, the service and guidance were outstanding. Our guide, Hemlal, and porter were excellent companions, and ensured every detail was handled professionally and thoughtfully. Accommodations and food were consistently great. Their fee is reasonable and well-worth the cost.',
      trekTag: 'Annapurna Circuit Trek',
    },
    {
      platform: 'google',
      author: 'Srinivas Raju',
      country: 'United States',
      date: 'Nov 2025',
      rating: 5,
      quote:
        'I completed a trek in Nepal with Namaste Hiking Trek, and I cannot recommend them highly enough. Founder Lal Gurung made the entire planning process flawless. The communication from the initial inquiry was professional, prompt, and reassuring. Our guide Hem took incredible care of me throughout the hike, always prioritizing safety and well-being. Thank you to the entire team for an unforgettable Himalayan adventure!',
      trekTag: 'Khopra Ridge Trek',
    },
    {
      platform: 'google',
      author: 'Clavus Chong',
      country: 'Singapore',
      date: 'Oct 2025',
      rating: 5,
      quote:
        "I chose Pikey Peak as my very first trip in Nepal. Have heard a lot of comments about Nepal and its mountains. I can say choosing this company has given me the best first-Nepal-experience ever! The hiking team is so helpful and friendly and I didn't have to worry about a thing during the entire journey. It was a truly pleasant, safe hiking experience.",
      trekTag: 'Pikey Peak Trek',
    },
    {
      platform: 'tripadvisor',
      author: 'AmarSingh',
      country: 'United States',
      date: 'Nov 2025',
      rating: 5,
      quote:
        'Lal Gurung was extremely helpful during planning—he customized the itinerary to fit our needs and kept us informed with clear, honest communication when weather looked uncertain. Our guide, Hemal Gurung, was outstanding—calm, encouraging, and resourceful. Our porters, Santosh and Tek Gurung, were dependable. We stayed in the best tea houses and felt genuine care throughout the trip.',
      trekTag: 'Annapurna Base Camp Trek',
    },
    {
      platform: 'tripadvisor',
      author: 'Ibrahim A',
      country: 'United Arab Emirates',
      date: 'Dec 2025',
      rating: 5,
      quote:
        'From the moment we arrived until the end of the trip, the service and guidance were outstanding. Our guide, Hemlal, and porter were excellent companions and ensured every detail was handled professionally and thoughtfully. We were consistently impressed with the quality of the rooms, the food, and the overall organization. Their fee is reasonable and well-worth the cost for a safe and memorable trek.',
      trekTag: 'Annapurna Circuit Trek',
    },
    {
      platform: 'tripadvisor',
      author: 'James T',
      country: 'United Kingdom',
      date: 'Oct 2025',
      rating: 5,
      quote:
        "Our group leader, Ritesh, was terrific—informative, safety conscious, patient, and organised. The company's values are excellent: they treat their staff well and porters are not overloaded (unlike other providers on the trail, whose porters struggled with excessive loads). We felt genuinely looked after every step of the journey.",
      trekTag: 'Annapurna Circuit High Pass',
    },
    {
      platform: 'tripadvisor',
      author: 'Max',
      country: 'Australia',
      date: 'May 2026',
      rating: 5,
      quote:
        'First time trekking in Nepal, and it became one of my most unforgettable experiences. The weather was perfect, the scenery was breathtaking, and most importantly, the guides took such good care of us. Thanks to them, the entire journey stayed on schedule and felt completely pressure-free.',
      trekTag: 'Everest Base Camp Trek',
    },
  ],
  protocolTitle: 'How We Handle Real Trail Crises: The Lukla Weather Protocol',
  protocolParagraph1:
    'During monsoon transition periods, Lukla mountain flights can be grounded for days by thick cloud cover. When flight cancellations hit the airport, foreign agencies often leave trekkers stranded in hotel lobbies.',
  protocolParagraph2:
    'At Namaste Hiking Trek, our Kathmandu logistics desk immediately activates pre-planned overland contingency: dispatching private 4WD jeeps via the Salleri/Tham Danda route or coordinating group helicopter shuttles from Phaplu. Because we operate our own vehicles and field crew, our guests bypass gridlock and preserve their trekking schedules without losing valuable acclimatization days.',
  ctaLabel: 'Read All 140+ Traveler Reviews →',
  ctaUrl: 'reviews',
};

export function normalizeAboutReviewsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): AboutReviewsShowcaseData {
  const raw = asObj(contentJson);
  const rawReviews = asArr<Record<string, unknown>>(raw.reviews)
    .map((r) => ({
      platform: (r.platform === 'tripadvisor' ? 'tripadvisor' : 'google') as AboutReviewPlatform,
      author: asStr(r.author),
      country: asStr(r.country),
      date: asStr(r.date),
      rating: Math.min(5, Math.max(1, Number(r.rating) || 5)),
      quote: asStr(r.quote),
      trekTag: asStr(r.trekTag),
    }))
    .filter((r) => r.author || r.quote);

  return {
    layoutStyle: 'about_reviews_showcase',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_REVIEWS_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_ABOUT_REVIEWS_DATA.subheading,
    googleScore: asStr(raw.googleScore) || DEFAULT_ABOUT_REVIEWS_DATA.googleScore,
    googleReviewCount:
      asStr(raw.googleReviewCount) || DEFAULT_ABOUT_REVIEWS_DATA.googleReviewCount,
    tripadvisorScore:
      asStr(raw.tripadvisorScore) || DEFAULT_ABOUT_REVIEWS_DATA.tripadvisorScore,
    tripadvisorReviewCount:
      asStr(raw.tripadvisorReviewCount) || DEFAULT_ABOUT_REVIEWS_DATA.tripadvisorReviewCount,
    reviews:
      rawReviews.length > 0
        ? rawReviews
        : DEFAULT_ABOUT_REVIEWS_DATA.reviews.map((r) => ({ ...r })),
    protocolTitle: asStr(raw.protocolTitle) || DEFAULT_ABOUT_REVIEWS_DATA.protocolTitle,
    protocolParagraph1:
      asStr(raw.protocolParagraph1) || DEFAULT_ABOUT_REVIEWS_DATA.protocolParagraph1,
    protocolParagraph2:
      asStr(raw.protocolParagraph2) || DEFAULT_ABOUT_REVIEWS_DATA.protocolParagraph2,
    ctaLabel: asStr(raw.ctaLabel) || DEFAULT_ABOUT_REVIEWS_DATA.ctaLabel,
    ctaUrl: asStr(raw.ctaUrl) || DEFAULT_ABOUT_REVIEWS_DATA.ctaUrl,
  };
}

export function serializeAboutReviewsContent(
  existing: Record<string, unknown>,
  data: AboutReviewsShowcaseData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_reviews_showcase',
    heading: data.heading,
    subheading: data.subheading,
    googleScore: data.googleScore,
    googleReviewCount: data.googleReviewCount,
    tripadvisorScore: data.tripadvisorScore,
    tripadvisorReviewCount: data.tripadvisorReviewCount,
    reviews: data.reviews,
    protocolTitle: data.protocolTitle,
    protocolParagraph1: data.protocolParagraph1,
    protocolParagraph2: data.protocolParagraph2,
    ctaLabel: data.ctaLabel,
    ctaUrl: data.ctaUrl,
    items: data.reviews.map((r) => ({
      badge: r.platform === 'tripadvisor' ? 'TripAdvisor' : 'Google',
      title: r.author,
      description: r.quote,
      linkLabel: r.trekTag,
      linkUrl: data.ctaUrl,
    })),
  };
}

// ============================================================================
// 12. OFFICIAL REGISTRATIONS & LEGAL DOCUMENTS (#official-registrations)
// ============================================================================

export interface AboutRegistrationCard {
  title: string;
  authority: string;
  docType: string;
  statusBadge: string;
  statusTone: AboutAccentTone;
  emblemImageUrl: string;
  emblemIcon: AboutIconKey;
  points: string[];
  metaLabel: string;
  metaValue: string;
}

export interface AboutGuaranteeCheckItem {
  label: string;
  detail: string;
}

export interface AboutOfficialRegistrationsData {
  layoutStyle: 'about_official_registrations';
  heading: string;
  subheading: string;
  registrations: AboutRegistrationCard[];
  guaranteeTitle: string;
  guaranteeBody: string;
  guaranteeItems: AboutGuaranteeCheckItem[];
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  verifyPrompt: string;
  whatsappLabel: string;
  whatsappUrl: string;
  emailLabel: string;
  emailUrl: string;
}

export const DEFAULT_ABOUT_REGISTRATIONS_DATA: AboutOfficialRegistrationsData = {
  layoutStyle: 'about_official_registrations',
  heading: 'Official Registrations & Legal Documents',
  subheading:
    'Namaste Hiking Trek is an officially incorporated, government-certified trekking and mountaineering agency operating under the laws of the Government of Nepal. Every expedition, national park permit, foreign exchange transaction, and emergency mountain protocol is backed by formal state licensing and apex industry memberships.',
  registrations: [
    {
      title: 'Office of the Company Registrar',
      authority: 'Government of Nepal',
      docType: 'Certificate of Incorporation · Pvt. Ltd.',
      statusBadge: 'Verified Active',
      statusTone: 'emerald',
      emblemImageUrl: 'images/associations/logo-nepal-gov.svg',
      emblemIcon: 'shield',
      points: [
        'Formally incorporated under the Companies Act of Nepal as a licensed trekking and travel enterprise.',
        'Authorized corporate entity legally empowered to conduct nationwide mountain tourism operations.',
        'Official corporate headquarters registered at Ekata Basti Marg, Kathmandu, Bagmati Province.',
      ],
      metaLabel: 'Registration Type',
      metaValue: 'Private Limited Company (Govt. of Nepal)',
    },
    {
      title: 'Department of Tourism (DoT)',
      authority: 'Ministry of Culture, Tourism & Civil Aviation',
      docType: 'Trekking Agency Operating License',
      statusBadge: 'DoT Licensed',
      statusTone: 'emerald',
      emblemImageUrl: 'images/associations/logo-nepal-gov.svg',
      emblemIcon: 'shield',
      points: [
        'Formally licensed to organize Himalayan trekking, mountaineering, camping expeditions, and cultural tours.',
        'Authorized to deploy licensed Sherpa guides, wilderness first aid responders, and field crews.',
        'Subject to mandatory annual government safety inspections and tourism operating audits.',
      ],
      metaLabel: 'Issuing Division',
      metaValue: 'Tourism Industry Division (DoT)',
    },
    {
      title: 'Inland Revenue Department',
      authority: 'Ministry of Finance · Government of Nepal',
      docType: 'Permanent Account Number (PAN) & VAT',
      statusBadge: 'Tax Compliant',
      statusTone: 'emerald',
      emblemImageUrl: 'images/associations/logo-nepal-gov.svg',
      emblemIcon: 'file_check',
      points: [
        'Fully registered for corporate income tax, Value Added Tax (VAT), and national revenue compliance.',
        'Issues official, government-audited VAT invoices and fiscal receipts for every traveler booking.',
        'Ensures all trekking revenues transparently support Nepal’s formal economic development.',
      ],
      metaLabel: 'Compliance Authority',
      metaValue: 'Large / Medium Taxpayer Office, IRD Nepal',
    },
    {
      title: 'Nepal Rastra Bank',
      authority: 'Central Bank of Nepal (NRB)',
      docType: 'Foreign Exchange Management Permit',
      statusBadge: 'FX Authorized',
      statusTone: 'alpine',
      emblemImageUrl: '',
      emblemIcon: 'credit_card',
      points: [
        'Legally authorized foreign exchange operator permitted to accept convertible currencies (USD, EUR, GBP, AUD).',
        'Safeguards international bank wire transfers directly into audited, state-monitored business accounts.',
        'Strict adherence to Nepal Rastra Bank anti-money laundering and consumer protection regulations.',
      ],
      metaLabel: 'Banking Department',
      metaValue: 'Foreign Exchange Management Department',
    },
    {
      title: 'Kathmandu Metropolitan City',
      authority: 'Local Government Administration',
      docType: 'Municipal Tourism Business License',
      statusBadge: 'Locally Registered',
      statusTone: 'emerald',
      emblemImageUrl: '',
      emblemIcon: 'building',
      points: [
        'Certified physical commercial premises located at Ekata Basti Marg, Kathmandu (Ward 44600).',
        'Regular municipal safety compliance, local zoning clearance, and community tourism permits.',
        'Welcoming Kathmandu office for personalized pre-trek briefings, gear inspection, and team meetings.',
      ],
      metaLabel: 'Local Ward Authority',
      metaValue: 'Kathmandu Metropolitan Tourism Registry',
    },
    {
      title: "TAAN (Trekking Agencies' Association)",
      authority: 'National Apex Trekking Association',
      docType: 'General Corporate Membership',
      statusBadge: 'Active Member',
      statusTone: 'emerald',
      emblemImageUrl: 'images/associations/logo-taan.png',
      emblemIcon: 'shield',
      points: [
        'Active corporate member since early foundation (March 2016), adhering to TAAN code of conduct.',
        'Enforces strict porter welfare protocols: 20–25 kg load limits, warm mountain clothing, and medical insurance.',
        "Authorized issuer of TIMS (Trekkers' Information Management System) trail cards for mountain safety.",
      ],
      metaLabel: 'Membership Status',
      metaValue: 'Active General Corporate Member (Since 2016)',
    },
    {
      title: 'Nepal Mountaineering Association (NMA)',
      authority: 'National Alpine & Climbing Regulatory Authority',
      docType: 'Alpine Peak Climbing Operator',
      statusBadge: 'Climbing Operator',
      statusTone: 'emerald',
      emblemImageUrl: 'images/associations/logo-nma.png',
      emblemIcon: 'mountain',
      points: [
        'Authorized to operate and issue permits for all 27 NMA trekking peaks (Mera Peak, Island Peak, Lobuche East, Pisang).',
        'Professional alpine climbing Sherpa staff certified in crevasse rescue, glacier navigation, and fixed-rope management.',
        'Direct emergency liaison with the Himalayan Rescue Association (HRA) for high-altitude medical safety.',
      ],
      metaLabel: 'Accreditation',
      metaValue: 'Recognized NMA Expeditions Operator',
    },
    {
      title: 'Nepal Tourism Board (NTB)',
      authority: 'National Tourism Promotion & Regulatory Board',
      docType: 'Certified National Adventure Operator',
      statusBadge: 'NTB Certified',
      statusTone: 'emerald',
      emblemImageUrl: 'images/associations/logo-ntb.svg',
      emblemIcon: 'shield',
      points: [
        'Officially certified adventure operator registered on the national Nepal Tourism Board database.',
        'Dedicated to sustainable eco-trekking, environmental conservation, and Leave No Trace (LNT) principles.',
        'Active participant in national destination promotion, trail maintenance, and sustainable tourism ethics.',
      ],
      metaLabel: 'National Certification',
      metaValue: 'Authorized Adventure Operator Directory',
    },
  ],
  guaranteeTitle: 'Why Government Registration Matters For Your Trek',
  guaranteeBody:
    'Booking with a legally registered local operator protects you at every stage of your Himalayan expedition. Your advance deposit is held in a government-regulated bank account, national park conservation permits are issued legally in your name, and your expedition holds official authority to coordinate immediate helicopter evacuations during mountain medical emergencies.',
  guaranteeItems: [
    {
      label: '100% Bonded Deposits',
      detail: 'Protected through central-bank regulated accounts.',
    },
    {
      label: 'Legal Permit Issuance',
      detail: 'Direct Sagarmatha, Annapurna & Restricted Area permits.',
    },
    {
      label: 'Emergency Helicopter Clearance',
      detail: 'Authorized 24/7 mountain rescue coordination.',
    },
    {
      label: 'Independent Verification',
      detail: 'Credentials verifiable via Department of Tourism & TAAN.',
    },
  ],
  primaryCtaLabel: 'Explore Dedicated Legal Documents Page →',
  primaryCtaUrl: 'legal-documents',
  verifyPrompt: 'Questions about our licenses or permits?',
  whatsappLabel: 'Verify via WhatsApp',
  whatsappUrl: 'https://wa.me/9779849009919',
  emailLabel: 'Email Kathmandu Desk',
  emailUrl: 'mailto:info@namastehikingtrek.com',
};

export function normalizeAboutRegistrationsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): AboutOfficialRegistrationsData {
  const raw = asObj(contentJson);
  const rawRegs = asArr<Record<string, unknown>>(raw.registrations)
    .map((r, idx) => ({
      title: asStr(r.title),
      authority: asStr(r.authority),
      docType: asStr(r.docType),
      statusBadge: asStr(r.statusBadge) || 'Verified Active',
      statusTone: asTone(r.statusTone, 'emerald'),
      emblemImageUrl: asStr(r.emblemImageUrl),
      emblemIcon: (asStr(r.emblemIcon) ||
        DEFAULT_ABOUT_REGISTRATIONS_DATA.registrations[idx % 8].emblemIcon) as AboutIconKey,
      points: asArr<unknown>(r.points).map((p) => asStr(p)).filter(Boolean),
      metaLabel: asStr(r.metaLabel),
      metaValue: asStr(r.metaValue),
    }))
    .filter((r) => r.title);

  const rawChecks = asArr<Record<string, unknown>>(raw.guaranteeItems)
    .map((g) => ({ label: asStr(g.label), detail: asStr(g.detail) }))
    .filter((g) => g.label || g.detail);

  return {
    layoutStyle: 'about_official_registrations',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_REGISTRATIONS_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_ABOUT_REGISTRATIONS_DATA.subheading,
    registrations:
      rawRegs.length > 0
        ? rawRegs
        : DEFAULT_ABOUT_REGISTRATIONS_DATA.registrations.map((r) => ({
            ...r,
            points: [...r.points],
          })),
    guaranteeTitle:
      asStr(raw.guaranteeTitle) || DEFAULT_ABOUT_REGISTRATIONS_DATA.guaranteeTitle,
    guaranteeBody:
      asStr(raw.guaranteeBody) || DEFAULT_ABOUT_REGISTRATIONS_DATA.guaranteeBody,
    guaranteeItems:
      rawChecks.length > 0
        ? rawChecks
        : DEFAULT_ABOUT_REGISTRATIONS_DATA.guaranteeItems.map((g) => ({ ...g })),
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) || DEFAULT_ABOUT_REGISTRATIONS_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) || DEFAULT_ABOUT_REGISTRATIONS_DATA.primaryCtaUrl,
    verifyPrompt: asStr(raw.verifyPrompt) || DEFAULT_ABOUT_REGISTRATIONS_DATA.verifyPrompt,
    whatsappLabel:
      asStr(raw.whatsappLabel) || DEFAULT_ABOUT_REGISTRATIONS_DATA.whatsappLabel,
    whatsappUrl: asStr(raw.whatsappUrl) || DEFAULT_ABOUT_REGISTRATIONS_DATA.whatsappUrl,
    emailLabel: asStr(raw.emailLabel) || DEFAULT_ABOUT_REGISTRATIONS_DATA.emailLabel,
    emailUrl: asStr(raw.emailUrl) || DEFAULT_ABOUT_REGISTRATIONS_DATA.emailUrl,
  };
}

export function serializeAboutRegistrationsContent(
  existing: Record<string, unknown>,
  data: AboutOfficialRegistrationsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_official_registrations',
    heading: data.heading,
    subheading: data.subheading,
    registrations: data.registrations,
    guaranteeTitle: data.guaranteeTitle,
    guaranteeBody: data.guaranteeBody,
    guaranteeItems: data.guaranteeItems,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    verifyPrompt: data.verifyPrompt,
    whatsappLabel: data.whatsappLabel,
    whatsappUrl: data.whatsappUrl,
    emailLabel: data.emailLabel,
    emailUrl: data.emailUrl,
    items: data.registrations.map((r) => ({
      title: r.title,
      authority: r.authority,
      regNumber: r.docType,
      imageUrl: r.emblemImageUrl,
      caption: r.metaValue,
    })),
  };
}

// ============================================================================
// 13. BOOKING CONFIDENCE (#booking-confidence)
// ============================================================================

export interface AboutBookingEssentialCard {
  icon: AboutIconKey;
  tone: AboutAccentTone;
  text: string;
}

export interface AboutBookingConfidenceData {
  layoutStyle: 'about_booking_confidence';
  heading: string;
  essentials: AboutBookingEssentialCard[];
  weatherTitle: string;
  weatherText: string;
}

export const DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA: AboutBookingConfidenceData = {
  layoutStyle: 'about_booking_confidence',
  heading: 'Booking Essentials and Changes to Your Plans',
  essentials: [
    {
      icon: 'calendar',
      tone: 'emerald',
      text: 'We ask for a reservation deposit to secure your trip. Contact our Kathmandu team for the deposit amount, payment instructions, balance deadline, and cancellation conditions for your chosen itinerary before making a payment.',
    },
    {
      icon: 'credit_card',
      tone: 'alpine',
      text: 'For Nepal treks, the remaining balance is payable on arrival in Kathmandu. We accept credit card, bank transfer, or cash; ask about the accepted currency and any payment charges when arranging your booking.',
    },
    {
      icon: 'refresh',
      tone: 'emerald',
      text: 'If illness or flight changes affect your plans, contact us to discuss your booking and the options for a later trip or a transfer to another traveler. Ask for the written deposit-credit, transfer, cancellation, and refund conditions that apply to your booking.',
    },
  ],
  weatherTitle: 'Mountain Weather & Flight Realities:',
  weatherText:
    'Mountain weather can affect transport and the itinerary. If a Lukla flight or another connection is disrupted, we discuss the available alternatives and their implications for your route, time, and costs. Alternative transport depends on the conditions and availability at the time.',
};

export function normalizeAboutBookingConfidenceData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): AboutBookingConfidenceData {
  const raw = asObj(contentJson);
  const rawEssentials = asArr<Record<string, unknown>>(raw.essentials)
    .map((e, idx) => ({
      icon: (asStr(e.icon) ||
        DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA.essentials[idx % 3].icon) as AboutIconKey,
      tone: asTone(e.tone, DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA.essentials[idx % 3].tone),
      text: asStr(e.text),
    }))
    .filter((e) => e.text);

  return {
    layoutStyle: 'about_booking_confidence',
    heading:
      asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA.heading,
    essentials:
      rawEssentials.length > 0
        ? rawEssentials
        : DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA.essentials.map((e) => ({ ...e })),
    weatherTitle:
      asStr(raw.weatherTitle) || DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA.weatherTitle,
    weatherText:
      asStr(raw.weatherText) || DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA.weatherText,
  };
}

export function serializeAboutBookingConfidenceContent(
  existing: Record<string, unknown>,
  data: AboutBookingConfidenceData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_booking_confidence',
    heading: data.heading,
    essentials: data.essentials,
    body: data.essentials.map((e) => e.text).join('\n\n'),
    weatherTitle: data.weatherTitle,
    weatherText: data.weatherText,
    note: `${data.weatherTitle} ${data.weatherText}`.trim(),
  };
}

// ============================================================================
// 14. QUESTIONS BEFORE YOU BOOK (#faq)
// ============================================================================

export interface AboutFaqItem {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

export interface AboutFaqData {
  layoutStyle: 'about_faq_showcase';
  heading: string;
  subheading: string;
  items: AboutFaqItem[];
}

export const DEFAULT_ABOUT_FAQ_DATA: AboutFaqData = {
  layoutStyle: 'about_faq_showcase',
  heading: 'Questions Before You Book',
  subheading:
    'Answers to common questions about preparing, customizing, and confirming your Himalayan journey.',
  items: [
    {
      question: 'I am new to trekking in Nepal. Where should I begin?',
      answer:
        'Tell us about the walking you currently do, your preferred travel dates, and how many days you have. We will help you compare routes and explain the walking, altitude, accommodation, and preparation involved.',
      defaultOpen: true,
    },
    {
      question: 'Can we discuss changes to an itinerary?',
      answer:
        'Yes. Speak with Lal or Kamal about your dates, interests, preferred pace, and budget. We will explain which changes are practical for the route you are considering.',
    },
    {
      question: 'Can I speak with the team before I arrive?',
      answer:
        'Yes. Contact us by WhatsApp or email, or arrange a call to discuss your plans and equipment questions. You can meet us at the Kathmandu office for your pre-trek briefing.',
    },
    {
      question: 'What should I confirm before paying a deposit?',
      answer:
        'Review your itinerary, inclusions, exclusions, deposit and balance terms, cancellation conditions, and insurance requirements. Ask about any arrangements you do not understand before confirming your booking.',
    },
  ],
};

export function normalizeAboutFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): AboutFaqData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items)
    .map((it, idx) => ({
      question: asStr(it.question),
      answer: asStr(it.answer),
      defaultOpen: typeof it.defaultOpen === 'boolean' ? it.defaultOpen : idx === 0,
    }))
    .filter((it) => it.question || it.answer);

  return {
    layoutStyle: 'about_faq_showcase',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_FAQ_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_ABOUT_FAQ_DATA.subheading,
    items:
      rawItems.length > 0 ? rawItems : DEFAULT_ABOUT_FAQ_DATA.items.map((it) => ({ ...it })),
  };
}

export function serializeAboutFaqContent(
  existing: Record<string, unknown>,
  data: AboutFaqData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_faq_showcase',
    heading: data.heading,
    subheading: data.subheading,
    items: data.items,
  };
}

// ============================================================================
// 15. MEET US IN KATHMANDU & INQUIRY FORM (#contact)
// ============================================================================

export interface AboutContactKathmanduData {
  layoutStyle: 'about_contact_kathmandu';
  heading: string;
  introParagraph: string;
  companyName: string;
  officeLabel: string;
  officeAddress: string;
  phoneLabel: string;
  phoneDisplay: string;
  phoneHref: string;
  emailLabel: string;
  emailAddress: string;
  mapTitle: string;
  mapEmbedUrl: string;
  formHeadingAccent: string;
  formHeadingRest: string;
  formSubheading: string;
  submitLabel: string;
  privacyNote: string;
  messagePlaceholder: string;
  showTravelDateField: boolean;
  showTravelersField: boolean;
  showDestinationPicker: boolean;
}

export const DEFAULT_ABOUT_CONTACT_DATA: AboutContactKathmanduData = {
  layoutStyle: 'about_contact_kathmandu',
  heading: 'Meet Us in Kathmandu',
  introParagraph:
    'Visit our office to discuss your route, review your gear, and share a cup of tea before heading into the mountains. Contact us to arrange a convenient time.',
  companyName: 'Namaste Hiking Trek',
  officeLabel: 'Kathmandu Office',
  officeAddress: 'Ekata Basti Marg, Kathmandu, Bagmati Province 44600, Nepal',
  phoneLabel: 'Phone & WhatsApp',
  phoneDisplay: '+977 984-9009919',
  phoneHref: 'https://wa.me/9779849009919',
  emailLabel: 'Email',
  emailAddress: 'info@namastehikingtrek.com',
  mapTitle: 'Namaste Hiking Trek Kathmandu Location',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.556272534571!2d85.341498!3d27.700142!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb199b50b59b5d%3A0xb36f2e821b0dc565!2sEkata%20Basti%20Marg%2C%20Kathmandu%2044600!5e0!3m2!1sen!2snp!4v1710000000000',
  formHeadingAccent: 'Tell',
  formHeadingRest: 'Us About the Journey You Have in Mind',
  formSubheading:
    'Share your travel ideas with us, and we’ll help you plan the perfect trek or tour in Nepal.',
  submitLabel: 'Get in Touch',
  privacyNote: 'Your information is safe with us.',
  messagePlaceholder: 'Tell us about your travel plans, questions, or special requirements...',
  showTravelDateField: true,
  showTravelersField: true,
  showDestinationPicker: true,
};

export function normalizeAboutContactData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): AboutContactKathmanduData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'about_contact_kathmandu',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_ABOUT_CONTACT_DATA.heading,
    introParagraph:
      asStr(raw.introParagraph) || DEFAULT_ABOUT_CONTACT_DATA.introParagraph,
    companyName: asStr(raw.companyName) || DEFAULT_ABOUT_CONTACT_DATA.companyName,
    officeLabel: asStr(raw.officeLabel) || DEFAULT_ABOUT_CONTACT_DATA.officeLabel,
    officeAddress:
      asStr(raw.officeAddress) || asStr(raw.address) || DEFAULT_ABOUT_CONTACT_DATA.officeAddress,
    phoneLabel: asStr(raw.phoneLabel) || DEFAULT_ABOUT_CONTACT_DATA.phoneLabel,
    phoneDisplay:
      asStr(raw.phoneDisplay) || asStr(raw.phone) || DEFAULT_ABOUT_CONTACT_DATA.phoneDisplay,
    phoneHref: asStr(raw.phoneHref) || DEFAULT_ABOUT_CONTACT_DATA.phoneHref,
    emailLabel: asStr(raw.emailLabel) || DEFAULT_ABOUT_CONTACT_DATA.emailLabel,
    emailAddress:
      asStr(raw.emailAddress) || asStr(raw.email) || DEFAULT_ABOUT_CONTACT_DATA.emailAddress,
    mapTitle: asStr(raw.mapTitle) || DEFAULT_ABOUT_CONTACT_DATA.mapTitle,
    mapEmbedUrl: asStr(raw.mapEmbedUrl) || DEFAULT_ABOUT_CONTACT_DATA.mapEmbedUrl,
    formHeadingAccent:
      asStr(raw.formHeadingAccent) || DEFAULT_ABOUT_CONTACT_DATA.formHeadingAccent,
    formHeadingRest:
      asStr(raw.formHeadingRest) || DEFAULT_ABOUT_CONTACT_DATA.formHeadingRest,
    formSubheading:
      asStr(raw.formSubheading) || DEFAULT_ABOUT_CONTACT_DATA.formSubheading,
    submitLabel: asStr(raw.submitLabel) || DEFAULT_ABOUT_CONTACT_DATA.submitLabel,
    privacyNote: asStr(raw.privacyNote) || DEFAULT_ABOUT_CONTACT_DATA.privacyNote,
    messagePlaceholder:
      asStr(raw.messagePlaceholder) || DEFAULT_ABOUT_CONTACT_DATA.messagePlaceholder,
    showTravelDateField: asBool(raw.showTravelDateField, true),
    showTravelersField: asBool(raw.showTravelersField, true),
    showDestinationPicker: asBool(raw.showDestinationPicker, true),
  };
}

export function serializeAboutContactContent(
  existing: Record<string, unknown>,
  data: AboutContactKathmanduData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'about_contact_kathmandu',
    heading: data.heading,
    introParagraph: data.introParagraph,
    body: data.introParagraph,
    companyName: data.companyName,
    officeLabel: data.officeLabel,
    officeAddress: data.officeAddress,
    address: data.officeAddress,
    phoneLabel: data.phoneLabel,
    phoneDisplay: data.phoneDisplay,
    phone: data.phoneDisplay,
    whatsapp: data.phoneDisplay,
    phoneHref: data.phoneHref,
    emailLabel: data.emailLabel,
    emailAddress: data.emailAddress,
    email: data.emailAddress,
    mapTitle: data.mapTitle,
    mapEmbedUrl: data.mapEmbedUrl,
    formHeadingAccent: data.formHeadingAccent,
    formHeadingRest: data.formHeadingRest,
    formSubheading: data.formSubheading,
    submitLabel: data.submitLabel,
    privacyNote: data.privacyNote,
    messagePlaceholder: data.messagePlaceholder,
    showTravelDateField: data.showTravelDateField,
    showTravelersField: data.showTravelersField,
    showDestinationPicker: data.showDestinationPicker,
    showInquiryForm: true,
  };
}
