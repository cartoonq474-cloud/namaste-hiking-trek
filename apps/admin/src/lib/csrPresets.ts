/**
 * Structured presets, types, normalizers, serializers, and section detectors
 * for all 10 sections of the Namaste Hiking Trek Corporate Social Responsibility page (csr.html).
 */

export type CsrSectionKind =
  | 'csr_hero_showcase'
  | 'csr_impact_ledger'
  | 'csr_founder_story'
  | 'csr_feature_story'
  | 'csr_field_journal'
  | 'csr_education_gallery'
  | 'csr_trail_voices'
  | 'csr_primary_records'
  | 'csr_porter_charter'
  | 'csr_faq_showcase';

export const CSR_SECTION_LABELS: Record<CsrSectionKind, string> = {
  csr_hero_showcase: 'CSR Manifesto Hero',
  csr_impact_ledger: 'Impact Ledger Strip',
  csr_founder_story: 'Founder Promise Card',
  csr_feature_story: 'Flagship Relief Story',
  csr_field_journal: '10-Year Field Journal',
  csr_education_gallery: 'Education Photo Mosaic',
  csr_trail_voices: 'Trail Voices & Villages',
  csr_primary_records: 'Official Field Records',
  csr_porter_charter: 'Porter Dignity Charter',
  csr_faq_showcase: 'CSR FAQ Accordion',
};

export type CsrAccentTone = 'emerald' | 'alpine' | 'amber' | 'navy';

export type CsrIconKey =
  | 'percent'
  | 'package'
  | 'shield_plus'
  | 'graduation_cap'
  | 'shield'
  | 'users'
  | 'flame'
  | 'heart'
  | 'leaf'
  | 'award'
  | 'scale';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

export function resolveCsrPreviewUrl(src: string): string {
  const s = String(src || '').trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function asArr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function asTone(val: unknown, fallback: CsrAccentTone): CsrAccentTone {
  return val === 'emerald' || val === 'alpine' || val === 'amber' || val === 'navy'
    ? val
    : fallback;
}

function asIcon(val: unknown, fallback: CsrIconKey): CsrIconKey {
  const allowed: CsrIconKey[] = [
    'percent',
    'package',
    'shield_plus',
    'graduation_cap',
    'shield',
    'users',
    'flame',
    'heart',
    'leaf',
    'award',
    'scale',
  ];
  return typeof val === 'string' && allowed.includes(val as CsrIconKey)
    ? (val as CsrIconKey)
    : fallback;
}

/**
 * Single source of truth for resolving whether a PageSectionItem should use
 * one of the 10 dedicated CSR Studio editors (used by both WebsitePageStudio
 * and PageSectionBuilder).
 */
export function resolveCsrSectionKind(
  sec: {
    sectionKey: string;
    blockType: string;
    heading?: string | null;
    contentJson?: Record<string, unknown> | null;
  },
  pageSlug?: string
): CsrSectionKind | null {
  const content = asObj(sec.contentJson);
  const explicitStyle = asStr(content.layoutStyle || content.heroStyle).trim();
  if (explicitStyle === 'standard') return null;
  if (explicitStyle in CSR_SECTION_LABELS) {
    return explicitStyle as CsrSectionKind;
  }

  const slug = String(pageSlug || '').trim().toLowerCase();
  if (slug !== 'csr') return null;

  const key = String(sec.sectionKey || '').trim().toLowerCase();
  const h = String(sec.heading || '').trim().toLowerCase();

  if (
    sec.blockType === 'hero_banner' ||
    key === 'overview' ||
    key === 'hero' ||
    key.includes('hero')
  ) {
    return 'csr_hero_showcase';
  }
  if (
    key === 'impact-ledger' ||
    key === 'impact_ledger' ||
    /impact ledger/i.test(h) ||
    sec.blockType === 'stats_bar'
  ) {
    return 'csr_impact_ledger';
  }
  if (
    key === 'founder-story' ||
    key === 'founder_story' ||
    /started at age 16|personal promise|founder/i.test(h)
  ) {
    return 'csr_founder_story';
  }
  if (
    key === 'feature-story' ||
    key === 'feature_story' ||
    /rasuwa.*nuwakot|floods|monsoon/i.test(h)
  ) {
    return 'csr_feature_story';
  }
  if (
    key === 'timeline' ||
    key === 'field-journal' ||
    key === 'field_journal' ||
    sec.blockType === 'timeline_steps' ||
    /10-year field journal/i.test(h)
  ) {
    return 'csr_field_journal';
  }
  if (
    key === 'education-gallery' ||
    key === 'education_gallery' ||
    /student sponsorship.*gallery|classroom outreach gallery/i.test(h)
  ) {
    return 'csr_education_gallery';
  }
  if (
    key === 'trail-voices' ||
    key === 'trail_voices' ||
    sec.blockType === 'testimonial_showcase' ||
    /trail crews.*villages|voices from the trail/i.test(h)
  ) {
    return 'csr_trail_voices';
  }
  if (
    key === 'primary-records' ||
    key === 'primary_records' ||
    /official verification records|field letters/i.test(h)
  ) {
    return 'csr_primary_records';
  }
  if (
    key === 'porter-charter' ||
    key === 'porter_charter' ||
    /ethical porter|trail dignity standard/i.test(h)
  ) {
    return 'csr_porter_charter';
  }
  if (
    sec.blockType === 'faq_list' ||
    key === 'faq' ||
    /frequently asked questions/i.test(h)
  ) {
    return 'csr_faq_showcase';
  }

  return null;
}

// ============================================================================
// 1. CSR HERO BANNER & MANIFESTO (#overview, .csr-hero)
// ============================================================================

export interface CsrHeroData {
  layoutStyle: 'csr_hero_showcase';
  headlinePrefix: string;
  headlineHighlight: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
}

export const DEFAULT_CSR_HERO_DATA: CsrHeroData = {
  layoutStyle: 'csr_hero_showcase',
  headlinePrefix: '10 Years of Grassroots Mountain Action:',
  headlineHighlight: 'Where Tourism Revenue Directly Heals & Empowers',
  description:
    "Nepal's trails are not merely trekking routes—they are our ancestral home. Since founding Namaste Hiking Trek in 2016 following the Gorkha earthquake, we have enforced one binding company charter: 10% of our annual net trekking profits are directly channeled into remote mountain school classrooms, emergency flood relief missions, and guaranteed living protections for our trail crews across Dhading, Ruby Valley, Rasuwa, and Nuwakot.",
  backgroundImageUrl: 'images/csr-community-gathering.jpg',
  primaryCtaLabel: 'Read 10-Year Field Journal',
  primaryCtaUrl: '#timeline',
  secondaryCtaLabel: 'Inspect Verified Field Records',
  secondaryCtaUrl: '#primary-records',
};

export function normalizeCsrHeroData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CsrHeroData {
  const raw = asObj(contentJson);
  const fullHeading = asStr(heading).trim();
  let fallbackPrefix = DEFAULT_CSR_HERO_DATA.headlinePrefix;
  let fallbackHighlight = DEFAULT_CSR_HERO_DATA.headlineHighlight;
  if (fullHeading && !raw.headlinePrefix && !raw.headlineHighlight) {
    const colonIdx = fullHeading.indexOf(':');
    if (colonIdx > 0 && colonIdx < fullHeading.length - 2) {
      fallbackPrefix = fullHeading.slice(0, colonIdx + 1).trim();
      fallbackHighlight = fullHeading.slice(colonIdx + 1).trim();
    } else {
      fallbackPrefix = fullHeading;
      fallbackHighlight = '';
    }
  }
  return {
    layoutStyle: 'csr_hero_showcase',
    headlinePrefix: asStr(raw.headlinePrefix) || fallbackPrefix,
    headlineHighlight:
      raw.headlineHighlight !== undefined ? asStr(raw.headlineHighlight) : fallbackHighlight,
    description:
      asStr(raw.description) || asStr(subheading) || DEFAULT_CSR_HERO_DATA.description,
    backgroundImageUrl:
      asStr(raw.backgroundImageUrl) ||
      asStr(raw.imageUrl) ||
      DEFAULT_CSR_HERO_DATA.backgroundImageUrl,
    primaryCtaLabel:
      asStr(raw.primaryCtaLabel) || asStr(raw.ctaLabel) || DEFAULT_CSR_HERO_DATA.primaryCtaLabel,
    primaryCtaUrl:
      asStr(raw.primaryCtaUrl) || asStr(raw.ctaUrl) || DEFAULT_CSR_HERO_DATA.primaryCtaUrl,
    secondaryCtaLabel:
      raw.secondaryCtaLabel !== undefined
        ? asStr(raw.secondaryCtaLabel)
        : DEFAULT_CSR_HERO_DATA.secondaryCtaLabel,
    secondaryCtaUrl:
      asStr(raw.secondaryCtaUrl) || DEFAULT_CSR_HERO_DATA.secondaryCtaUrl,
  };
}

export function serializeCsrHeroContent(
  existing: Record<string, unknown>,
  data: CsrHeroData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_hero_showcase',
    heroStyle: 'csr_hero_showcase',
    headlinePrefix: data.headlinePrefix,
    headlineHighlight: data.headlineHighlight,
    description: data.description,
    backgroundImageUrl: data.backgroundImageUrl,
    imageUrl: data.backgroundImageUrl,
    primaryCtaLabel: data.primaryCtaLabel,
    primaryCtaUrl: data.primaryCtaUrl,
    ctaLabel: data.primaryCtaLabel,
    ctaUrl: data.primaryCtaUrl,
    secondaryCtaLabel: data.secondaryCtaLabel,
    secondaryCtaUrl: data.secondaryCtaUrl,
  };
}

// ============================================================================
// 2. THE HIMALAYAN IMPACT LEDGER (#impact-ledger, .csr-ledger-section)
// ============================================================================

export interface CsrLedgerMetricItem {
  icon: CsrIconKey;
  value: string;
  label: string;
  description: string;
}

export interface CsrImpactLedgerData {
  layoutStyle: 'csr_impact_ledger';
  heading: string;
  items: CsrLedgerMetricItem[];
}

export const DEFAULT_CSR_IMPACT_LEDGER_DATA: CsrImpactLedgerData = {
  layoutStyle: 'csr_impact_ledger',
  heading: 'The Namaste Hiking Trek Impact Ledger',
  items: [
    {
      icon: 'percent',
      value: '10%',
      label: 'Net Operating Profit',
      description:
        'Directly dedicated to community aid. Not a marketing slogan—written into our corporate operating charter.',
    },
    {
      icon: 'package',
      value: 'NPR 11.5L+',
      label: 'Direct 2026 Relief Disbursed',
      description:
        'NPR 10 Lakh in emergency bedding and food packages + NPR 1.5 Lakh in direct cash survival grants.',
    },
    {
      icon: 'shield_plus',
      value: '100%',
      label: 'Field Crew Medical Cover',
      description:
        'Every porter and guide carries active emergency hospital and helicopter evacuation insurance before stepping on trail.',
    },
    {
      icon: 'graduation_cap',
      value: '8 Schools',
      label: 'Equipped & Winterized',
      description:
        'Supplied with warm fleece tracksuits, books, and solar-powered digital laptops in off-grid Ganesh Himal villages.',
    },
  ],
};

export function normalizeCsrImpactLedgerData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): CsrImpactLedgerData {
  const raw = asObj(contentJson);
  const iconFallback: CsrIconKey[] = ['percent', 'package', 'shield_plus', 'graduation_cap'];
  const rawItems = asArr<Record<string, unknown>>(raw.items)
    .map((item, idx) => ({
      icon: asIcon(item.icon, iconFallback[idx % iconFallback.length]),
      value: asStr(item.value),
      label: asStr(item.label),
      description: asStr(item.description || item.note),
    }))
    .filter((i) => i.value || i.label || i.description);

  return {
    layoutStyle: 'csr_impact_ledger',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CSR_IMPACT_LEDGER_DATA.heading,
    items:
      rawItems.length > 0
        ? rawItems
        : DEFAULT_CSR_IMPACT_LEDGER_DATA.items.map((item) => ({ ...item })),
  };
}

export function serializeCsrImpactLedgerContent(
  existing: Record<string, unknown>,
  data: CsrImpactLedgerData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_impact_ledger',
    heading: data.heading,
    items: data.items.map((i) => ({
      icon: i.icon,
      value: i.value,
      label: i.label,
      description: i.description,
      note: i.description,
    })),
  };
}

// ============================================================================
// 3. FOUNDER'S STORY & GROUNDED BACKSTORY (#founder-story, .founder-manifesto)
// ============================================================================

export interface CsrFounderStoryData {
  layoutStyle: 'csr_founder_story';
  avatarUrl: string;
  avatarAlt: string;
  originTag: string;
  eyebrow: string;
  quoteHeading: string;
  paragraphs: string[];
  authorName: string;
  authorCredentials: string;
  ctaLabel: string;
  ctaUrl: string;
}

export const DEFAULT_CSR_FOUNDER_STORY_DATA: CsrFounderStoryData = {
  layoutStyle: 'csr_founder_story',
  avatarUrl: 'images/team/lal-gurung-2.jpeg',
  avatarAlt: 'Lal Gurung, Founder of Namaste Hiking Trek',
  originTag: 'Native of Dhading',
  eyebrow: 'A PERSONAL PROMISE TO OUR MOUNTAINS',
  quoteHeading:
    '"I started at age 16 carrying loads on the Langtang trail. I will never forget what it feels like."',
  paragraphs: [
    '"I was born in Chalish village, nestled under the ridge of Ganesh Himal in Dhading. Like many boys in my village, I didn\'t begin tourism in an air-conditioned office in Thamel—I began with a 30 kg basket on my back, sleeping in unheated teahouse entryways and walking through frozen mud. Over two decades, I guided through Everest, Annapurna, and summited Mera Peak.',
    'When the 2015 earthquake flattened the stone houses and schools of my home district, I saw international charity come and go. When I founded Namaste Hiking Trek in 2016, I made a solemn promise: this company will never operate as an extractive business. Every trekker who walks with us directly rebuilds, clothes, and educates the communities that welcome them."',
  ],
  authorName: 'Lal Gurung',
  authorCredentials:
    'Founder & Head of Trekking Operations · NATHM Licensed Guide #4128 · Mera Peak Summiter',
  ctaLabel: 'Speak with Lal directly',
  ctaUrl:
    "https://wa.me/9779849009919?text=Hi%20Lal,%20I'm%20reading%20your%20story%20on%20the%20CSR%20page.",
};

export function normalizeCsrFounderStoryData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): CsrFounderStoryData {
  const raw = asObj(contentJson);
  const rawParas = asArr<unknown>(raw.paragraphs)
    .map((p) => asStr(p).trim())
    .filter(Boolean);
  const fallbackBodyParas = asStr(raw.body)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    layoutStyle: 'csr_founder_story',
    avatarUrl:
      asStr(raw.avatarUrl) || asStr(raw.imageUrl) || DEFAULT_CSR_FOUNDER_STORY_DATA.avatarUrl,
    avatarAlt: asStr(raw.avatarAlt) || DEFAULT_CSR_FOUNDER_STORY_DATA.avatarAlt,
    originTag: asStr(raw.originTag) || DEFAULT_CSR_FOUNDER_STORY_DATA.originTag,
    eyebrow: asStr(raw.eyebrow) || DEFAULT_CSR_FOUNDER_STORY_DATA.eyebrow,
    quoteHeading:
      asStr(raw.quoteHeading) ||
      asStr(heading) ||
      DEFAULT_CSR_FOUNDER_STORY_DATA.quoteHeading,
    paragraphs:
      rawParas.length > 0
        ? rawParas
        : fallbackBodyParas.length > 0
          ? fallbackBodyParas
          : [...DEFAULT_CSR_FOUNDER_STORY_DATA.paragraphs],
    authorName: asStr(raw.authorName) || DEFAULT_CSR_FOUNDER_STORY_DATA.authorName,
    authorCredentials:
      asStr(raw.authorCredentials) || DEFAULT_CSR_FOUNDER_STORY_DATA.authorCredentials,
    ctaLabel: asStr(raw.ctaLabel) || DEFAULT_CSR_FOUNDER_STORY_DATA.ctaLabel,
    ctaUrl: asStr(raw.ctaUrl) || DEFAULT_CSR_FOUNDER_STORY_DATA.ctaUrl,
  };
}

export function serializeCsrFounderStoryContent(
  existing: Record<string, unknown>,
  data: CsrFounderStoryData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_founder_story',
    avatarUrl: data.avatarUrl,
    imageUrl: data.avatarUrl,
    avatarAlt: data.avatarAlt,
    originTag: data.originTag,
    eyebrow: data.eyebrow,
    quoteHeading: data.quoteHeading,
    paragraphs: data.paragraphs,
    body: data.paragraphs.join('\n\n'),
    authorName: data.authorName,
    authorCredentials: data.authorCredentials,
    ctaLabel: data.ctaLabel,
    ctaUrl: data.ctaUrl,
  };
}

// ============================================================================
// 4. FLAGSHIP FEATURE STORY: 2026 FLOOD & LANDSLIDE MISSION (#feature-story)
// ============================================================================

export interface CsrAidItem {
  lead: string;
  detail: string;
}

export interface CsrPhotoItem {
  imageUrl: string;
  alt: string;
  captionLead?: string;
  caption: string;
  objectPosition?: string;
  wide?: boolean;
}

export interface CsrFeatureStoryData {
  layoutStyle: 'csr_feature_story';
  heading: string;
  paragraphs: string[];
  aidBoxTitle: string;
  aidItems: CsrAidItem[];
  mainPhoto: CsrPhotoItem;
  secondaryPhotos: CsrPhotoItem[];
}

export const DEFAULT_CSR_FEATURE_STORY_DATA: CsrFeatureStoryData = {
  layoutStyle: 'csr_feature_story',
  heading: 'Standing Together with Families Affected by the Rasuwa & Nuwakot Floods',
  paragraphs: [
    'In late August 2026, continuous cloudbursts along the Trishuli River basin triggered catastrophic flash floods and landslides, sweeping away riverside settlements and severing the main roadway into Rasuwa and upper Nuwakot. Over 100 families lost their homes, food stores, and livestock overnight.',
    'Instead of waiting for bureaucratic relief channels, Namaste Hiking Trek immediately mobilized two 4WD mountain supply trucks loaded with 2.4 tons of emergency food cartons, insulated mattresses, heavy winter blankets, and cooking stoves. Our guides and local porters hand-carried supplies across broken bridge sections to reach cut-off families in Ward No. 3 and 4.',
  ],
  aidBoxTitle: 'Itemized Aid Disbursed (Verified Receipt Record):',
  aidItems: [
    {
      lead: '100+ Displaced Families:',
      detail:
        'Provided with complete dry ration crates (30kg rice, 5kg lentils, cooking oil, iodized salt) & hygienic cooking sets.',
    },
    {
      lead: 'NPR 10 Lakh (NPR 1,000,000):',
      detail:
        'In heavy-duty foam mattresses, thermal blankets, and clean water filtration units.',
    },
    {
      lead: 'NPR 1,50,000 Cash Grants:',
      detail:
        'Direct financial emergency support (NPR 50,000 each) given in person to 3 families who lost their primary breadwinner in the disaster.',
    },
  ],
  mainPhoto: {
    imageUrl: 'images/csr-flood-relief-mission.jpg',
    alt: 'Namaste Hiking Trek Supply Trucks arriving with flood relief supplies in Nuwakot',
    captionLead: 'Field Photograph:',
    caption:
      'Namaste Hiking Trek operations truck arriving at the distribution center with food and bedding packages.',
  },
  secondaryPhotos: [
    {
      imageUrl: 'images/csr-relief-distribution.jpg',
      alt: 'Distribution of family relief packages',
      caption: 'Handing relief crates to village elders.',
    },
    {
      imageUrl: 'images/csr-community-gathering.jpg',
      alt: 'Community members gathered during the relief operation',
      caption: 'Ward relief committee coordination.',
    },
  ],
};

export function normalizeCsrFeatureStoryData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): CsrFeatureStoryData {
  const raw = asObj(contentJson);
  const rawParas = asArr<unknown>(raw.paragraphs)
    .map((p) => asStr(p).trim())
    .filter(Boolean);
  const rawAid = asArr<Record<string, unknown>>(raw.aidItems)
    .map((a) => ({ lead: asStr(a.lead), detail: asStr(a.detail) }))
    .filter((a) => a.lead || a.detail);
  const rawMain = asObj(raw.mainPhoto);
  const rawSecondary = asArr<Record<string, unknown>>(raw.secondaryPhotos)
    .map((p) => ({
      imageUrl: asStr(p.imageUrl),
      alt: asStr(p.alt),
      caption: asStr(p.caption),
    }))
    .filter((p) => p.imageUrl || p.caption);

  return {
    layoutStyle: 'csr_feature_story',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CSR_FEATURE_STORY_DATA.heading,
    paragraphs:
      rawParas.length > 0 ? rawParas : [...DEFAULT_CSR_FEATURE_STORY_DATA.paragraphs],
    aidBoxTitle: asStr(raw.aidBoxTitle) || DEFAULT_CSR_FEATURE_STORY_DATA.aidBoxTitle,
    aidItems:
      rawAid.length > 0
        ? rawAid
        : DEFAULT_CSR_FEATURE_STORY_DATA.aidItems.map((a) => ({ ...a })),
    mainPhoto: {
      imageUrl:
        asStr(rawMain.imageUrl) || DEFAULT_CSR_FEATURE_STORY_DATA.mainPhoto.imageUrl,
      alt: asStr(rawMain.alt) || DEFAULT_CSR_FEATURE_STORY_DATA.mainPhoto.alt,
      captionLead:
        rawMain.captionLead !== undefined
          ? asStr(rawMain.captionLead)
          : DEFAULT_CSR_FEATURE_STORY_DATA.mainPhoto.captionLead,
      caption: asStr(rawMain.caption) || DEFAULT_CSR_FEATURE_STORY_DATA.mainPhoto.caption,
    },
    secondaryPhotos:
      rawSecondary.length > 0
        ? rawSecondary
        : DEFAULT_CSR_FEATURE_STORY_DATA.secondaryPhotos.map((p) => ({ ...p })),
  };
}

export function serializeCsrFeatureStoryContent(
  existing: Record<string, unknown>,
  data: CsrFeatureStoryData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_feature_story',
    heading: data.heading,
    paragraphs: data.paragraphs,
    body: data.paragraphs.join('\n\n'),
    aidBoxTitle: data.aidBoxTitle,
    aidItems: data.aidItems,
    mainPhoto: data.mainPhoto,
    secondaryPhotos: data.secondaryPhotos,
  };
}

// ============================================================================
// 5. THE 10-YEAR FIELD JOURNAL (2016–2025) (#timeline)
// ============================================================================

export interface CsrJournalEntry {
  yearBadge: string;
  regionBadge: string;
  icon: CsrIconKey;
  title: string;
  body: string;
  impactBoxTitle: string;
  impactItems: CsrAidItem[];
  photos: CsrPhotoItem[];
}

export interface CsrFieldJournalData {
  layoutStyle: 'csr_field_journal';
  heading: string;
  subheading: string;
  entries: CsrJournalEntry[];
}

export const DEFAULT_CSR_FIELD_JOURNAL_DATA: CsrFieldJournalData = {
  layoutStyle: 'csr_field_journal',
  heading: 'The 10-Year Field Journal: 2016–2025',
  subheading:
    'A transparent, year-by-year record of specific mountain projects, school winterization drives, and emergency medical missions.',
  entries: [
    {
      yearBadge: 'Year 2025',
      regionBadge: 'Shree Kanyadevi Secondary School · Chalish Village, Dhading',
      icon: 'graduation_cap',
      title:
        '"Warmth for Learning": Protecting 150+ Mountain Students from Freezing Winter Classrooms',
      body: 'At an elevation of 2,150 meters in the Ganesh Himal foothills, stone classrooms have no insulation or heating. During December and January, morning temperatures frequently drop to near freezing, causing severe winter absenteeism. Namaste Hiking Trek equipped every enrolled primary student with custom-tailored heavy fleece tracksuits, insulated jackets, woolen socks, and curriculum textbooks.',
      impactBoxTitle: 'Verified Field Impact & Local Procurement:',
      impactItems: [
        {
          lead: '150+ Winter Tracksuits & Jackets:',
          detail: 'Tailored locally by seamstresses in Dhading to support the village economy.',
        },
        {
          lead: '600+ Lined Notebooks & Pens:',
          detail:
            'Delivered directly to classroom teachers to ensure no student was held back by lack of supplies.',
        },
        {
          lead: 'Direct Teacher Testimony:',
          detail: 'Winter attendance increased by 42% compared to previous seasons.',
        },
      ],
      photos: [
        {
          imageUrl: 'images/csr/csr-winter-jackets-team.webp',
          alt: 'Sponsored Himalayan students with our team member wearing warm winter fleece jackets',
          caption:
            'Sponsored Himalayan students with our team member wearing warm winter fleece jackets provided for the cold mountain school term.',
          objectPosition: 'center 25%',
          wide: true,
        },
        {
          imageUrl: 'images/csr/csr-classroom-stationery-distribution.webp',
          alt: 'Classroom stationery and notebook distribution to young rural Himalayan students',
          caption:
            'Direct classroom handover of notebooks and stationery kits to young students in a rural mountain school.',
          objectPosition: 'center 20%',
          wide: false,
        },
        {
          imageUrl: 'images/csr/csr-sponsored-students-pair.webp',
          alt: 'Two sponsored students standing together in full school uniforms',
          caption:
            'Sponsored students in complete school uniforms and backpacks supported across academic years through the Outreach Fund.',
          objectPosition: 'center 15%',
          wide: false,
        },
      ],
    },
    {
      yearBadge: 'Year 2024',
      regionBadge: 'Chitwan & Central Himalayan Foothills',
      icon: 'shield',
      title: 'Himalayan Healthcare Subsidies & Indigenous Cultural House Handover',
      body: "When chronic illness strikes an elderly mountain villager living miles from the nearest road, ambulance transport to Kathmandu or Bharatpur often exceeds an entire family's annual income. In 2024, our Outreach Fund covered emergency hospital transfers and diagnostics for 12 elderly rural patients, while co-funding the construction of a traditional community gathering hall in Chitwan to preserve indigenous Gurung and Tamang customs.",
      impactBoxTitle: 'Verified Field Impact:',
      impactItems: [
        {
          lead: '12 Critical Patient Subsidies:',
          detail: 'Full coverage of medical travel and specialist fees.',
        },
        {
          lead: 'Community Cultural Hall:',
          detail:
            'Co-financed stone masonry and roofing for a village community house dedicated to cultural folklore preservation and youth festivals.',
        },
      ],
      photos: [],
    },
    {
      yearBadge: 'Year 2021',
      regionBadge: 'Solukhumbu, Langtang & Dhading',
      icon: 'users',
      title: 'Mountain Crew Lifeline: Sustaining 45+ Porters & Guides During the Global Shutdown',
      body: 'When international borders closed and commercial trekking ceased overnight during the pandemic, thousands of daily-wage mountain porters faced extreme economic hardship. Namaste Hiking Trek launched an internal solidarity fund, ensuring our roster of freelance guides, kitchen staff, and porters received continuous basic sustenance.',
      impactBoxTitle: 'Verified Relief Delivered:',
      impactItems: [
        {
          lead: '45+ Trekking Crew Families:',
          detail:
            'Disbursed monthly staple grocery packages (rice, lentils, cooking oil, salt) throughout the hardest months of the shutdown.',
        },
        {
          lead: 'Zero Abandoned Staff:',
          detail:
            'Every full-time and regular freelance crew member received living sustenance until international trails reopened.',
        },
      ],
      photos: [],
    },
    {
      yearBadge: 'Year 2019',
      regionBadge: 'Chalish & Tipling Villages · Ruby Valley',
      icon: 'flame',
      title: 'Clean Mountain Cooking: Slashing Toxic Indoor Smoke by 90%',
      body: 'Traditional open indoor hearths produce dense, toxic smoke that leads to severe chronic respiratory illness, especially among rural women and young children. In 2019, we introduced high-efficiency, smokeless biomass home stoves into isolated Ruby Valley households.',
      impactBoxTitle: 'Verified Environmental & Health Metrics:',
      impactItems: [
        {
          lead: '90% Smoke Emission Cut:',
          detail:
            'Clean combustion technology substantially reduced indoor particulate matter and carbon monoxide exposure.',
        },
        {
          lead: 'Forest Conservation:',
          detail:
            'Reduced domestic firewood consumption by over 50%, lessening pressure on fragile sub-alpine rhododendron and pine forests.',
        },
      ],
      photos: [],
    },
    {
      yearBadge: 'Year 2017',
      regionBadge: 'Chalish & Khading Villages · Ganesh Himal',
      icon: 'graduation_cap',
      title: 'Bridging the Mountain Divide: Solar-Powered Digital Classrooms',
      body: 'Remote mountain students deserve the same digital learning opportunities as city children. In 2017, partnering with rural education initiatives, Namaste Hiking Trek equipped two off-grid schools with rugged, low-power laptops pre-loaded with offline digital curriculums, multimedia math programs, and English dictionaries.',
      impactBoxTitle: 'Verified Hardware & Syllabus Installed:',
      impactItems: [
        {
          lead: '16 Pre-Loaded Digital Laptops:',
          detail:
            'Delivered and configured across Chalish (11 units) and Khading (5 units) primary schools.',
        },
        {
          lead: 'Solar Battery Banks:',
          detail:
            'Installed photovoltaic panels and heavy-duty battery storage to provide continuous daytime power in off-grid classrooms.',
        },
      ],
      photos: [
        {
          imageUrl: 'images/csr-digital-education.jpg',
          alt: 'Students in Ruby Valley learning on digital laptops',
          caption:
            'Students exploring digital educational software for the first time in their mountain classroom.',
          objectPosition: 'center center',
          wide: true,
        },
      ],
    },
    {
      yearBadge: 'Year 2016',
      regionBadge: 'Kathmandu & Dhading District',
      icon: 'shield',
      title: 'Company Founding: A Statutory Pledge to Give Back to the Himalayas',
      body: "When founder Lal Gurung established Namaste Hiking Trek Pvt. Ltd. following the devastating 2015 Gorkha earthquake, he embedded a non-negotiable principle into the company's operating articles: a dedicated percentage of all commercial trekking profits must be systematically reinvested in the mountain communities where our trips operate.",
      impactBoxTitle: 'Founding Commitments & Relief Action:',
      impactItems: [
        {
          lead: 'Statutory Outreach Charter:',
          detail:
            'Established the Namaste Hiking Trek Outreach Fund as an audited internal philanthropic line item.',
        },
        {
          lead: 'Post-Earthquake Reconstruction:',
          detail:
            'Supported temporary tin roofing and classroom re-establishment for village schools affected by the 2015 earthquake in Dhading.',
        },
      ],
      photos: [],
    },
  ],
};

export function normalizeCsrFieldJournalData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CsrFieldJournalData {
  const raw = asObj(contentJson);
  const rawEntries = asArr<Record<string, unknown>>(raw.entries);
  const iconFallback: CsrIconKey[] = [
    'graduation_cap',
    'shield',
    'users',
    'flame',
    'graduation_cap',
    'shield',
  ];

  const entries: CsrJournalEntry[] = rawEntries
    .map((e, idx) => ({
      yearBadge: asStr(e.yearBadge || e.marker),
      regionBadge: asStr(e.regionBadge),
      icon: asIcon(e.icon, iconFallback[idx % iconFallback.length]),
      title: asStr(e.title),
      body: asStr(e.body || e.description),
      impactBoxTitle: asStr(e.impactBoxTitle) || 'Verified Field Impact:',
      impactItems: asArr<Record<string, unknown>>(e.impactItems)
        .map((it) => ({ lead: asStr(it.lead), detail: asStr(it.detail) }))
        .filter((it) => it.lead || it.detail),
      photos: asArr<Record<string, unknown>>(e.photos)
        .map((p) => ({
          imageUrl: asStr(p.imageUrl),
          alt: asStr(p.alt),
          caption: asStr(p.caption),
          objectPosition: asStr(p.objectPosition) || 'center center',
          wide: Boolean(p.wide),
        }))
        .filter((p) => p.imageUrl || p.caption),
    }))
    .filter((e) => e.title || e.yearBadge);

  return {
    layoutStyle: 'csr_field_journal',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CSR_FIELD_JOURNAL_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_CSR_FIELD_JOURNAL_DATA.subheading,
    entries:
      entries.length > 0
        ? entries
        : DEFAULT_CSR_FIELD_JOURNAL_DATA.entries.map((e) => ({
            ...e,
            impactItems: e.impactItems.map((i) => ({ ...i })),
            photos: e.photos.map((p) => ({ ...p })),
          })),
  };
}

export function serializeCsrFieldJournalContent(
  existing: Record<string, unknown>,
  data: CsrFieldJournalData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_field_journal',
    heading: data.heading,
    subheading: data.subheading,
    entries: data.entries,
    steps: data.entries.map((e) => ({
      marker: e.yearBadge,
      title: e.title,
      description: e.body,
    })),
  };
}

// ============================================================================
// 6. EDUCATION & STUDENT SPONSORSHIP GALLERY (#education-gallery)
// ============================================================================

export type CsrGallerySpan = 'span-4' | 'span-2' | 'span-2 portrait-row';

export interface CsrGalleryPhotoCard {
  imageUrl: string;
  alt: string;
  objectPosition: string;
  spanClass: CsrGallerySpan;
  tag: string;
  title: string;
  hint: string;
  modalTitle: string;
  modalAuthority: string;
  modalValidBadge: string;
  modalDescription: string;
}

export interface CsrEducationGalleryData {
  layoutStyle: 'csr_education_gallery';
  heading: string;
  subheading: string;
  photos: CsrGalleryPhotoCard[];
}

export const DEFAULT_CSR_EDUCATION_GALLERY_DATA: CsrEducationGalleryData = {
  layoutStyle: 'csr_education_gallery',
  heading: 'Student Sponsorship & Classroom Outreach Gallery',
  subheading:
    'Authentic photographs documenting our multi-year student sponsorships, winter fleece clothing, complete school uniforms, and classroom stationery handovers across rural Himalayan schools. Click any photo to view it in full.',
  photos: [
    {
      imageUrl: 'images/csr/csr-winter-jackets-team.webp',
      alt: 'Team member with sponsored students wearing warm winter fleece jackets',
      objectPosition: 'center 22%',
      spanClass: 'span-4',
      tag: 'Warmth for Learning',
      title: 'Winter Fleece Jackets & Student Care',
      hint: 'View photo ↗',
      modalTitle: 'Winter Fleece Jackets & Student Sponsorship',
      modalAuthority: 'Namaste Hiking Trek Outreach Fund',
      modalValidBadge: 'Verified Field Photograph',
      modalDescription:
        'A team member standing outdoors with two sponsored Himalayan students wearing matching insulated winter fleece jackets provided through our ongoing education support program.',
    },
    {
      imageUrl: 'images/csr/csr-classroom-stationery-distribution.webp',
      alt: 'Notebook and stationery distribution to young students in a rural classroom',
      objectPosition: 'center 22%',
      spanClass: 'span-2',
      tag: 'Classroom Outreach',
      title: 'Stationery & Books Handover',
      hint: 'View photo ↗',
      modalTitle: 'Classroom Stationery & Notebook Distribution',
      modalAuthority: 'Namaste Hiking Trek Outreach Fund',
      modalValidBadge: 'Verified Field Photograph',
      modalDescription:
        'Direct classroom handover of lined notebooks, study supplies, and stationery kits from cartons to young students in a rural mountain school.',
    },
    {
      imageUrl: 'images/csr/csr-sponsored-students-pair.webp',
      alt: 'Two sponsored Himalayan students standing together in school uniforms',
      objectPosition: 'center 12%',
      spanClass: 'span-2 portrait-row',
      tag: 'Student Sponsorship',
      title: 'Sponsored Students Together',
      hint: 'View photo ↗',
      modalTitle: 'Multi-Year Student Sponsorship in Full Uniform',
      modalAuthority: 'Namaste Hiking Trek Outreach Fund',
      modalValidBadge: 'Verified Field Photograph',
      modalDescription:
        'Two sponsored Himalayan students dressed in complete school uniforms with striped ties, belts, and school backpacks supported across multiple academic years.',
    },
    {
      imageUrl: 'images/csr/csr-student-portrait-1.webp',
      alt: 'Sponsored Himalayan student portrait in complete school uniform',
      objectPosition: 'center 12%',
      spanClass: 'span-2 portrait-row',
      tag: 'Youth Empowerment',
      title: 'Complete School Uniforms',
      hint: 'View photo ↗',
      modalTitle: 'Complete School Uniform Support',
      modalAuthority: 'Namaste Hiking Trek Outreach Fund',
      modalValidBadge: 'Verified Field Photograph',
      modalDescription:
        'A sponsored rural student wearing a complete school uniform funded by the Namaste Hiking Trek Outreach Fund so financial barriers do not interrupt education.',
    },
    {
      imageUrl: 'images/csr/csr-student-portrait-2.webp',
      alt: 'Smiling sponsored Himalayan student in school uniform',
      objectPosition: 'center 12%',
      spanClass: 'span-2 portrait-row',
      tag: 'Community Impact',
      title: 'Every Trek Gives Back',
      hint: 'View photo ↗',
      modalTitle: 'Ongoing Academic Sponsorship in Rural Nepal',
      modalAuthority: 'Namaste Hiking Trek Outreach Fund',
      modalValidBadge: 'Verified Field Photograph',
      modalDescription:
        'A sponsored student smiling in full school uniform. Every trek booked with Namaste Hiking Trek helps sustain multi-year uniforms, books, and school fees.',
    },
  ],
};

function asGallerySpan(val: unknown, fallback: CsrGallerySpan): CsrGallerySpan {
  if (val === 'span-4' || val === 'span-2' || val === 'span-2 portrait-row') {
    return val;
  }
  return fallback;
}

export function normalizeCsrEducationGalleryData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CsrEducationGalleryData {
  const raw = asObj(contentJson);
  const rawPhotos = asArr<Record<string, unknown>>(raw.photos || raw.items);
  const spanDefaults: CsrGallerySpan[] = [
    'span-4',
    'span-2',
    'span-2 portrait-row',
    'span-2 portrait-row',
    'span-2 portrait-row',
  ];

  const photos: CsrGalleryPhotoCard[] = rawPhotos
    .map((p, idx) => ({
      imageUrl: asStr(p.imageUrl),
      alt: asStr(p.alt || p.title),
      objectPosition: asStr(p.objectPosition) || 'center 20%',
      spanClass: asGallerySpan(p.spanClass, spanDefaults[idx % spanDefaults.length]),
      tag: asStr(p.tag) || 'Outreach',
      title: asStr(p.title),
      hint: asStr(p.hint) || 'View photo ↗',
      modalTitle: asStr(p.modalTitle || p.title),
      modalAuthority: asStr(p.modalAuthority || p.authority) || 'Namaste Hiking Trek Outreach Fund',
      modalValidBadge: asStr(p.modalValidBadge) || 'Verified Field Photograph',
      modalDescription: asStr(p.modalDescription || p.caption),
    }))
    .filter((p) => p.imageUrl || p.title);

  return {
    layoutStyle: 'csr_education_gallery',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CSR_EDUCATION_GALLERY_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_CSR_EDUCATION_GALLERY_DATA.subheading,
    photos:
      photos.length > 0
        ? photos
        : DEFAULT_CSR_EDUCATION_GALLERY_DATA.photos.map((p) => ({ ...p })),
  };
}

export function serializeCsrEducationGalleryContent(
  existing: Record<string, unknown>,
  data: CsrEducationGalleryData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_education_gallery',
    heading: data.heading,
    subheading: data.subheading,
    photos: data.photos,
    items: data.photos.map((p) => ({
      title: p.title,
      authority: p.modalAuthority,
      imageUrl: p.imageUrl,
      caption: p.modalDescription,
    })),
  };
}

// ============================================================================
// 7. AUTHENTIC VOICES FROM THE TRAIL (#trail-voices)
// ============================================================================

export interface CsrTrailVoiceItem {
  initials: string;
  avatarTone: 'navy' | 'emerald';
  avatarUrl?: string;
  name: string;
  roleMeta: string;
  quote: string;
  verifiedLabel: string;
}

export interface CsrTrailVoicesData {
  layoutStyle: 'csr_trail_voices';
  heading: string;
  subheading: string;
  voices: CsrTrailVoiceItem[];
}

export const DEFAULT_CSR_TRAIL_VOICES_DATA: CsrTrailVoicesData = {
  layoutStyle: 'csr_trail_voices',
  heading: 'What Our Trail Crews & Villages Say',
  subheading:
    'Trust is not what a company claims about itself—it is what its workers, porters, and beneficiary communities say when the cameras are off.',
  voices: [
    {
      initials: 'JG',
      avatarTone: 'navy',
      name: 'Jiban Gurung',
      roleMeta: 'Senior Porter & Trail Leader · 8 Years with Namaste Hiking Trek · Native of Dhading',
      quote:
        '"On many high routes, porters are treated as invisible—sleeping in cold unheated sheds with 35 kg on their backs for low daily wages. With Namaste Hiking Trek, my load is weighed digitally in Kathmandu, I am given a real alpine down jacket, and my medical insurance policy is active before we leave. When travelers tip us, 100% of the money is handed directly to our hands at the farewell dinner. That dignity is why I have guided and carried for Lal dai for eight years."',
      verifiedLabel: 'Verified Staff Roster · Active Field Crew',
    },
    {
      initials: 'RT',
      avatarTone: 'emerald',
      name: 'Ram Bahadur Tamang',
      roleMeta: 'Senior Teacher & Community Elder · Shree Kanyadevi Secondary School, Chalish',
      quote:
        '"Winter mornings at 2,150 meters freeze our unheated classrooms. Before Namaste Hiking Trek brought heavy fleece tracksuits, insulated jackets, and textbooks, attendance dropped by half every December because children were shivering. Now, our classrooms remain full throughout the winter term, and our children are using solar laptops to learn English and science. We consider Lal Gurung and his clients our true village family."',
      verifiedLabel: 'Verified School Beneficiary · Dhading District',
    },
  ],
};

export function normalizeCsrTrailVoicesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CsrTrailVoicesData {
  const raw = asObj(contentJson);
  const rawVoices = asArr<Record<string, unknown>>(raw.voices || raw.items);
  const voices: CsrTrailVoiceItem[] = rawVoices
    .map((v, idx) => ({
      initials:
        asStr(v.initials) ||
        asStr(v.name || v.author)
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() || '')
          .join('') ||
        'NH',
      avatarTone: (v.avatarTone === 'emerald' ? 'emerald' : idx % 2 === 1 ? 'emerald' : 'navy') as
        | 'navy'
        | 'emerald',
      avatarUrl: asStr(v.avatarUrl),
      name: asStr(v.name || v.author),
      roleMeta: asStr(v.roleMeta || v.trip),
      quote: asStr(v.quote),
      verifiedLabel: asStr(v.verifiedLabel) || 'Verified Field Voice',
    }))
    .filter((v) => v.name || v.quote);

  return {
    layoutStyle: 'csr_trail_voices',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CSR_TRAIL_VOICES_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_CSR_TRAIL_VOICES_DATA.subheading,
    voices:
      voices.length > 0
        ? voices
        : DEFAULT_CSR_TRAIL_VOICES_DATA.voices.map((v) => ({ ...v })),
  };
}

export function serializeCsrTrailVoicesContent(
  existing: Record<string, unknown>,
  data: CsrTrailVoicesData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_trail_voices',
    heading: data.heading,
    subheading: data.subheading,
    voices: data.voices,
    items: data.voices.map((v) => ({
      author: v.name,
      trip: v.roleMeta,
      quote: v.quote,
      rating: 5,
    })),
  };
}

// ============================================================================
// 8. OFFICIAL VERIFICATION RECORDS & FIELD LETTERS (#primary-records)
// ============================================================================

export interface CsrOfficialRecordCard {
  badgeLabel: string;
  badgeTone: CsrAccentTone;
  districtLabel: string;
  title: string;
  description: string;
  buttonLabel: string;
  modalTitle: string;
  modalAuthority: string;
  modalRecordNumber: string;
  modalStatusLabel: string;
  modalImageUrl: string;
  modalDescription: string;
}

export interface CsrPrimaryRecordsData {
  layoutStyle: 'csr_primary_records';
  heading: string;
  subheading: string;
  records: CsrOfficialRecordCard[];
  modalVerifyHeading: string;
  modalVerifyNote: string;
  modalWhatsappLabel: string;
  modalWhatsappUrl: string;
}

export const DEFAULT_CSR_PRIMARY_RECORDS_DATA: CsrPrimaryRecordsData = {
  layoutStyle: 'csr_primary_records',
  heading: 'Official Verification Records & Field Letters',
  subheading:
    'We do not ask you to trust marketing claims. Click on any statutory record below to inspect the verified certificates, school letters, and disaster relief handover documentation.',
  records: [
    {
      badgeLabel: 'School Official Record',
      badgeTone: 'emerald',
      districtLabel: 'Dhading District',
      title: 'School Letter of Appreciation (विद्यालय प्रशंसा-पत्र)',
      description:
        'Formal certificate of appreciation issued by Shree Kanyadevi Secondary School acknowledging the donation of winter fleece tracksuits, books, and solar computer lab hardware.',
      buttonLabel: 'Inspect Official Record ↗',
      modalTitle: 'School Letter of Appreciation (श्री कन्यादेवी विद्यालय प्रशंसा-पत्र)',
      modalAuthority: 'Shree Kanyadevi Secondary School · Chalish Village, Dhading',
      modalRecordNumber: 'Official School Letterhead Record',
      modalStatusLabel: 'Verified Educational Handover',
      modalImageUrl: 'images/csr/csr-classroom-stationery-distribution.webp',
      modalDescription:
        'Official testimonial letter from the School Management Committee of Shree Kanyadevi Secondary School certifying the delivery of 150+ custom winter tracksuits and curriculum learning kits to primary students.',
    },
    {
      badgeLabel: 'Disaster Relief Handover',
      badgeTone: 'alpine',
      districtLabel: 'Rasuwa & Nuwakot',
      title: 'Disaster Relief Handover Record (राहत वितरण अभिलेख)',
      description:
        'Field logistics and material handover manifest documenting the distribution of NPR 10 Lakh in bedding, food cartons, and NPR 1.5 Lakh in direct family survival grants.',
      buttonLabel: 'Inspect Official Record ↗',
      modalTitle: 'Disaster Relief Handover Record (बाढीपहिरो राहत वितरण अभिलेख)',
      modalAuthority: 'Ward Relief Coordination Committee · Rasuwa & Nuwakot',
      modalRecordNumber: 'Disaster Response Log #2026-FL',
      modalStatusLabel: 'Verified Ward Distribution',
      modalImageUrl: 'images/csr-flood-relief-mission.jpg',
      modalDescription:
        'Field dispatch record certifying the delivery of emergency dry food cartons, warm foam mattresses, water filters, and cash survival grants to 100+ displaced households.',
    },
    {
      badgeLabel: 'Statutory Crew Audit',
      badgeTone: 'amber',
      districtLabel: 'DoT & TAAN Audited',
      title: 'Porter Welfare & Insurance Audit (मजदुर कल्याण प्रमाण-पत्र)',
      description:
        'Statutory regulatory compliance certificate certifying that all guides and porters employed by Namaste Hiking Trek hold active medical insurance policies and comply with the 20–25 kg load limit.',
      buttonLabel: 'Inspect Official Record ↗',
      modalTitle: 'Porter Welfare & Crew Insurance Audit (पदयात्रा मजदुर कल्याण प्रमाण-पत्र)',
      modalAuthority: 'Ministry of Culture, Tourism & Civil Aviation & TAAN',
      modalRecordNumber: 'Operating License & Insurance Policy',
      modalStatusLabel: 'Active & Audited Annual Compliance',
      modalImageUrl: 'images/associations/logo-nepal-gov.svg',
      modalDescription:
        'Government-audited crew welfare standard certifying that Namaste Hiking Trek enforces strict load limits, provides full mountain outerwear, and covers emergency medical evacuation for all staff.',
    },
  ],
  modalVerifyHeading: 'Independent Verification',
  modalVerifyNote:
    'You can verify any relief record or school donation by contacting founder Lal Gurung directly or reaching out to the local ward office.',
  modalWhatsappLabel: 'Chat on WhatsApp for Direct Verification →',
  modalWhatsappUrl: 'https://wa.me/9779849009919',
};

export function normalizeCsrPrimaryRecordsData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CsrPrimaryRecordsData {
  const raw = asObj(contentJson);
  const rawRecords = asArr<Record<string, unknown>>(raw.records);
  const tones: CsrAccentTone[] = ['emerald', 'alpine', 'amber'];

  const records: CsrOfficialRecordCard[] = rawRecords
    .map((r, idx) => ({
      badgeLabel: asStr(r.badgeLabel || r.badge) || 'Official Record',
      badgeTone: asTone(r.badgeTone, tones[idx % tones.length]),
      districtLabel: asStr(r.districtLabel),
      title: asStr(r.title),
      description: asStr(r.description),
      buttonLabel: asStr(r.buttonLabel) || 'Inspect Official Record ↗',
      modalTitle: asStr(r.modalTitle || r.title),
      modalAuthority: asStr(r.modalAuthority || r.authority),
      modalRecordNumber: asStr(r.modalRecordNumber || r.regNumber),
      modalStatusLabel: asStr(r.modalStatusLabel) || 'Verified Record',
      modalImageUrl: asStr(r.modalImageUrl || r.imageUrl),
      modalDescription: asStr(r.modalDescription || r.description),
    }))
    .filter((r) => r.title || r.description);

  return {
    layoutStyle: 'csr_primary_records',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CSR_PRIMARY_RECORDS_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_CSR_PRIMARY_RECORDS_DATA.subheading,
    records:
      records.length > 0
        ? records
        : DEFAULT_CSR_PRIMARY_RECORDS_DATA.records.map((r) => ({ ...r })),
    modalVerifyHeading:
      asStr(raw.modalVerifyHeading) || DEFAULT_CSR_PRIMARY_RECORDS_DATA.modalVerifyHeading,
    modalVerifyNote:
      asStr(raw.modalVerifyNote) || DEFAULT_CSR_PRIMARY_RECORDS_DATA.modalVerifyNote,
    modalWhatsappLabel:
      asStr(raw.modalWhatsappLabel) || DEFAULT_CSR_PRIMARY_RECORDS_DATA.modalWhatsappLabel,
    modalWhatsappUrl:
      asStr(raw.modalWhatsappUrl) || DEFAULT_CSR_PRIMARY_RECORDS_DATA.modalWhatsappUrl,
  };
}

export function serializeCsrPrimaryRecordsContent(
  existing: Record<string, unknown>,
  data: CsrPrimaryRecordsData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_primary_records',
    heading: data.heading,
    subheading: data.subheading,
    records: data.records,
    modalVerifyHeading: data.modalVerifyHeading,
    modalVerifyNote: data.modalVerifyNote,
    modalWhatsappLabel: data.modalWhatsappLabel,
    modalWhatsappUrl: data.modalWhatsappUrl,
    items: data.records.map((r) => ({
      title: r.title,
      authority: r.modalAuthority,
      regNumber: r.modalRecordNumber,
      imageUrl: r.modalImageUrl,
      caption: r.description,
    })),
  };
}

// ============================================================================
// 9. ETHICAL PORTER & TRAIL DIGNITY STANDARD (#porter-charter)
// ============================================================================

export interface CsrPorterProtectionCard {
  title: string;
  description: string;
}

export interface CsrPorterCharterData {
  layoutStyle: 'csr_porter_charter';
  heading: string;
  subheading: string;
  scaleEyebrow: string;
  scaleHeading: string;
  scaleDescription: string;
  scaleBullets: CsrAidItem[];
  gearBoxHeading: string;
  gearItems: string[];
  protections: CsrPorterProtectionCard[];
}

export const DEFAULT_CSR_PORTER_CHARTER_DATA: CsrPorterCharterData = {
  layoutStyle: 'csr_porter_charter',
  heading: 'Our Ethical Porter & Trail Dignity Standard',
  subheading:
    'No trekker should reach a mountain pass at the cost of an overloaded or exploited porter. We hold ourselves to strict, measurable working standards in full compliance with TAAN and IPPG guidelines.',
  scaleEyebrow: 'DIGITAL SCALE VERIFICATION',
  scaleHeading: 'The Strict 22 kg Maximum Load Standard',
  scaleDescription:
    "We assign one porter for every two trekkers. Each client duffel bag is strictly limited to 10–12 kg. Together with the porter's own personal sleeping bag and warm layers (approx. 3 kg), the maximum combined load never exceeds 22–25 kg.",
  scaleBullets: [
    {
      lead: 'Weighed Before Departure:',
      detail: 'Checked on luggage scales in Kathmandu or trailhead airports.',
    },
    {
      lead: 'No Exceptions:',
      detail: 'Any excess weight must be carried in an additional porter bag at client expense.',
    },
  ],
  gearBoxHeading: 'Mandatory Gear Issued by Namaste Hiking Trek:',
  gearItems: [
    'Down Jacket (-15°C rated)',
    'Alpine Trekking Boots',
    'UV400 Glacier Sunglasses',
    'Thermal Base Layers',
    'Waterproof Outer Shell',
    'Sleeping Bag & Mattress',
  ],
  protections: [
    {
      title: 'Above-Union Wages',
      description:
        'Daily pay rates that exceed government minimums, disbursed immediately upon trek completion without deductions.',
    },
    {
      title: '100% Medical Cover',
      description:
        'In the event of altitude sickness or injury, emergency helicopter evacuation applies equally to our porters and clients.',
    },
    {
      title: 'Teahouse Shelter',
      description:
        'Our guides verify that every porter receives warm indoor bed accommodation and wholesome hot meals in high villages.',
    },
    {
      title: '100% Direct Tips',
      description:
        'Trekkers hand tips directly in cash to their porter at the farewell dinner. Zero company skimming or pooling.',
    },
  ],
};

export function normalizeCsrPorterCharterData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CsrPorterCharterData {
  const raw = asObj(contentJson);
  const rawBullets = asArr<Record<string, unknown>>(raw.scaleBullets)
    .map((b) => ({ lead: asStr(b.lead), detail: asStr(b.detail) }))
    .filter((b) => b.lead || b.detail);
  const rawGear = asArr<unknown>(raw.gearItems)
    .map((g) => asStr(g).trim())
    .filter(Boolean);
  const rawProtections = asArr<Record<string, unknown>>(raw.protections)
    .map((p) => ({ title: asStr(p.title), description: asStr(p.description) }))
    .filter((p) => p.title || p.description);

  return {
    layoutStyle: 'csr_porter_charter',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CSR_PORTER_CHARTER_DATA.heading,
    subheading:
      asStr(raw.subheading) || asStr(subheading) || DEFAULT_CSR_PORTER_CHARTER_DATA.subheading,
    scaleEyebrow:
      asStr(raw.scaleEyebrow) || DEFAULT_CSR_PORTER_CHARTER_DATA.scaleEyebrow,
    scaleHeading:
      asStr(raw.scaleHeading) || DEFAULT_CSR_PORTER_CHARTER_DATA.scaleHeading,
    scaleDescription:
      asStr(raw.scaleDescription) || DEFAULT_CSR_PORTER_CHARTER_DATA.scaleDescription,
    scaleBullets:
      rawBullets.length > 0
        ? rawBullets
        : DEFAULT_CSR_PORTER_CHARTER_DATA.scaleBullets.map((b) => ({ ...b })),
    gearBoxHeading:
      asStr(raw.gearBoxHeading) || DEFAULT_CSR_PORTER_CHARTER_DATA.gearBoxHeading,
    gearItems:
      rawGear.length > 0 ? rawGear : [...DEFAULT_CSR_PORTER_CHARTER_DATA.gearItems],
    protections:
      rawProtections.length > 0
        ? rawProtections
        : DEFAULT_CSR_PORTER_CHARTER_DATA.protections.map((p) => ({ ...p })),
  };
}

export function serializeCsrPorterCharterContent(
  existing: Record<string, unknown>,
  data: CsrPorterCharterData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_porter_charter',
    heading: data.heading,
    subheading: data.subheading,
    scaleEyebrow: data.scaleEyebrow,
    scaleHeading: data.scaleHeading,
    scaleDescription: data.scaleDescription,
    scaleBullets: data.scaleBullets,
    gearBoxHeading: data.gearBoxHeading,
    gearItems: data.gearItems,
    protections: data.protections,
    items: data.protections.map((p) => ({
      title: p.title,
      description: p.description,
    })),
  };
}

// ============================================================================
// 10. CSR FREQUENTLY ASKED QUESTIONS (#faq)
// ============================================================================

export interface CsrFaqItem {
  question: string;
  answer: string;
}

export interface CsrFaqData {
  layoutStyle: 'csr_faq_showcase';
  heading: string;
  subheading: string;
  items: CsrFaqItem[];
}

export const DEFAULT_CSR_FAQ_DATA: CsrFaqData = {
  layoutStyle: 'csr_faq_showcase',
  heading: 'Frequently Asked Questions',
  subheading:
    'Direct, factual answers on how our Outreach Fund is audited, how porters are protected, and how travelers can participate.',
  items: [
    {
      question: 'Where does the money for the Namaste Outreach Fund actually come from?',
      answer:
        'The fund is financed entirely by dedicating 10% of Namaste Hiking Trek\'s corporate net profit at the close of every fiscal year. We do not tack an extra "charity surcharge" onto your trek invoice. When you book a trip at our transparent published prices, you are automatically funding these relief operations, school supplies, and crew protections.',
    },
    {
      question: 'How do you prove that porters are not being overloaded on the trail?',
      answer:
        "Every client duffel bag is weighed on digital luggage scales before departing Kathmandu or domestic airfields (Lukla/Pokhara). If a client's bag exceeds 12 kg, excess weight must be transferred or a second porter hired. Furthermore, our lead guides carry personal responsibility: if a porter is found overloaded on trail, the guide faces internal operational sanctions.",
    },
    {
      question: 'Can I visit Shree Kanyadevi School or bring supplies during my trek?',
      answer:
        'Yes. If you are trekking in the Ganesh Himal / Ruby Valley or Langtang region, our itineraries can be adjusted to include a stop at Chalish Village. Travelers can bring compact educational materials (storybooks, stationery, colored pens, warm gloves). Founder Lal Gurung coordinates these handovers directly with headmaster Ram Bahadur Tamang so items reach the children with complete transparency.',
    },
    {
      question: 'What happens if a porter falls ill or gets acute mountain sickness (AMS)?',
      answer:
        'Porters receive the exact same medical protocols as our paying international clients. Every crew member is insured with Himalayan Rescue Association (HRA) recognized mountain insurance. If a porter suffers from severe altitude sickness, they are accompanied down to a lower altitude immediately by an assistant guide, and if necessary, an emergency rescue helicopter is dispatched without hesitation.',
    },
  ],
};

export function normalizeCsrFaqData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null,
  subheading?: string | null
): CsrFaqData {
  const raw = asObj(contentJson);
  const rawItems = asArr<Record<string, unknown>>(raw.items)
    .map((item) => ({
      question: asStr(item.question),
      answer: asStr(item.answer),
    }))
    .filter((i) => i.question || i.answer);

  return {
    layoutStyle: 'csr_faq_showcase',
    heading: asStr(raw.heading) || asStr(heading) || DEFAULT_CSR_FAQ_DATA.heading,
    subheading: asStr(raw.subheading) || asStr(subheading) || DEFAULT_CSR_FAQ_DATA.subheading,
    items:
      rawItems.length > 0
        ? rawItems
        : DEFAULT_CSR_FAQ_DATA.items.map((item) => ({ ...item })),
  };
}

export function serializeCsrFaqContent(
  existing: Record<string, unknown>,
  data: CsrFaqData
): Record<string, unknown> {
  return {
    ...existing,
    layoutStyle: 'csr_faq_showcase',
    heading: data.heading,
    subheading: data.subheading,
    items: data.items,
  };
}
