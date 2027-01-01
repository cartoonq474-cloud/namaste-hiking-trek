/**
 * Editorial Blog & Guide Data Model, Team Author Presets, Starter Templates,
 * and Structured-to-HTML Compiler aligned 1:1 with the frontend blog system
 * (`partials/blog-template.html`, `css/blog-post.css`, `scripts/build-blogs.mjs`).
 */

export type BlogEditorMode = 'editorial' | 'richtext';

export interface BlogAuthorProfile {
  name: string;
  shortName: string;
  role: string;
  badge: string;
  credentials: string[];
  avatar: string;
  profileUrl: string;
  bio: string;
}

export interface BlogKeyTakeaways {
  enabled: boolean;
  title: string;
  items: string[];
}

export interface BlogFigureItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface BlogFaqItem {
  question: string;
  answerHtml: string;
  answerText?: string;
}

export interface BlogInlineCtaLink {
  label: string;
  href: string;
}

export type BlogEditorialBlock =
  | { type: 'paragraph'; html: string }
  | { type: 'h3'; text: string }
  | { type: 'table'; caption?: string; headers: string[]; rows: string[][] }
  | { type: 'verify'; variant: 'info' | 'warn'; heading: string; paragraphs: string[] }
  | { type: 'framework'; heading: string; paragraphs: string[] }
  | { type: 'checks'; variant: 'yes' | 'no'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'figure'; src: string; alt: string; caption?: string }
  | { type: 'figurePair'; items: [BlogFigureItem, BlogFigureItem] }
  | { type: 'faq'; items: BlogFaqItem[] }
  | {
      type: 'inlineCta';
      eyebrow?: string;
      heading: string;
      description: string;
      buttonLabel: string;
      links: BlogInlineCtaLink[];
    };

export interface BlogEditorialSection {
  id: string;
  title: string;
  tocTitle?: string;
  blocks: BlogEditorialBlock[];
}

export interface BlogSidebarCta {
  enabled: boolean;
  badge: string;
  heading: string;
  description: string;
  bullets: string[];
  buttonLabel: string;
  buttonHref: string;
  trustNote: string;
}

export interface BlogRelatedGuideCard {
  category: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  href: string;
}

export type BlogPostType = 'blog' | 'news';

export interface BlogEditorialDocument {
  schemaVersion: 2;
  postType?: BlogPostType;
  editorMode: BlogEditorMode;
  lead: string;
  intro: string[];
  coverImageUrl: string;
  coverAlt: string;
  updatedDate: string;
  isoDate: string;
  readTimeOverride: string;
  author: BlogAuthorProfile;
  keyTakeaways: BlogKeyTakeaways;
  sections: BlogEditorialSection[];
  sidebarCta: BlogSidebarCta;
  relatedGuides: BlogRelatedGuideCard[];
}

export interface BlogSeoData {
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  robotsDirective?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  includeInSitemap?: boolean;
}

export const TEAM_AUTHOR_PRESETS: Array<{ id: string; label: string; profile: BlogAuthorProfile }> = [
  {
    id: 'lal-gurung',
    label: 'Lal Gurung — Founder & Head of Operations',
    profile: {
      name: 'Lal Gurung',
      shortName: 'Lal',
      role: 'Founder & Head of Trekking Operations',
      badge: 'NATHM Licensed Guide',
      credentials: ['20+ Years Experience', '100+ Everest Treks', '80+ Annapurna Treks'],
      avatar: 'images/team/lal-gurung.avif',
      profileUrl: '../team/lal-gurung',
      bio: 'Born in Dhading, Lal Gurung began his mountain career over two decades ago and has led 100+ Everest and 80+ Annapurna expeditions. As a NATHM-licensed guide and founder of Namaste Hiking Trek, he oversees route planning, safety briefings, and high-altitude logistics across Nepal.',
    },
  },
  {
    id: 'kamal-gurung',
    label: 'Kamal Gurung — Managing Director & Lead Guide',
    profile: {
      name: 'Kamal Gurung',
      shortName: 'Kamal',
      role: 'Managing Director & Lead Guide',
      badge: 'Licensed Himalayan Guide',
      credentials: ['12+ Years Experience', 'Everest & Annapurna Specialist', 'Route Consultation'],
      avatar: 'images/team/kamal-gurung.avif',
      profileUrl: '../team/kamal-gurung',
      bio: 'Kamal Gurung brings 12+ years of Himalayan guiding experience combined with executive route consultation and guest operations across Everest, Annapurna, Langtang, and Upper Mustang.',
    },
  },
  {
    id: 'bhagawan-kumal',
    label: 'Bhagawan Kumal — Senior Trekking Guide',
    profile: {
      name: 'Bhagawan Kumal',
      shortName: 'Bhagawan',
      role: 'Senior Himalayan Trekking Guide',
      badge: 'NATHM Certified Guide',
      credentials: ['High-Altitude Safety', 'Khumbu & Manaslu Leader', 'Wilderness First Aid'],
      avatar: 'images/team/bhagawan-kumal.avif',
      profileUrl: '../team/bhagawan-kumal',
      bio: 'A seasoned high-altitude trekking leader with Namaste Hiking Trek, Bhagawan Kumal specializes in safe acclimatization pacing, off-the-beaten-path circuits, and remote Himalayan logistics.',
    },
  },
  {
    id: 'editorial-team',
    label: 'Namaste Hiking Trek Guide Team',
    profile: {
      name: 'Namaste Hiking Trek Team',
      shortName: 'our team',
      role: 'Kathmandu Trekking & Operations Desk',
      badge: 'TAAN & NTB Registered',
      credentials: ['Local Kathmandu Team', 'Field-Tested Advice', 'Updated for 2026'],
      avatar: 'images/logo.png',
      profileUrl: '../team',
      bio: 'Written and field-verified by our licensed local trekking guides and Kathmandu operations desk at Namaste Hiking Trek, drawing on hundreds of departures across every major region of Nepal.',
    },
  },
];

export const STATIC_RELATED_GUIDE_PRESETS: BlogRelatedGuideCard[] = [
  {
    category: 'Travel Planning',
    title: 'Nepal Travel Guide: Seasons, Permits & Essentials',
    description:
      'Everything to prepare before landing in Kathmandu — best trekking windows, transport tips, visas, and cultural etiquette.',
    image: 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-manang-gate-15.jpg',
    alt: 'Trekking group at the Manang welcome gateway along the Annapurna Circuit',
    href: '../nepal-travel-guide',
  },
  {
    category: 'Gear & Packing',
    title: 'Himalayan Trekking Equipment Checklist',
    description:
      'Layering systems, down jackets, boots, poles, and daypack essentials built for teahouse routes above 5,000 meters.',
    image: 'images/treks/everest-base-camp/everest-base-camp-mountain-trail-view-12.jpg',
    alt: 'Scenic mountain trail view on the Everest Base Camp trek',
    href: '../equipment-checklist',
  },
  {
    category: 'High Altitude Safety',
    title: 'Recommended Medical Kit & Altitude Prep',
    description:
      'First-aid essentials, AMS prevention guidelines, hydration tips, and emergency readiness advice from our local guides.',
    image: 'images/treks/everest-base-camp/everest-base-camp-high-mountain-sunrise-13.jpg',
    alt: 'Golden sunrise over high Himalayan peaks in the Everest region',
    href: '../recommended-medical-kit',
  },
  {
    category: 'Visa & Entry',
    title: 'Nepal Tourist Visa Guide: Fees & Arrival Process',
    description:
      'Step-by-step Tribhuvan International Airport visa-on-arrival guide, fees for 15/30/90 days, and passport requirements.',
    image: 'images/himalayan-bg.jpg',
    alt: 'Himalayan mountain skyline over Nepal',
    href: '../nepal-visa',
  },
  {
    category: 'Safety & Insurance',
    title: 'Nepal Trekking Travel Insurance Requirements',
    description:
      'How to verify helicopter evacuation coverage up to 6,000 meters and avoid common high-altitude policy exclusions.',
    image: 'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
    alt: 'Trekkers on a high-altitude trail in the Everest region',
    href: '../travel-insurance',
  },
];

export const DEFAULT_SIDEBAR_CTA: BlogSidebarCta = {
  enabled: true,
  badge: 'Ask a Local Guide',
  heading: 'Need Help Planning Your Nepal Trek?',
  description: 'Share your travel dates and questions—our Kathmandu guides reply with honest, practical advice.',
  bullets: [
    'Honest route & season recommendations',
    'Safe acclimatization & pacing plans',
    'Clear permit, gear & cost guidance',
  ],
  buttonLabel: 'Get Free Trek Advice →',
  buttonHref: '../contact',
  trustNote: 'Licensed team · Replies within 4 hrs',
};

export const DEFAULT_NEWS_SIDEBAR_CTA: BlogSidebarCta = {
  enabled: true,
  badge: 'Kathmandu Operations Desk',
  heading: 'Questions About Trail Conditions or Permits?',
  description:
    'Get live updates on permits, Lukla flights, and route conditions directly from our licensed Kathmandu team.',
  bullets: [
    'Verified permit & park entry updates',
    'Current trail & seasonal weather advice',
    'Flexible departure & flight planning',
  ],
  buttonLabel: 'Get Live Trail Advice →',
  buttonHref: '../contact',
  trustNote: 'Licensed team · Replies within 4 hrs',
};

export const BLOCK_TYPE_OPTIONS: Array<{
  type: BlogEditorialBlock['type'];
  label: string;
  hint: string;
}> = [
  { type: 'paragraph', label: 'Paragraph', hint: 'Prose text with bold, italic & links' },
  { type: 'h3', label: 'Subheading (H3)', hint: 'Subsection title inside this section' },
  { type: 'table', label: 'Data / Comparison Table', hint: 'Responsive multi-column table' },
  { type: 'verify', label: 'Tip / Warning Callout', hint: 'Green guide tip or red safety warning' },
  { type: 'framework', label: 'Framework / Takeaway Box', hint: 'Blue highlight box for key principles' },
  { type: 'checks', label: 'Checklist / Avoid List', hint: 'Green check cards or red cross cards' },
  { type: 'steps', label: 'Numbered Steps', hint: '01, 02, 03 step-by-step cards' },
  { type: 'figure', label: 'Full-Width Photo', hint: '16:9 photo with alt text & caption' },
  { type: 'figurePair', label: 'Side-by-Side Photos', hint: '2-column comparison image pair' },
  { type: 'faq', label: 'FAQ Accordion (+Schema)', hint: 'Collapsible Q&A with FAQPage JSON-LD' },
  { type: 'inlineCta', label: 'Inline CTA Banner', hint: 'Dark navy inquiry conversion card' },
];

export function formatReadableDate(isoOrDate?: string | Date | null): string {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatIsoDateOnly(isoOrDate?: string | Date | null): string {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export function slugifySectionId(text: string, fallbackIndex = 1): string {
  const slug = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || `section-${fallbackIndex}`;
}

export function createEmptyBlock(type: BlogEditorialBlock['type']): BlogEditorialBlock {
  switch (type) {
    case 'paragraph':
      return { type: 'paragraph', html: '' };
    case 'h3':
      return { type: 'h3', text: '' };
    case 'table':
      return {
        type: 'table',
        caption: '',
        headers: ['Feature', 'Option A', 'Option B'],
        rows: [
          ['Duration', '14 days', '15 days'],
          ['Max Altitude', '5,545 m', '5,416 m'],
        ],
      };
    case 'verify':
      return {
        type: 'verify',
        variant: 'info',
        heading: 'Local Guide Tip',
        paragraphs: [''],
      };
    case 'framework':
      return {
        type: 'framework',
        heading: 'Planning Rule of Thumb',
        paragraphs: [''],
      };
    case 'checks':
      return {
        type: 'checks',
        variant: 'yes',
        items: [''],
      };
    case 'steps':
      return {
        type: 'steps',
        items: [''],
      };
    case 'figure':
      return {
        type: 'figure',
        src: '',
        alt: '',
        caption: '',
      };
    case 'figurePair':
      return {
        type: 'figurePair',
        items: [
          { src: '', alt: '', caption: '' },
          { src: '', alt: '', caption: '' },
        ],
      };
    case 'faq':
      return {
        type: 'faq',
        items: [{ question: '', answerHtml: '', answerText: '' }],
      };
    case 'inlineCta':
      return {
        type: 'inlineCta',
        eyebrow: 'Tailored Route Advice',
        heading: 'Not sure which itinerary fits your dates?',
        description:
          'Share your travel window, walking experience, and preferred pace — our Kathmandu guides will send an honest comparison and custom schedule.',
        buttonLabel: 'Ask a Local Guide →',
        links: [{ label: 'Explore Trek Packages', href: '../nepal-trekking-packages' }],
      };
  }
}

export function buildEmptyEditorialDocument(
  fallbackAuthorName?: string,
  postType: BlogPostType = 'blog'
): BlogEditorialDocument {
  const defaultAuthor = TEAM_AUTHOR_PRESETS[0].profile;
  const author: BlogAuthorProfile = fallbackAuthorName
    ? {
        ...defaultAuthor,
        name: fallbackAuthorName,
        shortName: fallbackAuthorName.split(' ')[0] || defaultAuthor.shortName,
      }
    : { ...defaultAuthor, credentials: [...defaultAuthor.credentials] };

  const sidebarDefault = postType === 'news' ? DEFAULT_NEWS_SIDEBAR_CTA : DEFAULT_SIDEBAR_CTA;
  const today = new Date();
  return {
    schemaVersion: 2,
    postType,
    editorMode: 'richtext',
    lead: '',
    intro: [],
    coverImageUrl: '',
    coverAlt: '',
    updatedDate: formatReadableDate(today),
    isoDate: formatIsoDateOnly(today),
    readTimeOverride: '',
    author,
    keyTakeaways: {
      enabled: true,
      title: 'Key Takeaways',
      items: [''],
    },
    sections: [],
    sidebarCta: { ...sidebarDefault, bullets: [...sidebarDefault.bullets] },
    relatedGuides: STATIC_RELATED_GUIDE_PRESETS.slice(0, 3).map((g) => ({ ...g })),
  };
}

export function buildStarterTemplate(
  kind: 'comparison' | 'gear' | 'safety' | 'blank'
): Partial<BlogEditorialDocument> {
  if (kind === 'blank') {
    return {
      keyTakeaways: { enabled: true, title: 'Key Takeaways', items: [''] },
      sections: [
        {
          id: 'overview',
          title: 'Overview',
          tocTitle: 'Overview',
          blocks: [{ type: 'paragraph', html: '' }],
        },
      ],
    };
  }

  if (kind === 'comparison') {
    return {
      keyTakeaways: {
        enabled: true,
        title: 'Key Takeaways',
        items: [
          '<strong>Choose Route A</strong> if you prioritize iconic snow peaks and classic teahouse culture.',
          '<strong>Choose Route B</strong> if you want maximum landscape variety from subtropical valleys to high passes.',
          '<strong>Best timing:</strong> March–May (Spring) and October–November (Autumn) offer the clearest skies.',
        ],
      },
      sections: [
        {
          id: 'at-a-glance',
          title: 'Side-by-side comparison at a glance',
          tocTitle: 'At a glance comparison',
          blocks: [
            {
              type: 'table',
              caption: 'Key facts compared side by side',
              headers: ['What matters', 'Route A', 'Route B'],
              rows: [
                ['Trip length', '14 days', '15 days'],
                ['Highest point', '5,545 m', '5,416 m'],
                ['Nights above 4,000 m', '5 nights', '2 nights'],
                ['Typical access', 'Mountain flight', 'Overland road'],
              ],
            },
            {
              type: 'paragraph',
              html: 'Use the table above to weigh your available days, altitude comfort, and transport preferences before choosing.',
            },
          ],
        },
        {
          id: 'difficulty-and-altitude',
          title: 'Difficulty, altitude & acclimatization',
          tocTitle: 'Difficulty & altitude',
          blocks: [
            {
              type: 'paragraph',
              html: 'Compare overnight sleeping elevations rather than just the single highest viewpoint.',
            },
            {
              type: 'verify',
              variant: 'info',
              heading: 'Acclimatization Check',
              paragraphs: [
                'Above 3,000 meters, limit sleeping elevation gains to roughly 500 meters per night and schedule a rest night every 1,000 meters gained.',
              ],
            },
          ],
        },
        {
          id: 'views-and-culture',
          title: 'Scenery & trail culture',
          tocTitle: 'Views & culture',
          blocks: [
            {
              type: 'figurePair',
              items: [
                {
                  src: 'images/treks/everest-base-camp/everest-base-camp-ama-dablam-view-pangboche-33.jpg',
                  alt: 'Mountain vista on Route A',
                  caption: 'Route A trail panorama',
                },
                {
                  src: 'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-high-mountain-valley-trail-17.jpg',
                  alt: 'High mountain valley on Route B',
                  caption: 'Route B alpine valley',
                },
              ],
            },
          ],
        },
        {
          id: 'faq',
          title: 'Frequently asked questions',
          tocTitle: 'FAQs',
          blocks: [
            {
              type: 'faq',
              items: [
                {
                  question: 'Which trek is better for first-time Himalayan trekkers?',
                  answerHtml:
                    'Both routes are achievable for fit first-time trekkers when paced with proper acclimatization days and an experienced local guide.',
                  answerText:
                    'Both routes are achievable for fit first-time trekkers when paced with proper acclimatization days and an experienced local guide.',
                },
              ],
            },
            {
              type: 'inlineCta',
              eyebrow: 'Compare With a Guide',
              heading: 'Still deciding between these two routes?',
              description:
                'Tell us your travel month, total days in Nepal, and previous hiking experience — we will help you pick the best fit.',
              buttonLabel: 'Get Free Route Advice →',
              links: [{ label: 'Browse All Nepal Treks', href: '../nepal-trekking-packages' }],
            },
          ],
        },
      ],
    };
  }

  if (kind === 'gear') {
    return {
      keyTakeaways: {
        enabled: true,
        title: 'Key Packing Principles',
        items: [
          '<strong>Layer for temperature swings:</strong> Mornings above 4,000 m drop below freezing while midday trails feel warm.',
          '<strong>Keep your duffel under 10–12 kg:</strong> Domestic mountain flights and porters enforce strict weight limits.',
          '<strong>Rent bulky items in Kathmandu:</strong> Quality down jackets and -15°C sleeping bags can be rented locally.',
        ],
      },
      sections: [
        {
          id: 'layering-system',
          title: 'The 3-layer Himalayan clothing system',
          tocTitle: 'Layering system',
          blocks: [
            {
              type: 'framework',
              heading: 'Base + Mid + Shell',
              paragraphs: [
                'Combine a moisture-wicking merino base layer, an insulating fleece or down mid-layer, and a windproof/waterproof outer shell so you can adapt quickly without overheating.',
              ],
            },
            {
              type: 'checks',
              variant: 'yes',
              items: [
                '<strong>Broken-in waterproof trekking boots</strong> with ankle support and merino socks',
                '<strong>800-fill down jacket</strong> for cold teahouse evenings and summit mornings',
                '<strong>UV400 glacier sunglasses</strong> and SPF 50+ sun protection',
              ],
            },
          ],
        },
        {
          id: 'what-to-skip',
          title: 'Common packing mistakes to avoid',
          tocTitle: 'What not to pack',
          blocks: [
            {
              type: 'checks',
              variant: 'no',
              items: [
                'Heavy cotton hoodies or denim jeans that stay wet and cold',
                'Brand-new untested hiking boots straight out of the box',
              ],
            },
          ],
        },
        {
          id: 'faq',
          title: 'Gear & rental FAQs',
          tocTitle: 'FAQs',
          blocks: [
            {
              type: 'faq',
              items: [
                {
                  question: 'Can I buy or rent trekking gear in Thamel, Kathmandu?',
                  answerHtml:
                    'Yes. Thamel has numerous shops for renting down jackets, sleeping bags, and trekking poles, though we always recommend bringing your own well-fitted boots.',
                  answerText:
                    'Yes. Thamel has numerous shops for renting down jackets, sleeping bags, and trekking poles, though we always recommend bringing your own well-fitted boots.',
                },
              ],
            },
          ],
        },
      ],
    };
  }

  // 'safety' template
  return {
    keyTakeaways: {
      enabled: true,
      title: 'Critical Altitude Safety Takeaways',
      items: [
        '<strong>Ascend gradually:</strong> Never ignore a new headache, nausea, or unusual fatigue after climbing higher.',
        '<strong>Hydrate & fuel consistently:</strong> Aim for 3–4 liters of safe water daily and eat warm meals even when appetite dips.',
        '<strong>Verify evacuation insurance:</strong> Confirm your policy explicitly covers helicopter rescue up to 6,000 meters.',
      ],
    },
    sections: [
      {
        id: 'acclimatization-steps',
        title: 'Step-by-step acclimatization protocol',
        tocTitle: 'Acclimatization steps',
        blocks: [
          {
            type: 'steps',
            items: [
              '<strong>Walk slowly ("bistari, bistari"):</strong> Keep a conversational pace that avoids gasping on climbs.',
              '<strong>Schedule rest nights:</strong> Spend two nights at key hubs such as Namche Bazaar, Dingboche, or Manang.',
              '<strong>Climb high, sleep low:</strong> Take short daytime ridge hikes on rest days, then sleep at the lower lodge.',
            ],
          },
          {
            type: 'verify',
            variant: 'warn',
            heading: 'Red-Flag Emergency Symptoms',
            paragraphs: [
              'Loss of coordination (ataxia), confusion, severe persistent headache unrelieved by rest, or breathlessness while resting require immediate descent and medical assistance.',
            ],
          },
        ],
      },
      {
        id: 'faq',
        title: 'Altitude safety FAQs',
        tocTitle: 'FAQs',
        blocks: [
          {
            type: 'faq',
            items: [
              {
                question: 'Does physical fitness prevent altitude sickness?',
                answerHtml:
                  'No. Fitness makes walking days easier, but acute mountain sickness depends primarily on ascent speed and individual physiology.',
                answerText:
                  'No. Fitness makes walking days easier, but acute mountain sickness depends primarily on ascent speed and individual physiology.',
              },
            ],
          },
        ],
      },
    ],
  };
}

/**
 * Normalizes any stored BlogPost.contentJson (either v2 editorial doc, raw data/blogs/*.json,
 * or legacy `{ type: 'doc', content: [] }`) into a complete BlogEditorialDocument.
 */
export function normalizeBlogEditorialDoc(
  rawJson: unknown,
  fallback?: {
    excerpt?: string | null;
    contentHtml?: string | null;
    coverImageUrl?: string | null;
    coverAlt?: string | null;
    authorName?: string | null;
    updatedAt?: string | null;
  }
): BlogEditorialDocument {
  const base = buildEmptyEditorialDocument(fallback?.authorName || undefined);
  const obj = rawJson && typeof rawJson === 'object' && !Array.isArray(rawJson) ? (rawJson as Record<string, any>) : {};

  const hasStructuredSections = Array.isArray(obj.sections) && obj.sections.length > 0;
  const hasEditorialMarker = obj.schemaVersion === 2 || hasStructuredSections || Boolean(obj.keyTakeaways);
  const hasLegacyHtml = Boolean(fallback?.contentHtml && fallback.contentHtml.replace(/<[^>]+>/g, '').trim().length > 0);

  const editorMode: BlogEditorMode =
    obj.editorMode === 'richtext' || obj.editorMode === 'editorial'
      ? obj.editorMode
      : hasEditorialMarker
        ? 'editorial'
        : hasLegacyHtml
          ? 'richtext'
          : 'editorial';

  const rawIntro = Array.isArray(obj.intro) ? obj.intro.map((p: unknown) => String(p ?? '')) : [];
  const lead =
    typeof obj.lead === 'string' && obj.lead.trim()
      ? obj.lead
      : !obj.schemaVersion && rawIntro.length > 0
        ? rawIntro[0]
        : fallback?.excerpt || '';
  const intro =
    obj.schemaVersion === 2
      ? rawIntro.length > 0
        ? rawIntro
        : ['']
      : rawIntro.length > 1
        ? rawIntro.slice(1)
        : rawIntro.length === 1 && typeof obj.lead === 'string' && obj.lead.trim()
          ? rawIntro
          : [''];

  const rawAuthor = obj.author && typeof obj.author === 'object' ? obj.author : {};
  const author: BlogAuthorProfile = {
    name: String(rawAuthor.name || fallback?.authorName || base.author.name),
    shortName: String(
      rawAuthor.shortName ||
        String(rawAuthor.name || fallback?.authorName || base.author.name).split(' ')[0] ||
        base.author.shortName
    ),
    role: String(rawAuthor.role || base.author.role),
    badge: String(rawAuthor.badge ?? base.author.badge),
    credentials: Array.isArray(rawAuthor.credentials)
      ? rawAuthor.credentials.map((c: unknown) => String(c ?? ''))
      : [...base.author.credentials],
    avatar: String(rawAuthor.avatar || base.author.avatar),
    profileUrl: String(rawAuthor.profileUrl || base.author.profileUrl),
    bio: String(rawAuthor.bio || base.author.bio),
  };

  const rawTk = obj.keyTakeaways || obj.tldr;
  const keyTakeaways: BlogKeyTakeaways = rawTk && typeof rawTk === 'object'
    ? {
        enabled: rawTk.enabled !== false,
        title: String(rawTk.title || 'Key Takeaways'),
        items: Array.isArray(rawTk.items) && rawTk.items.length > 0 ? rawTk.items.map((x: unknown) => String(x ?? '')) : [''],
      }
    : base.keyTakeaways;

  const sections: BlogEditorialSection[] = hasStructuredSections
    ? obj.sections.map((sec: any, idx: number) => ({
        id: String(sec?.id || slugifySectionId(sec?.title || '', idx + 1)),
        title: String(sec?.title || ''),
        tocTitle: String(sec?.tocTitle || ''),
        blocks: Array.isArray(sec?.blocks)
          ? sec.blocks.map((b: any) => normalizeBlock(b)).filter(Boolean) as BlogEditorialBlock[]
          : [],
      }))
    : base.sections;

  const rawSidebar = obj.sidebarCta && typeof obj.sidebarCta === 'object' ? obj.sidebarCta : {};
  const sidebarCta: BlogSidebarCta = {
    enabled: rawSidebar.enabled !== false,
    badge: String(rawSidebar.badge ?? DEFAULT_SIDEBAR_CTA.badge),
    heading: String(rawSidebar.heading ?? DEFAULT_SIDEBAR_CTA.heading),
    description: String(rawSidebar.description ?? DEFAULT_SIDEBAR_CTA.description),
    bullets: Array.isArray(rawSidebar.bullets)
      ? rawSidebar.bullets.map((b: unknown) => String(b ?? ''))
      : [...DEFAULT_SIDEBAR_CTA.bullets],
    buttonLabel: String(rawSidebar.buttonLabel ?? DEFAULT_SIDEBAR_CTA.buttonLabel),
    buttonHref: String(rawSidebar.buttonHref ?? DEFAULT_SIDEBAR_CTA.buttonHref),
    trustNote: String(rawSidebar.trustNote ?? DEFAULT_SIDEBAR_CTA.trustNote),
  };

  const relatedGuides: BlogRelatedGuideCard[] = Array.isArray(obj.relatedGuides)
    ? obj.relatedGuides.map((g: any) => ({
        category: String(g?.category || 'Travel Guide'),
        title: String(g?.title || ''),
        description: String(g?.description || ''),
        image: String(g?.image || ''),
        alt: String(g?.alt || g?.title || ''),
        href: String(g?.href || '../blogs'),
      }))
    : base.relatedGuides;

  const isoDate = String(obj.isoDate || formatIsoDateOnly(fallback?.updatedAt));
  const updatedDate = String(obj.updatedDate || formatReadableDate(isoDate));
  const postType: BlogPostType = obj.postType === 'news' ? 'news' : 'blog';

  return {
    schemaVersion: 2,
    postType,
    editorMode,
    lead,
    intro,
    coverImageUrl: String(obj.coverImageUrl || obj.coverImage || fallback?.coverImageUrl || ''),
    coverAlt: String(obj.coverAlt || fallback?.coverAlt || ''),
    updatedDate,
    isoDate,
    readTimeOverride: String(obj.readTimeOverride || obj.readTime || ''),
    author,
    keyTakeaways,
    sections,
    sidebarCta,
    relatedGuides,
  };
}

function normalizeBlock(b: any): BlogEditorialBlock | null {
  if (!b || typeof b !== 'object' || !b.type) return null;
  switch (b.type) {
    case 'paragraph':
      return { type: 'paragraph', html: String(b.html ?? '') };
    case 'h3':
      return { type: 'h3', text: String(b.text ?? '') };
    case 'table':
      return {
        type: 'table',
        caption: String(b.caption ?? ''),
        headers: Array.isArray(b.headers) ? b.headers.map((h: unknown) => String(h ?? '')) : ['Column 1', 'Column 2'],
        rows: Array.isArray(b.rows)
          ? b.rows.map((r: unknown) => (Array.isArray(r) ? r.map((c: unknown) => String(c ?? '')) : []))
          : [],
      };
    case 'verify':
      return {
        type: 'verify',
        variant: b.variant === 'warn' ? 'warn' : 'info',
        heading: String(b.heading ?? ''),
        paragraphs: Array.isArray(b.paragraphs) ? b.paragraphs.map((p: unknown) => String(p ?? '')) : [''],
      };
    case 'framework':
      return {
        type: 'framework',
        heading: String(b.heading ?? ''),
        paragraphs: Array.isArray(b.paragraphs) ? b.paragraphs.map((p: unknown) => String(p ?? '')) : [''],
      };
    case 'checks':
      return {
        type: 'checks',
        variant: b.variant === 'no' ? 'no' : 'yes',
        items: Array.isArray(b.items) ? b.items.map((x: unknown) => String(x ?? '')) : [''],
      };
    case 'steps':
      return {
        type: 'steps',
        items: Array.isArray(b.items) ? b.items.map((x: unknown) => String(x ?? '')) : [''],
      };
    case 'figure':
      return {
        type: 'figure',
        src: String(b.src ?? ''),
        alt: String(b.alt ?? ''),
        caption: String(b.caption ?? ''),
      };
    case 'figurePair': {
      const arr = Array.isArray(b.items) ? b.items : [];
      return {
        type: 'figurePair',
        items: [
          {
            src: String(arr[0]?.src ?? ''),
            alt: String(arr[0]?.alt ?? ''),
            caption: String(arr[0]?.caption ?? ''),
          },
          {
            src: String(arr[1]?.src ?? ''),
            alt: String(arr[1]?.alt ?? ''),
            caption: String(arr[1]?.caption ?? ''),
          },
        ],
      };
    }
    case 'faq':
      return {
        type: 'faq',
        items: Array.isArray(b.items)
          ? b.items.map((it: any) => ({
              question: String(it?.question ?? ''),
              answerHtml: String(it?.answerHtml ?? it?.answerText ?? ''),
              answerText: String(it?.answerText ?? ''),
            }))
          : [{ question: '', answerHtml: '', answerText: '' }],
      };
    case 'inlineCta':
      return {
        type: 'inlineCta',
        eyebrow: String(b.eyebrow ?? ''),
        heading: String(b.heading ?? ''),
        description: String(b.description ?? ''),
        buttonLabel: String(b.buttonLabel ?? 'Ask a Local Guide →'),
        links: Array.isArray(b.links)
          ? b.links.map((l: any) => ({ label: String(l?.label ?? ''), href: String(l?.href ?? '') }))
          : [],
      };
    default:
      return null;
  }
}

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(html: string): string {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function countEditorialWordMetrics(doc: BlogEditorialDocument, fallbackRichHtml = ''): {
  words: number;
  readTimeMin: number;
  sectionCount: number;
  blockCount: number;
  faqCount: number;
  tableCount: number;
} {
  if (doc.editorMode === 'richtext') {
    const extraParts: string[] = [doc.lead, ...doc.intro];
    if (doc.keyTakeaways.enabled) {
      extraParts.push(doc.keyTakeaways.title, ...doc.keyTakeaways.items);
    }
    const plain = stripTags(`${extraParts.join(' ')} ${fallbackRichHtml}`);
    const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    return {
      words,
      readTimeMin: Math.max(1, Math.ceil(words / 220)),
      sectionCount: (fallbackRichHtml.match(/<h2\b/gi) || []).length,
      blockCount: 0,
      faqCount: 0,
      tableCount: (fallbackRichHtml.match(/<table\b/gi) || []).length,
    };
  }

  const parts: string[] = [doc.lead, ...doc.intro];
  if (doc.keyTakeaways.enabled) {
    parts.push(doc.keyTakeaways.title, ...doc.keyTakeaways.items);
  }

  let blockCount = 0;
  let faqCount = 0;
  let tableCount = 0;

  for (const sec of doc.sections) {
    parts.push(sec.title);
    for (const block of sec.blocks) {
      blockCount += 1;
      switch (block.type) {
        case 'paragraph':
          parts.push(block.html);
          break;
        case 'h3':
          parts.push(block.text);
          break;
        case 'table':
          tableCount += 1;
          parts.push(block.caption || '', ...block.headers);
          block.rows.forEach((r) => parts.push(...r));
          break;
        case 'verify':
        case 'framework':
          parts.push(block.heading, ...block.paragraphs);
          break;
        case 'checks':
        case 'steps':
          parts.push(...block.items);
          break;
        case 'figure':
          parts.push(block.caption || '');
          break;
        case 'figurePair':
          parts.push(block.items[0]?.caption || '', block.items[1]?.caption || '');
          break;
        case 'faq':
          faqCount += block.items.filter((i) => i.question.trim()).length;
          block.items.forEach((i) => parts.push(i.question, i.answerHtml));
          break;
        case 'inlineCta':
          parts.push(block.heading, block.description);
          break;
      }
    }
  }

  const plain = stripTags(parts.join(' '));
  const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
  return {
    words,
    readTimeMin: Math.max(1, Math.ceil(words / 220)),
    sectionCount: doc.sections.filter((s) => s.title.trim()).length,
    blockCount,
    faqCount,
    tableCount,
  };
}

function resolveImageForHtml(src: string, imageBaseUrl?: string): string {
  const trimmed = String(src || '').trim();
  if (!trimmed) return '';
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('data:')) return trimmed;
  const cleaned = trimmed.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  return imageBaseUrl ? `${imageBaseUrl.replace(/\/+$/, '')}/${cleaned}` : cleaned;
}

/**
 * Compiles only the structured body sections into clean Rich Text HTML
 * (excluding lead, intro, and Key Takeaways, which have dedicated fields).
 */
export function compileEditorialSectionsToHtml(
  sections: BlogEditorialSection[],
  imageBaseUrl?: string
): string {
  const chunks: string[] = [];

  for (const sec of sections) {
    if (sec.title.trim()) {
      chunks.push(`<h2>${escapeHtml(sec.title.trim())}</h2>`);
    }
    for (const block of sec.blocks) {
      switch (block.type) {
        case 'paragraph':
          if (block.html.trim()) chunks.push(`<p>${block.html.trim()}</p>`);
          break;
        case 'h3':
          if (block.text.trim()) chunks.push(`<h3>${escapeHtml(block.text.trim())}</h3>`);
          break;
        case 'table':
          chunks.push(
            `<table><thead><tr>${block.headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${block.rows
              .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
              .join('')}</tbody></table>`
          );
          break;
        case 'verify':
        case 'framework':
          chunks.push(
            `<blockquote><strong>${escapeHtml(block.heading)}</strong>${block.paragraphs
              .filter((p) => p.trim())
              .map((p) => `<p>${p}</p>`)
              .join('')}</blockquote>`
          );
          break;
        case 'checks':
          chunks.push(`<ul>${block.items.filter((x) => x.trim()).map((x) => `<li>${x}</li>`).join('')}</ul>`);
          break;
        case 'steps':
          chunks.push(`<ol>${block.items.filter((x) => x.trim()).map((x) => `<li>${x}</li>`).join('')}</ol>`);
          break;
        case 'figure':
          if (block.src.trim()) {
            const url = resolveImageForHtml(block.src, imageBaseUrl);
            chunks.push(
              `<figure><img src="${escapeHtml(url)}" alt="${escapeHtml(block.alt)}" />${
                block.caption?.trim() ? `<figcaption>${escapeHtml(block.caption.trim())}</figcaption>` : ''
              }</figure>`
            );
          }
          break;
        case 'figurePair':
          for (const item of block.items) {
            if (item.src.trim()) {
              const url = resolveImageForHtml(item.src, imageBaseUrl);
              chunks.push(
                `<figure><img src="${escapeHtml(url)}" alt="${escapeHtml(item.alt)}" />${
                  item.caption?.trim() ? `<figcaption>${escapeHtml(item.caption.trim())}</figcaption>` : ''
                }</figure>`
              );
            }
          }
          break;
        case 'faq': {
          const faqCards = block.items
            .filter((item) => item.question.trim())
            .map(
              (item) =>
                `<div class="bp-faq-item"><h3 class="bp-faq-q">${escapeHtml(item.question.trim())}</h3><div class="bp-faq-answer"><p>${item.answerHtml.trim()}</p></div></div>`
            )
            .join('');
          if (faqCards) {
            chunks.push(`<div class="bp-faq">${faqCards}</div>`);
          }
          break;
        }
        case 'inlineCta':
          if (block.heading.trim()) {
            chunks.push(`<h3>${escapeHtml(block.heading.trim())}</h3><p>${escapeHtml(block.description.trim())}</p>`);
          }
          break;
      }
    }
  }

  return chunks.join('\n');
}

/**
 * Compiles a structured BlogEditorialDocument into semantic HTML for `contentHtml`
 * storage so public API consumers, full-text search, and reading-time estimators
 * always have complete clean HTML alongside the structured JSON document.
 */
export function compileEditorialDocToHtml(doc: BlogEditorialDocument): string {
  const chunks: string[] = [];

  if (doc.lead.trim()) {
    chunks.push(`<p>${doc.lead.trim()}</p>`);
  }
  for (const p of doc.intro) {
    if (p.trim()) chunks.push(`<p>${p.trim()}</p>`);
  }

  if (doc.keyTakeaways.enabled) {
    const items = doc.keyTakeaways.items.filter((x) => x.trim());
    if (items.length > 0) {
      chunks.push(
        `<section id="key-takeaways"><h2>${escapeHtml(doc.keyTakeaways.title || 'Key Takeaways')}</h2><ul>${items
          .map((it) => `<li>${it}</li>`)
          .join('')}</ul></section>`
      );
    }
  }

  for (const sec of doc.sections) {
    const inner: string[] = [];
    if (sec.title.trim()) {
      inner.push(`<h2>${escapeHtml(sec.title.trim())}</h2>`);
    }
    for (const block of sec.blocks) {
      switch (block.type) {
        case 'paragraph':
          if (block.html.trim()) inner.push(`<p>${block.html.trim()}</p>`);
          break;
        case 'h3':
          if (block.text.trim()) inner.push(`<h3>${escapeHtml(block.text.trim())}</h3>`);
          break;
        case 'table':
          inner.push(
            `<table><thead><tr>${block.headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${block.rows
              .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
              .join('')}</tbody></table>`
          );
          break;
        case 'verify':
        case 'framework':
          inner.push(
            `<blockquote><strong>${escapeHtml(block.heading)}</strong>${block.paragraphs
              .filter((p) => p.trim())
              .map((p) => `<p>${p}</p>`)
              .join('')}</blockquote>`
          );
          break;
        case 'checks':
          inner.push(`<ul>${block.items.filter((x) => x.trim()).map((x) => `<li>${x}</li>`).join('')}</ul>`);
          break;
        case 'steps':
          inner.push(`<ol>${block.items.filter((x) => x.trim()).map((x) => `<li>${x}</li>`).join('')}</ol>`);
          break;
        case 'figure':
          if (block.src.trim()) {
            inner.push(
              `<figure><img src="${escapeHtml(block.src.trim())}" alt="${escapeHtml(block.alt)}" />${
                block.caption?.trim() ? `<figcaption>${escapeHtml(block.caption.trim())}</figcaption>` : ''
              }</figure>`
            );
          }
          break;
        case 'figurePair':
          for (const item of block.items) {
            if (item.src.trim()) {
              inner.push(
                `<figure><img src="${escapeHtml(item.src.trim())}" alt="${escapeHtml(item.alt)}" />${
                  item.caption?.trim() ? `<figcaption>${escapeHtml(item.caption.trim())}</figcaption>` : ''
                }</figure>`
              );
            }
          }
          break;
        case 'faq':
          for (const item of block.items) {
            if (item.question.trim()) {
              inner.push(`<h3>${escapeHtml(item.question.trim())}</h3><p>${item.answerHtml.trim()}</p>`);
            }
          }
          break;
        case 'inlineCta':
          if (block.heading.trim()) {
            inner.push(`<h3>${escapeHtml(block.heading.trim())}</h3><p>${escapeHtml(block.description.trim())}</p>`);
          }
          break;
      }
    }
    if (inner.length > 0) {
      chunks.push(`<section id="${escapeHtml(sec.id)}">${inner.join('')}</section>`);
    }
  }

  return chunks.join('\n') || '<p>Draft article content.</p>';
}
