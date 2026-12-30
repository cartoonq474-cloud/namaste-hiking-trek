import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Film,
  ImagePlus,
  Info,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Type,
  Users,
} from 'lucide-react';
import {
  composeFullHeadline,
  DEFAULT_HOME_HERO_DATA,
  DEFAULT_HOME_HERO_SUBHEADING,
  HomeHeroData,
  normalizeHomeHeroData,
  serializeHomeHeroContent,
} from '../lib/homeHeroPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'copy' | 'badge' | 'cta' | 'ticker' | 'media';

type MediaTarget =
  | { kind: 'poster' }
  | { kind: 'videoThumb' }
  | { kind: 'avatar'; index: number }
  | null;

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export interface HomeHeroSectionEditorProps {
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

export function HomeHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeHeroSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('copy');
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);

  const hero = useMemo(
    () => normalizeHomeHeroData(contentJson, heading),
    [contentJson, heading]
  );

  const leadParagraph =
    subheading !== null && subheading !== undefined
      ? subheading
      : DEFAULT_HOME_HERO_SUBHEADING;

  function commit(nextData: HomeHeroData, nextSubheading?: string) {
    const nextHeading = composeFullHeadline(nextData.pillHighlight, nextData.headlineRest);
    onChange({
      heading: nextHeading,
      ...(nextSubheading !== undefined ? { subheading: nextSubheading } : {}),
      contentJson: serializeHomeHeroContent(contentJson, nextData),
    });
  }

  function updateHero(patch: Partial<HomeHeroData>) {
    commit({ ...hero, ...patch });
  }

  function updateReviewBadge(patch: Partial<HomeHeroData['reviewBadge']>) {
    commit({ ...hero, reviewBadge: { ...hero.reviewBadge, ...patch } });
  }

  function updateVideoThumb(patch: Partial<HomeHeroData['videoThumb']>) {
    commit({ ...hero, videoThumb: { ...hero.videoThumb, ...patch } });
  }

  function updateProofBar(patch: Partial<HomeHeroData['proofBar']>) {
    commit({ ...hero, proofBar: { ...hero.proofBar, ...patch } });
  }

  function moveItem<T>(list: T[], idx: number, dir: -1 | 1): T[] {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return list;
    const copy = list.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    return copy;
  }

  function handleApplyDefaults() {
    commit(
      {
        ...DEFAULT_HOME_HERO_DATA,
        reviewBadge: { ...DEFAULT_HOME_HERO_DATA.reviewBadge },
        videoThumb: { ...DEFAULT_HOME_HERO_DATA.videoThumb },
        proofBar: {
          ...DEFAULT_HOME_HERO_DATA.proofBar,
          avatars: DEFAULT_HOME_HERO_DATA.proofBar.avatars.map((a) => ({ ...a })),
        },
        tickerItems: DEFAULT_HOME_HERO_DATA.tickerItems.map((t) => ({ ...t })),
        videoClips: {
          desktop: [...DEFAULT_HOME_HERO_DATA.videoClips.desktop],
          mobile: [...DEFAULT_HOME_HERO_DATA.videoClips.mobile],
        },
      },
      DEFAULT_HOME_HERO_SUBHEADING
    );
  }

  function handleMediaPick(item: PickableMedia) {
    if (!mediaTarget) return;
    if (mediaTarget.kind === 'poster') {
      updateHero({ imageUrl: item.secureUrl });
    } else if (mediaTarget.kind === 'videoThumb') {
      updateVideoThumb({ imageUrl: item.secureUrl });
    } else if (mediaTarget.kind === 'avatar') {
      const nextAvatars = hero.proofBar.avatars.slice();
      nextAvatars[mediaTarget.index] = {
        url: item.secureUrl,
        alt: item.altText || item.title || nextAvatars[mediaTarget.index]?.alt || 'Trekker',
      };
      updateProofBar({ avatars: nextAvatars });
    }
    setMediaTarget(null);
  }

  const posterPreviewUrl = resolvePreviewUrl(hero.imageUrl);
  const videoThumbPreviewUrl = resolvePreviewUrl(hero.videoThumb.imageUrl);
  const fullHeadlineLen = composeFullHeadline(hero.pillHighlight, hero.headlineRest).length;

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Hero Showcase Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the live hero on <code>index.html</code> — click any element inside the preview below to edit its content, media, trust proof bar, or scrolling ticker.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact homepage hero content from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
              title="Switch to the compact standard hero banner form"
            >
              Switch to Standard Hero
            </button>
          )}
        </div>
      </div>

      {/* Live Visual Hero Preview Canvas (matching .hero-container-light on index.html) */}
      <div
        className="home-hero-canvas"
        style={
          posterPreviewUrl
            ? {
                backgroundImage: `linear-gradient(180deg, rgba(7, 29, 54, 0.56) 0%, rgba(7, 29, 54, 0.42) 55%, rgba(7, 29, 54, 0.68) 100%), url("${posterPreviewUrl}")`,
              }
            : undefined
        }
      >
        <div className="home-hero-canvas-topbar">
          <span className="home-hero-canvas-tag">Live Homepage Hero Preview</span>
          <button
            type="button"
            className={`home-hero-canvas-media-pill${activeTab === 'media' ? ' active' : ''}`}
            onClick={() => setActiveTab('media')}
            title="Edit hero video clips & Frame 0 poster"
          >
            <Film size={12} />
            <span>
              {hero.videoClips.desktop.filter(Boolean).length} Desktop ·{' '}
              {hero.videoClips.mobile.filter(Boolean).length} Mobile Clips
            </span>
          </button>
        </div>

        <div className="home-hero-canvas-inner">
          {/* 1. Google Review Rating Glass Pill */}
          {hero.reviewBadge.visible ? (
            <div
              role="button"
              tabIndex={0}
              className={`home-hero-preview-zone home-hero-gr-badge${activeTab === 'badge' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('badge')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('badge');
                }
              }}
              title="Click to edit Google Review Rating Badge"
            >
              <div className="home-hero-gr-left">
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <div className="home-hero-gr-left-text">
                  <div className="home-hero-gr-mini-stars">
                    {Array.from({ length: hero.reviewBadge.starCount }).map((_, i) => (
                      <span key={i}>★</span>
                    ))}
                  </div>
                  <div className="home-hero-gr-brand">{hero.reviewBadge.platformLabel || 'Reviews'}</div>
                </div>
              </div>
              <span className="home-hero-gr-divider" aria-hidden="true" />
              <div className="home-hero-gr-right">
                <div className="home-hero-gr-rating">
                  {hero.reviewBadge.ratingPrefix}{' '}
                  <strong>{hero.reviewBadge.ratingScore}</strong>{' '}
                  {hero.reviewBadge.ratingSuffix}
                </div>
                <div className="home-hero-gr-gold-stars">
                  {Array.from({ length: hero.reviewBadge.starCount }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="home-hero-hidden-pill"
              onClick={() => setActiveTab('badge')}
            >
              Google Review Badge hidden — click to enable
            </button>
          )}

          {/* 2. Main Headline + Emerald Pill + Extendable Subheading */}
          <div
            role="button"
            tabIndex={0}
            className={`home-hero-preview-zone home-hero-copy-zone${activeTab === 'copy' ? ' is-selected' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveTab('copy');
              }
            }}
            title="Click to edit Headline, Emerald Pill Highlight & Subheading"
          >
            <h2 className="home-hero-preview-title">
              {hero.pillHighlight.trim() && (
                <span className="home-hero-preview-pill">{hero.pillHighlight}</span>
              )}{' '}
              <span>{hero.headlineRest || 'Add your headline continuation…'}</span>
            </h2>

            <p className="home-hero-preview-sub">
              <span>{leadParagraph || 'Add your lead subheading paragraph…'}</span>
              {hero.extraSubheading.trim() && previewExpanded && (
                <span className="home-hero-preview-extra"> {hero.extraSubheading}</span>
              )}
              {hero.extraSubheading.trim() && (
                <button
                  type="button"
                  className="home-hero-preview-learnmore"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewExpanded((v) => !v);
                  }}
                >
                  {previewExpanded
                    ? `${hero.showLessLabel || 'Show less'} ←`
                    : `${hero.learnMoreLabel || 'Learn more'} →`}
                </button>
              )}
            </p>
          </div>

          {/* 3. Video Thumbnail Card & Proof CTA Pill Bar */}
          <div
            role="button"
            tabIndex={0}
            className={`home-hero-preview-zone home-hero-bottom-bar${activeTab === 'cta' ? ' is-selected' : ''}`}
            onClick={() => setActiveTab('cta')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveTab('cta');
              }
            }}
            title="Click to edit Video Preview Card & Proof CTA Pill"
          >
            {hero.videoThumb.visible && (
              <div
                className="home-hero-video-thumb"
                style={
                  videoThumbPreviewUrl
                    ? { backgroundImage: `url("${videoThumbPreviewUrl}")` }
                    : undefined
                }
              >
                <span className="home-hero-play-btn" aria-hidden="true">
                  <Play size={13} fill="currentColor" />
                </span>
              </div>
            )}

            {hero.proofBar.visible && (
              <div className="home-hero-proof-pill">
                {hero.proofBar.avatars.length > 0 && (
                  <div className="home-hero-avatar-stack">
                    {hero.proofBar.avatars.slice(0, 5).map((av, idx) => (
                      <img
                        key={`${av.url}-${idx}`}
                        src={resolvePreviewUrl(av.url)}
                        alt={av.alt || 'Trekker'}
                        width={30}
                        height={30}
                      />
                    ))}
                  </div>
                )}
                <span className="home-hero-proof-text">
                  {hero.proofBar.text || 'Trusted by 1,200+ Trekkers • 100% Success'}
                </span>
                <span className="home-hero-cta-btn">
                  {hero.ctaLabel || 'Book Your Trek'}
                </span>
              </div>
            )}
          </div>

          {/* 4. Horizontal Trust Features Ticker Strip */}
          <div
            role="button"
            tabIndex={0}
            className={`home-hero-preview-zone home-hero-ticker-preview${activeTab === 'ticker' ? ' is-selected' : ''}`}
            onClick={() => setActiveTab('ticker')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveTab('ticker');
              }
            }}
            title="Click to edit Scrolling Trust & Features Ticker"
          >
            {hero.tickerItems.length === 0 ? (
              <span className="home-hero-hidden-pill">No ticker badges yet — click to add</span>
            ) : (
              hero.tickerItems.map((item, idx) => (
                <div
                  key={idx}
                  className="home-hero-ticker-chip"
                  title={item.tooltip || undefined}
                >
                  <span className="home-hero-ticker-check" aria-hidden="true">
                    <Check size={11} strokeWidth={3} />
                  </span>
                  <span>{item.label || `Feature #${idx + 1}`}</span>
                  {item.tooltip && (
                    <Info size={12} className="home-hero-ticker-info" aria-hidden="true" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Zone Tab Selector */}
      <div className="home-hero-tabs" role="tablist" aria-label="Homepage hero zones">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'copy'}
          className={`home-hero-tab${activeTab === 'copy' ? ' active' : ''}`}
          onClick={() => setActiveTab('copy')}
        >
          <Type size={14} />
          <span>1. Headline &amp; Copy</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'badge'}
          className={`home-hero-tab${activeTab === 'badge' ? ' active' : ''}`}
          onClick={() => setActiveTab('badge')}
        >
          <Star size={14} />
          <span>2. Review Badge</span>
          <span className="home-hero-tab-count">{hero.reviewBadge.visible ? 'On' : 'Off'}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'cta'}
          className={`home-hero-tab${activeTab === 'cta' ? ' active' : ''}`}
          onClick={() => setActiveTab('cta')}
        >
          <Users size={14} />
          <span>3. Video Card &amp; Proof CTA</span>
          <span className="home-hero-tab-count">{hero.proofBar.avatars.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ticker'}
          className={`home-hero-tab${activeTab === 'ticker' ? ' active' : ''}`}
          onClick={() => setActiveTab('ticker')}
        >
          <Check size={14} />
          <span>4. Trust Ticker</span>
          <span className="home-hero-tab-count">{hero.tickerItems.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'media'}
          className={`home-hero-tab${activeTab === 'media' ? ' active' : ''}`}
          onClick={() => setActiveTab('media')}
        >
          <Film size={14} />
          <span>5. Video Backdrop &amp; Poster</span>
          <span className="home-hero-tab-count">{hero.videoClips.desktop.length}</span>
        </button>
      </div>

      {/* Zone Panel 1: Headline & Extendable Copy */}
      {activeTab === 'copy' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Main Headline (H1) &amp; Extendable Intro</h3>
              <p className="home-hero-panel-sub">
                The emerald pill highlight sits inline at the start of the H1. Combined heading length:{' '}
                <strong>{fullHeadlineLen}</strong> / 255 characters.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Emerald Pill Highlight (Start of H1)</label>
              <input
                value={hero.pillHighlight}
                onChange={(e) => updateHero({ pillHighlight: e.target.value })}
                placeholder="Best Trekking Agency in Nepal:"
              />
            </div>
            <div className="form-field">
              <label>Headline Continuation (White H1 Text)</label>
              <input
                value={hero.headlineRest}
                onChange={(e) => updateHero({ headlineRest: e.target.value })}
                placeholder="Authentic Himalayan Treks & Expeditions"
              />
            </div>
          </div>

          <div className="form-field">
            <label>Lead Subheading Paragraph (Always Visible)</label>
            <RichTextarea
              rows={3}
              value={leadParagraph}
              onChange={(e) => commit(hero, e.target.value)}
              placeholder="Official licensed local agency in Nepal offering tailor-made teahouse itineraries..."
            />
          </div>

          <div className="form-field">
            <label>Expandable &ldquo;Learn more&rdquo; Continuation Copy (Optional)</label>
            <RichTextarea
              rows={3}
              value={hero.extraSubheading}
              onChange={(e) => updateHero({ extraSubheading: e.target.value })}
              placeholder="Revealed smoothly inline when a visitor clicks 'Learn more →'..."
            />
          </div>

          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Expand Link Label</label>
              <input
                value={hero.learnMoreLabel}
                onChange={(e) => updateHero({ learnMoreLabel: e.target.value })}
                placeholder="Learn more"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Collapse Link Label</label>
              <input
                value={hero.showLessLabel}
                onChange={(e) => updateHero({ showLessLabel: e.target.value })}
                placeholder="Show less"
              />
            </div>
          </div>
        </div>
      )}

      {/* Zone Panel 2: Google Review Rating Glass Pill */}
      {activeTab === 'badge' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Glassmorphic Google Review Rating Pill</h3>
              <p className="home-hero-panel-sub">
                Appears centered above the H1 headline (<code>.google-review-badge-light</code>).
              </p>
            </div>
            <label className="home-hero-toggle-label">
              <input
                type="checkbox"
                checked={hero.reviewBadge.visible}
                onChange={(e) => updateReviewBadge({ visible: e.target.checked })}
              />
              <span>Show review badge</span>
            </label>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Platform Label (Left Column)</label>
              <input
                value={hero.reviewBadge.platformLabel}
                onChange={(e) => updateReviewBadge({ platformLabel: e.target.value })}
                placeholder="Reviews"
              />
            </div>
            <div className="form-field">
              <label>Rating Prefix</label>
              <input
                value={hero.reviewBadge.ratingPrefix}
                onChange={(e) => updateReviewBadge({ ratingPrefix: e.target.value })}
                placeholder="Excellent"
              />
            </div>
            <div className="form-field">
              <label>Score (Bold Highlight)</label>
              <input
                value={hero.reviewBadge.ratingScore}
                onChange={(e) => updateReviewBadge({ ratingScore: e.target.value })}
                placeholder="5.0"
              />
            </div>
            <div className="form-field">
              <label>Rating Suffix</label>
              <input
                value={hero.reviewBadge.ratingSuffix}
                onChange={(e) => updateReviewBadge({ ratingSuffix: e.target.value })}
                placeholder="out of 5"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Stars Displayed (1–5)</label>
              <select
                value={hero.reviewBadge.starCount}
                onChange={(e) => updateReviewBadge({ starCount: Number(e.target.value) })}
              >
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Zone Panel 3: Video Thumbnail Card & Proof CTA Pill */}
      {activeTab === 'cta' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Video Thumbnail Card &amp; Trekker Proof CTA Pill</h3>
              <p className="home-hero-panel-sub">
                Controls the <code>.hero-bottom-bar</code> row containing the rounded video preview card and the white proof &amp; booking pill.
              </p>
            </div>
          </div>

          {/* Sub-card A: Video Thumbnail Card */}
          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Video Thumbnail Card (Left)</strong>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={hero.videoThumb.visible}
                  onChange={(e) => updateVideoThumb({ visible: e.target.checked })}
                />
                <span>Show card</span>
              </label>
            </div>

            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Thumbnail Image</label>
                <div className="nht-img-field-row">
                  {videoThumbPreviewUrl && (
                    <img
                      src={videoThumbPreviewUrl}
                      alt="Video thumbnail preview"
                      className="nht-img-preview"
                    />
                  )}
                  <input
                    style={{ flex: '1 1 180px' }}
                    value={hero.videoThumb.imageUrl}
                    onChange={(e) => updateVideoThumb({ imageUrl: e.target.value })}
                    placeholder="https://... or images/..."
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setMediaTarget({ kind: 'videoThumb' })}
                  >
                    <ImagePlus size={14} /> Media
                  </button>
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Click Behavior</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label className="home-hero-toggle-label">
                    <input
                      type="checkbox"
                      checked={hero.videoThumb.opensInquiryModal}
                      onChange={(e) => updateVideoThumb({ opensInquiryModal: e.target.checked })}
                    />
                    <span>Open Inquiry Modal on click (live homepage behavior)</span>
                  </label>
                  {!hero.videoThumb.opensInquiryModal && (
                    <input
                      value={hero.videoThumb.actionUrl}
                      onChange={(e) => updateVideoThumb({ actionUrl: e.target.value })}
                      placeholder="Optional video or destination URL"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sub-card B: White Proof Pill & Primary CTA */}
          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Social Proof Pill &amp; Primary CTA Button (Right)</strong>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={hero.proofBar.visible}
                  onChange={(e) => updateProofBar({ visible: e.target.checked })}
                />
                <span>Show proof pill</span>
              </label>
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Social Proof Statement</label>
                <input
                  value={hero.proofBar.text}
                  onChange={(e) => updateProofBar({ text: e.target.value })}
                  placeholder="Trusted by 1,200+ Trekkers • 100% Success"
                />
              </div>
              <div className="form-field">
                <label>Primary CTA Button Label</label>
                <input
                  value={hero.ctaLabel}
                  onChange={(e) => updateHero({ ctaLabel: e.target.value })}
                  placeholder="Book Your Trek"
                />
              </div>
              <div className="form-field">
                <label>Fallback CTA Link (when modal disabled or rendered as link)</label>
                <input
                  value={hero.ctaUrl}
                  onChange={(e) => updateHero({ ctaUrl: e.target.value })}
                  placeholder="/custom-plan"
                />
              </div>
              <div className="form-field" style={{ display: 'flex', alignItems: 'flex-end' }}>
                <label className="home-hero-toggle-label" style={{ paddingBottom: 8 }}>
                  <input
                    type="checkbox"
                    checked={hero.ctaOpensInquiryModal}
                    onChange={(e) => updateHero({ ctaOpensInquiryModal: e.target.checked })}
                  />
                  <span>Trigger Quick Inquiry Modal (<code>open-inquiry-btn</code>)</span>
                </label>
              </div>
            </div>

            {/* Overlapping Trekker Avatars */}
            <div style={{ marginTop: 6 }}>
              <div className="home-hero-subcard-head" style={{ marginBottom: 8 }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--nht-navy)' }}>
                  Overlapping Trekker Avatars ({hero.proofBar.avatars.length})
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    updateProofBar({
                      avatars: [...hero.proofBar.avatars, { url: '', alt: 'Trekker' }],
                    })
                  }
                >
                  <Plus size={13} /> Add Avatar
                </button>
              </div>

              <div className="home-hero-avatar-editor-list">
                {hero.proofBar.avatars.map((av, idx) => (
                  <div key={idx} className="home-hero-avatar-editor-row">
                    {av.url.trim() ? (
                      <img
                        src={resolvePreviewUrl(av.url)}
                        alt={av.alt || 'Trekker'}
                        className="home-hero-avatar-thumb"
                      />
                    ) : (
                      <span className="home-hero-avatar-thumb home-hero-avatar-thumb--empty">
                        #{idx + 1}
                      </span>
                    )}
                    <input
                      value={av.url}
                      onChange={(e) => {
                        const next = hero.proofBar.avatars.slice();
                        next[idx] = { ...next[idx], url: e.target.value };
                        updateProofBar({ avatars: next });
                      }}
                      placeholder="Avatar image URL..."
                    />
                    <input
                      style={{ maxWidth: 140 }}
                      value={av.alt}
                      onChange={(e) => {
                        const next = hero.proofBar.avatars.slice();
                        next[idx] = { ...next[idx], alt: e.target.value };
                        updateProofBar({ avatars: next });
                      }}
                      placeholder="Alt text"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaTarget({ kind: 'avatar', index: idx })}
                    >
                      <ImagePlus size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Remove avatar"
                      onClick={() =>
                        updateProofBar({
                          avatars: hero.proofBar.avatars.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Zone Panel 4: Auto-Scrolling Trust & Features Ticker */}
      {activeTab === 'ticker' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Auto-Scrolling Trust &amp; Features Ticker</h3>
              <p className="home-hero-panel-sub">
                Glassmorphic feature chips scrolling horizontally along the bottom of the hero (<code>.hero-ticker-track</code>). Duplicated automatically for a seamless infinite loop.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                updateHero({
                  tickerItems: [...hero.tickerItems, { label: '', tooltip: '' }],
                })
              }
            >
              <Plus size={14} /> Add Ticker Badge
            </button>
          </div>

          {hero.tickerItems.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No trust ticker badges yet. Click &ldquo;Add Ticker Badge&rdquo; to add one.
            </div>
          ) : (
            <div className="home-hero-ticker-editor-list">
              {hero.tickerItems.map((item, idx) => (
                <div key={idx} className="nht-repeat-item">
                  <div className="nht-repeat-item-head">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span className="home-hero-ticker-check home-hero-ticker-check--sm">
                        <Check size={10} strokeWidth={3} />
                      </span>
                      <span>Badge #{idx + 1}</span>
                    </span>
                    <div style={{ display: 'inline-flex', gap: 4 }}>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === 0}
                        title="Move up"
                        onClick={() =>
                          updateHero({ tickerItems: moveItem(hero.tickerItems, idx, -1) })
                        }
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={idx === hero.tickerItems.length - 1}
                        title="Move down"
                        onClick={() =>
                          updateHero({ tickerItems: moveItem(hero.tickerItems, idx, 1) })
                        }
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Remove badge"
                        onClick={() =>
                          updateHero({
                            tickerItems: hero.tickerItems.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="cms-form-grid">
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>Feature Label</label>
                      <input
                        value={item.label}
                        onChange={(e) => {
                          const next = hero.tickerItems.slice();
                          next[idx] = { ...next[idx], label: e.target.value };
                          updateHero({ tickerItems: next });
                        }}
                        placeholder="e.g. 100% High Altitude Safety Guarantee"
                      />
                    </div>
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>Hover Tooltip (ⓘ Icon)</label>
                      <input
                        value={item.tooltip}
                        onChange={(e) => {
                          const next = hero.tickerItems.slice();
                          next[idx] = { ...next[idx], tooltip: e.target.value };
                          updateHero({ tickerItems: next });
                        }}
                        placeholder="e.g. Equipped with daily oximeter check and oxygen support"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Zone Panel 5: Video Backdrop & Frame 0 Poster */}
      {activeTab === 'media' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Dual-Layer Background Video Playlist &amp; Poster Frame</h3>
              <p className="home-hero-panel-sub">
                Frame 0 poster paints instantaneously before the seamless crossfading MP4 clips start (<code>js/hero-video.js</code>).
              </p>
            </div>
          </div>

          <div className="form-field">
            <label>Instant-Paint Poster / Fallback Image (Frame 0)</label>
            <div className="nht-img-field-row">
              {posterPreviewUrl && (
                <img
                  src={posterPreviewUrl}
                  alt="Hero Frame 0 poster preview"
                  className="nht-img-preview"
                />
              )}
              <input
                style={{ flex: '1 1 260px' }}
                value={hero.imageUrl}
                onChange={(e) => updateHero({ imageUrl: e.target.value })}
                placeholder="images/hero-clip1-frame0.webp"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setMediaTarget({ kind: 'poster' })}
              >
                <ImagePlus size={14} /> Choose Photo
              </button>
            </div>
          </div>

          <div className="home-hero-clips-grid">
            <div className="home-hero-subcard">
              <div className="home-hero-subcard-head">
                <strong>Desktop MP4 Playlist ({hero.videoClips.desktop.length})</strong>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    updateHero({
                      videoClips: {
                        ...hero.videoClips,
                        desktop: [
                          ...hero.videoClips.desktop,
                          `video/desktop/clip-${hero.videoClips.desktop.length + 1}.mp4`,
                        ],
                      },
                    })
                  }
                >
                  <Plus size={13} /> Add Clip
                </button>
              </div>
              <div className="home-hero-clip-list">
                {hero.videoClips.desktop.map((clip, idx) => (
                  <div key={idx} className="home-hero-clip-row">
                    <span className="home-hero-clip-num">#{idx + 1}</span>
                    <input
                      value={clip}
                      onChange={(e) => {
                        const next = hero.videoClips.desktop.slice();
                        next[idx] = e.target.value;
                        updateHero({
                          videoClips: { ...hero.videoClips, desktop: next },
                        });
                      }}
                      placeholder="video/desktop/clip-1.mp4"
                    />
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Remove clip"
                      onClick={() =>
                        updateHero({
                          videoClips: {
                            ...hero.videoClips,
                            desktop: hero.videoClips.desktop.filter((_, i) => i !== idx),
                          },
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="home-hero-subcard">
              <div className="home-hero-subcard-head">
                <strong>Mobile MP4 Playlist ({hero.videoClips.mobile.length})</strong>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    updateHero({
                      videoClips: {
                        ...hero.videoClips,
                        mobile: [
                          ...hero.videoClips.mobile,
                          `video/mobile/clip-${hero.videoClips.mobile.length + 1}.mp4`,
                        ],
                      },
                    })
                  }
                >
                  <Plus size={13} /> Add Clip
                </button>
              </div>
              <div className="home-hero-clip-list">
                {hero.videoClips.mobile.map((clip, idx) => (
                  <div key={idx} className="home-hero-clip-row">
                    <span className="home-hero-clip-num">#{idx + 1}</span>
                    <input
                      value={clip}
                      onChange={(e) => {
                        const next = hero.videoClips.mobile.slice();
                        next[idx] = e.target.value;
                        updateHero({
                          videoClips: { ...hero.videoClips, mobile: next },
                        });
                      }}
                      placeholder="video/mobile/clip-1.mp4"
                    />
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Remove clip"
                      onClick={() =>
                        updateHero({
                          videoClips: {
                            ...hero.videoClips,
                            mobile: hero.videoClips.mobile.filter((_, i) => i !== idx),
                          },
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {mediaTarget && (
        <MediaPickerModal
          title={
            mediaTarget.kind === 'poster'
              ? 'Choose Hero Poster Image (Frame 0)'
              : mediaTarget.kind === 'videoThumb'
                ? 'Choose Video Card Thumbnail'
                : 'Choose Trekker Avatar Photo'
          }
          onSelect={handleMediaPick}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </div>
  );
}
