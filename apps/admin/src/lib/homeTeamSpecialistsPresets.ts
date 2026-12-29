export interface HomeTeamSpecialistCard {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  photoPosition: string;
  profileUrl: string;
  profileLinkTitle: string;
  opensInquiryModal: boolean;
  guideInquiryName: string;
}

export interface HomeTeamDirectoryCta {
  visible: boolean;
  label: string;
  url: string;
}

export interface HomeTeamSupportBanner {
  visible: boolean;
  avatarUrl: string;
  avatarAlt: string;
  avatarPosition: string;
  showOnlineBadge: boolean;
  message: string;
  ctaLabel: string;
  ctaUrl: string;
  openInNewTab: boolean;
}

export interface HomeTeamSpecialistsData {
  layoutStyle: 'home_team_specialists';
  headingLead: string;
  headingHighlight: string;
  headingSuffix: string;
  members: HomeTeamSpecialistCard[];
  directoryCta: HomeTeamDirectoryCta;
  supportBanner: HomeTeamSupportBanner;
}

export const DEFAULT_TEAM_SPECIALISTS_HEADING =
  'Best Himalayan Expedition and Trekking Specialists';

export const DEFAULT_TEAM_SPECIALISTS_SUBHEADING =
  'Meet the authentic government-licensed mountain guides, expedition leaders, and field logistics professionals behind your Himalayan journey.';

export const TEAM_PHOTO_POSITION_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'center 10%', label: 'Top-High (center 10%)' },
  { value: 'center 15%', label: 'Upper Portrait (center 15%)' },
  { value: 'center 20%', label: 'Standard Portrait (center 20%)' },
  { value: 'center 25%', label: 'Mid-Upper (center 25%)' },
  { value: 'center 35%', label: 'Upper-Center (center 35%)' },
  { value: 'center center', label: 'Exact Center (center center)' },
];

export const TEAM_PROFILE_ROUTE_SUGGESTIONS: string[] = [
  'team/kamal-gurung',
  'team/bhagawan-kumal',
  'team/surya-bahadur-kumal',
  'team/david-gurung',
  'team/hemlal-gurung',
  'team/lal-gurung',
  'team/bir-gurung',
  'team/ganga-gurung',
  'team/jiban-gurung',
  'team/kapil-jung-kunwar',
  'team/nishan-gurung',
  'team/ram-gurung',
  'team/suman-gurung',
  'team',
];

export const ADDITIONAL_GUIDE_PRESETS: Array<Omit<HomeTeamSpecialistCard, 'id'>> = [
  {
    name: 'Lal Gurung',
    role: 'Founder & Head of Trekking Operations',
    bio: 'Over 20 years leading expeditions across Everest, Annapurna, Manaslu, and Mustang. Direct Kathmandu operations oversight and high-altitude safety specialist.',
    photoUrl: 'images/team/lal-gurung.avif',
    photoPosition: 'center 20%',
    profileUrl: 'team/lal-gurung',
    profileLinkTitle: 'View Full Profile',
    opensInquiryModal: true,
    guideInquiryName: 'Lal Gurung',
  },
  {
    name: 'Bir Gurung',
    role: 'Senior Trekking Guide',
    bio: 'Experienced licensed Himalayan guide specializing in Annapurna, Langtang, and Manaslu trails with strong mountain safety and guest hospitality.',
    photoUrl: 'images/team/bir-gurung.avif',
    photoPosition: 'center 20%',
    profileUrl: 'team/bir-gurung',
    profileLinkTitle: 'View Full Profile',
    opensInquiryModal: true,
    guideInquiryName: 'Bir Gurung',
  },
  {
    name: 'Ganga Gurung',
    role: 'Adventure Trekking Guide',
    bio: 'Dedicated licensed mountain guide known for warm leadership, local cultural insights, and attentive pacing on classic Nepal trekking routes.',
    photoUrl: 'images/team/ganga-gurung.avif',
    photoPosition: 'center 20%',
    profileUrl: 'team/ganga-gurung',
    profileLinkTitle: 'View Full Profile',
    opensInquiryModal: true,
    guideInquiryName: 'Ganga Gurung',
  },
  {
    name: 'Jiban Gurung',
    role: 'Mountain Trekking Guide',
    bio: 'Licensed Himalayan guide with deep regional trail knowledge across Everest, Annapurna, and Langtang teahouse networks.',
    photoUrl: 'images/team/jiban-gurung.avif',
    photoPosition: 'center 20%',
    profileUrl: 'team/jiban-gurung',
    profileLinkTitle: 'View Full Profile',
    opensInquiryModal: true,
    guideInquiryName: 'Jiban Gurung',
  },
  {
    name: 'Nishan Gurung',
    role: 'Trekking & Adventure Guide',
    bio: 'Energetic government-licensed guide praised for attentive acclimatization monitoring, trail logistics, and friendly group care.',
    photoUrl: 'images/team/nishan-gurung.avif',
    photoPosition: 'center 20%',
    profileUrl: 'team/nishan-gurung',
    profileLinkTitle: 'View Full Profile',
    opensInquiryModal: true,
    guideInquiryName: 'Nishan Gurung',
  },
];

export const DEFAULT_HOME_TEAM_SPECIALISTS_DATA: HomeTeamSpecialistsData = {
  layoutStyle: 'home_team_specialists',
  headingLead: 'Best Himalayan Expedition and Trekking',
  headingHighlight: 'Specialists',
  headingSuffix: '',
  members: [
    {
      id: 'kamal-gurung',
      name: 'Kamal Gurung',
      role: 'Managing Director & Lead Guide',
      bio: '12+ years of field guidance, company administration, and guest consultation. Expert in designing custom itineraries for Everest, Annapurna, and Manaslu.',
      photoUrl: 'images/team/kamal-gurung.avif',
      photoPosition: 'center 25%',
      profileUrl: 'team/kamal-gurung',
      profileLinkTitle: 'View Full Profile',
      opensInquiryModal: true,
      guideInquiryName: 'Kamal Gurung',
    },
    {
      id: 'bhagawan-kumal',
      name: 'Bhagawan Kumal',
      role: 'Senior Guide & Team Leader',
      bio: "Over 22 years of elite Himalayan guiding with 150+ EBC and 200+ ABC treks. Bachelor's degree graduate fluent in English, Nepali, Hindi, and Korean.",
      photoUrl: 'images/team/bhagawan-kumal.avif',
      photoPosition: 'center 15%',
      profileUrl: 'team/bhagawan-kumal',
      profileLinkTitle: 'View Full Profile',
      opensInquiryModal: true,
      guideInquiryName: 'Bhagawan Kumal',
    },
    {
      id: 'surya-bahadur-kumal',
      name: 'Surya Bahadur Kumal',
      role: 'Adventure Mountain Guide',
      bio: '8+ years guiding Everest (20+), Annapurna (15+), Manaslu, and Mustang. Fluent in English, Korean, Nepali, and Hindi, with deep cross-cultural care and porter coordination.',
      photoUrl: 'images/team/surya-bahadur-kumal.avif',
      photoPosition: 'center 20%',
      profileUrl: 'team/surya-bahadur-kumal',
      profileLinkTitle: 'View Full Profile',
      opensInquiryModal: true,
      guideInquiryName: 'Surya Bahadur Kumal',
    },
    {
      id: 'david-gurung',
      name: 'David Gurung',
      role: 'Adventure Trekking Guide',
      bio: 'Holds a B.A. in Tourism with 7 years guiding Everest Base Camp, ABC, and Poon Hill. Top-rated specialist for solo trekkers, pacing, and photography.',
      photoUrl: 'images/team/david-gurung.avif',
      photoPosition: 'center 20%',
      profileUrl: 'team/david-gurung',
      profileLinkTitle: 'View Full Profile',
      opensInquiryModal: true,
      guideInquiryName: 'David Gurung',
    },
    {
      id: 'hemlal-gurung',
      name: 'Hemlal Gurung',
      role: 'Adventure Mountain Guide',
      bio: '9 years of mountain leadership with 25+ EBC and 15+ Annapurna treks. Highly praised in traveler reviews for calm crisis management and teahouse logistics.',
      photoUrl: 'images/team/hemlal-gurung.avif',
      photoPosition: 'center 25%',
      profileUrl: 'team/hemlal-gurung',
      profileLinkTitle: 'View Full Profile',
      opensInquiryModal: true,
      guideInquiryName: 'Hemlal Gurung',
    },
  ],
  directoryCta: {
    visible: true,
    label: 'Meet All 13 Mountain Team Leaders & Guides',
    url: 'team',
  },
  supportBanner: {
    visible: true,
    avatarUrl: 'images/team/lal-gurung.avif',
    avatarAlt: 'Lal Gurung - Founder & Head of Trekking Operations',
    avatarPosition: 'center 20%',
    showOnlineBadge: true,
    message: '24/7 available support from Kathmandu logistics desk',
    ctaLabel: 'Chat on WhatsApp',
    ctaUrl: 'https://wa.me/9779849009919',
    openInNewTab: true,
  },
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function slugifyId(text: string, fallback: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

export function composeTeamSpecialistsHeading(
  lead: string,
  highlight: string,
  suffix = ''
): string {
  return [lead.trim(), highlight.trim(), suffix.trim()].filter(Boolean).join(' ');
}

export function splitTeamSpecialistsHeading(
  heading: string | null | undefined,
  existingLead?: string,
  existingHighlight?: string,
  existingSuffix?: string
): { headingLead: string; headingHighlight: string; headingSuffix: string } {
  if (
    existingLead !== undefined ||
    existingHighlight !== undefined ||
    existingSuffix !== undefined
  ) {
    return {
      headingLead: existingLead ?? '',
      headingHighlight: existingHighlight ?? '',
      headingSuffix: existingSuffix ?? '',
    };
  }
  const full = (heading || '').trim();
  if (!full) {
    return {
      headingLead: DEFAULT_HOME_TEAM_SPECIALISTS_DATA.headingLead,
      headingHighlight: DEFAULT_HOME_TEAM_SPECIALISTS_DATA.headingHighlight,
      headingSuffix: DEFAULT_HOME_TEAM_SPECIALISTS_DATA.headingSuffix,
    };
  }
  const highlightRe = /(Specialists|Guides|Team|Leaders)/i;
  const match = full.match(highlightRe);
  if (match && match.index !== undefined) {
    return {
      headingLead: full.slice(0, match.index).trim(),
      headingHighlight: match[1],
      headingSuffix: full.slice(match.index + match[1].length).trim(),
    };
  }
  const words = full.split(/\s+/);
  if (words.length >= 2) {
    return {
      headingLead: words.slice(0, -1).join(' '),
      headingHighlight: words[words.length - 1],
      headingSuffix: '',
    };
  }
  return {
    headingLead: full,
    headingHighlight: '',
    headingSuffix: '',
  };
}

export function cloneDefaultHomeTeamSpecialistsData(): HomeTeamSpecialistsData {
  return {
    ...DEFAULT_HOME_TEAM_SPECIALISTS_DATA,
    members: DEFAULT_HOME_TEAM_SPECIALISTS_DATA.members.map((m) => ({ ...m })),
    directoryCta: { ...DEFAULT_HOME_TEAM_SPECIALISTS_DATA.directoryCta },
    supportBanner: { ...DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner },
  };
}

export function createBlankSpecialistCard(indexOneBased: number): HomeTeamSpecialistCard {
  return {
    id: `specialist-${Date.now()}-${indexOneBased}`,
    name: `New Specialist ${indexOneBased}`,
    role: 'Adventure Mountain Guide',
    bio: 'Government-licensed Himalayan guide with deep regional trail knowledge, acclimatization care, and warm hospitality.',
    photoUrl: 'images/team/lal-gurung.avif',
    photoPosition: 'center 20%',
    profileUrl: 'team',
    profileLinkTitle: 'View Full Profile',
    opensInquiryModal: true,
    guideInquiryName: '',
  };
}

function normalizeMember(raw: unknown, idx: number): HomeTeamSpecialistCard {
  const o = asObj(raw);
  const name = asStr(o.name || o.title).trim();
  const role = asStr(o.role || o.badge).trim();
  const bio = asStr(o.bio || o.description).trim();
  const photoUrl = asStr(o.photoUrl || o.imageUrl || o.image)
    .trim()
    .replace(/^(\.\.\/)+/, '')
    .replace(/^\/+/, '');
  const photoPosition = asStr(o.photoPosition || o.backgroundPosition).trim() || 'center 20%';
  const profileUrl = asStr(o.profileUrl || o.linkUrl)
    .trim()
    .replace(/\.html$/i, '');
  const profileLinkTitle = asStr(o.profileLinkTitle).trim() || 'View Full Profile';
  const opensInquiryModal = o.opensInquiryModal !== false;
  const guideInquiryName = asStr(o.guideInquiryName).trim() || name;

  return {
    id: asStr(o.id).trim() || slugifyId(name, `specialist-${idx + 1}`),
    name,
    role,
    bio,
    photoUrl,
    photoPosition,
    profileUrl,
    profileLinkTitle,
    opensInquiryModal,
    guideInquiryName,
  };
}

export function normalizeHomeTeamSpecialistsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): HomeTeamSpecialistsData {
  const raw = asObj(contentJson);
  const hasRichStructure =
    raw.layoutStyle === 'home_team_specialists' ||
    raw.directoryCta !== undefined ||
    raw.supportBanner !== undefined ||
    raw.headingHighlight !== undefined;

  const { headingLead, headingHighlight, headingSuffix } = splitTeamSpecialistsHeading(
    heading,
    raw.headingLead !== undefined ? asStr(raw.headingLead) : undefined,
    raw.headingHighlight !== undefined ? asStr(raw.headingHighlight) : undefined,
    raw.headingSuffix !== undefined ? asStr(raw.headingSuffix) : undefined
  );

  // If the section came from an earlier generic feature_grid import (items without photoUrl/role),
  // seed it cleanly with the live homepage 5-specialist showcase defaults.
  let members: HomeTeamSpecialistCard[] = [];
  if (Array.isArray(raw.members) && (hasRichStructure || raw.members.length > 0)) {
    members = raw.members.map((m, idx) => normalizeMember(m, idx));
  } else if (hasRichStructure && Array.isArray(raw.items)) {
    members = raw.items.map((m, idx) => normalizeMember(m, idx));
  } else if (
    !hasRichStructure &&
    Array.isArray(raw.items) &&
    raw.items.length > 0 &&
    raw.items.some((it) => {
      const o = asObj(it);
      return Boolean(asStr(o.photoUrl || o.imageUrl).trim());
    })
  ) {
    members = raw.items.map((m, idx) => normalizeMember(m, idx));
  } else if (!hasRichStructure) {
    members = DEFAULT_HOME_TEAM_SPECIALISTS_DATA.members.map((m) => ({ ...m }));
  }

  const rawDirCta = asObj(raw.directoryCta);
  const directoryCta: HomeTeamDirectoryCta = {
    visible:
      rawDirCta.visible !== undefined
        ? Boolean(rawDirCta.visible)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.directoryCta.visible,
    label:
      rawDirCta.label !== undefined
        ? asStr(rawDirCta.label)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.directoryCta.label,
    url:
      rawDirCta.url !== undefined
        ? asStr(rawDirCta.url)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.directoryCta.url,
  };

  const rawSupport = asObj(raw.supportBanner);
  const supportBanner: HomeTeamSupportBanner = {
    visible:
      rawSupport.visible !== undefined
        ? Boolean(rawSupport.visible)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner.visible,
    avatarUrl:
      rawSupport.avatarUrl !== undefined
        ? asStr(rawSupport.avatarUrl)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner.avatarUrl,
    avatarAlt:
      rawSupport.avatarAlt !== undefined
        ? asStr(rawSupport.avatarAlt)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner.avatarAlt,
    avatarPosition:
      asStr(rawSupport.avatarPosition).trim() ||
      DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner.avatarPosition,
    showOnlineBadge:
      rawSupport.showOnlineBadge !== undefined
        ? Boolean(rawSupport.showOnlineBadge)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner.showOnlineBadge,
    message:
      rawSupport.message !== undefined
        ? asStr(rawSupport.message)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner.message,
    ctaLabel:
      rawSupport.ctaLabel !== undefined
        ? asStr(rawSupport.ctaLabel)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner.ctaLabel,
    ctaUrl:
      rawSupport.ctaUrl !== undefined
        ? asStr(rawSupport.ctaUrl)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner.ctaUrl,
    openInNewTab:
      rawSupport.openInNewTab !== undefined
        ? Boolean(rawSupport.openInNewTab)
        : DEFAULT_HOME_TEAM_SPECIALISTS_DATA.supportBanner.openInNewTab,
  };

  return {
    layoutStyle: 'home_team_specialists',
    headingLead,
    headingHighlight,
    headingSuffix,
    members,
    directoryCta,
    supportBanner,
  };
}

export function serializeHomeTeamSpecialistsContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeTeamSpecialistsData
): Record<string, unknown> {
  const base = asObj(existing);
  const flatItems = data.members.map((m) => ({
    badge: m.role,
    title: m.name,
    description: m.bio,
    linkLabel: 'View Profile →',
    linkUrl: m.profileUrl,
  }));

  return {
    ...base,
    layoutStyle: 'home_team_specialists',
    headingLead: data.headingLead,
    headingHighlight: data.headingHighlight,
    headingSuffix: data.headingSuffix,
    members: data.members,
    directoryCta: data.directoryCta,
    supportBanner: data.supportBanner,
    // Keep flat `items` mirror so legacy/generic readers remain compatible
    items: flatItems,
  };
}
