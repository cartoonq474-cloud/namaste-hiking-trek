export type CsrImpactIcon = 'heart' | 'users' | 'shield' | 'book' | 'leaf' | 'globe';

export type CsrGalleryCardSize = 'tall' | 'wide';

export interface HomeCsrImpactPillar {
  id: string;
  icon: CsrImpactIcon;
  eyebrow: string;
  title: string;
}

export interface HomeCsrGalleryCard {
  id: string;
  size: CsrGalleryCardSize;
  badge: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  focalPosition: string;
}

export interface HomeSocialResponsibilityData {
  layoutStyle: 'home_social_responsibility';
  impactPillars: HomeCsrImpactPillar[];
  galleryCards: HomeCsrGalleryCard[];
  showCta: boolean;
  ctaLabel: string;
  ctaUrl: string;
}

export const DEFAULT_HOME_CSR_HEADING = 'Social Responsibility & Community';

export const DEFAULT_HOME_CSR_SUBHEADING =
  'At Namaste Hiking Trek, we believe the world is a global family, and we treat each other accordingly. We believe in giving back more to society than taking—after all, we rise by lifting others. Through the **Namaste Hiking Trek Outreach Fund**, we allocate a dedicated percentage of business profit to rural development, school education, and crisis relief programs across remote Himalayan communities.';

export const CSR_ICON_OPTIONS: Array<{ value: CsrImpactIcon; label: string }> = [
  { value: 'heart', label: 'Heart (Emergency Relief)' },
  { value: 'users', label: 'Community / Students (Education)' },
  { value: 'shield', label: 'Shield (Community Relief & Safety)' },
  { value: 'book', label: 'Book (School & Literacy)' },
  { value: 'leaf', label: 'Eco Leaf (Zero-Trace Trail Care)' },
  { value: 'globe', label: 'Globe (Global Family Outreach)' },
];

export const CSR_CARD_SIZE_OPTIONS: Array<{
  value: CsrGalleryCardSize;
  label: string;
  gridTrack: string;
}> = [
  { value: 'tall', label: 'Tall Portrait (1fr)', gridTrack: '1fr' },
  { value: 'wide', label: 'Wide Feature (1.6fr)', gridTrack: '1.6fr' },
];

export const CSR_FOCAL_POSITION_PRESETS: Array<{ value: string; label: string }> = [
  { value: 'center 12%', label: 'Top Portraits (center 12%)' },
  { value: 'center 15%', label: 'Upper Faces (center 15%)' },
  { value: 'center 25%', label: 'Upper Landscape (center 25%)' },
  { value: 'center center', label: 'Centered (center center)' },
  { value: '35% 65%', label: 'Classroom Focus (35% 65%)' },
  { value: 'center 80%', label: 'Lower Frame (center 80%)' },
];

export const CSR_ROUTE_SUGGESTIONS = [
  'csr',
  'about-us',
  'why-us',
  'team',
  'legal-documents',
  'contact',
];

export const DEFAULT_HOME_CSR_DATA: HomeSocialResponsibilityData = {
  layoutStyle: 'home_social_responsibility',
  impactPillars: [
    {
      id: 'pillar-emergency-relief',
      icon: 'heart',
      eyebrow: 'EMERGENCY RELIEF',
      title: 'Rasuwa & Nuwakot Floods',
    },
    {
      id: 'pillar-education',
      icon: 'users',
      eyebrow: 'EDUCATION',
      title: 'Students in Chalish, Dhading',
    },
    {
      id: 'pillar-community-relief',
      icon: 'shield',
      eyebrow: 'COMMUNITY RELIEF',
      title: 'Earthquake & Ruby Valley',
    },
  ],
  galleryCards: [
    {
      id: 'csr-student-sponsorship',
      size: 'tall',
      badge: 'STUDENT SPONSORSHIP',
      title: 'Multi-Year Education Support',
      description:
        'Sponsoring rural Himalayan students across academic years with school uniforms, tuition assistance, and ongoing educational support.',
      imageUrl: 'images/csr/csr-sponsored-students-pair.webp',
      imageAlt: 'Sponsored rural Himalayan students supported by Namaste Hiking Trek',
      focalPosition: 'center 15%',
    },
    {
      id: 'csr-winter-jackets',
      size: 'wide',
      badge: 'WARMTH FOR LEARNING',
      title: 'Winter Jackets & Community Care',
      description:
        'Providing insulated winter fleece jackets and cold-weather clothing so mountain students can attend school comfortably through freezing winters.',
      imageUrl: 'images/csr/csr-winter-jackets-team.webp',
      imageAlt: 'Winter fleece jackets and cold-weather clothing distribution in Himalayan village',
      focalPosition: 'center 25%',
    },
    {
      id: 'csr-classroom-stationery',
      size: 'tall',
      badge: 'CLASSROOM OUTREACH',
      title: 'Stationery & Learning Supplies',
      description:
        'Delivering notebooks, textbooks, and essential stationery kits directly to young students in rural Himalayan classrooms.',
      imageUrl: 'images/csr/csr-classroom-stationery-distribution.webp',
      imageAlt: 'Stationery and notebook distribution in a rural Himalayan classroom',
      focalPosition: '35% 65%',
    },
    {
      id: 'csr-school-uniforms',
      size: 'tall',
      badge: 'YOUTH EMPOWERMENT',
      title: 'Complete School Uniforms',
      description:
        'Equipping sponsored students with complete school uniforms, bags, and academic supplies so financial barriers never interrupt their studies.',
      imageUrl: 'images/csr/csr-student-portrait-1.webp',
      imageAlt: 'Sponsored Himalayan student wearing complete school uniform',
      focalPosition: 'center 12%',
    },
    {
      id: 'csr-every-trek-gives-back',
      size: 'tall',
      badge: 'COMMUNITY IMPACT',
      title: 'Every Trek Gives Back',
      description:
        'A dedicated portion of every Namaste Hiking Trek booking directly funds rural student sponsorships and mountain school programs in Nepal.',
      imageUrl: 'images/csr/csr-student-portrait-2.webp',
      imageAlt: 'Himalayan student supported by the Namaste Hiking Trek Outreach Fund',
      focalPosition: 'center 12%',
    },
  ],
  showCta: true,
  ctaLabel: 'Explore Our 10-Year CSR Record & Timeline',
  ctaUrl: 'csr',
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function normalizeIcon(raw: unknown, hint?: string): CsrImpactIcon {
  const s = asStr(raw).trim().toLowerCase();
  if (
    s === 'heart' ||
    s === 'users' ||
    s === 'shield' ||
    s === 'book' ||
    s === 'leaf' ||
    s === 'globe'
  ) {
    return s;
  }
  const h = (hint || '').toLowerCase();
  if (h.includes('educat') || h.includes('student') || h.includes('school')) return 'users';
  if (h.includes('communit') || h.includes('earth') || h.includes('ruby')) return 'shield';
  if (h.includes('eco') || h.includes('green') || h.includes('trail')) return 'leaf';
  if (h.includes('book') || h.includes('stationery')) return 'book';
  return 'heart';
}

function normalizeSize(raw: unknown, fallback: CsrGalleryCardSize = 'tall'): CsrGalleryCardSize {
  const s = asStr(raw).trim().toLowerCase();
  if (s === 'wide' || s === 'card-wide') return 'wide';
  if (s === 'tall' || s === 'card-tall') return 'tall';
  return fallback;
}

export interface InlineBoldSegment {
  text: string;
  bold: boolean;
}

export function parseCsrInlineBold(text: string): InlineBoldSegment[] {
  const source = String(text || '');
  if (!source) return [];
  const parts = source.split(/(\*\*[^*]+\*\*)/g);
  const segments: InlineBoldSegment[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      segments.push({ text: part.slice(2, -2), bold: true });
    } else {
      segments.push({ text: part, bold: false });
    }
  }
  return segments;
}

export function formatCsrSubheadingWithDefaultBold(subheading: string | null | undefined): string {
  const raw = (subheading || '').trim();
  if (!raw) return DEFAULT_HOME_CSR_SUBHEADING;
  if (raw.includes('**')) return raw;
  return raw.replace(
    /Namaste Hiking Trek Outreach Fund/i,
    '**Namaste Hiking Trek Outreach Fund**'
  );
}

export function cloneDefaultHomeSocialResponsibilityData(): HomeSocialResponsibilityData {
  return {
    ...DEFAULT_HOME_CSR_DATA,
    impactPillars: DEFAULT_HOME_CSR_DATA.impactPillars.map((p) => ({ ...p })),
    galleryCards: DEFAULT_HOME_CSR_DATA.galleryCards.map((c) => ({ ...c })),
  };
}

export function createBlankCsrImpactPillar(index: number): HomeCsrImpactPillar {
  return {
    id: `csr-pillar-${Date.now()}-${index}`,
    icon: 'heart',
    eyebrow: 'NEW INITIATIVE',
    title: `Himalayan Impact Pillar #${index}`,
  };
}

export function createBlankCsrGalleryCard(index: number): HomeCsrGalleryCard {
  return {
    id: `csr-card-${Date.now()}-${index}`,
    size: 'tall',
    badge: 'COMMUNITY OUTREACH',
    title: `CSR Story Card #${index}`,
    description:
      'Supporting remote mountain communities and rural Himalayan schools through every trek.',
    imageUrl: 'images/csr/csr-sponsored-students-pair.webp',
    imageAlt: 'Namaste Hiking Trek community outreach story',
    focalPosition: 'center 20%',
  };
}

export function normalizeHomeSocialResponsibilityData(
  contentJson: Record<string, unknown> | null | undefined
): HomeSocialResponsibilityData {
  const raw = asObj(contentJson);
  const hasRichStructure =
    raw.layoutStyle === 'home_social_responsibility' ||
    Array.isArray(raw.impactPillars) ||
    Array.isArray(raw.galleryCards);

  if (!hasRichStructure) {
    const defaults = cloneDefaultHomeSocialResponsibilityData();
    const legacyItems = Array.isArray(raw.items) ? raw.items : [];
    if (legacyItems.length > 0) {
      const mergedCards: HomeCsrGalleryCard[] = legacyItems.map((item, idx) => {
        const io = asObj(item);
        const fallback =
          defaults.galleryCards[idx] ||
          createBlankCsrGalleryCard(idx + 1);
        const title = asStr(io.title).trim() || fallback.title;
        const desc =
          asStr(io.caption || io.description).trim() || fallback.description;
        const img = asStr(io.imageUrl).trim() || fallback.imageUrl;
        const badge =
          asStr(io.badge || io.authority).trim().toUpperCase() || fallback.badge;
        return {
          id: asStr(io.id).trim() || fallback.id || `csr-card-${idx + 1}`,
          size: normalizeSize(io.size, fallback.size),
          badge,
          title,
          description: desc,
          imageUrl: img,
          imageAlt: asStr(io.imageAlt).trim() || fallback.imageAlt || title,
          focalPosition: asStr(io.focalPosition).trim() || fallback.focalPosition,
        };
      });
      return {
        ...defaults,
        galleryCards: mergedCards,
      };
    }
    return defaults;
  }

  const pillarsRaw = Array.isArray(raw.impactPillars) ? raw.impactPillars : [];
  const impactPillars: HomeCsrImpactPillar[] = pillarsRaw.map((p, idx) => {
    const po = asObj(p);
    const eyebrow = asStr(po.eyebrow || po.badge).trim();
    const title = asStr(po.title || po.label).trim();
    return {
      id: asStr(po.id).trim() || `csr-pillar-${idx + 1}`,
      icon: normalizeIcon(po.icon, `${eyebrow} ${title}`),
      eyebrow: eyebrow || `PILLAR ${idx + 1}`,
      title: title || 'Impact Initiative',
    };
  });

  const cardsRaw = Array.isArray(raw.galleryCards) ? raw.galleryCards : [];
  const galleryCards: HomeCsrGalleryCard[] = cardsRaw.map((c, idx) => {
    const co = asObj(c);
    const fallback = DEFAULT_HOME_CSR_DATA.galleryCards[idx];
    const title = asStr(co.title).trim();
    return {
      id: asStr(co.id).trim() || `csr-card-${idx + 1}`,
      size: normalizeSize(co.size, fallback?.size || (idx === 1 ? 'wide' : 'tall')),
      badge: asStr(co.badge || co.authority).trim().toUpperCase(),
      title,
      description: asStr(co.description || co.caption).trim(),
      imageUrl: asStr(co.imageUrl).trim(),
      imageAlt: asStr(co.imageAlt).trim() || title || 'CSR community photo',
      focalPosition: asStr(co.focalPosition).trim() || fallback?.focalPosition || 'center center',
    };
  });

  return {
    layoutStyle: 'home_social_responsibility',
    impactPillars,
    galleryCards,
    showCta: typeof raw.showCta === 'boolean' ? raw.showCta : true,
    ctaLabel:
      raw.ctaLabel !== undefined
        ? asStr(raw.ctaLabel)
        : DEFAULT_HOME_CSR_DATA.ctaLabel,
    ctaUrl:
      raw.ctaUrl !== undefined
        ? asStr(raw.ctaUrl)
        : DEFAULT_HOME_CSR_DATA.ctaUrl,
  };
}

export function serializeHomeSocialResponsibilityContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeSocialResponsibilityData
): Record<string, unknown> {
  // Keep `items` synced for generic document_gallery fallback compatibility
  const flatItems = data.galleryCards.map((card) => ({
    title: card.title,
    authority: card.badge,
    regNumber: card.size === 'wide' ? 'Wide Card (1.6fr)' : 'Tall Card (1fr)',
    imageUrl: card.imageUrl,
    caption: card.description,
  }));

  return {
    ...(existing || {}),
    layoutStyle: 'home_social_responsibility',
    eyebrow: data.impactPillars[0]?.eyebrow || 'SOCIAL RESPONSIBILITY',
    impactPillars: data.impactPillars,
    galleryCards: data.galleryCards,
    showCta: data.showCta,
    ctaLabel: data.ctaLabel,
    ctaUrl: data.ctaUrl,
    items: flatItems,
  };
}
