import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Copy,
  Film,
  ImagePlus,
  MapPin,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Type,
  Video,
  Youtube,
} from 'lucide-react';
import {
  cloneDefaultHomeResourcesData,
  composeResourcesHeading,
  createBlankResourceBlog,
  createBlankResourceChecklist,
  createBlankResourceVideo,
  DEFAULT_HOME_RESOURCES_SUBHEADING,
  HomeResourceBlogItem,
  HomeResourceChecklistItem,
  HomeResourcesData,
  HomeResourceVideoItem,
  normalizeHomeResourcesData,
  RESOURCE_ROUTE_SUGGESTIONS,
  ResourceTabKey,
  serializeHomeResourcesContent,
} from '../lib/homeResourcesPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'videos' | 'blogs' | 'checklists' | 'header';
type BlogSelection = { kind: 'featured' } | { kind: 'stack'; idx: number };
type MediaTarget =
  | { kind: 'backdrop' }
  | { kind: 'videoThumb'; idx: number }
  | { kind: 'featuredBlog' }
  | { kind: 'stackBlog'; idx: number }
  | { kind: 'checklist'; idx: number }
  | null;

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';
const VIDEO_CAROUSEL_VISIBLE = 3;

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export interface HomeResourcesSectionEditorProps {
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: {
    heading?: string | null;
    subheading?: string | null;
    contentJson?: Record<string, unknown>;
  }) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}

export function HomeResourcesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeResourcesSectionEditorProps) {
  const data = useMemo(
    () => normalizeHomeResourcesData(contentJson, heading),
    [contentJson, heading]
  );

  const [previewTab, setPreviewTab] = useState<ResourceTabKey>(data.defaultTab || 'videos');
  const [activeTab, setActiveTab] = useState<EditorTab>(data.defaultTab || 'videos');
  const [selectedVideoIdx, setSelectedVideoIdx] = useState<number>(0);
  const [videoCarouselIdx, setVideoCarouselIdx] = useState<number>(0);
  const [blogSelection, setBlogSelection] = useState<BlogSelection>({ kind: 'featured' });
  const [selectedChecklistIdx, setSelectedChecklistIdx] = useState<number>(0);
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);

  const totalVideos = data.videos.length;
  const safeVideoIdx = totalVideos > 0 ? Math.min(selectedVideoIdx, totalVideos - 1) : -1;
  const selectedVideo: HomeResourceVideoItem | null =
    safeVideoIdx >= 0 ? data.videos[safeVideoIdx] : null;

  const visibleVideoSlots = Math.min(VIDEO_CAROUSEL_VISIBLE, Math.max(1, totalVideos));
  const maxVideoCarouselIdx = Math.max(0, totalVideos - visibleVideoSlots);
  const safeVideoCarouselIdx = Math.min(videoCarouselIdx, maxVideoCarouselIdx);

  const totalChecklists = data.checklists.length;
  const safeChecklistIdx =
    totalChecklists > 0 ? Math.min(selectedChecklistIdx, totalChecklists - 1) : -1;
  const selectedChecklist: HomeResourceChecklistItem | null =
    safeChecklistIdx >= 0 ? data.checklists[safeChecklistIdx] : null;

  const activeBlogItem: HomeResourceBlogItem =
    blogSelection.kind === 'featured'
      ? data.featuredBlog
      : data.stackBlogs[Math.min(blogSelection.idx, Math.max(0, data.stackBlogs.length - 1))] ||
        data.featuredBlog;

  useEffect(() => {
    if (videoCarouselIdx > maxVideoCarouselIdx) {
      setVideoCarouselIdx(maxVideoCarouselIdx);
    }
  }, [videoCarouselIdx, maxVideoCarouselIdx]);

  function ensureVideoInView(idx: number, count: number) {
    const maxIdx = Math.max(0, count - VIDEO_CAROUSEL_VISIBLE);
    setVideoCarouselIdx((prev) => {
      const clamped = Math.min(prev, maxIdx);
      if (idx < clamped) return idx;
      if (idx >= clamped + VIDEO_CAROUSEL_VISIBLE) {
        return Math.min(maxIdx, idx - VIDEO_CAROUSEL_VISIBLE + 1);
      }
      return clamped;
    });
  }

  function commit(nextData: HomeResourcesData, nextSubheading?: string | null) {
    const composedHeading = composeResourcesHeading(nextData.titleLead, nextData.titleHighlight);
    onChange({
      heading: composedHeading,
      subheading:
        nextSubheading !== undefined
          ? nextSubheading
          : subheading !== null && subheading !== undefined
            ? subheading
            : nextData.blogsSubtitle || DEFAULT_HOME_RESOURCES_SUBHEADING,
      contentJson: serializeHomeResourcesContent(contentJson, nextData),
    });
  }

  function switchPreviewTab(tab: ResourceTabKey) {
    setPreviewTab(tab);
    setActiveTab(tab);
  }

  function switchWorkspaceTab(tab: EditorTab) {
    setActiveTab(tab);
    if (tab === 'videos' || tab === 'blogs' || tab === 'checklists') {
      setPreviewTab(tab);
    }
  }

  // ---- Video CRUD ----
  function updateVideo(idx: number, patch: Partial<HomeResourceVideoItem>) {
    commit({
      ...data,
      videos: data.videos.map((v, i) => (i === idx ? { ...v, ...patch } : v)),
    });
  }

  function addVideo() {
    const created = createBlankResourceVideo(data.videos.length);
    const nextVideos = [...data.videos, created];
    commit({ ...data, videos: nextVideos });
    const nextIdx = nextVideos.length - 1;
    setSelectedVideoIdx(nextIdx);
    ensureVideoInView(nextIdx, nextVideos.length);
    setPreviewTab('videos');
    setActiveTab('videos');
  }

  function duplicateVideo(idx: number) {
    const orig = data.videos[idx];
    if (!orig) return;
    const copy: HomeResourceVideoItem = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    const nextVideos = [
      ...data.videos.slice(0, idx + 1),
      copy,
      ...data.videos.slice(idx + 1),
    ];
    commit({ ...data, videos: nextVideos });
    setSelectedVideoIdx(idx + 1);
    ensureVideoInView(idx + 1, nextVideos.length);
  }

  function moveVideo(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.videos.length) return;
    const copy = data.videos.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, videos: copy });
    setSelectedVideoIdx(target);
    ensureVideoInView(target, copy.length);
  }

  function removeVideo(idx: number) {
    const nextVideos = data.videos.filter((_, i) => i !== idx);
    commit({ ...data, videos: nextVideos });
    if (nextVideos.length === 0) {
      setSelectedVideoIdx(0);
    } else {
      const nextIdx = Math.min(idx, nextVideos.length - 1);
      setSelectedVideoIdx(nextIdx);
      ensureVideoInView(nextIdx, nextVideos.length);
    }
  }

  // ---- Blogs CRUD ----
  function updateActiveBlog(patch: Partial<HomeResourceBlogItem>) {
    if (blogSelection.kind === 'featured') {
      commit({
        ...data,
        featuredBlog: { ...data.featuredBlog, ...patch },
      });
    } else {
      const targetIdx = blogSelection.idx;
      commit({
        ...data,
        stackBlogs: data.stackBlogs.map((b, i) => (i === targetIdx ? { ...b, ...patch } : b)),
      });
    }
  }

  function addStackBlog() {
    const created = createBlankResourceBlog(data.stackBlogs.length);
    const nextStack = [...data.stackBlogs, created];
    commit({ ...data, stackBlogs: nextStack });
    setBlogSelection({ kind: 'stack', idx: nextStack.length - 1 });
    setPreviewTab('blogs');
    setActiveTab('blogs');
  }

  function duplicateStackBlog(idx: number) {
    const orig = data.stackBlogs[idx];
    if (!orig) return;
    const copy: HomeResourceBlogItem = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    const nextStack = [
      ...data.stackBlogs.slice(0, idx + 1),
      copy,
      ...data.stackBlogs.slice(idx + 1),
    ];
    commit({ ...data, stackBlogs: nextStack });
    setBlogSelection({ kind: 'stack', idx: idx + 1 });
  }

  function moveStackBlog(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.stackBlogs.length) return;
    const copy = data.stackBlogs.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, stackBlogs: copy });
    setBlogSelection({ kind: 'stack', idx: target });
  }

  function removeStackBlog(idx: number) {
    const nextStack = data.stackBlogs.filter((_, i) => i !== idx);
    commit({ ...data, stackBlogs: nextStack });
    if (nextStack.length === 0) {
      setBlogSelection({ kind: 'featured' });
    } else {
      setBlogSelection({ kind: 'stack', idx: Math.min(idx, nextStack.length - 1) });
    }
  }

  function promoteStackBlogToFeatured(idx: number) {
    const promoted = data.stackBlogs[idx];
    if (!promoted) return;
    const previousFeatured = data.featuredBlog;
    const nextStack = data.stackBlogs.map((b, i) => (i === idx ? previousFeatured : b));
    commit({
      ...data,
      featuredBlog: promoted,
      stackBlogs: nextStack,
    });
    setBlogSelection({ kind: 'featured' });
  }

  // ---- Checklists CRUD ----
  function updateChecklist(idx: number, patch: Partial<HomeResourceChecklistItem>) {
    commit({
      ...data,
      checklists: data.checklists.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function addChecklist() {
    const created = createBlankResourceChecklist(data.checklists.length);
    const nextChecklists = [...data.checklists, created];
    commit({ ...data, checklists: nextChecklists });
    setSelectedChecklistIdx(nextChecklists.length - 1);
    setPreviewTab('checklists');
    setActiveTab('checklists');
  }

  function duplicateChecklist(idx: number) {
    const orig = data.checklists[idx];
    if (!orig) return;
    const copy: HomeResourceChecklistItem = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    const nextChecklists = [
      ...data.checklists.slice(0, idx + 1),
      copy,
      ...data.checklists.slice(idx + 1),
    ];
    commit({ ...data, checklists: nextChecklists });
    setSelectedChecklistIdx(idx + 1);
  }

  function moveChecklist(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.checklists.length) return;
    const copy = data.checklists.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, checklists: copy });
    setSelectedChecklistIdx(target);
  }

  function removeChecklist(idx: number) {
    const nextChecklists = data.checklists.filter((_, i) => i !== idx);
    commit({ ...data, checklists: nextChecklists });
    setSelectedChecklistIdx(nextChecklists.length === 0 ? 0 : Math.min(idx, nextChecklists.length - 1));
  }

  // ---- Quick Add / Defaults / Media Picker ----
  function handleContextualAdd() {
    if (previewTab === 'blogs') addStackBlog();
    else if (previewTab === 'checklists') addChecklist();
    else addVideo();
  }

  function handleApplyDefaults() {
    const defaults = cloneDefaultHomeResourcesData();
    commit(defaults, DEFAULT_HOME_RESOURCES_SUBHEADING);
    setPreviewTab(defaults.defaultTab);
    setSelectedVideoIdx(0);
    setVideoCarouselIdx(0);
    setBlogSelection({ kind: 'featured' });
    setSelectedChecklistIdx(0);
  }

  function handleMediaPick(item: PickableMedia) {
    if (!mediaTarget) return;
    if (mediaTarget.kind === 'backdrop') {
      commit({ ...data, backgroundImageUrl: item.secureUrl });
    } else if (mediaTarget.kind === 'videoThumb') {
      const current = data.videos[mediaTarget.idx];
      updateVideo(mediaTarget.idx, {
        thumbnailUrl: item.secureUrl,
        thumbnailAlt: item.altText || item.title || current?.thumbnailAlt || '',
      });
    } else if (mediaTarget.kind === 'featuredBlog') {
      commit({
        ...data,
        featuredBlog: {
          ...data.featuredBlog,
          imageUrl: item.secureUrl,
          imageAlt: item.altText || item.title || data.featuredBlog.imageAlt,
        },
      });
    } else if (mediaTarget.kind === 'stackBlog') {
      const current = data.stackBlogs[mediaTarget.idx];
      commit({
        ...data,
        stackBlogs: data.stackBlogs.map((b, i) =>
          i === mediaTarget.idx
            ? {
                ...b,
                imageUrl: item.secureUrl,
                imageAlt: item.altText || item.title || current?.imageAlt || '',
              }
            : b
        ),
      });
    } else if (mediaTarget.kind === 'checklist') {
      const current = data.checklists[mediaTarget.idx];
      updateChecklist(mediaTarget.idx, {
        imageUrl: item.secureUrl,
        imageAlt: item.altText || item.title || current?.imageAlt || '',
      });
    }
    setMediaTarget(null);
  }

  const backdropSrc = resolvePreviewUrl(data.backgroundImageUrl);
  const canvasStyle = backdropSrc
    ? {
        backgroundImage: `linear-gradient(to bottom, rgba(241, 245, 249, 0.92) 0%, rgba(241, 245, 249, 0.88) 50%, rgba(241, 245, 249, 0.94) 100%), url("${backdropSrc}")`,
      }
    : undefined;

  const contextualAddLabel =
    previewTab === 'blogs'
      ? 'Add Blog Card'
      : previewTab === 'checklists'
        ? 'Add Checklist Card'
        : 'Add Video Card';

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Travel Resources Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#resources-section</code> on <code>index.html</code> — frosted mountain backdrop, emerald badge &amp; headline, 3-tab pill switcher (Videos carousel, deep-navy Blogs bento panel, and Checklists 3-column grid). Switch tabs or click any card to edit live.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleContextualAdd}
          >
            <Plus size={13} /> {contextualAddLabel}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact Videos, Blogs Bento, and Checklists from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Switch to Standard Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Homepage Preview Canvas */}
      <div className="home-res-canvas" style={canvasStyle}>
        {/* Header & Badge Zone */}
        <div
          role="button"
          tabIndex={0}
          className={`home-res-header-preview${activeTab === 'header' ? ' is-selected' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('header');
            }
          }}
          title="Click to edit RESOURCES badge, heading, tab labels & mountain backdrop"
        >
          {data.badge.trim() && (
            <div className="home-res-badge-pill">{data.badge}</div>
          )}
          <h2 className="home-res-title-main">
            {data.titleLead ? <>{data.titleLead} </> : null}
            {data.titleHighlight ? (
              <span className="home-res-highlight">{data.titleHighlight}</span>
            ) : null}
          </h2>
        </div>

        {/* 3-Tab Pill Navigation Bar */}
        <div className="home-res-tabs-bar" role="tablist" aria-label="Resources preview category tabs">
          <button
            type="button"
            role="tab"
            aria-selected={previewTab === 'videos'}
            className={`home-res-tab-pill${previewTab === 'videos' ? ' active' : ''}`}
            onClick={() => switchPreviewTab('videos')}
          >
            <span>{data.tabLabels.videos || 'Videos'}</span>
            <span className="home-res-tab-badge">{data.videos.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={previewTab === 'blogs'}
            className={`home-res-tab-pill${previewTab === 'blogs' ? ' active' : ''}`}
            onClick={() => switchPreviewTab('blogs')}
          >
            <span>{data.tabLabels.blogs || 'Blogs'}</span>
            <span className="home-res-tab-badge">{1 + data.stackBlogs.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={previewTab === 'checklists'}
            className={`home-res-tab-pill${previewTab === 'checklists' ? ' active' : ''}`}
            onClick={() => switchPreviewTab('checklists')}
          >
            <span>{data.tabLabels.checklists || 'Checklists'}</span>
            <span className="home-res-tab-badge">{data.checklists.length}</span>
          </button>
        </div>

        {/* PREVIEW TAB 1: Videos Frameless 3-Up Carousel */}
        {previewTab === 'videos' && (
          <div className="home-res-videos-showcase">
            {data.videos.length === 0 ? (
              <div className="home-regions-empty-strip">
                No videos added yet. Click &ldquo;Add Video Card&rdquo; above to add your first trek clip.
              </div>
            ) : (
              <div className="home-res-videos-wrap">
                <button
                  type="button"
                  className="home-res-videos-nav prev"
                  aria-label="Previous videos"
                  disabled={safeVideoCarouselIdx <= 0}
                  onClick={() => setVideoCarouselIdx((i) => Math.max(0, i - 1))}
                >
                  <ChevronLeft size={16} />
                </button>

                <div className="home-res-videos-viewport">
                  <div
                    className="home-res-videos-track"
                    style={{
                      transform: `translateX(calc(-${safeVideoCarouselIdx} * ((100% + 18px) / 3)))`,
                    }}
                  >
                    {data.videos.map((vid, idx) => {
                      const isSelected = activeTab === 'videos' && safeVideoIdx === idx;
                      const thumbSrc = resolvePreviewUrl(vid.thumbnailUrl);
                      const hasYt = Boolean(vid.youtubeId.trim());
                      return (
                        <div
                          key={`${vid.id}-${idx}`}
                          role="button"
                          tabIndex={0}
                          className={`home-res-video-card${isSelected ? ' is-selected' : ''}`}
                          onClick={() => {
                            setSelectedVideoIdx(idx);
                            setActiveTab('videos');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedVideoIdx(idx);
                              setActiveTab('videos');
                            }
                          }}
                          title={`Click to edit video #${idx + 1}: ${vid.title}`}
                        >
                          <div className="home-res-video-preview">
                            {thumbSrc ? (
                              <img
                                src={thumbSrc}
                                alt={vid.thumbnailAlt || vid.title}
                                loading="lazy"
                              />
                            ) : (
                              <div className="home-res-img-placeholder">No Thumbnail</div>
                            )}
                            <span className="home-res-video-scrim" aria-hidden="true" />
                            <span className="home-res-video-source-pill">
                              {hasYt ? 'YouTube' : vid.videoSrc ? 'MP4' : 'No Source'}
                            </span>
                            {isSelected && (
                              <span className="home-res-editing-pill">Editing</span>
                            )}
                            <span className="home-res-video-play" aria-hidden="true">
                              <Play size={16} />
                            </span>
                          </div>
                          <h3 className="home-res-video-title">
                            {vid.title || `Untitled Video #${idx + 1}`}
                          </h3>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  className="home-res-videos-nav next"
                  aria-label="Next videos"
                  disabled={safeVideoCarouselIdx >= maxVideoCarouselIdx}
                  onClick={() =>
                    setVideoCarouselIdx((i) => Math.min(maxVideoCarouselIdx, i + 1))
                  }
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

            <div className="home-res-videos-footer">
              <span className="home-res-explore-btn">
                <span>{data.videosExploreLabel || 'Explore more'}</span>
                <Film size={15} />
              </span>
              {totalVideos > VIDEO_CAROUSEL_VISIBLE && (
                <div className="home-res-carousel-hint">
                  Showing {safeVideoCarouselIdx + 1}–
                  {Math.min(totalVideos, safeVideoCarouselIdx + visibleVideoSlots)} of {totalVideos} videos
                </div>
              )}
            </div>
          </div>
        )}

        {/* PREVIEW TAB 2: Deep Navy Blogs Editorial Bento Panel */}
        {previewTab === 'blogs' && (
          <div className="home-res-blogs-showcase">
            <div className="home-res-blogs-header">
              <p className="home-res-blogs-subtitle">
                {data.blogsSubtitle || DEFAULT_HOME_RESOURCES_SUBHEADING}
              </p>
              {data.blogsMoreLabel.trim() && (
                <span className="home-res-blogs-more-btn">
                  <span>{data.blogsMoreLabel}</span>
                  <ArrowUpRight size={14} />
                </span>
              )}
            </div>

            <div className="home-res-blogs-bento">
              {/* Featured Hero Blog Card (Left) */}
              <div
                role="button"
                tabIndex={0}
                className={`home-res-blog-hero${
                  activeTab === 'blogs' && blogSelection.kind === 'featured' ? ' is-selected' : ''
                }`}
                onClick={() => {
                  setBlogSelection({ kind: 'featured' });
                  setActiveTab('blogs');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setBlogSelection({ kind: 'featured' });
                    setActiveTab('blogs');
                  }
                }}
                title="Click to edit Featured Hero Blog Card"
              >
                <div className="home-res-blog-hero-img">
                  {resolvePreviewUrl(data.featuredBlog.imageUrl) ? (
                    <img
                      src={resolvePreviewUrl(data.featuredBlog.imageUrl)}
                      alt={data.featuredBlog.imageAlt || data.featuredBlog.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="home-res-img-placeholder dark">No Cover</div>
                  )}
                  <div className="home-res-blog-hero-overlay" />
                </div>
                <div className="home-res-blog-hero-badges">
                  <span className="home-res-featured-pill">
                    <Star size={10} fill="currentColor" /> Featured
                  </span>
                  {activeTab === 'blogs' && blogSelection.kind === 'featured' && (
                    <span className="home-res-editing-pill inline">Editing</span>
                  )}
                </div>
                <div className="home-res-blog-hero-content">
                  <div className="home-res-blog-meta">
                    <MapPin size={12} />
                    <span>
                      {[data.featuredBlog.category, data.featuredBlog.date]
                        .filter(Boolean)
                        .join(' | ') || 'Trekking/Hiking'}
                    </span>
                  </div>
                  <h4 className="home-res-blog-hero-title">
                    {data.featuredBlog.title || 'Featured Blog Title'}
                  </h4>
                </div>
              </div>

              {/* Stacked Blog Cards (Right) */}
              <div className="home-res-blog-stack">
                {data.stackBlogs.length === 0 ? (
                  <div className="home-res-blog-stack-empty">
                    No stacked blog cards yet. Click &ldquo;Add Blog Card&rdquo; above.
                  </div>
                ) : (
                  data.stackBlogs.map((blog, idx) => {
                    const isSelected =
                      activeTab === 'blogs' &&
                      blogSelection.kind === 'stack' &&
                      blogSelection.idx === idx;
                    const thumbSrc = resolvePreviewUrl(blog.imageUrl);
                    return (
                      <div
                        key={`${blog.id}-${idx}`}
                        role="button"
                        tabIndex={0}
                        className={`home-res-blog-stack-card${isSelected ? ' is-selected' : ''}`}
                        onClick={() => {
                          setBlogSelection({ kind: 'stack', idx });
                          setActiveTab('blogs');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setBlogSelection({ kind: 'stack', idx });
                            setActiveTab('blogs');
                          }
                        }}
                        title={`Click to edit stacked blog #${idx + 1}: ${blog.title}`}
                      >
                        <div className="home-res-blog-stack-thumb">
                          {thumbSrc ? (
                            <img
                              src={thumbSrc}
                              alt={blog.imageAlt || blog.title}
                              loading="lazy"
                            />
                          ) : (
                            <div className="home-res-img-placeholder dark">No Photo</div>
                          )}
                        </div>
                        <div className="home-res-blog-stack-info">
                          <div className="home-res-blog-meta">
                            <MapPin size={11} />
                            <span>
                              {[blog.category, blog.date].filter(Boolean).join(' | ') ||
                                'Trekking/Hiking'}
                            </span>
                            {isSelected && (
                              <span className="home-res-editing-pill inline">Editing</span>
                            )}
                          </div>
                          <h5 className="home-res-blog-stack-title">
                            {blog.title || `Blog Article #${idx + 1}`}
                          </h5>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* PREVIEW TAB 3: Checklists 3-Column White Cards Grid */}
        {previewTab === 'checklists' && (
          <div className="home-res-checklists-showcase">
            {data.checklists.length === 0 ? (
              <div className="home-regions-empty-strip">
                No checklist cards yet. Click &ldquo;Add Checklist Card&rdquo; above to add a guide.
              </div>
            ) : (
              <div className="home-res-checklists-grid">
                {data.checklists.map((chk, idx) => {
                  const isSelected = activeTab === 'checklists' && safeChecklistIdx === idx;
                  const thumbSrc = resolvePreviewUrl(chk.imageUrl);
                  return (
                    <div
                      key={`${chk.id}-${idx}`}
                      role="button"
                      tabIndex={0}
                      className={`home-res-checklist-card${isSelected ? ' is-selected' : ''}`}
                      onClick={() => {
                        setSelectedChecklistIdx(idx);
                        setActiveTab('checklists');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedChecklistIdx(idx);
                          setActiveTab('checklists');
                        }
                      }}
                      title={`Click to edit checklist #${idx + 1}: ${chk.title}`}
                    >
                      <div className="home-res-checklist-thumb">
                        {thumbSrc ? (
                          <img src={thumbSrc} alt={chk.imageAlt || chk.title} loading="lazy" />
                        ) : (
                          <div className="home-res-img-placeholder">No Photo</div>
                        )}
                        <span className="home-res-checklist-scrim" aria-hidden="true" />
                        {isSelected && <span className="home-res-editing-pill">Editing</span>}
                      </div>
                      <div className="home-res-checklist-body">
                        <h3 className="home-res-checklist-title">
                          {chk.title || `Checklist Guide #${idx + 1}`}
                        </h3>
                        {chk.url.trim() && (
                          <span className="home-res-checklist-url">/{chk.url.replace(/^\/+/, '')}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Workspace Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Resources editor workspace tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'videos'}
          className={`home-hero-tab${activeTab === 'videos' ? ' active' : ''}`}
          onClick={() => switchWorkspaceTab('videos')}
        >
          <Video size={14} />
          <span>1. Videos Carousel</span>
          <span className="home-hero-tab-count">{data.videos.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'blogs'}
          className={`home-hero-tab${activeTab === 'blogs' ? ' active' : ''}`}
          onClick={() => switchWorkspaceTab('blogs')}
        >
          <BookOpen size={14} />
          <span>2. Blogs Bento</span>
          <span className="home-hero-tab-count">{1 + data.stackBlogs.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'checklists'}
          className={`home-hero-tab${activeTab === 'checklists' ? ' active' : ''}`}
          onClick={() => switchWorkspaceTab('checklists')}
        >
          <CheckSquare size={14} />
          <span>3. Checklists Grid</span>
          <span className="home-hero-tab-count">{data.checklists.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => switchWorkspaceTab('header')}
        >
          <Type size={14} />
          <span>4. Header, Tabs &amp; Backdrop</span>
        </button>
      </div>

      {/* TAB 1: Videos Carousel Editor */}
      {activeTab === 'videos' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                {selectedVideo
                  ? `Editing Video #${safeVideoIdx + 1}: ${selectedVideo.title || 'Untitled'}`
                  : 'Videos Carousel'}
              </h3>
              <p className="home-hero-panel-sub">
                Each video opens in the homepage lightbox modal (YouTube ID takes priority; otherwise plays the Desktop/Mobile MP4 clip).
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {selectedVideo && safeVideoIdx >= 0 && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeVideoIdx === 0}
                    onClick={() => moveVideo(safeVideoIdx, -1)}
                    title="Move earlier"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeVideoIdx === data.videos.length - 1}
                    onClick={() => moveVideo(safeVideoIdx, 1)}
                    title="Move later"
                  >
                    <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicateVideo(safeVideoIdx)}
                    title="Duplicate video"
                  >
                    <Copy size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => removeVideo(safeVideoIdx)}
                    title="Remove video"
                  >
                    <Trash2 size={13} />
                  </button>
                </>
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={addVideo}>
                <Plus size={13} /> Add Video
              </button>
            </div>
          </div>

          {/* Compact Video Selector Strip */}
          {data.videos.length > 0 && (
            <div className="home-res-chip-strip">
              {data.videos.map((v, idx) => (
                <button
                  key={`${v.id}-${idx}`}
                  type="button"
                  className={`home-res-selector-chip${safeVideoIdx === idx ? ' active' : ''}`}
                  onClick={() => {
                    setSelectedVideoIdx(idx);
                    ensureVideoInView(idx, data.videos.length);
                  }}
                >
                  <span className="home-res-selector-num">{idx + 1}</span>
                  <span className="home-res-selector-text">
                    {v.title || `Video #${idx + 1}`}
                  </span>
                </button>
              ))}
            </div>
          )}

          {selectedVideo && safeVideoIdx >= 0 ? (
            <div className="cms-form-grid" style={{ marginTop: 12 }}>
              <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                <label>Video Title (Shown below card &amp; in lightbox header)</label>
                <input
                  value={selectedVideo.title}
                  onChange={(e) => updateVideo(safeVideoIdx, { title: e.target.value })}
                  placeholder="e.g. Everest Base Camp Trek in Autumn 2026"
                />
              </div>

              <div className="form-field">
                <label>Thumbnail Image URL (370 × 230 aspect ratio)</label>
                <div className="nht-img-field-row">
                  {selectedVideo.thumbnailUrl && (
                    <img
                      src={resolvePreviewUrl(selectedVideo.thumbnailUrl)}
                      alt={selectedVideo.thumbnailAlt || selectedVideo.title}
                      className="nht-img-preview"
                    />
                  )}
                  <input
                    value={selectedVideo.thumbnailUrl}
                    onChange={(e) => updateVideo(safeVideoIdx, { thumbnailUrl: e.target.value })}
                    placeholder="images/treks/everest-base-camp/..."
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setMediaTarget({ kind: 'videoThumb', idx: safeVideoIdx })}
                  >
                    <ImagePlus size={14} /> Choose
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label>Thumbnail Alt Text</label>
                <input
                  value={selectedVideo.thumbnailAlt}
                  onChange={(e) => updateVideo(safeVideoIdx, { thumbnailAlt: e.target.value })}
                  placeholder="Accessible description of thumbnail"
                />
              </div>

              <div className="form-field">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Youtube size={14} /> YouTube Video ID (Optional — overrides MP4)
                </label>
                <input
                  value={selectedVideo.youtubeId}
                  onChange={(e) => updateVideo(safeVideoIdx, { youtubeId: e.target.value })}
                  placeholder="e.g. dQw4w9WgXcQ (leave empty for local MP4)"
                />
              </div>

              <div className="form-field">
                <label>Desktop MP4 Video Path (data-video-src)</label>
                <input
                  value={selectedVideo.videoSrc}
                  onChange={(e) => updateVideo(safeVideoIdx, { videoSrc: e.target.value })}
                  placeholder="video/Clip%20Video%20First.mp4"
                />
              </div>

              <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                <label>Mobile MP4 Video Path (data-mobile-video-src — lightweight clip for phones)</label>
                <input
                  value={selectedVideo.mobileVideoSrc}
                  onChange={(e) => updateVideo(safeVideoIdx, { mobileVideoSrc: e.target.value })}
                  placeholder="video/mobile/clip-1.mp4"
                />
              </div>
            </div>
          ) : (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No videos configured yet. Click &ldquo;Add Video&rdquo; to create one.
            </div>
          )}

          {/* Bottom Videos Footer CTA Settings */}
          <div className="home-res-subpanel">
            <div className="home-res-subpanel-title">Bottom &ldquo;Explore More&rdquo; Button (YouTube Channel CTA)</div>
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Button Label</label>
                <input
                  value={data.videosExploreLabel}
                  onChange={(e) => commit({ ...data, videosExploreLabel: e.target.value })}
                  placeholder="Explore more"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Destination URL</label>
                <input
                  value={data.videosExploreUrl}
                  onChange={(e) => commit({ ...data, videosExploreUrl: e.target.value })}
                  placeholder="https://www.youtube.com/@namastehikingtrek"
                />
              </div>
            </div>
            <label className="home-res-checkbox-row">
              <input
                type="checkbox"
                checked={data.videosExploreNewTab}
                onChange={(e) => commit({ ...data, videosExploreNewTab: e.target.checked })}
              />
              <span>Open link in a new browser tab (<code>target="_blank"</code>)</span>
            </label>
          </div>
        </div>
      )}

      {/* TAB 2: Blogs Editorial Bento Editor */}
      {activeTab === 'blogs' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                {blogSelection.kind === 'featured'
                  ? `Editing Featured Hero Blog: ${data.featuredBlog.title || 'Untitled'}`
                  : `Editing Stacked Blog #${blogSelection.idx + 1}: ${activeBlogItem.title || 'Untitled'}`}
              </h3>
              <p className="home-hero-panel-sub">
                Left column displays 1 tall Featured Hero Card; right column displays the stacked horizontal blog list.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {blogSelection.kind === 'stack' && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => promoteStackBlogToFeatured(blogSelection.idx)}
                    title="Swap this card into the left Featured Hero slot"
                  >
                    <Star size={13} /> Make Featured
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={blogSelection.idx === 0}
                    onClick={() => moveStackBlog(blogSelection.idx, -1)}
                    title="Move up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={blogSelection.idx === data.stackBlogs.length - 1}
                    onClick={() => moveStackBlog(blogSelection.idx, 1)}
                    title="Move down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicateStackBlog(blogSelection.idx)}
                    title="Duplicate stacked blog"
                  >
                    <Copy size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => removeStackBlog(blogSelection.idx)}
                    title="Remove stacked blog"
                  >
                    <Trash2 size={13} />
                  </button>
                </>
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={addStackBlog}>
                <Plus size={13} /> Add Stacked Blog
              </button>
            </div>
          </div>

          {/* Blog Slot Selector Strip */}
          <div className="home-res-chip-strip">
            <button
              type="button"
              className={`home-res-selector-chip${blogSelection.kind === 'featured' ? ' active' : ''}`}
              onClick={() => setBlogSelection({ kind: 'featured' })}
            >
              <Star size={12} fill="currentColor" />
              <span className="home-res-selector-text">
                Hero: {data.featuredBlog.title || 'Featured Blog'}
              </span>
            </button>
            {data.stackBlogs.map((b, idx) => (
              <button
                key={`${b.id}-${idx}`}
                type="button"
                className={`home-res-selector-chip${
                  blogSelection.kind === 'stack' && blogSelection.idx === idx ? ' active' : ''
                }`}
                onClick={() => setBlogSelection({ kind: 'stack', idx })}
              >
                <span className="home-res-selector-num">{idx + 1}</span>
                <span className="home-res-selector-text">{b.title || `Stacked #${idx + 1}`}</span>
              </button>
            ))}
          </div>

          {/* Active Blog Card Inspector */}
          <div className="cms-form-grid" style={{ marginTop: 12 }}>
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Article Headline</label>
              <input
                value={activeBlogItem.title}
                onChange={(e) => updateActiveBlog({ title: e.target.value })}
                placeholder="e.g. Best Autumn Treks in Nepal"
              />
            </div>

            <div className="form-field">
              <label>Category Label</label>
              <input
                value={activeBlogItem.category}
                onChange={(e) => updateActiveBlog({ category: e.target.value })}
                placeholder="Trekking/Hiking"
              />
            </div>

            <div className="form-field">
              <label>Published Date Text</label>
              <input
                value={activeBlogItem.date}
                onChange={(e) => updateActiveBlog({ date: e.target.value })}
                placeholder="Sep 14, 2026"
              />
            </div>

            <div className="form-field">
              <label>Cover Photo URL</label>
              <div className="nht-img-field-row">
                {activeBlogItem.imageUrl && (
                  <img
                    src={resolvePreviewUrl(activeBlogItem.imageUrl)}
                    alt={activeBlogItem.imageAlt || activeBlogItem.title}
                    className="nht-img-preview"
                  />
                )}
                <input
                  value={activeBlogItem.imageUrl}
                  onChange={(e) => updateActiveBlog({ imageUrl: e.target.value })}
                  placeholder="images/treks/..."
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setMediaTarget(
                      blogSelection.kind === 'featured'
                        ? { kind: 'featuredBlog' }
                        : { kind: 'stackBlog', idx: blogSelection.idx }
                    )
                  }
                >
                  <ImagePlus size={14} /> Choose
                </button>
              </div>
            </div>

            <div className="form-field">
              <label>Cover Image Alt Text</label>
              <input
                value={activeBlogItem.imageAlt}
                onChange={(e) => updateActiveBlog({ imageAlt: e.target.value })}
                placeholder="Accessible photo description"
              />
            </div>

            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Article Link URL</label>
              <input
                value={activeBlogItem.url}
                onChange={(e) => updateActiveBlog({ url: e.target.value })}
                placeholder="blogs or blog/everest-base-camp-vs-annapurna-circuit"
              />
              <div className="home-res-route-pills">
                {RESOURCE_ROUTE_SUGGESTIONS.filter(
                  (r) => r.url.includes('blog') || r.url.includes('guide')
                ).map((r) => (
                  <button
                    key={r.url}
                    type="button"
                    className="home-res-route-pill"
                    onClick={() => updateActiveBlog({ url: r.url })}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Blogs Panel Header & CTA Settings */}
          <div className="home-res-subpanel">
            <div className="home-res-subpanel-title">Blogs Showcase Header Bar &amp; CTA Pill</div>
            <div className="form-field">
              <label>Editorial Intro Subtitle (Top-left inside navy panel)</label>
              <RichTextarea
                rows={2}
                value={data.blogsSubtitle}
                onChange={(e) => commit({ ...data, blogsSubtitle: e.target.value }, e.target.value)}
                placeholder="Explore our blog for trusted trekking insights across Nepal..."
              />
            </div>
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>CTA Pill Label</label>
                <input
                  value={data.blogsMoreLabel}
                  onChange={(e) => commit({ ...data, blogsMoreLabel: e.target.value })}
                  placeholder="Explore more blogs"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>CTA Pill URL</label>
                <input
                  value={data.blogsMoreUrl}
                  onChange={(e) => commit({ ...data, blogsMoreUrl: e.target.value })}
                  placeholder="blogs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Checklists Grid Editor */}
      {activeTab === 'checklists' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                {selectedChecklist
                  ? `Editing Checklist #${safeChecklistIdx + 1}`
                  : 'Checklists Card Grid'}
              </h3>
              <p className="home-hero-panel-sub">
                Displayed in a 3-column crisp white card grid when visitors click the Checklists tab.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {selectedChecklist && safeChecklistIdx >= 0 && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeChecklistIdx === 0}
                    onClick={() => moveChecklist(safeChecklistIdx, -1)}
                    title="Move earlier"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeChecklistIdx === data.checklists.length - 1}
                    onClick={() => moveChecklist(safeChecklistIdx, 1)}
                    title="Move later"
                  >
                    <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicateChecklist(safeChecklistIdx)}
                    title="Duplicate checklist card"
                  >
                    <Copy size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => removeChecklist(safeChecklistIdx)}
                    title="Remove checklist card"
                  >
                    <Trash2 size={13} />
                  </button>
                </>
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={addChecklist}>
                <Plus size={13} /> Add Checklist
              </button>
            </div>
          </div>

          {data.checklists.length > 0 && (
            <div className="home-res-chip-strip">
              {data.checklists.map((chk, idx) => (
                <button
                  key={`${chk.id}-${idx}`}
                  type="button"
                  className={`home-res-selector-chip${safeChecklistIdx === idx ? ' active' : ''}`}
                  onClick={() => setSelectedChecklistIdx(idx)}
                >
                  <span className="home-res-selector-num">{idx + 1}</span>
                  <span className="home-res-selector-text">
                    {chk.title || `Checklist #${idx + 1}`}
                  </span>
                </button>
              ))}
            </div>
          )}

          {selectedChecklist && safeChecklistIdx >= 0 ? (
            <div className="cms-form-grid" style={{ marginTop: 12 }}>
              <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                <label>Checklist Card Title</label>
                <input
                  value={selectedChecklist.title}
                  onChange={(e) => updateChecklist(safeChecklistIdx, { title: e.target.value })}
                  placeholder="e.g. Ultimate High-Altitude Gear & Packing Checklist for Everest Base Camp"
                />
              </div>

              <div className="form-field">
                <label>Card Photo URL</label>
                <div className="nht-img-field-row">
                  {selectedChecklist.imageUrl && (
                    <img
                      src={resolvePreviewUrl(selectedChecklist.imageUrl)}
                      alt={selectedChecklist.imageAlt || selectedChecklist.title}
                      className="nht-img-preview"
                    />
                  )}
                  <input
                    value={selectedChecklist.imageUrl}
                    onChange={(e) => updateChecklist(safeChecklistIdx, { imageUrl: e.target.value })}
                    placeholder="images/treks/..."
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setMediaTarget({ kind: 'checklist', idx: safeChecklistIdx })}
                  >
                    <ImagePlus size={14} /> Choose
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label>Photo Alt Text</label>
                <input
                  value={selectedChecklist.imageAlt}
                  onChange={(e) => updateChecklist(safeChecklistIdx, { imageAlt: e.target.value })}
                  placeholder="Accessible photo description"
                />
              </div>

              <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                <label>Destination Guide Page URL</label>
                <input
                  value={selectedChecklist.url}
                  onChange={(e) => updateChecklist(safeChecklistIdx, { url: e.target.value })}
                  placeholder="equipment-checklist"
                />
                <div className="home-res-route-pills">
                  {RESOURCE_ROUTE_SUGGESTIONS.map((r) => (
                    <button
                      key={r.url}
                      type="button"
                      className="home-res-route-pill"
                      onClick={() => updateChecklist(safeChecklistIdx, { url: r.url })}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No checklist cards configured yet. Click &ldquo;Add Checklist&rdquo; above to add one.
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Header, Tabs & Backdrop */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Section Header, Subtabs &amp; Backdrop</h3>
              <p className="home-hero-panel-sub">
                Controls the top emerald badge, split headline, pill tab labels, default active tab, and frosted mountain background.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Top Badge Pill</label>
              <input
                value={data.badge}
                onChange={(e) => commit({ ...data, badge: e.target.value })}
                placeholder="RESOURCES"
              />
            </div>

            <div className="form-field">
              <label>Default Active Tab on Page Load</label>
              <select
                value={data.defaultTab}
                onChange={(e) => {
                  const nextTab = e.target.value as ResourceTabKey;
                  commit({ ...data, defaultTab: nextTab });
                  setPreviewTab(nextTab);
                }}
              >
                <option value="videos">Videos Carousel (Homepage Default)</option>
                <option value="blogs">Blogs Editorial Bento</option>
                <option value="checklists">Checklists 3-Column Grid</option>
              </select>
            </div>

            <div className="form-field">
              <label>Headline Lead Text (Dark Navy)</label>
              <input
                value={data.titleLead}
                onChange={(e) => commit({ ...data, titleLead: e.target.value })}
                placeholder="Nepal Trekking Guides &"
              />
            </div>

            <div className="form-field">
              <label>Headline Emerald Highlight (.highlight-emerald)</label>
              <input
                value={data.titleHighlight}
                onChange={(e) => commit({ ...data, titleHighlight: e.target.value })}
                placeholder="Travel Resources"
              />
            </div>
          </div>

          <div className="home-res-subpanel">
            <div className="home-res-subpanel-title">Filter Subtab Pill Labels</div>
            <div className="cms-form-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Videos Tab Label</label>
                <input
                  value={data.tabLabels.videos}
                  onChange={(e) =>
                    commit({
                      ...data,
                      tabLabels: { ...data.tabLabels, videos: e.target.value },
                    })
                  }
                  placeholder="Videos"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Blogs Tab Label</label>
                <input
                  value={data.tabLabels.blogs}
                  onChange={(e) =>
                    commit({
                      ...data,
                      tabLabels: { ...data.tabLabels, blogs: e.target.value },
                    })
                  }
                  placeholder="Blogs"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Checklists Tab Label</label>
                <input
                  value={data.tabLabels.checklists}
                  onChange={(e) =>
                    commit({
                      ...data,
                      tabLabels: { ...data.tabLabels, checklists: e.target.value },
                    })
                  }
                  placeholder="Checklists"
                />
              </div>
            </div>
          </div>

          <div className="form-field" style={{ marginTop: 14, marginBottom: 0 }}>
            <label>Frosted Section Backdrop Image</label>
            <div className="nht-img-field-row">
              {data.backgroundImageUrl && (
                <img
                  src={resolvePreviewUrl(data.backgroundImageUrl)}
                  alt="Resources section backdrop"
                  className="nht-img-preview"
                />
              )}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => commit({ ...data, backgroundImageUrl: e.target.value })}
                placeholder="images/himalayan-bg.jpg"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setMediaTarget({ kind: 'backdrop' })}
              >
                <ImagePlus size={14} /> Choose Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {mediaTarget && (
        <MediaPickerModal
          title={
            mediaTarget.kind === 'backdrop'
              ? 'Choose Section Backdrop Image'
              : mediaTarget.kind === 'videoThumb'
                ? 'Choose Video Thumbnail'
                : mediaTarget.kind === 'checklist'
                  ? 'Choose Checklist Card Photo'
                  : 'Choose Blog Cover Image'
          }
          onSelect={handleMediaPick}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </div>
  );
}
