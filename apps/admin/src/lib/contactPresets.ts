/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 5 sections of the Namaste Hiking Trek Contact page (contact.html):
 *   1. contact_hero_showcase   — Compact Cinematic Hero
 *   2. contact_channels_strip  — Quick Direct Contact Channels Strip (+ Mobile Sticky Bar)
 *   3. contact_workspace_split — Main Contact Workspace (Direct Message Form + Human Trust Sidebar)
 *   4. contact_office_map      — Kathmandu Office & Interactive Google Map
 *   5. contact_faq_cta         — Frequently Asked Contact Questions + Specialist CTA Card
 */

export type ContactSectionKind =
  | 'contact_hero_showcase'
  | 'contact_channels_strip'
  | 'contact_workspace_split'
  | 'contact_office_map'
  | 'contact_faq_cta';

export const CONTACT_SECTION_LABELS: Record<ContactSectionKind, string> = {
  contact_hero_showcase: 'Contact Cinematic Hero',
  contact_channels_strip: 'Direct Contact Channels',
  contact_workspace_split: 'Contact Form & Team Sidebar',
  contact_office_map: 'Kathmandu Office & Map',
  contact_faq_cta: 'Contact FAQ & Specialist CTA',
};

export type ContactChannelIconKey = 'whatsapp' | 'phone' | 'mail' | 'map_pin' | 'clock' | 'message';
export type ContactIconTone = 'emerald' | 'navy';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveContactPreviewUrl(src: string): string {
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

function asChannelIcon(val: unknown, fallback: ContactChannelIconKey): ContactChannelIconKey {
  if (
    val === 'whatsapp' ||
    val === 'phone' ||
    val === 'mail' ||
    val === 'map_pin' ||
    val === 'clock' ||
    val === 'message'
  ) {
    return val;
  }
  return fallback;
}

function asIconTone(val: unknown, fallback: ContactIconTone): ContactIconTone {
  return val === 'emerald' || val === 'navy' ? val : fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 5 dedicated Contact Page Studio editors (used by both
 * WebsitePageStudio and PageSectionBuilder).
 */
export function resolveContactSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): ContactSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in CONTACT_SECTION_LABELS) {
    return explicitStyle as ContactSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'contact' && slug !== 'contact-us') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (sec.blockType === 'hero_banner' && (key === 'hero' || key.includes('hero'))) {
    return 'contact_hero_showcase';
  }
  if (
    key === 'contact-channels' ||
    key === 'contact_channels' ||
    key === 'direct_channels' ||
    /direct contact channels/i.test(h)
  ) {
    return 'contact_channels_strip';
  }
  if (
    key === 'contact-form-section' ||
    key === 'contact_form_section' ||
    key === 'contact_workspace' ||
    key === 'office_contact_details' ||
    /send us a message/i.test(h)
  ) {
    return 'contact_workspace_split';
  }
  if (
    key === 'office-location' ||
    key === 'office_location' ||
    key === 'kathmandu_office' ||
    /visit our office|nayabazar/i.test(h)
  ) {
    return 'contact_office_map';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'contact-faq' ||
    key === 'contact_faq' ||
    key === 'faq' ||
    key === 'faqs' ||
    /frequently asked contact questions/i.test(h)
  ) {
    return 'contact_faq_cta';
  }

  return null;
}

// ============================================================================
// 1. COMPACT CINEMATIC HERO (section.contact-hero)
// ============================================================================

export interface ContactHeroData {
  layoutStyle: 'contact_hero_showcase';
  titleLead: string;
  titleHighlight: string;
  subtitle: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  secondaryCtaExternal: boolean;
}

export const DEFAULT_CONTACT_HERO_DATA: ContactHeroData = {
  layoutStyle: 'contact_hero_showcase',
  titleLead: 'Talk Directly With Our',
  titleHighlight: 'Kathmandu Team',
  subtitle:
    'No call centers or third-party brokers. Reach founder Lal Gurung and our licensed local trekking planners directly for route advice, custom dates, and transparent quotes.',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  primaryCtaLabel: 'Send a Direct Message',
  primaryCtaUrl: '#contact-form-section',
  secondaryCtaLabel: 'Chat on WhatsApp',
  secondaryCtaUrl:
    'https://wa.me/9779849009919?text=Namaste!%20I%27d%20like%20to%20plan%20a%20trek%20in%20Nepal.',
  secondaryCtaExternal: true,
};

export function normalizeContactHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ContactHeroData {
  const raw = asObj(contentJson);
  let titleLead = asStr(raw.titleLead);
  let titleHighlight = asStr(raw.titleHighlight);

  if (!titleLead && !titleHighlight) {
    const full = asStr(heading).trim();
    if (full && /kathmandu team$/i.test(full)) {
      titleLead = full.replace(/\s*kathmandu team$/i, '').trim();
      titleHighlight = 'Kathmandu Team';
    } else if (full) {
      const words = full.split(/\s+/);
      if (words.length >= 3) {
        titleHighlight = words.slice(-2).join(' ');
        titleLead = words.slice(0, -2).join(' ');
      } else {
        titleLead = full;
        titleHighlight = '';
      }
    } else {
      titleLead = DEFAULT_CONTACT_HERO_DATA.titleLead;
      titleHighlight = DEFAULT_CONTACT_HERO_DATA.titleHighlight;
    }
  }

  return {
    layoutStyle: 'contact_hero_showcase',
    titleLead,
    titleHighlight,
    subtitle: asStr(raw.subtitle) || asStr(subheading) || DEFAULT_CONTACT_HERO_DATA.subtitle,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_CONTACT_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) ||
      asStr(raw.ctaLabel) ||
      DEFAULT_CONTACT_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) ||
      asStr(raw.ctaUrl) ||
      DEFAULT_CONTACT_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      asStr(raw.secondaryCtaLabel) || DEFAULT_CONTACT_HERO_DATA.secondaryCtaLabel,
    secondaryCtaUrl:
      asStr(raw.secondaryCtaUrl) || DEFAULT_CONTACT_HERO_DATA.secondaryCtaUrl,
    secondaryCtaExternal: asBool(raw.secondaryCtaExternal, true),
  };
}

export function serializeContactHeroContent(
  existing: Record<string, unknown>,
  data: ContactHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'contact_hero_showcase',
    heroStyle: 'contact_hero_showcase',
    titleLead: data.titleLead,
    titleHighlight: data.titleHighlight,
    subtitle: data.subtitle,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
    secondaryCtaExternal: data.secondaryCtaExternal,
  };
}

// ============================================================================
// 2. QUICK DIRECT CONTACT CHANNELS STRIP (+ MOBILE STICKY BAR)
// ============================================================================

export interface ContactChannelCardItem {
  icon: ContactChannelIconKey;
  iconTone: ContactIconTone;
  featured: boolean;
  badge: string;
  title: string;
  description: string;
  linkLabel: string;
  linkUrl: string;
  external: boolean;
  copyValue: string;
  copyAriaLabel: string;
}

export interface ContactMobileBarAction {
  icon: 'whatsapp' | 'phone' | 'mail';
  label: string;
  url: string;
  highlight: boolean;
  external: boolean;
}

export interface ContactChannelsData {
  layoutStyle: 'contact_channels_strip';
  sectionLabel: string;
  channels: ContactChannelCardItem[];
  mobileBarEnabled: boolean;
  mobileBarActions: ContactMobileBarAction[];
}

export const DEFAULT_CONTACT_CHANNELS_DATA: ContactChannelsData = {
  layoutStyle: 'contact_channels_strip',
  sectionLabel: 'Direct contact channels',
  channels: [
    {
      icon: 'whatsapp',
      iconTone: 'emerald',
      featured: true,
      badge: 'Fastest Reply',
      title: 'WhatsApp Chat',
      description:
        'Quick route questions, gear checks, or live arrival updates directly with our ops desk.',
      linkLabel: '+977 984-9009919 ↗',
      linkUrl:
        'https://wa.me/9779849009919?text=Namaste!%20I%20have%20a%20question%20about%20trekking%20in%20Nepal.',
      external: true,
      copyValue: '',
      copyAriaLabel: '',
    },
    {
      icon: 'phone',
      iconTone: 'navy',
      featured: false,
      badge: '24/7 Line',
      title: 'Call / Emergency',
      description:
        'Direct office line plus round-the-clock support for active treks and flight arrivals.',
      linkLabel: '+977 984-9009919',
      linkUrl: 'tel:+9779849009919',
      external: false,
      copyValue: '+9779849009919',
      copyAriaLabel: 'Copy phone number',
    },
    {
      icon: 'mail',
      iconTone: 'navy',
      featured: false,
      badge: '',
      title: 'Email Inquiries',
      description:
        'Best for custom itineraries, detailed quotes, group pricing, and agency partnerships.',
      linkLabel: 'info@namastehikingtrek.com',
      linkUrl: 'mailto:info@namastehikingtrek.com',
      external: false,
      copyValue: 'info@namastehikingtrek.com',
      copyAriaLabel: 'Copy email address',
    },
    {
      icon: 'map_pin',
      iconTone: 'emerald',
      featured: false,
      badge: '',
      title: 'Visit Our Office',
      description:
        'Ekata Basti Marg, Nayabazar (Ward-16), Kathmandu • Sun–Fri, 9 AM–7 PM NPT.',
      linkLabel: 'See Map & Directions ↓',
      linkUrl: '#office-location',
      external: false,
      copyValue: '',
      copyAriaLabel: '',
    },
  ],
  mobileBarEnabled: true,
  mobileBarActions: [
    {
      icon: 'whatsapp',
      label: 'WhatsApp',
      url: 'https://wa.me/9779849009919?text=Namaste!%20I%27d%20like%20to%20plan%20a%20trek%20in%20Nepal.',
      highlight: true,
      external: true,
    },
    {
      icon: 'phone',
      label: 'Call',
      url: 'tel:+9779849009919',
      highlight: false,
      external: false,
    },
    {
      icon: 'mail',
      label: 'Message',
      url: '#contact-form-section',
      highlight: false,
      external: false,
    },
  ],
};

export function normalizeContactChannelsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): ContactChannelsData {
  const raw = asObj(contentJson);
  const defaultIcons: ContactChannelIconKey[] = ['whatsapp', 'phone', 'mail', 'map_pin'];
  const rawChannels = asArr<Record<string, unknown>>(raw.channels)
    .map((c, idx) => ({
      icon: asChannelIcon(c.icon, defaultIcons[idx % defaultIcons.length]),
      iconTone: asIconTone(c.iconTone, idx === 0 || idx === 3 ? 'emerald' : 'navy'),
      featured: asBool(c.featured, idx === 0),
      badge: asStr(c.badge),
      title: asStr(c.title),
      description: asStr(c.description),
      linkLabel: asStr(c.linkLabel),
      linkUrl: asStr(c.linkUrl),
      external: asBool(c.external, /^https?:\/\//i.test(asStr(c.linkUrl))),
      copyValue: asStr(c.copyValue),
      copyAriaLabel: asStr(c.copyAriaLabel),
    }))
    .filter((c) => c.title || c.description || c.linkLabel);

  const rawMobile = asArr<Record<string, unknown>>(raw.mobileBarActions)
    .map((a, idx) => ({
      icon: (a.icon === 'whatsapp' || a.icon === 'phone' || a.icon === 'mail'
        ? a.icon
        : idx === 0
          ? 'whatsapp'
          : idx === 1
            ? 'phone'
            : 'mail') as 'whatsapp' | 'phone' | 'mail',
      label: asStr(a.label),
      url: asStr(a.url),
      highlight: asBool(a.highlight, idx === 0),
      external: asBool(a.external, /^https?:\/\//i.test(asStr(a.url))),
    }))
    .filter((a) => a.label);

  return {
    layoutStyle: 'contact_channels_strip',
    sectionLabel: asStr(raw.sectionLabel) || asStr(heading) || DEFAULT_CONTACT_CHANNELS_DATA.sectionLabel,
    channels:
      rawChannels.length > 0
        ? rawChannels
        : DEFAULT_CONTACT_CHANNELS_DATA.channels.map((c) => ({ ...c })),
    mobileBarEnabled: asBool(raw.mobileBarEnabled, true),
    mobileBarActions:
      rawMobile.length > 0
        ? rawMobile
        : DEFAULT_CONTACT_CHANNELS_DATA.mobileBarActions.map((a) => ({ ...a })),
  };
}

export function serializeContactChannelsContent(
  existing: Record<string, unknown>,
  data: ContactChannelsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'contact_channels_strip',
    sectionLabel: data.sectionLabel,
    channels: data.channels,
    mobileBarEnabled: data.mobileBarEnabled,
    mobileBarActions: data.mobileBarActions,
    items: data.channels.map((c) => ({
      badge: c.badge,
      title: c.title,
      description: c.description,
      linkLabel: c.linkLabel,
      linkUrl: c.linkUrl,
    })),
  };
}

// ============================================================================
// 3. MAIN CONTACT WORKSPACE: DIRECT MESSAGE FORM + HUMAN TRUST SIDEBAR
// ============================================================================

export interface ContactSupportPerson {
  name: string;
  role: string;
  meta: string;
  photoUrl: string;
  photoAlt: string;
  profileUrl: string;
}

export interface ContactNextStepItem {
  heading: string;
  description: string;
}

export interface ContactPlanningLink {
  label: string;
  url: string;
}

export interface ContactWorkspaceData {
  layoutStyle: 'contact_workspace_split';
  // Left column: Direct Message Form
  formHeading: string;
  formSubheading: string;
  defaultCountryCode: string;
  showCountryField: boolean;
  showDestinationPicker: boolean;
  showTravelDateField: boolean;
  showTravelersField: boolean;
  messagePlaceholder: string;
  submitLabel: string;
  privacyNote: string;
  // Right column Card 1: Who You'll Actually Speak With
  teamTitle: string;
  teamSubtitle: string;
  teamMembers: ContactSupportPerson[];
  // Right column Card 2: What Happens Next (Dark Navy card)
  stepsTitle: string;
  stepsSubtitle: string;
  steps: ContactNextStepItem[];
  // Right column Card 3: Useful Planning Links
  linksTitle: string;
  planningLinks: ContactPlanningLink[];
}

export const DEFAULT_CONTACT_WORKSPACE_DATA: ContactWorkspaceData = {
  layoutStyle: 'contact_workspace_split',
  formHeading: 'Send Us a Message',
  formSubheading: "Fill out the form below and we'll get back to you as soon as possible.",
  defaultCountryCode: '+977',
  showCountryField: true,
  showDestinationPicker: true,
  showTravelDateField: true,
  showTravelersField: true,
  messagePlaceholder:
    'Tell us about your travel plans, questions, or special requirements...',
  submitLabel: 'Send Message',
  privacyNote: 'Your information is safe with us.',
  teamTitle: "Who You'll Actually Speak With",
  teamSubtitle:
    'Every message is read and answered by our founding Kathmandu team — never an automated bot.',
  teamMembers: [
    {
      name: 'Lal Gurung',
      role: 'Founder & Head of Trekking Operations',
      meta: '20+ years Himalayan guiding →',
      photoUrl: 'images/team/lal-gurung-2.jpeg',
      photoAlt: 'Lal Gurung, Founder and Head of Trekking Operations',
      profileUrl: 'team/lal-gurung',
    },
    {
      name: 'Kamal Gurung',
      role: 'Managing Director & Lead Guide',
      meta: '12+ years expedition planning →',
      photoUrl: 'images/team/kamal-gurung.avif',
      photoAlt: 'Kamal Gurung, Managing Director and Lead Guide',
      profileUrl: 'team/kamal-gurung',
    },
  ],
  stepsTitle: 'What Happens Next',
  stepsSubtitle:
    'Clear, pressure-free planning from your first message to your Kathmandu arrival.',
  steps: [
    {
      heading: 'Direct reply within 4 hours',
      description:
        'A local planner confirms receipt and answers your questions with honest seasonal & altitude advice.',
    },
    {
      heading: 'Tailored route & transparent quote',
      description:
        'Receive a day-by-day itinerary, clear inclusions, and tiered group pricing with zero hidden fees.',
    },
    {
      heading: "Confirm only when you're ready",
      description:
        'Happy to refine pacing or hop on a quick WhatsApp / video call before you lock in your dates.',
    },
  ],
  linksTitle: 'Useful Planning Links',
  planningLinks: [
    { label: 'Use the Tailor-Made Trip Builder', url: 'custom-plan' },
    { label: 'Verify Government Licenses & Permits', url: 'legal-documents' },
    { label: 'Read 123+ Verified Traveler Reviews', url: 'reviews' },
  ],
};

export function normalizeContactWorkspaceData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ContactWorkspaceData {
  const raw = asObj(contentJson);

  const rawTeam = asArr<Record<string, unknown>>(raw.teamMembers)
    .map((m) => ({
      name: asStr(m.name),
      role: asStr(m.role),
      meta: asStr(m.meta),
      photoUrl: asStr(m.photoUrl),
      photoAlt: asStr(m.photoAlt),
      profileUrl: asStr(m.profileUrl),
    }))
    .filter((m) => m.name || m.role);

  const rawSteps = asArr<Record<string, unknown>>(raw.steps)
    .map((s) => ({
      heading: asStr(s.heading || s.title),
      description: asStr(s.description),
    }))
    .filter((s) => s.heading || s.description);

  const rawLinks = asArr<Record<string, unknown>>(raw.planningLinks)
    .map((l) => ({
      label: asStr(l.label),
      url: asStr(l.url),
    }))
    .filter((l) => l.label || l.url);

  const fallbackHeading =
    heading && !/direct contact channels/i.test(heading) ? heading : '';

  return {
    layoutStyle: 'contact_workspace_split',
    formHeading:
      asStr(raw.formHeading) || fallbackHeading || DEFAULT_CONTACT_WORKSPACE_DATA.formHeading,
    formSubheading:
      asStr(raw.formSubheading) ||
      asStr(subheading) ||
      DEFAULT_CONTACT_WORKSPACE_DATA.formSubheading,
    defaultCountryCode:
      asStr(raw.defaultCountryCode) || DEFAULT_CONTACT_WORKSPACE_DATA.defaultCountryCode,
    showCountryField: asBool(raw.showCountryField, true),
    showDestinationPicker: asBool(raw.showDestinationPicker, true),
    showTravelDateField: asBool(raw.showTravelDateField, true),
    showTravelersField: asBool(raw.showTravelersField, true),
    messagePlaceholder:
      asStr(raw.messagePlaceholder) || DEFAULT_CONTACT_WORKSPACE_DATA.messagePlaceholder,
    submitLabel: asStr(raw.submitLabel) || DEFAULT_CONTACT_WORKSPACE_DATA.submitLabel,
    privacyNote: asStr(raw.privacyNote) || DEFAULT_CONTACT_WORKSPACE_DATA.privacyNote,
    teamTitle: asStr(raw.teamTitle) || DEFAULT_CONTACT_WORKSPACE_DATA.teamTitle,
    teamSubtitle: asStr(raw.teamSubtitle) || DEFAULT_CONTACT_WORKSPACE_DATA.teamSubtitle,
    teamMembers:
      rawTeam.length > 0
        ? rawTeam
        : DEFAULT_CONTACT_WORKSPACE_DATA.teamMembers.map((m) => ({ ...m })),
    stepsTitle: asStr(raw.stepsTitle) || DEFAULT_CONTACT_WORKSPACE_DATA.stepsTitle,
    stepsSubtitle: asStr(raw.stepsSubtitle) || DEFAULT_CONTACT_WORKSPACE_DATA.stepsSubtitle,
    steps:
      rawSteps.length > 0
        ? rawSteps
        : DEFAULT_CONTACT_WORKSPACE_DATA.steps.map((s) => ({ ...s })),
    linksTitle: asStr(raw.linksTitle) || DEFAULT_CONTACT_WORKSPACE_DATA.linksTitle,
    planningLinks:
      rawLinks.length > 0
        ? rawLinks
        : DEFAULT_CONTACT_WORKSPACE_DATA.planningLinks.map((l) => ({ ...l })),
  };
}

export function serializeContactWorkspaceContent(
  existing: Record<string, unknown>,
  data: ContactWorkspaceData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'contact_workspace_split',
    formHeading: data.formHeading,
    formSubheading: data.formSubheading,
    defaultCountryCode: data.defaultCountryCode,
    showCountryField: data.showCountryField,
    showDestinationPicker: data.showDestinationPicker,
    showTravelDateField: data.showTravelDateField,
    showTravelersField: data.showTravelersField,
    messagePlaceholder: data.messagePlaceholder,
    submitLabel: data.submitLabel,
    privacyNote: data.privacyNote,
    teamTitle: data.teamTitle,
    teamSubtitle: data.teamSubtitle,
    teamMembers: data.teamMembers,
    stepsTitle: data.stepsTitle,
    stepsSubtitle: data.stepsSubtitle,
    steps: data.steps,
    linksTitle: data.linksTitle,
    planningLinks: data.planningLinks,
    showInquiryForm: true,
  };
}

// ============================================================================
// 4. KATHMANDU OFFICE & INTERACTIVE GOOGLE MAP (#office-location)
// ============================================================================

export interface ContactOfficeMapData {
  layoutStyle: 'contact_office_map';
  heading: string;
  subheading: string;
  officePhotoUrl: string;
  officePhotoAlt: string;
  officePhotoPosition: string;
  clockLabel: string;
  clockFallback: string;
  officeHoursBadge: string;
  liveClockEnabled: boolean;
  companyName: string;
  addressLine1: string;
  addressLine2: string;
  officeHoursLabel: string;
  officeHoursPrimary: string;
  officeHoursSaturdayNote: string;
  emergencyNote: string;
  directionsLabel: string;
  directionsText: string;
  mapsButtonLabel: string;
  mapsButtonUrl: string;
  briefingButtonLabel: string;
  briefingTrekTitle: string;
  mapEmbedUrl: string;
  mapTitle: string;
  mapCaptionAddress: string;
  mapDirectionsLabel: string;
  mapDirectionsUrl: string;
}

export const DEFAULT_CONTACT_OFFICE_MAP_DATA: ContactOfficeMapData = {
  layoutStyle: 'contact_office_map',
  heading: 'Visit Our Office in Nayabazar, Kathmandu',
  subheading:
    'Located just northwest of the Thamel Tourist District — stop by for a pre-trek briefing, coffee, permit review, or gear check before you hit the trail.',
  officePhotoUrl: 'images/namaste-kathmandu-office.jpg',
  officePhotoAlt:
    'Namaste Hiking Trek Pvt. Ltd. office building exterior in Nayabazar, Kathmandu, Nepal',
  officePhotoPosition: 'center 62%',
  clockLabel: 'Kathmandu Local Time (NPT)',
  clockFallback: 'UTC+5:45',
  officeHoursBadge: 'Sun–Fri • 9 AM–7 PM',
  liveClockEnabled: true,
  companyName: 'Namaste Hiking Trek Pvt. Ltd.',
  addressLine1: 'Ekata Basti Marg, Nayabazar (Ward-16)',
  addressLine2: 'Kathmandu 44600, Bagmati Province, Nepal',
  officeHoursLabel: 'Office Hours:',
  officeHoursPrimary: 'Sunday – Friday, 9:00 AM – 7:00 PM NPT',
  officeHoursSaturdayNote: 'Saturday: Pre-trek briefings by appointment.',
  emergencyNote: 'Emergency line active 24/7/365.',
  directionsLabel: 'Directions:',
  directionsText:
    'In Nayabazar, just outside central Thamel — about 5–10 minutes by taxi from Thamel and Garden of Dreams, and ~25–35 minutes from Tribhuvan International Airport (KTM).',
  mapsButtonLabel: 'Open in Google Maps',
  mapsButtonUrl:
    'https://www.google.com/maps/search/?api=1&query=Ekata+Basti+Marg+Nayabazar+Kathmandu+44600+Nepal',
  briefingButtonLabel: 'Schedule Briefing',
  briefingTrekTitle: 'Office Briefing / Airport Pickup',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Ekata+Basti+Marg,+Nayabazar,+Kathmandu+44600,+Nepal&t=&z=15&ie=UTF8&iwloc=&output=embed',
  mapTitle:
    'Map showing Ekata Basti Marg, Nayabazar, Kathmandu — Namaste Hiking Trek office neighborhood',
  mapCaptionAddress: 'Ekata Basti Marg, Nayabazar (Ward-16), Kathmandu 44600, Nepal',
  mapDirectionsLabel: 'Get Directions →',
  mapDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=Ekata+Basti+Marg+Nayabazar+Kathmandu+44600+Nepal',
};

export function normalizeContactOfficeMapData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): ContactOfficeMapData {
  const raw = asObj(contentJson);
  return {
    layoutStyle: 'contact_office_map',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CONTACT_OFFICE_MAP_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_CONTACT_OFFICE_MAP_DATA.subheading,
    officePhotoUrl:
      asStr(raw.officePhotoUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_CONTACT_OFFICE_MAP_DATA.officePhotoUrl,
    officePhotoAlt:
      asStr(raw.officePhotoAlt) || DEFAULT_CONTACT_OFFICE_MAP_DATA.officePhotoAlt,
    officePhotoPosition:
      asStr(raw.officePhotoPosition) || DEFAULT_CONTACT_OFFICE_MAP_DATA.officePhotoPosition,
    clockLabel: asStr(raw.clockLabel) || DEFAULT_CONTACT_OFFICE_MAP_DATA.clockLabel,
    clockFallback: asStr(raw.clockFallback) || DEFAULT_CONTACT_OFFICE_MAP_DATA.clockFallback,
    officeHoursBadge:
      asStr(raw.officeHoursBadge) || DEFAULT_CONTACT_OFFICE_MAP_DATA.officeHoursBadge,
    liveClockEnabled: asBool(raw.liveClockEnabled, true),
    companyName: asStr(raw.companyName) || DEFAULT_CONTACT_OFFICE_MAP_DATA.companyName,
    addressLine1:
      asStr(raw.addressLine1) ||
      asStr(raw.address) ||
      DEFAULT_CONTACT_OFFICE_MAP_DATA.addressLine1,
    addressLine2: asStr(raw.addressLine2) || DEFAULT_CONTACT_OFFICE_MAP_DATA.addressLine2,
    officeHoursLabel:
      asStr(raw.officeHoursLabel) || DEFAULT_CONTACT_OFFICE_MAP_DATA.officeHoursLabel,
    officeHoursPrimary:
      asStr(raw.officeHoursPrimary) ||
      asStr(raw.officeHours) ||
      DEFAULT_CONTACT_OFFICE_MAP_DATA.officeHoursPrimary,
    officeHoursSaturdayNote:
      asStr(raw.officeHoursSaturdayNote) ||
      DEFAULT_CONTACT_OFFICE_MAP_DATA.officeHoursSaturdayNote,
    emergencyNote:
      asStr(raw.emergencyNote) || DEFAULT_CONTACT_OFFICE_MAP_DATA.emergencyNote,
    directionsLabel:
      asStr(raw.directionsLabel) || DEFAULT_CONTACT_OFFICE_MAP_DATA.directionsLabel,
    directionsText:
      asStr(raw.directionsText) || DEFAULT_CONTACT_OFFICE_MAP_DATA.directionsText,
    mapsButtonLabel:
      asStr(raw.mapsButtonLabel) || DEFAULT_CONTACT_OFFICE_MAP_DATA.mapsButtonLabel,
    mapsButtonUrl:
      asStr(raw.mapsButtonUrl) || DEFAULT_CONTACT_OFFICE_MAP_DATA.mapsButtonUrl,
    briefingButtonLabel:
      asStr(raw.briefingButtonLabel) || DEFAULT_CONTACT_OFFICE_MAP_DATA.briefingButtonLabel,
    briefingTrekTitle:
      asStr(raw.briefingTrekTitle) || DEFAULT_CONTACT_OFFICE_MAP_DATA.briefingTrekTitle,
    mapEmbedUrl: asStr(raw.mapEmbedUrl) || DEFAULT_CONTACT_OFFICE_MAP_DATA.mapEmbedUrl,
    mapTitle: asStr(raw.mapTitle) || DEFAULT_CONTACT_OFFICE_MAP_DATA.mapTitle,
    mapCaptionAddress:
      asStr(raw.mapCaptionAddress) || DEFAULT_CONTACT_OFFICE_MAP_DATA.mapCaptionAddress,
    mapDirectionsLabel:
      asStr(raw.mapDirectionsLabel) || DEFAULT_CONTACT_OFFICE_MAP_DATA.mapDirectionsLabel,
    mapDirectionsUrl:
      asStr(raw.mapDirectionsUrl) || DEFAULT_CONTACT_OFFICE_MAP_DATA.mapDirectionsUrl,
  };
}

export function serializeContactOfficeMapContent(
  existing: Record<string, unknown>,
  data: ContactOfficeMapData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'contact_office_map',
    heading: data.heading,
    subheading: data.subheading,
    officePhotoUrl: data.officePhotoUrl,
    imageUrl: data.officePhotoUrl,
    officePhotoAlt: data.officePhotoAlt,
    officePhotoPosition: data.officePhotoPosition,
    clockLabel: data.clockLabel,
    clockFallback: data.clockFallback,
    officeHoursBadge: data.officeHoursBadge,
    liveClockEnabled: data.liveClockEnabled,
    companyName: data.companyName,
    addressLine1: data.addressLine1,
    addressLine2: data.addressLine2,
    address: [data.addressLine1, data.addressLine2].filter(Boolean).join(', '),
    officeHoursLabel: data.officeHoursLabel,
    officeHoursPrimary: data.officeHoursPrimary,
    officeHours: data.officeHoursPrimary,
    officeHoursSaturdayNote: data.officeHoursSaturdayNote,
    emergencyNote: data.emergencyNote,
    directionsLabel: data.directionsLabel,
    directionsText: data.directionsText,
    mapsButtonLabel: data.mapsButtonLabel,
    mapsButtonUrl: data.mapsButtonUrl,
    briefingButtonLabel: data.briefingButtonLabel,
    briefingTrekTitle: data.briefingTrekTitle,
    mapEmbedUrl: data.mapEmbedUrl,
    mapTitle: data.mapTitle,
    mapCaptionAddress: data.mapCaptionAddress,
    mapDirectionsLabel: data.mapDirectionsLabel,
    mapDirectionsUrl: data.mapDirectionsUrl,
  };
}

// ============================================================================
// 5. CONTACT FAQ & SPECIALIST CTA CARD (#contact-faq)
// ============================================================================

export interface ContactFaqItem {
  question: string;
  answer: string;
}

export interface ContactFaqCtaData {
  layoutStyle: 'contact_faq_cta';
  heading: string;
  items: ContactFaqItem[];
  showCtaCard: boolean;
  ctaHeading: string;
  ctaBody: string;
  ctaPrimaryLabel: string;
  ctaPrimaryUrl: string;
  ctaSecondaryLabel: string;
  ctaSecondaryUrl: string;
}

export const DEFAULT_CONTACT_FAQ_CTA_DATA: ContactFaqCtaData = {
  layoutStyle: 'contact_faq_cta',
  heading: 'Frequently Asked Contact Questions',
  items: [
    {
      question: 'How fast do you reply to inquiries?',
      answer:
        'We reply to all email and website contact form messages within 4 hours. On WhatsApp (+977 984-9009919), replies typically arrive in under 15 minutes during Kathmandu office hours (Sunday–Friday, 9:00 AM–7:00 PM NPT). Our emergency phone line stays active 24/7.',
    },
    {
      question: 'Can I speak with a guide on WhatsApp or a video call before booking?',
      answer:
        "Yes — we encourage it. Simply message us on WhatsApp or mention in the form that you'd like a quick call, and we'll happily schedule a chat with Founder Lal Gurung or Managing Director Kamal Gurung to walk through your itinerary, altitude pacing, and packing checklist.",
    },
    {
      question: 'Where is your office in Kathmandu, and can we visit in person?',
      answer:
        "Our headquarters is at Ekata Basti Marg, Nayabazar (Ward-16), Kathmandu 44600, just northwest of Thamel Tourist District. You're welcome to drop in Sunday through Friday (9:00 AM–7:00 PM NPT) to meet the team, finalize permits, or borrow duffel bags/gear for your trek. Saturday briefings are available by appointment.",
    },
    {
      question: 'Do you arrange airport pickup in Kathmandu after we book?',
      answer:
        'Yes. Once you share your incoming flight number and arrival time, our team tracks your flight and meets you outside Tribhuvan International Airport (KTM) arrivals with a Namaste Hiking Trek name sign, then drives you directly to your hotel.',
    },
    {
      question: 'How do group discounts and custom departure dates work?',
      answer:
        'Every trek on our site can be run privately on your preferred start date. We offer transparent tiered pricing for solo travelers, 2–4 pax, 5–8 pax, 9–12 pax, and 13+ groups. Just mention your group size and approximate travel month in the message form above for an exact breakdown.',
    },
    {
      question: 'Is Namaste Hiking Trek officially licensed and registered in Nepal?',
      answer:
        'Yes. Namaste Hiking Trek Pvt. Ltd. is registered with the Government of Nepal, licensed by the Department of Tourism and Kathmandu Metropolitan City, PAN/VAT tax-compliant, and affiliated with TAAN, NMA, and the Nepal Tourism Board. You can inspect our certificates on the Official Legal Documents page.',
    },
  ],
  showCtaCard: true,
  ctaHeading: 'Still Have Questions Before Planning Your Trek?',
  ctaBody:
    'Tell us how many days you have, your preferred scenery, fitness level, and travel dates. Our Kathmandu-based trekking specialists will reply within 4 hours with clear route options and transparent pricing.',
  ctaPrimaryLabel: 'Plan Your Custom Trek',
  ctaPrimaryUrl: 'custom-plan',
  ctaSecondaryLabel: 'Explore All Treks',
  ctaSecondaryUrl: 'nepal-trekking-packages',
};

export function normalizeContactFaqCtaData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): ContactFaqCtaData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items)
    .map((it) => ({
      question: asStr(it.question),
      answer: asStr(it.answer),
    }))
    .filter((it) => it.question || it.answer);

  return {
    layoutStyle: 'contact_faq_cta',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CONTACT_FAQ_CTA_DATA.heading,
    items:
      rawItems.length > 0
        ? rawItems
        : DEFAULT_CONTACT_FAQ_CTA_DATA.items.map((i) => ({ ...i })),
    showCtaCard: asBool(raw.showCtaCard, true),
    ctaHeading: asStr(raw.ctaHeading) || DEFAULT_CONTACT_FAQ_CTA_DATA.ctaHeading,
    ctaBody: asStr(raw.ctaBody) || DEFAULT_CONTACT_FAQ_CTA_DATA.ctaBody,
    ctaPrimaryLabel:
      asStr(raw.ctaPrimaryLabel) || DEFAULT_CONTACT_FAQ_CTA_DATA.ctaPrimaryLabel,
    ctaPrimaryUrl: asStr(raw.ctaPrimaryUrl) || DEFAULT_CONTACT_FAQ_CTA_DATA.ctaPrimaryUrl,
    ctaSecondaryLabel:
      asStr(raw.ctaSecondaryLabel) || DEFAULT_CONTACT_FAQ_CTA_DATA.ctaSecondaryLabel,
    ctaSecondaryUrl:
      asStr(raw.ctaSecondaryUrl) || DEFAULT_CONTACT_FAQ_CTA_DATA.ctaSecondaryUrl,
  };
}

export function serializeContactFaqCtaContent(
  existing: Record<string, unknown>,
  data: ContactFaqCtaData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'contact_faq_cta',
    heading: data.heading,
    items: data.items,
    showCtaCard: data.showCtaCard,
    ctaHeading: data.ctaHeading,
    ctaBody: data.ctaBody,
    ctaPrimaryLabel: data.ctaPrimaryLabel,
    ctaPrimaryUrl: data.ctaPrimaryUrl,
    ctaSecondaryLabel: data.ctaSecondaryLabel,
    ctaSecondaryUrl: data.ctaSecondaryUrl,
  };
}
