import { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ImagePlus,
  Layers,
  MessageSquare,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Type,
  Video,
} from 'lucide-react';
import {
  cloneDefaultHomeReviewsData,
  computeInitials,
  createBlankCustomerReviewCard,
  createBlankPlatformReviewCard,
  createBlankVideoReviewCard,
  CUSTOMER_CARD_THEME_OPTIONS,
  CustomerCardTheme,
  DEFAULT_HOME_REVIEWS_HEADING,
  DEFAULT_HOME_REVIEWS_SUBHEADING,
  HomeCustomerReviewCard,
  HomePlatformConfig,
  HomePlatformKey,
  HomePlatformReviewCard,
  HomeReviewsData,
  HomeReviewTabKey,
  HomeVideoReviewCard,
  normalizeHomeReviewsData,
  serializeHomeReviewsContent,
} from '../lib/homeReviewsPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'list' | 'platforms' | 'header';

type MediaTarget =
  | { kind: 'customerAvatar'; idx: number }
  | { kind: 'videoThumb'; idx: number }
  | { kind: 'videoAvatar'; idx: number }
  | null;

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export interface HomeReviewsSectionEditorProps {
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

export function HomeReviewsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeReviewsSectionEditorProps) {
  const data = useMemo(() => normalizeHomeReviewsData(contentJson), [contentJson]);

  const [previewTab, setPreviewTab] = useState<HomeReviewTabKey>(data.defaultTab || 'platform');
  const [selectedPlatformKey, setSelectedPlatformKey] = useState<HomePlatformKey>('google');
  const [selectedPlatformCardIdx, setSelectedPlatformCardIdx] = useState<number>(0);
  const [selectedCustomerIdx, setSelectedCustomerIdx] = useState<number>(0);
  const [selectedVideoIdx, setSelectedVideoIdx] = useState<number>(0);
  const [editorTab, setEditorTab] = useState<EditorTab>('inspector');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);
  const platformViewportRef = useRef<HTMLDivElement | null>(null);

  const sectionHeading =
    heading !== null && heading !== undefined ? heading : DEFAULT_HOME_REVIEWS_HEADING;
  const sectionSubheading =
    subheading !== null && subheading !== undefined ? subheading : DEFAULT_HOME_REVIEWS_SUBHEADING;

  const activePlatform: HomePlatformConfig =
    data.platforms.find((p) => p.key === selectedPlatformKey) || data.platforms[0];
  const activePlatformReviews = activePlatform?.reviews || [];
  const safePlatIdx =
    activePlatformReviews.length > 0
      ? Math.min(selectedPlatformCardIdx, activePlatformReviews.length - 1)
      : -1;
  const selectedPlatformCard: HomePlatformReviewCard | null =
    safePlatIdx >= 0 ? activePlatformReviews[safePlatIdx] : null;

  const safeCustIdx =
    data.customerReviews.length > 0
      ? Math.min(selectedCustomerIdx, data.customerReviews.length - 1)
      : -1;
  const selectedCustomerCard: HomeCustomerReviewCard | null =
    safeCustIdx >= 0 ? data.customerReviews[safeCustIdx] : null;

  const safeVidIdx =
    data.videoReviews.length > 0
      ? Math.min(selectedVideoIdx, data.videoReviews.length - 1)
      : -1;
  const selectedVideoCard: HomeVideoReviewCard | null =
    safeVidIdx >= 0 ? data.videoReviews[safeVidIdx] : null;

  const totalPlatformReviews = useMemo(
    () => data.platforms.reduce((sum, p) => sum + p.reviews.length, 0),
    [data.platforms]
  );

  function commit(
    nextData: HomeReviewsData,
    headingOverride?: string,
    subheadingOverride?: string
  ) {
    onChange({
      ...(headingOverride !== undefined ? { heading: headingOverride } : {}),
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomeReviewsContent(contentJson, nextData),
    });
  }

  function scrollPlatformCarousel(dir: -1 | 1) {
    const vp = platformViewportRef.current;
    if (!vp) return;
    const step = Math.max(260, Math.floor(vp.clientWidth * 0.65));
    vp.scrollBy({ left: dir * step, behavior: 'smooth' });
  }

  // ---- Platform CRUD ----
  function updatePlatformConfig(key: HomePlatformKey, patch: Partial<HomePlatformConfig>) {
    commit({
      ...data,
      platforms: data.platforms.map((p) => (p.key === key ? { ...p, ...patch } : p)),
    });
  }

  function updatePlatformReview(
    key: HomePlatformKey,
    idx: number,
    patch: Partial<HomePlatformReviewCard>
  ) {
    const plat = data.platforms.find((p) => p.key === key);
    if (!plat) return;
    const nextReviews = plat.reviews.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    updatePlatformConfig(key, { reviews: nextReviews });
  }

  function addPlatformReview(key: HomePlatformKey) {
    const plat = data.platforms.find((p) => p.key === key);
    if (!plat) return;
    const created = createBlankPlatformReviewCard(key, plat.reviews.length + 1);
    const nextReviews = [...plat.reviews, created];
    updatePlatformConfig(key, { reviews: nextReviews });
    setSelectedPlatformKey(key);
    setSelectedPlatformCardIdx(nextReviews.length - 1);
    setPreviewTab('platform');
    setEditorTab('inspector');
  }

  function duplicatePlatformReview(key: HomePlatformKey, idx: number) {
    const plat = data.platforms.find((p) => p.key === key);
    if (!plat || !plat.reviews[idx]) return;
    const orig = plat.reviews[idx];
    const copy: HomePlatformReviewCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    const next = [...plat.reviews.slice(0, idx + 1), copy, ...plat.reviews.slice(idx + 1)];
    updatePlatformConfig(key, { reviews: next });
    setSelectedPlatformCardIdx(idx + 1);
  }

  function movePlatformReview(key: HomePlatformKey, idx: number, dir: -1 | 1) {
    const plat = data.platforms.find((p) => p.key === key);
    if (!plat) return;
    const target = idx + dir;
    if (target < 0 || target >= plat.reviews.length) return;
    const copy = plat.reviews.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    updatePlatformConfig(key, { reviews: copy });
    if (selectedPlatformKey === key && selectedPlatformCardIdx === idx) {
      setSelectedPlatformCardIdx(target);
    }
  }

  function movePlatformReviewToAnotherPlatform(
    fromKey: HomePlatformKey,
    idx: number,
    toKey: HomePlatformKey
  ) {
    if (fromKey === toKey) return;
    const source = data.platforms.find((p) => p.key === fromKey);
    const dest = data.platforms.find((p) => p.key === toKey);
    if (!source || !dest || !source.reviews[idx]) return;
    const moved = source.reviews[idx];
    const nextSource = source.reviews.filter((_, i) => i !== idx);
    const nextDest = [...dest.reviews, moved];
    commit({
      ...data,
      platforms: data.platforms.map((p) => {
        if (p.key === fromKey) return { ...p, reviews: nextSource };
        if (p.key === toKey) return { ...p, reviews: nextDest };
        return p;
      }),
    });
    setSelectedPlatformKey(toKey);
    setSelectedPlatformCardIdx(nextDest.length - 1);
  }

  function removePlatformReview(key: HomePlatformKey, idx: number) {
    const plat = data.platforms.find((p) => p.key === key);
    if (!plat) return;
    const next = plat.reviews.filter((_, i) => i !== idx);
    updatePlatformConfig(key, { reviews: next });
    if (selectedPlatformKey === key) {
      setSelectedPlatformCardIdx(next.length > 0 ? Math.min(idx, next.length - 1) : 0);
    }
  }

  // ---- Customer Reviews CRUD ----
  function updateCustomerReview(idx: number, patch: Partial<HomeCustomerReviewCard>) {
    commit({
      ...data,
      customerReviews: data.customerReviews.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function addCustomerReview() {
    const created = createBlankCustomerReviewCard(data.customerReviews.length + 1);
    const next = [...data.customerReviews, created];
    commit({ ...data, customerReviews: next });
    setPreviewTab('customer');
    setSelectedCustomerIdx(next.length - 1);
    setEditorTab('inspector');
  }

  function duplicateCustomerReview(idx: number) {
    const orig = data.customerReviews[idx];
    if (!orig) return;
    const copy: HomeCustomerReviewCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    const next = [
      ...data.customerReviews.slice(0, idx + 1),
      copy,
      ...data.customerReviews.slice(idx + 1),
    ];
    commit({ ...data, customerReviews: next });
    setSelectedCustomerIdx(idx + 1);
  }

  function moveCustomerReview(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.customerReviews.length) return;
    const copy = data.customerReviews.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, customerReviews: copy });
    if (selectedCustomerIdx === idx) setSelectedCustomerIdx(target);
  }

  function removeCustomerReview(idx: number) {
    const next = data.customerReviews.filter((_, i) => i !== idx);
    commit({ ...data, customerReviews: next });
    setSelectedCustomerIdx(next.length > 0 ? Math.min(idx, next.length - 1) : 0);
  }

  // ---- Video Reviews CRUD ----
  function updateVideoReview(idx: number, patch: Partial<HomeVideoReviewCard>) {
    commit({
      ...data,
      videoReviews: data.videoReviews.map((v, i) => (i === idx ? { ...v, ...patch } : v)),
    });
  }

  function addVideoReview() {
    const created = createBlankVideoReviewCard(data.videoReviews.length + 1);
    const next = [...data.videoReviews, created];
    commit({ ...data, videoReviews: next });
    setPreviewTab('video');
    setSelectedVideoIdx(next.length - 1);
    setEditorTab('inspector');
  }

  function duplicateVideoReview(idx: number) {
    const orig = data.videoReviews[idx];
    if (!orig) return;
    const copy: HomeVideoReviewCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      trekkerName: `${orig.trekkerName} (Copy)`,
    };
    const next = [
      ...data.videoReviews.slice(0, idx + 1),
      copy,
      ...data.videoReviews.slice(idx + 1),
    ];
    commit({ ...data, videoReviews: next });
    setSelectedVideoIdx(idx + 1);
  }

  function moveVideoReview(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.videoReviews.length) return;
    const copy = data.videoReviews.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, videoReviews: copy });
    if (selectedVideoIdx === idx) setSelectedVideoIdx(target);
  }

  function removeVideoReview(idx: number) {
    const next = data.videoReviews.filter((_, i) => i !== idx);
    commit({ ...data, videoReviews: next });
    setSelectedVideoIdx(next.length > 0 ? Math.min(idx, next.length - 1) : 0);
  }

  function handleApplyDefaults() {
    commit(
      cloneDefaultHomeReviewsData(),
      DEFAULT_HOME_REVIEWS_HEADING,
      DEFAULT_HOME_REVIEWS_SUBHEADING
    );
    setPreviewTab('platform');
    setSelectedPlatformKey('google');
    setSelectedPlatformCardIdx(0);
    setSelectedCustomerIdx(0);
    setSelectedVideoIdx(0);
  }

  function handleMediaPick(item: PickableMedia) {
    if (!mediaTarget) return;
    if (mediaTarget.kind === 'customerAvatar') {
      updateCustomerReview(mediaTarget.idx, { avatarUrl: item.secureUrl });
    } else if (mediaTarget.kind === 'videoThumb') {
      updateVideoReview(mediaTarget.idx, { thumbnailUrl: item.secureUrl });
    } else if (mediaTarget.kind === 'videoAvatar') {
      updateVideoReview(mediaTarget.idx, { avatarUrl: item.secureUrl });
    }
    setMediaTarget(null);
  }

  const activeSelectionSummary =
    previewTab === 'platform'
      ? selectedPlatformCard
        ? `${activePlatform?.label}: ${selectedPlatformCard.authorName}`
        : activePlatform?.label || 'Platform Card'
      : previewTab === 'customer'
        ? selectedCustomerCard
          ? `Customer: ${selectedCustomerCard.authorName}`
          : 'Customer Card'
        : selectedVideoCard
          ? `Video: ${selectedVideoCard.trekkerName}`
          : 'Video Card';

  const activeListCount =
    previewTab === 'platform'
      ? activePlatformReviews.length
      : previewTab === 'customer'
        ? data.customerReviews.length
        : data.videoReviews.length;

  const activeListLabel =
    previewTab === 'platform'
      ? `${activePlatform?.label || 'Platform'} Reviews`
      : previewTab === 'customer'
        ? 'Customer Ticker Cards'
        : 'Video Ticker Cards';

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Reviews &amp; Testimonials Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#reviews-section</code> on <code>index.html</code> — 3-segmented pill
            tabs (Platform Reviews with Google/Tripadvisor/Trustpilot carousels, Customer Reviews
            gradient ticker, and Video Reviews portrait cards). Click any card or banner to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore all 18 platform reviews, 4 customer cards, and 4 video cards from index.html"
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

      {/* Live One-Frame Reviews Preview Canvas */}
      <div className="home-rev-canvas">
        {/* Section Header Preview */}
        <div
          role="button"
          tabIndex={0}
          className={`home-rev-header-preview${editorTab === 'header' ? ' is-selected' : ''}`}
          onClick={() => setEditorTab('header')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setEditorTab('header');
            }
          }}
          title="Click to edit section heading & subtitle"
        >
          <h2 className="home-rev-preview-title">
            {sectionHeading || DEFAULT_HOME_REVIEWS_HEADING}
          </h2>
          <p className="home-rev-preview-desc">
            {sectionSubheading || DEFAULT_HOME_REVIEWS_SUBHEADING}
          </p>
        </div>

        {/* 3-Segmented Pill Tab Bar Mirror */}
        <div className="home-rev-tabs-wrap">
          <div className="home-rev-segmented-bar" role="tablist" aria-label="Review showcase tabs">
            <button
              type="button"
              role="tab"
              aria-selected={previewTab === 'platform'}
              className={`home-rev-seg-btn${previewTab === 'platform' ? ' active' : ''}`}
              onClick={() => setPreviewTab('platform')}
            >
              <Star
                size={14}
                fill={previewTab === 'platform' ? '#FCD34D' : '#F59E0B'}
                stroke="none"
              />
              <span>{data.platformTabLabel || 'Platform Reviews'}</span>
              <span className="home-rev-seg-count">{totalPlatformReviews}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={previewTab === 'customer'}
              className={`home-rev-seg-btn${previewTab === 'customer' ? ' active' : ''}`}
              onClick={() => setPreviewTab('customer')}
            >
              <MessageSquare size={14} />
              <span>{data.customerTabLabel || 'Customer Reviews'}</span>
              <span className="home-rev-seg-count">{data.customerReviews.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={previewTab === 'video'}
              className={`home-rev-seg-btn${previewTab === 'video' ? ' active' : ''}`}
              onClick={() => setPreviewTab('video')}
            >
              <Video size={14} />
              <span>{data.videoTabLabel || 'Video Reviews'}</span>
              <span className="home-rev-seg-count">{data.videoReviews.length}</span>
            </button>
          </div>
        </div>

        {/* TAB PANEL 1: PLATFORM REVIEWS */}
        {previewTab === 'platform' && activePlatform && (
          <div className="home-rev-panel-body">
            {/* Platform Sub-Tabs (Google / Tripadvisor / Trustpilot) */}
            <div className="home-rev-subtabs-bar" role="tablist" aria-label="Review platforms">
              {data.platforms.map((plat) => {
                const isActive = plat.key === activePlatform.key;
                return (
                  <button
                    key={plat.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`home-rev-subtab-btn${isActive ? ' active' : ''}`}
                    onClick={() => {
                      setSelectedPlatformKey(plat.key);
                      setSelectedPlatformCardIdx(0);
                    }}
                  >
                    {plat.iconUrl && (
                      <img
                        src={resolvePreviewUrl(plat.iconUrl)}
                        alt=""
                        width={18}
                        height={18}
                        aria-hidden="true"
                      />
                    )}
                    <span>{plat.label}</span>
                    <span className="home-rev-subtab-count">{plat.reviews.length}</span>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Platform Rating Summary Banner */}
            <div
              className={`home-rev-summary-banner${editorTab === 'platforms' ? ' is-selected' : ''}`}
            >
              <div
                role="button"
                tabIndex={0}
                className="home-rev-banner-left"
                onClick={() => setEditorTab('platforms')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setEditorTab('platforms');
                  }
                }}
                title="Click to edit platform banner copy & CTA"
              >
                <div className="home-rev-banner-icon-box">
                  {activePlatform.iconUrl ? (
                    <img
                      src={resolvePreviewUrl(activePlatform.iconUrl)}
                      alt={activePlatform.label}
                    />
                  ) : (
                    <Star size={18} color="#047857" />
                  )}
                </div>
                <div className="home-rev-banner-copy">
                  <h3>{activePlatform.bannerTitle || `${activePlatform.label} reviews`}</h3>
                  <p>{activePlatform.bannerSubtitle}</p>
                </div>
              </div>

              <div className="home-rev-banner-actions">
                <button
                  type="button"
                  className="home-rev-banner-cta"
                  onClick={() => setEditorTab('platforms')}
                  title="Edit banner CTA button"
                >
                  {activePlatform.ctaLabel || 'Leave a Review'} <span aria-hidden="true">↗</span>
                </button>
                <div className="home-rev-banner-arrows">
                  <button
                    type="button"
                    className="home-rev-carousel-btn"
                    aria-label="Scroll reviews left"
                    onClick={() => scrollPlatformCarousel(-1)}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="home-rev-carousel-btn"
                    aria-label="Scroll reviews right"
                    onClick={() => scrollPlatformCarousel(1)}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Platform Cards Strip Toolbar */}
            <div className="home-rev-strip-meta">
              <span className="home-rev-strip-hint">
                Showing {activePlatformReviews.length} {activePlatform.label} review
                {activePlatformReviews.length === 1 ? '' : 's'} (3 visible per frame on desktop)
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => addPlatformReview(activePlatform.key)}
              >
                <Plus size={12} /> Add {activePlatform.label} Review
              </button>
            </div>

            {/* Platform Review Cards Carousel */}
            {activePlatformReviews.length === 0 ? (
              <div className="home-rev-empty-strip">
                No {activePlatform.label} reviews yet. Click &ldquo;Add {activePlatform.label}{' '}
                Review&rdquo; to create one.
              </div>
            ) : (
              <div ref={platformViewportRef} className="home-rev-cards-viewport">
                <div className="home-rev-cards-track">
                  {activePlatformReviews.map((card, idx) => {
                    const isSelected = safePlatIdx === idx;
                    const expandKey = `${activePlatform.key}-${card.id}-${idx}`;
                    const isExpanded = Boolean(expandedCards[expandKey]);
                    const starCount = Math.min(5, Math.max(1, card.rating || 5));
                    return (
                      <article
                        key={expandKey}
                        role="button"
                        tabIndex={0}
                        className={`home-rev-card${isSelected ? ' is-selected' : ''}${isExpanded ? ' is-expanded' : ''}`}
                        onClick={() => {
                          setSelectedPlatformCardIdx(idx);
                          setEditorTab('inspector');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedPlatformCardIdx(idx);
                            setEditorTab('inspector');
                          }
                        }}
                        title={`Click to edit ${card.authorName}'s review`}
                      >
                        <div className="home-rev-card-top">
                          <div
                            className="home-rev-stars"
                            aria-label={`${starCount} out of 5 stars`}
                          >
                            {Array.from({ length: 5 }, (_, sIdx) => (
                              <Star
                                key={sIdx}
                                size={15}
                                fill={sIdx < starCount ? '#E7AD13' : '#E2E8F0'}
                                stroke="none"
                              />
                            ))}
                          </div>
                          <div className="home-rev-card-top-right">
                            {isSelected && <span className="home-rev-editing-pill">Editing</span>}
                            {activePlatform.cardLogoUrl && (
                              <img
                                src={resolvePreviewUrl(activePlatform.cardLogoUrl)}
                                alt={activePlatform.label}
                                className={`home-rev-platform-logo home-rev-logo-${activePlatform.key}`}
                              />
                            )}
                          </div>
                        </div>

                        <h4 className="home-rev-card-title">
                          {card.title || 'Untitled Review'}
                        </h4>
                        <p className="home-rev-card-text">
                          {card.text || 'Add review content in the inspector below…'}
                        </p>
                        {card.text.length > 150 && (
                          <button
                            type="button"
                            className="home-rev-read-more"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedCards((prev) => ({
                                ...prev,
                                [expandKey]: !prev[expandKey],
                              }));
                            }}
                          >
                            {isExpanded ? 'Read less' : 'Read more'}
                          </button>
                        )}

                        <div className="home-rev-card-footer">
                          <div className="home-rev-reviewer-left">
                            <span className="home-rev-avatar">
                              {card.authorInitials || computeInitials(card.authorName)}
                            </span>
                            <div className="home-rev-reviewer-meta">
                              <strong>{card.authorName || 'Trekker'}</strong>
                              <span>{card.metaText || activePlatform.label}</span>
                            </div>
                          </div>
                          {card.verifiedLabel && (
                            <span className="home-rev-verified-pill">{card.verifiedLabel}</span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB PANEL 2: CUSTOMER REVIEWS TICKER */}
        {previewTab === 'customer' && (
          <div className="home-rev-panel-body">
            <div className="home-rev-strip-meta">
              <span className="home-rev-strip-hint">
                Auto-scrolls Right → Left continuously on homepage · {data.customerReviews.length}{' '}
                colored quote cards
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={addCustomerReview}
              >
                <Plus size={12} /> Add Customer Card
              </button>
            </div>

            {data.customerReviews.length === 0 ? (
              <div className="home-rev-empty-strip">
                No customer review cards yet. Click &ldquo;Add Customer Card&rdquo; to create one.
              </div>
            ) : (
              <div className="home-rev-cards-viewport">
                <div className="home-rev-customer-track">
                  {data.customerReviews.map((card, idx) => {
                    const isSelected = safeCustIdx === idx;
                    const avatarSrc = resolvePreviewUrl(card.avatarUrl);
                    return (
                      <div
                        key={`${card.id}-${idx}`}
                        role="button"
                        tabIndex={0}
                        className={`home-rev-customer-card home-rev-customer-card--${card.theme}${isSelected ? ' is-selected' : ''}`}
                        onClick={() => {
                          setSelectedCustomerIdx(idx);
                          setEditorTab('inspector');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedCustomerIdx(idx);
                            setEditorTab('inspector');
                          }
                        }}
                        title={`Click to edit ${card.authorName}'s card`}
                      >
                        <div className="home-rev-customer-head">
                          <span className="home-rev-badge-green">
                            <Star size={12} fill="#FFFFFF" stroke="none" />
                            <span>{card.rating || '5.0'}</span>
                          </span>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            {isSelected && <span className="home-rev-editing-pill">Editing</span>}
                            <span className="home-rev-customer-date">{card.dateLabel}</span>
                          </div>
                        </div>

                        <div className="home-rev-customer-body">
                          <h4>{card.title || 'Untitled Story'}</h4>
                          <p>{card.text || 'Add traveler quote…'}</p>
                        </div>

                        <div className="home-rev-customer-footer">
                          {avatarSrc ? (
                            <img
                              src={avatarSrc}
                              alt={card.authorName}
                              className="home-rev-customer-avatar"
                            />
                          ) : (
                            <span className="home-rev-customer-avatar home-rev-customer-avatar--fallback">
                              {computeInitials(card.authorName)}
                            </span>
                          )}
                          <div className="home-rev-customer-author">
                            <div className="home-rev-customer-name">
                              <span>{card.authorName || 'Trekker'}</span>
                              {card.verified && <Check size={14} color="#10b981" strokeWidth={3} />}
                            </div>
                            <div className="home-rev-customer-role">
                              {card.authorRole || 'Trekker'}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB PANEL 3: VIDEO REVIEWS TICKER */}
        {previewTab === 'video' && (
          <div className="home-rev-panel-body">
            <div className="home-rev-strip-meta">
              <span className="home-rev-strip-hint">
                Auto-scrolls Right → Left continuously on homepage · {data.videoReviews.length}{' '}
                portrait video cards
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addVideoReview}>
                <Plus size={12} /> Add Video Card
              </button>
            </div>

            {data.videoReviews.length === 0 ? (
              <div className="home-rev-empty-strip">
                No video review cards yet. Click &ldquo;Add Video Card&rdquo; to create one.
              </div>
            ) : (
              <div className="home-rev-cards-viewport">
                <div className="home-rev-video-track">
                  {data.videoReviews.map((card, idx) => {
                    const isSelected = safeVidIdx === idx;
                    const thumbSrc = resolvePreviewUrl(card.thumbnailUrl);
                    const avatarSrc = resolvePreviewUrl(card.avatarUrl);
                    return (
                      <div
                        key={`${card.id}-${idx}`}
                        role="button"
                        tabIndex={0}
                        className={`home-rev-video-card${isSelected ? ' is-selected' : ''}`}
                        style={
                          thumbSrc
                            ? { backgroundImage: `url('${thumbSrc.replace(/'/g, '%27')}')` }
                            : undefined
                        }
                        onClick={() => {
                          setSelectedVideoIdx(idx);
                          setEditorTab('inspector');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedVideoIdx(idx);
                            setEditorTab('inspector');
                          }
                        }}
                        title={`Click to edit ${card.trekkerName}'s video review`}
                      >
                        <div className="home-rev-video-overlay">
                          <div className="home-rev-video-badges">
                            <span className="home-rev-badge-green">
                              <Star size={12} fill="#10b981" stroke="none" />
                              <span>{card.rating || '5.0'}</span>
                            </span>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                              {isSelected && <span className="home-rev-editing-pill">Editing</span>}
                              {card.dateLabel && (
                                <span className="home-rev-video-date">{card.dateLabel}</span>
                              )}
                            </div>
                          </div>

                          <div className="home-rev-play-circle" aria-hidden="true">
                            <Play size={20} fill="#0C2B4E" stroke="#0C2B4E" />
                          </div>

                          <div className="home-rev-video-footer">
                            {avatarSrc ? (
                              <img
                                src={avatarSrc}
                                alt={card.trekkerName}
                                className="home-rev-video-avatar"
                              />
                            ) : (
                              <span className="home-rev-video-avatar home-rev-video-avatar--fallback">
                                {computeInitials(card.trekkerName)}
                              </span>
                            )}
                            <div className="home-rev-video-info">
                              <div className="home-rev-video-name">
                                <span>{card.trekkerName || 'Trekker'}</span>
                                {card.verified && (
                                  <Check size={14} color="#10b981" strokeWidth={3} />
                                )}
                              </div>
                              <div className="home-rev-video-sub">
                                {card.trekSubtitle || 'Himalayan Trekker'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom CTA Button Mirror */}
        {data.bottomCtaLabel.trim() && (
          <div className="home-rev-bottom-cta-wrap">
            <button
              type="button"
              className={`home-rev-all-cta${editorTab === 'header' ? ' is-selected' : ''}`}
              onClick={() => setEditorTab('header')}
              title="Click to edit bottom CTA button"
            >
              <span>{data.bottomCtaLabel}</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        )}
      </div>

      {/* Workspace Editor Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Reviews editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={editorTab === 'inspector'}
          className={`home-hero-tab${editorTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setEditorTab('inspector')}
        >
          <Star size={14} />
          <span>1. Selected Card ({activeSelectionSummary})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={editorTab === 'list'}
          className={`home-hero-tab${editorTab === 'list' ? ' active' : ''}`}
          onClick={() => setEditorTab('list')}
        >
          <Layers size={14} />
          <span>2. {activeListLabel}</span>
          <span className="home-hero-tab-count">{activeListCount}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={editorTab === 'platforms'}
          className={`home-hero-tab${editorTab === 'platforms' ? ' active' : ''}`}
          onClick={() => setEditorTab('platforms')}
        >
          <SlidersHorizontal size={14} />
          <span>3. Platform Banners &amp; Tabs</span>
          <span className="home-hero-tab-count">{data.platforms.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={editorTab === 'header'}
          className={`home-hero-tab${editorTab === 'header' ? ' active' : ''}`}
          onClick={() => setEditorTab('header')}
        >
          <Type size={14} />
          <span>4. Header &amp; Bottom CTA</span>
        </button>
      </div>

      {/* =====================================================================
          EDITOR TAB 1: CONTEXT-AWARE CARD INSPECTOR
         ===================================================================== */}
      {editorTab === 'inspector' && (
        <div className="home-hero-panel">
          {/* PLATFORM CARD INSPECTOR */}
          {previewTab === 'platform' && (
            <>
              {!selectedPlatformCard || safePlatIdx < 0 || !activePlatform ? (
                <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
                  No {activePlatform?.label || 'platform'} review selected. Click &ldquo;Add{' '}
                  {activePlatform?.label} Review&rdquo; above to create one.
                </div>
              ) : (
                <>
                  <div className="home-hero-panel-head">
                    <div>
                      <h3 className="home-hero-panel-title">
                        Editing {activePlatform.label} Review #{safePlatIdx + 1}:{' '}
                        {selectedPlatformCard.authorName || 'Untitled'}
                      </h3>
                      <p className="home-hero-panel-sub">
                        Updates the live <code>.nht-review-card</code> carousel card above.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safePlatIdx === 0}
                        onClick={() => movePlatformReview(activePlatform.key, safePlatIdx, -1)}
                        title="Move card left"
                      >
                        <ArrowLeft size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safePlatIdx === activePlatformReviews.length - 1}
                        onClick={() => movePlatformReview(activePlatform.key, safePlatIdx, 1)}
                        title="Move card right"
                      >
                        <ArrowRight size={13} />
                      </button>
                      <select
                        aria-label="Move review to another platform"
                        value={activePlatform.key}
                        onChange={(e) =>
                          movePlatformReviewToAnotherPlatform(
                            activePlatform.key,
                            safePlatIdx,
                            e.target.value as HomePlatformKey
                          )
                        }
                        style={{
                          padding: '5px 8px',
                          borderRadius: 8,
                          border: '1px solid var(--nht-border)',
                          fontSize: '0.8rem',
                          background: '#ffffff',
                        }}
                      >
                        {data.platforms.map((p) => (
                          <option key={p.key} value={p.key}>
                            {p.key === activePlatform.key
                              ? `Platform: ${p.label}`
                              : `Move → ${p.label}`}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => duplicatePlatformReview(activePlatform.key, safePlatIdx)}
                      >
                        <Copy size={13} /> Duplicate
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removePlatformReview(activePlatform.key, safePlatIdx)}
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>

                  <div className="home-hero-subcard">
                    <div className="home-hero-subcard-head">
                      <strong>Review Headline, Rating &amp; Story</strong>
                    </div>
                    <div className="cms-form-grid">
                      <div className="form-field">
                        <label>Review Title</label>
                        <input
                          value={selectedPlatformCard.title}
                          onChange={(e) =>
                            updatePlatformReview(activePlatform.key, safePlatIdx, {
                              title: e.target.value,
                            })
                          }
                          placeholder="Unmatched Himalayan support"
                        />
                      </div>
                      <div className="form-field">
                        <label>Star Rating (1–5)</label>
                        <select
                          value={selectedPlatformCard.rating}
                          onChange={(e) =>
                            updatePlatformReview(activePlatform.key, safePlatIdx, {
                              rating: Number(e.target.value) || 5,
                            })
                          }
                        >
                          <option value={5}>★★★★★ 5 Stars</option>
                          <option value={4}>★★★★☆ 4 Stars</option>
                          <option value={3}>★★★☆☆ 3 Stars</option>
                          <option value={2}>★★☆☆☆ 2 Stars</option>
                          <option value={1}>★☆☆☆☆ 1 Star</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>
                        Review Quote (Clamps at 4 lines with &ldquo;Read more&rdquo; toggle)
                      </label>
                      <RichTextarea
                        rows={4}
                        value={selectedPlatformCard.text}
                        onChange={(e) =>
                          updatePlatformReview(activePlatform.key, safePlatIdx, {
                            text: e.target.value,
                          })
                        }
                        placeholder="Write the verified trekker review..."
                      />
                    </div>
                  </div>

                  <div className="home-hero-subcard">
                    <div className="home-hero-subcard-head">
                      <strong>Reviewer Footer Metadata</strong>
                    </div>
                    <div className="cms-form-grid">
                      <div className="form-field">
                        <label>Reviewer Name</label>
                        <input
                          value={selectedPlatformCard.authorName}
                          onChange={(e) => {
                            const nextName = e.target.value;
                            const prevAuto = computeInitials(selectedPlatformCard.authorName);
                            const shouldAutoInitials =
                              !selectedPlatformCard.authorInitials ||
                              selectedPlatformCard.authorInitials === prevAuto;
                            updatePlatformReview(activePlatform.key, safePlatIdx, {
                              authorName: nextName,
                              ...(shouldAutoInitials
                                ? { authorInitials: computeInitials(nextName) }
                                : {}),
                            });
                          }}
                          placeholder="Marcus Chen"
                        />
                      </div>
                      <div className="form-field">
                        <label>Avatar Initials (2 letters)</label>
                        <input
                          maxLength={3}
                          value={selectedPlatformCard.authorInitials}
                          onChange={(e) =>
                            updatePlatformReview(activePlatform.key, safePlatIdx, {
                              authorInitials: e.target.value.toUpperCase(),
                            })
                          }
                          placeholder="MC"
                        />
                      </div>
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label>Source &amp; Date / Country Line</label>
                        <input
                          value={selectedPlatformCard.metaText}
                          onChange={(e) =>
                            updatePlatformReview(activePlatform.key, safePlatIdx, {
                              metaText: e.target.value,
                            })
                          }
                          placeholder="Google • 2 weeks ago"
                        />
                      </div>
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label>Right Verified Pill Label</label>
                        <input
                          value={selectedPlatformCard.verifiedLabel}
                          onChange={(e) =>
                            updatePlatformReview(activePlatform.key, safePlatIdx, {
                              verifiedLabel: e.target.value,
                            })
                          }
                          placeholder="Verified trekker"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* CUSTOMER CARD INSPECTOR */}
          {previewTab === 'customer' && (
            <>
              {!selectedCustomerCard || safeCustIdx < 0 ? (
                <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
                  No customer review card selected. Click &ldquo;Add Customer Card&rdquo; above.
                </div>
              ) : (
                <>
                  <div className="home-hero-panel-head">
                    <div>
                      <h3 className="home-hero-panel-title">
                        Editing Customer Card #{safeCustIdx + 1}:{' '}
                        {selectedCustomerCard.authorName || 'Untitled'}
                      </h3>
                      <p className="home-hero-panel-sub">
                        Updates the colored gradient <code>.customer-card</code> in the
                        auto-scrolling Customer Reviews ticker.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeCustIdx === 0}
                        onClick={() => moveCustomerReview(safeCustIdx, -1)}
                        title="Move card left"
                      >
                        <ArrowLeft size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeCustIdx === data.customerReviews.length - 1}
                        onClick={() => moveCustomerReview(safeCustIdx, 1)}
                        title="Move card right"
                      >
                        <ArrowRight size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => duplicateCustomerReview(safeCustIdx)}
                      >
                        <Copy size={13} /> Duplicate
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeCustomerReview(safeCustIdx)}
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>

                  <div className="home-hero-subcard">
                    <div className="home-hero-subcard-head">
                      <strong>Card Theme, Score &amp; Story</strong>
                    </div>

                    <div className="form-field">
                      <label>Card Background Gradient Theme</label>
                      <div className="home-rev-theme-swatches">
                        {CUSTOMER_CARD_THEME_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            className={`home-rev-theme-chip${selectedCustomerCard.theme === opt.value ? ' active' : ''}`}
                            onClick={() =>
                              updateCustomerReview(safeCustIdx, {
                                theme: opt.value as CustomerCardTheme,
                              })
                            }
                          >
                            <span
                              className="home-rev-theme-dot"
                              style={{ background: opt.swatch }}
                            />
                            <span>{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="cms-form-grid">
                      <div className="form-field">
                        <label>Score Badge (e.g. 5.0 or 4.8)</label>
                        <input
                          value={selectedCustomerCard.rating}
                          onChange={(e) =>
                            updateCustomerReview(safeCustIdx, { rating: e.target.value })
                          }
                          placeholder="5.0"
                        />
                      </div>
                      <div className="form-field">
                        <label>Date Label</label>
                        <input
                          value={selectedCustomerCard.dateLabel}
                          onChange={(e) =>
                            updateCustomerReview(safeCustIdx, { dateLabel: e.target.value })
                          }
                          placeholder="4 September"
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label>Card Headline</label>
                      <input
                        value={selectedCustomerCard.title}
                        onChange={(e) =>
                          updateCustomerReview(safeCustIdx, { title: e.target.value })
                        }
                        placeholder="Delivers on all promises!"
                      />
                    </div>

                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>Customer Quote</label>
                      <RichTextarea
                        rows={3}
                        value={selectedCustomerCard.text}
                        onChange={(e) =>
                          updateCustomerReview(safeCustIdx, { text: e.target.value })
                        }
                        placeholder="The guidance and logistics provided by Namaste Hiking Trek were flawless..."
                      />
                    </div>
                  </div>

                  <div className="home-hero-subcard">
                    <div className="home-hero-subcard-head">
                      <strong>Customer Profile Footer</strong>
                    </div>
                    <div className="form-field">
                      <label>Customer Avatar Photo</label>
                      <div className="nht-img-field-row">
                        {selectedCustomerCard.avatarUrl && (
                          <img
                            src={resolvePreviewUrl(selectedCustomerCard.avatarUrl)}
                            alt={selectedCustomerCard.authorName}
                            className="home-hero-avatar-thumb"
                          />
                        )}
                        <input
                          style={{ flex: '1 1 220px' }}
                          value={selectedCustomerCard.avatarUrl}
                          onChange={(e) =>
                            updateCustomerReview(safeCustIdx, { avatarUrl: e.target.value })
                          }
                          placeholder="https://... or images/..."
                        />
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            setMediaTarget({ kind: 'customerAvatar', idx: safeCustIdx })
                          }
                        >
                          <ImagePlus size={14} /> Choose Photo
                        </button>
                      </div>
                    </div>
                    <div className="cms-form-grid">
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label>Author Name</label>
                        <input
                          value={selectedCustomerCard.authorName}
                          onChange={(e) =>
                            updateCustomerReview(safeCustIdx, { authorName: e.target.value })
                          }
                          placeholder="Jack"
                        />
                      </div>
                      <div className="form-field" style={{ marginBottom: 0 }}>
                        <label>Profession / Country Subtitle</label>
                        <input
                          value={selectedCustomerCard.authorRole}
                          onChange={(e) =>
                            updateCustomerReview(safeCustIdx, { authorRole: e.target.value })
                          }
                          placeholder="Illustrator (USA)"
                        />
                      </div>
                    </div>
                    <label className="home-hero-toggle-label" style={{ marginTop: 12 }}>
                      <input
                        type="checkbox"
                        checked={selectedCustomerCard.verified}
                        onChange={(e) =>
                          updateCustomerReview(safeCustIdx, { verified: e.target.checked })
                        }
                      />
                      <span>Show emerald verified checkmark next to reviewer name</span>
                    </label>
                  </div>
                </>
              )}
            </>
          )}

          {/* VIDEO CARD INSPECTOR */}
          {previewTab === 'video' && (
            <>
              {!selectedVideoCard || safeVidIdx < 0 ? (
                <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
                  No video review card selected. Click &ldquo;Add Video Card&rdquo; above.
                </div>
              ) : (
                <>
                  <div className="home-hero-panel-head">
                    <div>
                      <h3 className="home-hero-panel-title">
                        Editing Video Card #{safeVidIdx + 1}:{' '}
                        {selectedVideoCard.trekkerName || 'Untitled'}
                      </h3>
                      <p className="home-hero-panel-sub">
                        Updates the portrait <code>.video-card</code> inside the Video Reviews
                        ticker.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeVidIdx === 0}
                        onClick={() => moveVideoReview(safeVidIdx, -1)}
                        title="Move card left"
                      >
                        <ArrowLeft size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safeVidIdx === data.videoReviews.length - 1}
                        onClick={() => moveVideoReview(safeVidIdx, 1)}
                        title="Move card right"
                      >
                        <ArrowRight size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => duplicateVideoReview(safeVidIdx)}
                      >
                        <Copy size={13} /> Duplicate
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeVideoReview(safeVidIdx)}
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>

                  <div className="home-hero-subcard">
                    <div className="home-hero-subcard-head">
                      <strong>Portrait Video Thumbnail &amp; Media</strong>
                    </div>

                    <div className="form-field">
                      <label>Background Poster / Thumbnail Image</label>
                      <div className="nht-img-field-row">
                        {selectedVideoCard.thumbnailUrl && (
                          <img
                            src={resolvePreviewUrl(selectedVideoCard.thumbnailUrl)}
                            alt={selectedVideoCard.trekkerName}
                            className="nht-img-preview"
                          />
                        )}
                        <input
                          style={{ flex: '1 1 220px' }}
                          value={selectedVideoCard.thumbnailUrl}
                          onChange={(e) =>
                            updateVideoReview(safeVidIdx, { thumbnailUrl: e.target.value })
                          }
                          placeholder="images/video-thumb-angelina.png"
                        />
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setMediaTarget({ kind: 'videoThumb', idx: safeVidIdx })}
                        >
                          <ImagePlus size={14} /> Choose Poster
                        </button>
                      </div>
                    </div>

                    <div className="form-field">
                      <label>Trekker Avatar Photo</label>
                      <div className="nht-img-field-row">
                        {selectedVideoCard.avatarUrl && (
                          <img
                            src={resolvePreviewUrl(selectedVideoCard.avatarUrl)}
                            alt={selectedVideoCard.trekkerName}
                            className="home-hero-avatar-thumb"
                          />
                        )}
                        <input
                          style={{ flex: '1 1 220px' }}
                          value={selectedVideoCard.avatarUrl}
                          onChange={(e) =>
                            updateVideoReview(safeVidIdx, { avatarUrl: e.target.value })
                          }
                          placeholder="https://... or images/..."
                        />
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setMediaTarget({ kind: 'videoAvatar', idx: safeVidIdx })}
                        >
                          <ImagePlus size={14} /> Choose Avatar
                        </button>
                      </div>
                    </div>

                    <div className="cms-form-grid">
                      <div className="form-field">
                        <label>Trekker Name</label>
                        <input
                          value={selectedVideoCard.trekkerName}
                          onChange={(e) =>
                            updateVideoReview(safeVidIdx, { trekkerName: e.target.value })
                          }
                          placeholder="Angelina"
                        />
                      </div>
                      <div className="form-field">
                        <label>Trek / Group Subtitle</label>
                        <input
                          value={selectedVideoCard.trekSubtitle}
                          onChange={(e) =>
                            updateVideoReview(safeVidIdx, { trekSubtitle: e.target.value })
                          }
                          placeholder="Everest Base Camp Trekker"
                        />
                      </div>
                      <div className="form-field">
                        <label>Rating Pill</label>
                        <input
                          value={selectedVideoCard.rating}
                          onChange={(e) =>
                            updateVideoReview(safeVidIdx, { rating: e.target.value })
                          }
                          placeholder="5.0"
                        />
                      </div>
                      <div className="form-field">
                        <label>Date Pill</label>
                        <input
                          value={selectedVideoCard.dateLabel}
                          onChange={(e) =>
                            updateVideoReview(safeVidIdx, { dateLabel: e.target.value })
                          }
                          placeholder="14 March"
                        />
                      </div>
                      <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                        <label>Video MP4 or YouTube URL (Optional — opens inquiry modal if blank)</label>
                        <input
                          value={selectedVideoCard.videoUrl}
                          onChange={(e) =>
                            updateVideoReview(safeVidIdx, { videoUrl: e.target.value })
                          }
                          placeholder="https://youtu.be/... or video/testimonial.mp4"
                        />
                      </div>
                    </div>

                    <label className="home-hero-toggle-label" style={{ marginTop: 12 }}>
                      <input
                        type="checkbox"
                        checked={selectedVideoCard.verified}
                        onChange={(e) =>
                          updateVideoReview(safeVidIdx, { verified: e.target.checked })
                        }
                      />
                      <span>Show emerald verified checkmark next to trekker name</span>
                    </label>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* =====================================================================
          EDITOR TAB 2: SORTABLE LIST FOR ACTIVE TAB / PLATFORM
         ===================================================================== */}
      {editorTab === 'list' && (
        <div className="home-hero-panel">
          {previewTab === 'platform' && activePlatform && (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    {activePlatform.label} Review Cards ({activePlatformReviews.length})
                  </h3>
                  <p className="home-hero-panel-sub">
                    Reorder, duplicate, or delete {activePlatform.label} cards. Switch platform
                    sub-tabs in the preview canvas above to manage Tripadvisor or Trustpilot.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => addPlatformReview(activePlatform.key)}
                >
                  <Plus size={14} /> Add {activePlatform.label} Review
                </button>
              </div>

              <div className="home-regions-manage-list">
                {activePlatformReviews.map((card, idx) => (
                  <div key={`${card.id}-${idx}`} className="home-regions-manage-row">
                    <span className="home-rev-list-initials">
                      {card.authorInitials || computeInitials(card.authorName)}
                    </span>
                    <div className="home-regions-manage-info">
                      <div className="home-regions-manage-title">
                        <span>{card.title || 'Untitled Review'}</span>
                        <span className="home-rev-list-stars">
                          {'★'.repeat(Math.min(5, Math.max(1, card.rating || 5)))}
                        </span>
                      </div>
                      <div className="home-regions-manage-sub">
                        {card.authorName} · {card.metaText} · {card.text.slice(0, 72)}
                        {card.text.length > 72 ? '…' : ''}
                      </div>
                    </div>
                    <div className="home-regions-manage-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setSelectedPlatformCardIdx(idx);
                          setEditorTab('inspector');
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === 0}
                        title="Move up"
                        onClick={() => movePlatformReview(activePlatform.key, idx, -1)}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === activePlatformReviews.length - 1}
                        title="Move down"
                        onClick={() => movePlatformReview(activePlatform.key, idx, 1)}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Duplicate"
                        onClick={() => duplicatePlatformReview(activePlatform.key, idx)}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Delete"
                        onClick={() => removePlatformReview(activePlatform.key, idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {previewTab === 'customer' && (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Customer Reviews Ticker Cards ({data.customerReviews.length})
                  </h3>
                  <p className="home-hero-panel-sub">
                    Displayed in the auto-scrolling Customer Reviews marquee (duplicated
                    automatically on the frontend for seamless looping).
                  </p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={addCustomerReview}>
                  <Plus size={14} /> Add Customer Card
                </button>
              </div>

              <div className="home-regions-manage-list">
                {data.customerReviews.map((card, idx) => (
                  <div key={`${card.id}-${idx}`} className="home-regions-manage-row">
                    {card.avatarUrl ? (
                      <img
                        src={resolvePreviewUrl(card.avatarUrl)}
                        alt={card.authorName}
                        className="home-hero-avatar-thumb"
                      />
                    ) : (
                      <span className="home-rev-list-initials">
                        {computeInitials(card.authorName)}
                      </span>
                    )}
                    <div className="home-regions-manage-info">
                      <div className="home-regions-manage-title">
                        <span>{card.title || 'Untitled Story'}</span>
                        <span className="home-regions-mini-badge">★ {card.rating}</span>
                        <span className="home-rev-theme-pill">{card.theme}</span>
                      </div>
                      <div className="home-regions-manage-sub">
                        {card.authorName} ({card.authorRole}) · {card.dateLabel}
                      </div>
                    </div>
                    <div className="home-regions-manage-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setSelectedCustomerIdx(idx);
                          setEditorTab('inspector');
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === 0}
                        title="Move up"
                        onClick={() => moveCustomerReview(idx, -1)}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === data.customerReviews.length - 1}
                        title="Move down"
                        onClick={() => moveCustomerReview(idx, 1)}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Duplicate"
                        onClick={() => duplicateCustomerReview(idx)}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Delete"
                        onClick={() => removeCustomerReview(idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {previewTab === 'video' && (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Video Reviews Ticker Cards ({data.videoReviews.length})
                  </h3>
                  <p className="home-hero-panel-sub">
                    Portrait video cards shown in the auto-scrolling Video Reviews tab.
                  </p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={addVideoReview}>
                  <Plus size={14} /> Add Video Card
                </button>
              </div>

              <div className="home-regions-manage-list">
                {data.videoReviews.map((card, idx) => (
                  <div key={`${card.id}-${idx}`} className="home-regions-manage-row">
                    {card.thumbnailUrl ? (
                      <img
                        src={resolvePreviewUrl(card.thumbnailUrl)}
                        alt={card.trekkerName}
                        className="home-regions-manage-thumb"
                      />
                    ) : (
                      <span className="home-regions-manage-thumb home-regions-manage-thumb--empty">
                        VID
                      </span>
                    )}
                    <div className="home-regions-manage-info">
                      <div className="home-regions-manage-title">
                        <span>{card.trekkerName || 'Trekker'}</span>
                        <span className="home-regions-mini-badge">★ {card.rating}</span>
                      </div>
                      <div className="home-regions-manage-sub">
                        {card.trekSubtitle} · {card.dateLabel}
                        {card.videoUrl ? ` · ${card.videoUrl}` : ' · Opens inquiry modal'}
                      </div>
                    </div>
                    <div className="home-regions-manage-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setSelectedVideoIdx(idx);
                          setEditorTab('inspector');
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === 0}
                        title="Move up"
                        onClick={() => moveVideoReview(idx, -1)}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === data.videoReviews.length - 1}
                        title="Move down"
                        onClick={() => moveVideoReview(idx, 1)}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Duplicate"
                        onClick={() => duplicateVideoReview(idx)}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Delete"
                        onClick={() => removeVideoReview(idx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* =====================================================================
          EDITOR TAB 3: PLATFORM BANNERS & SEGMENTED TAB LABELS
         ===================================================================== */}
      {editorTab === 'platforms' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Platform Summary Banners &amp; Tab Bar</h3>
              <p className="home-hero-panel-sub">
                Customize each platform&apos;s rating banner (Google, Tripadvisor, Trustpilot) and
                the 3-pill segmented tab labels.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>3-Segmented Pill Tab Labels &amp; Default Active Tab</strong>
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label>Tab 1 Label (Platform)</label>
                <input
                  value={data.platformTabLabel}
                  onChange={(e) => commit({ ...data, platformTabLabel: e.target.value })}
                  placeholder="Platform Reviews"
                />
              </div>
              <div className="form-field">
                <label>Tab 2 Label (Customer)</label>
                <input
                  value={data.customerTabLabel}
                  onChange={(e) => commit({ ...data, customerTabLabel: e.target.value })}
                  placeholder="Customer Reviews"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Tab 3 Label (Video)</label>
                <input
                  value={data.videoTabLabel}
                  onChange={(e) => commit({ ...data, videoTabLabel: e.target.value })}
                  placeholder="Video Reviews"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Default Active Tab on Page Load</label>
                <select
                  value={data.defaultTab}
                  onChange={(e) =>
                    commit({ ...data, defaultTab: e.target.value as HomeReviewTabKey })
                  }
                >
                  <option value="platform">Platform Reviews (Default)</option>
                  <option value="customer">Customer Reviews</option>
                  <option value="video">Video Reviews</option>
                </select>
              </div>
            </div>
          </div>

          {data.platforms.map((plat) => (
            <div key={plat.key} className="home-hero-subcard">
              <div className="home-hero-subcard-head">
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  {plat.iconUrl && (
                    <img
                      src={resolvePreviewUrl(plat.iconUrl)}
                      alt=""
                      width={18}
                      height={18}
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {plat.label} Banner ({plat.reviews.length} reviews)
                  </span>
                </strong>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setPreviewTab('platform');
                    setSelectedPlatformKey(plat.key);
                  }}
                >
                  Preview {plat.label}
                </button>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Sub-Tab Display Label</label>
                  <input
                    value={plat.label}
                    onChange={(e) => updatePlatformConfig(plat.key, { label: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Banner Heading</label>
                  <input
                    value={plat.bannerTitle}
                    onChange={(e) =>
                      updatePlatformConfig(plat.key, { bannerTitle: e.target.value })
                    }
                    placeholder={`${plat.label} reviews`}
                  />
                </div>
                <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Banner Summary Subtitle</label>
                  <input
                    value={plat.bannerSubtitle}
                    onChange={(e) =>
                      updatePlatformConfig(plat.key, { bannerSubtitle: e.target.value })
                    }
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Banner CTA Button Label</label>
                  <input
                    value={plat.ctaLabel}
                    onChange={(e) => updatePlatformConfig(plat.key, { ctaLabel: e.target.value })}
                    placeholder="Leave a Review"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Banner CTA Link (when not opening inquiry modal)</label>
                  <input
                    value={plat.ctaUrl}
                    onChange={(e) => updatePlatformConfig(plat.key, { ctaUrl: e.target.value })}
                    placeholder="reviews"
                  />
                </div>
              </div>

              <label className="home-hero-toggle-label" style={{ marginTop: 10 }}>
                <input
                  type="checkbox"
                  checked={plat.ctaOpensInquiryModal}
                  onChange={(e) =>
                    updatePlatformConfig(plat.key, { ctaOpensInquiryModal: e.target.checked })
                  }
                />
                <span>
                  &ldquo;Leave a Review&rdquo; button triggers inquiry/review modal (
                  <code>.open-inquiry-btn</code>)
                </span>
              </label>
            </div>
          ))}
        </div>
      )}

      {/* =====================================================================
          EDITOR TAB 4: SECTION HEADER & BOTTOM CTA
         ===================================================================== */}
      {editorTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Section Header &amp; Bottom CTA Button</h3>
              <p className="home-hero-panel-sub">
                Controls the centered title, lead rating summary paragraph, and bottom emerald
                &ldquo;Explore all verified reviews&rdquo; pill button.
              </p>
            </div>
          </div>

          <div className="form-field">
            <label>Section Title (H2)</label>
            <input
              value={sectionHeading}
              onChange={(e) => commit(data, e.target.value)}
              placeholder={DEFAULT_HOME_REVIEWS_HEADING}
            />
          </div>

          <div className="form-field">
            <label>Section Description</label>
            <RichTextarea
              rows={2}
              value={sectionSubheading}
              onChange={(e) => commit(data, undefined, e.target.value)}
              placeholder={DEFAULT_HOME_REVIEWS_SUBHEADING}
            />
          </div>

          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom CTA Button Text</label>
              <input
                value={data.bottomCtaLabel}
                onChange={(e) => commit({ ...data, bottomCtaLabel: e.target.value })}
                placeholder="Explore all verified reviews"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom CTA Link URL / Slug</label>
              <input
                value={data.bottomCtaUrl}
                onChange={(e) => commit({ ...data, bottomCtaUrl: e.target.value })}
                placeholder="reviews"
              />
            </div>
          </div>
        </div>
      )}

      {mediaTarget && (
        <MediaPickerModal
          title={
            mediaTarget.kind === 'videoThumb'
              ? 'Choose Video Review Poster Image'
              : 'Choose Reviewer Avatar Photo'
          }
          onSelect={handleMediaPick}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </div>
  );
}
