export type ResourceTabKey = 'videos' | 'blogs' | 'checklists';

export interface HomeResourceVideoItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  thumbnailAlt: string;
  youtubeId: string;
  videoSrc: string;
  mobileVideoSrc: string;
}

export interface HomeResourceBlogItem {
  id: string;
  title: string;
  category: string;
  date: string;
  imageUrl: string;
  imageAlt: string;
  url: string;
}

export interface HomeResourceChecklistItem {
  id: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  url: string;
}

export interface HomeResourcesData {
  layoutStyle: 'home_resources_showcase';
  badge: string;
  titleLead: string;
  titleHighlight: string;
  backgroundImageUrl: string;
  defaultTab: ResourceTabKey;
  tabLabels: {
    videos: string;
    blogs: string;
    checklists: string;
  };
  videos: HomeResourceVideoItem[];
  videosExploreLabel: string;
  videosExploreUrl: string;
  videosExploreNewTab: boolean;
  blogsSubtitle: string;
  blogsMoreLabel: string;
  blogsMoreUrl: string;
  featuredBlog: HomeResourceBlogItem;
  stackBlogs: HomeResourceBlogItem[];
  checklists: HomeResourceChecklistItem[];
}

export const RESOURCE_ROUTE_SUGGESTIONS: Array<{ label: string; url: string }> = [
  { label: 'Equipment Checklist', url: 'equipment-checklist' },
  { label: 'Recommended Medical Kit', url: 'recommended-medical-kit' },
  { label: 'Nepal Travel Guide', url: 'nepal-travel-guide' },
  { label: 'Nepal Tourist Visa', url: 'nepal-visa' },
  { label: 'Travel Insurance', url: 'travel-insurance' },
  { label: 'Blogs & Guides Hub', url: 'blogs' },
  { label: 'EBC vs Annapurna Blog', url: 'blog/everest-base-camp-vs-annapurna-circuit' },
  { label: 'All Trekking Packages', url: 'nepal-trekking-packages' },
];

export const DEFAULT_HOME_RESOURCES_HEADING = 'Nepal Trekking Guides & Travel Resources';

export const DEFAULT_HOME_RESOURCES_SUBHEADING =
  'Explore our blog for trusted trekking insights across Nepal: from beginner-friendly tips and route breakdowns to expert guidance for seasoned high-altitude adventurers.';

export const DEFAULT_HOME_RESOURCES_DATA: HomeResourcesData = {
  layoutStyle: 'home_resources_showcase',
  badge: 'RESOURCES',
  titleLead: 'Nepal Trekking Guides &',
  titleHighlight: 'Travel Resources',
  backgroundImageUrl: 'images/himalayan-bg.jpg',
  defaultTab: 'videos',
  tabLabels: {
    videos: 'Videos',
    blogs: 'Blogs',
    checklists: 'Checklists',
  },
  videos: [
    {
      id: 'res-video-1',
      title: 'Everest Base Camp Trek in Autumn 2026',
      thumbnailUrl:
        'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
      thumbnailAlt: 'Everest Base Camp Trek in Autumn 2026',
      youtubeId: '',
      videoSrc: 'video/Clip%20Video%20First.mp4',
      mobileVideoSrc: 'video/mobile/clip-1.mp4',
    },
    {
      id: 'res-video-2',
      title: 'Annapurna Circuit Trek in Autumn 2026',
      thumbnailUrl:
        'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-tilicho-lake-11.jpg',
      thumbnailAlt: 'Annapurna Circuit Trek in Autumn 2026',
      youtubeId: '',
      videoSrc: 'video/Clip%20Video%20Second.mp4',
      mobileVideoSrc: 'video/mobile/clip-2.mp4',
    },
    {
      id: 'res-video-3',
      title: 'Annapurna Base Camp Trek in Autumn 2026',
      thumbnailUrl:
        'images/treks/annapurna-base-camp/annapurna-base-camp-trekking-group-snow-07.jpg',
      thumbnailAlt: 'Annapurna Base Camp Trek in Autumn 2026',
      youtubeId: '',
      videoSrc: 'video/Clip%20Video%20Third.mp4',
      mobileVideoSrc: 'video/mobile/clip-3.mp4',
    },
    {
      id: 'res-video-4',
      title: 'Manaslu Circuit Trek in Autumn 2026',
      thumbnailUrl:
        'images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-04.jpg',
      thumbnailAlt: 'Manaslu Circuit Trek in Autumn 2026',
      youtubeId: '',
      videoSrc: 'video/Clip%20Video%20Fourth.mp4',
      mobileVideoSrc: 'video/mobile/clip-4.mp4',
    },
    {
      id: 'res-video-5',
      title: 'Langtang Valley Trek in Autumn 2026',
      thumbnailUrl:
        'images/treks/langtang-valley/langtang-trek-snowy-mountain-landscape-05.jpg',
      thumbnailAlt: 'Langtang Valley Trek in Autumn 2026',
      youtubeId: '',
      videoSrc: 'video/Clip%20Video%20Fifth.mp4',
      mobileVideoSrc: 'video/mobile/clip-5.mp4',
    },
  ],
  videosExploreLabel: 'Explore more',
  videosExploreUrl: 'https://www.youtube.com/@namastehikingtrek',
  videosExploreNewTab: true,
  blogsSubtitle:
    'Explore our blog for trusted trekking insights across Nepal: from beginner-friendly tips and route breakdowns to expert guidance for seasoned high-altitude adventurers.',
  blogsMoreLabel: 'Explore more blogs',
  blogsMoreUrl: 'blogs',
  featuredBlog: {
    id: 'res-blog-hero',
    title: 'Best Autumn Treks in Nepal',
    category: 'Trekking/Hiking',
    date: 'Sep 14, 2026',
    imageUrl:
      'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-high-mountain-valley-trail-17.jpg',
    imageAlt: 'Best Autumn Treks in Nepal',
    url: 'blogs',
  },
  stackBlogs: [
    {
      id: 'res-blog-1',
      title: 'Why is autumn the best trekking season in Nepal?',
      category: 'Trekking/Hiking',
      date: 'Sep 3, 2026',
      imageUrl:
        'images/treks/everest-base-camp/everest-base-camp-mountain-trail-view-12.jpg',
      imageAlt: 'Autumn Trekking in Nepal',
      url: 'blogs',
    },
    {
      id: 'res-blog-2',
      title: 'Top 5 Base Camp Trekking in Nepal',
      category: 'Trekking/Hiking',
      date: 'Oct 28, 2026',
      imageUrl:
        'images/treks/everest-base-camp/everest-base-camp-mountain-cairn-view-18.jpg',
      imageAlt: 'Top 5 Base Camp Trekking in Nepal',
      url: 'blogs',
    },
    {
      id: 'res-blog-3',
      title: 'Trekking in Nepal',
      category: 'Trekking/Hiking',
      date: 'Jun 18, 2026',
      imageUrl:
        'images/treks/annapurna-base-camp/annapurna-base-camp-trekking-group-snow-07.jpg',
      imageAlt: 'Trekking in Nepal',
      url: 'blogs',
    },
  ],
  checklists: [
    {
      id: 'res-check-1',
      title:
        'Ultimate High-Altitude Gear & Packing Checklist for Everest Base Camp (Printable PDF)',
      imageUrl:
        'images/treks/everest-base-camp/everest-base-camp-trekking-group-mountain-panorama-11.jpg',
      imageAlt: 'Everest Base Camp Gear & Packing Checklist',
      url: 'equipment-checklist',
    },
    {
      id: 'res-check-2',
      title:
        'First-Aid Kit & Altitude Sickness Prevention Checklist for Himalayan Remote Expeditions',
      imageUrl:
        'images/treks/manaslu-circuit/manaslu-circuit-mountain-sunrise-04.jpg',
      imageAlt: 'First-Aid Kit & Altitude Sickness Prevention Checklist',
      url: 'recommended-medical-kit',
    },
    {
      id: 'res-check-3',
      title:
        'Kathmandu Rental Guide: What Sleeping Bags & Down Jackets to Rent in Thamel',
      imageUrl:
        'images/treks/annapurna-circuit/annapurna-circuit-tilicho-lake-trekking-group-tilicho-lake-11.jpg',
      imageAlt: 'Kathmandu Thamel Gear Rental Guide',
      url: 'nepal-travel-guide',
    },
  ],
};

function asStr(val: unknown): string {
  return typeof val === 'string' ? val : val == null ? '' : String(val);
}

function asObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

export function composeResourcesHeading(lead: string, highlight: string): string {
  return [lead.trim(), highlight.trim()].filter(Boolean).join(' ');
}

export function splitResourcesHeading(
  heading: string | null | undefined,
  existingLead?: string,
  existingHighlight?: string
): { titleLead: string; titleHighlight: string } {
  if (existingLead !== undefined || existingHighlight !== undefined) {
    return {
      titleLead: existingLead ?? '',
      titleHighlight: existingHighlight ?? '',
    };
  }
  const full = (heading || '').trim();
  if (!full) {
    return {
      titleLead: DEFAULT_HOME_RESOURCES_DATA.titleLead,
      titleHighlight: DEFAULT_HOME_RESOURCES_DATA.titleHighlight,
    };
  }
  const ampIdx = full.indexOf('&');
  if (ampIdx !== -1 && ampIdx < full.length - 1) {
    return {
      titleLead: full.slice(0, ampIdx + 1).trim(),
      titleHighlight: full.slice(ampIdx + 1).trim(),
    };
  }
  const words = full.split(/\s+/);
  if (words.length >= 3) {
    return {
      titleLead: words.slice(0, -2).join(' '),
      titleHighlight: words.slice(-2).join(' '),
    };
  }
  return { titleLead: full, titleHighlight: '' };
}

export function cloneDefaultHomeResourcesData(): HomeResourcesData {
  return {
    ...DEFAULT_HOME_RESOURCES_DATA,
    tabLabels: { ...DEFAULT_HOME_RESOURCES_DATA.tabLabels },
    videos: DEFAULT_HOME_RESOURCES_DATA.videos.map((v) => ({ ...v })),
    featuredBlog: { ...DEFAULT_HOME_RESOURCES_DATA.featuredBlog },
    stackBlogs: DEFAULT_HOME_RESOURCES_DATA.stackBlogs.map((b) => ({ ...b })),
    checklists: DEFAULT_HOME_RESOURCES_DATA.checklists.map((c) => ({ ...c })),
  };
}

export function createBlankResourceVideo(indexZeroBased: number): HomeResourceVideoItem {
  return {
    id: `res-video-${Date.now()}-${indexZeroBased + 1}`,
    title: `New Trekking Video ${indexZeroBased + 1}`,
    thumbnailUrl: 'images/hero-himalayas.jpg',
    thumbnailAlt: `Trekking Video ${indexZeroBased + 1}`,
    youtubeId: '',
    videoSrc: '',
    mobileVideoSrc: '',
  };
}

export function createBlankResourceBlog(indexZeroBased: number): HomeResourceBlogItem {
  return {
    id: `res-blog-${Date.now()}-${indexZeroBased + 1}`,
    title: `New Trekking Guide Article ${indexZeroBased + 1}`,
    category: 'Trekking/Hiking',
    date: 'Oct 2026',
    imageUrl: 'images/hero-himalayas.jpg',
    imageAlt: `Trekking Guide Article ${indexZeroBased + 1}`,
    url: 'blogs',
  };
}

export function createBlankResourceChecklist(indexZeroBased: number): HomeResourceChecklistItem {
  return {
    id: `res-check-${Date.now()}-${indexZeroBased + 1}`,
    title: `New Preparation Checklist ${indexZeroBased + 1}`,
    imageUrl: 'images/hero-himalayas.jpg',
    imageAlt: `Preparation Checklist ${indexZeroBased + 1}`,
    url: 'equipment-checklist',
  };
}

function normalizeVideo(raw: unknown, idx: number): HomeResourceVideoItem {
  const o = asObj(raw);
  const title = asStr(o.title).trim();
  return {
    id: asStr(o.id).trim() || `res-video-${idx + 1}`,
    title,
    thumbnailUrl: asStr(o.thumbnailUrl || o.imageUrl || o.img).trim(),
    thumbnailAlt: asStr(o.thumbnailAlt || o.imageAlt || title).trim(),
    youtubeId: asStr(o.youtubeId).trim(),
    videoSrc: asStr(o.videoSrc).trim(),
    mobileVideoSrc: asStr(o.mobileVideoSrc).trim(),
  };
}

function normalizeBlog(raw: unknown, idx: number, fallbackId?: string): HomeResourceBlogItem {
  const o = asObj(raw);
  const title = asStr(o.title).trim();
  return {
    id: asStr(o.id).trim() || fallbackId || `res-blog-${idx + 1}`,
    title,
    category: asStr(o.category).trim() || 'Trekking/Hiking',
    date: asStr(o.date).trim(),
    imageUrl: asStr(o.imageUrl || o.img).trim(),
    imageAlt: asStr(o.imageAlt || title).trim(),
    url: asStr(o.url || o.href).trim() || 'blogs',
  };
}

function normalizeChecklist(raw: unknown, idx: number): HomeResourceChecklistItem {
  const o = asObj(raw);
  const title = asStr(o.title).trim();
  return {
    id: asStr(o.id).trim() || `res-check-${idx + 1}`,
    title,
    imageUrl: asStr(o.imageUrl || o.img).trim(),
    imageAlt: asStr(o.imageAlt || title).trim(),
    url: asStr(o.url || o.href).trim() || 'equipment-checklist',
  };
}

export function normalizeHomeResourcesData(
  contentJson: Record<string, unknown> | null | undefined,
  heading?: string | null
): HomeResourcesData {
  const raw = asObj(contentJson);
  const hasRichStructure =
    raw.layoutStyle === 'home_resources_showcase' ||
    Array.isArray(raw.videos) ||
    raw.featuredBlog !== undefined ||
    Array.isArray(raw.checklists);

  const { titleLead, titleHighlight } = splitResourcesHeading(
    heading,
    raw.titleLead !== undefined ? asStr(raw.titleLead) : undefined,
    raw.titleHighlight !== undefined ? asStr(raw.titleHighlight) : undefined
  );

  const rawTabs = asObj(raw.tabLabels);
  const defaultTabRaw = asStr(raw.defaultTab).toLowerCase();
  const defaultTab: ResourceTabKey =
    defaultTabRaw === 'blogs' || defaultTabRaw === 'checklists' ? defaultTabRaw : 'videos';

  let videos: HomeResourceVideoItem[];
  if (Array.isArray(raw.videos)) {
    videos = raw.videos.map((v, idx) => normalizeVideo(v, idx));
  } else if (!hasRichStructure && Array.isArray(raw.items) && raw.items.length > 0) {
    // Gracefully map legacy feature_grid items extracted from #resources-section video titles
    videos = DEFAULT_HOME_RESOURCES_DATA.videos.map((def, idx) => {
      const legacy = asObj(raw.items && (raw.items as unknown[])[idx]);
      const legacyTitle = asStr(legacy.title).trim();
      return legacyTitle ? { ...def, title: legacyTitle, thumbnailAlt: legacyTitle } : { ...def };
    });
  } else {
    videos = DEFAULT_HOME_RESOURCES_DATA.videos.map((v) => ({ ...v }));
  }

  const featuredBlog: HomeResourceBlogItem =
    raw.featuredBlog && typeof raw.featuredBlog === 'object'
      ? normalizeBlog(raw.featuredBlog, 0, 'res-blog-hero')
      : { ...DEFAULT_HOME_RESOURCES_DATA.featuredBlog };

  const stackBlogs: HomeResourceBlogItem[] = Array.isArray(raw.stackBlogs)
    ? raw.stackBlogs.map((b, idx) => normalizeBlog(b, idx))
    : DEFAULT_HOME_RESOURCES_DATA.stackBlogs.map((b) => ({ ...b }));

  const checklists: HomeResourceChecklistItem[] = Array.isArray(raw.checklists)
    ? raw.checklists.map((c, idx) => normalizeChecklist(c, idx))
    : DEFAULT_HOME_RESOURCES_DATA.checklists.map((c) => ({ ...c }));

  return {
    layoutStyle: 'home_resources_showcase',
    badge:
      raw.badge !== undefined
        ? asStr(raw.badge)
        : hasRichStructure
          ? ''
          : DEFAULT_HOME_RESOURCES_DATA.badge,
    titleLead,
    titleHighlight,
    backgroundImageUrl:
      raw.backgroundImageUrl !== undefined
        ? asStr(raw.backgroundImageUrl)
        : DEFAULT_HOME_RESOURCES_DATA.backgroundImageUrl,
    defaultTab,
    tabLabels: {
      videos: asStr(rawTabs.videos).trim() || DEFAULT_HOME_RESOURCES_DATA.tabLabels.videos,
      blogs: asStr(rawTabs.blogs).trim() || DEFAULT_HOME_RESOURCES_DATA.tabLabels.blogs,
      checklists:
        asStr(rawTabs.checklists).trim() || DEFAULT_HOME_RESOURCES_DATA.tabLabels.checklists,
    },
    videos,
    videosExploreLabel:
      raw.videosExploreLabel !== undefined
        ? asStr(raw.videosExploreLabel)
        : DEFAULT_HOME_RESOURCES_DATA.videosExploreLabel,
    videosExploreUrl:
      raw.videosExploreUrl !== undefined
        ? asStr(raw.videosExploreUrl)
        : DEFAULT_HOME_RESOURCES_DATA.videosExploreUrl,
    videosExploreNewTab:
      typeof raw.videosExploreNewTab === 'boolean'
        ? raw.videosExploreNewTab
        : DEFAULT_HOME_RESOURCES_DATA.videosExploreNewTab,
    blogsSubtitle:
      raw.blogsSubtitle !== undefined
        ? asStr(raw.blogsSubtitle)
        : DEFAULT_HOME_RESOURCES_DATA.blogsSubtitle,
    blogsMoreLabel:
      raw.blogsMoreLabel !== undefined
        ? asStr(raw.blogsMoreLabel)
        : DEFAULT_HOME_RESOURCES_DATA.blogsMoreLabel,
    blogsMoreUrl:
      raw.blogsMoreUrl !== undefined
        ? asStr(raw.blogsMoreUrl)
        : DEFAULT_HOME_RESOURCES_DATA.blogsMoreUrl,
    featuredBlog,
    stackBlogs,
    checklists,
  };
}

export function serializeHomeResourcesContent(
  existing: Record<string, unknown> | null | undefined,
  data: HomeResourcesData
): Record<string, unknown> {
  const flatItems = [
    ...data.videos.map((v) => ({
      badge: data.tabLabels.videos || 'Videos',
      title: v.title,
      description: v.youtubeId ? `YouTube ID: ${v.youtubeId}` : v.videoSrc || 'Trekking video clip',
      linkLabel: data.videosExploreLabel || 'Watch Video',
      linkUrl: data.videosExploreUrl || 'https://www.youtube.com/@namastehikingtrek',
    })),
    {
      badge: `${data.tabLabels.blogs || 'Blogs'} · Featured`,
      title: data.featuredBlog.title,
      description: [data.featuredBlog.category, data.featuredBlog.date].filter(Boolean).join(' | '),
      linkLabel: data.blogsMoreLabel || 'Read Blog',
      linkUrl: data.featuredBlog.url || 'blogs',
    },
    ...data.stackBlogs.map((b) => ({
      badge: data.tabLabels.blogs || 'Blogs',
      title: b.title,
      description: [b.category, b.date].filter(Boolean).join(' | '),
      linkLabel: 'Read Article',
      linkUrl: b.url || 'blogs',
    })),
    ...data.checklists.map((c) => ({
      badge: data.tabLabels.checklists || 'Checklists',
      title: c.title,
      description: 'Preparation checklist & trail guide',
      linkLabel: 'Open Checklist',
      linkUrl: c.url || 'equipment-checklist',
    })),
  ];

  return {
    ...(existing || {}),
    layoutStyle: 'home_resources_showcase',
    badge: data.badge,
    titleLead: data.titleLead,
    titleHighlight: data.titleHighlight,
    backgroundImageUrl: data.backgroundImageUrl,
    defaultTab: data.defaultTab,
    tabLabels: data.tabLabels,
    videos: data.videos,
    videosExploreLabel: data.videosExploreLabel,
    videosExploreUrl: data.videosExploreUrl,
    videosExploreNewTab: data.videosExploreNewTab,
    blogsSubtitle: data.blogsSubtitle,
    blogsMoreLabel: data.blogsMoreLabel,
    blogsMoreUrl: data.blogsMoreUrl,
    featuredBlog: data.featuredBlog,
    stackBlogs: data.stackBlogs,
    checklists: data.checklists,
    items: flatItems,
  };
}
