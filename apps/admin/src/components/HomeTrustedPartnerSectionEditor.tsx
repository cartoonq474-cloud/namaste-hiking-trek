import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  ImagePlus,
  Link2,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react';
import {
  cloneDefaultHomeTrustedPartnerData,
  createBlankTrustedPartnerBadge,
  DEFAULT_TRUSTED_PARTNER_HEADING,
  HomeTrustedPartnerData,
  normalizeHomeTrustedPartnerData,
  parseInlineBoldSegments,
  serializeHomeTrustedPartnerContent,
  TRUSTED_PARTNER_FOCAL_OPTIONS,
  TRUSTED_PARTNER_ICON_OPTIONS,
  TRUSTED_PARTNER_ROUTE_SUGGESTIONS,
  TrustedPartnerBadge,
  TrustedPartnerBadgeIcon,
} from '../lib/homeTrustedPartnerPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'media' | 'story' | 'badges' | 'header';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function renderTrustedPartnerBadgeSvg(
  icon: TrustedPartnerBadgeIcon,
  uid: string,
  awardYear?: string
) {
  const yearLabel = (awardYear || '2025').trim().slice(0, 6);
  switch (icon) {
    case 'tripadvisor_award':
      return (
        <svg width="42" height="44" viewBox="0 0 42 44" fill="none" aria-hidden="true">
          <defs>
            <linearGradient
              id={`tp-gold-${uid}`}
              x1="21"
              y1="1"
              x2="21"
              y2="43"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path
            d="M21 1.5C13.8 1.5 7 5 5.5 11.2C4.2 16.6 5.2 28.4 8.2 36.2C9.8 40.3 15 42.5 21 42.5C27 42.5 32.2 40.3 33.8 36.2C36.8 28.4 37.8 16.6 36.5 11.2C35 5 28.2 1.5 21 1.5Z"
            fill={`url(#tp-gold-${uid})`}
            stroke="#FEF3C7"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <path
            d="M13.2 13.8C15.5 12.1 18.2 11.4 21 11.4C23.8 11.4 26.5 12.1 28.8 13.8"
            stroke="#071D36"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="15.8" cy="18.2" r="4.4" stroke="#071D36" strokeWidth="1.7" fill="#FEF3C7" />
          <circle cx="26.2" cy="18.2" r="4.4" stroke="#071D36" strokeWidth="1.7" fill="#FEF3C7" />
          <circle cx="15.8" cy="18.2" r="1.8" fill="#071D36" />
          <circle cx="26.2" cy="18.2" r="1.8" fill="#071D36" />
          <path d="M19.2 19.8L21 22.8L22.8 19.8Z" fill="#071D36" />
          <text
            x="21"
            y="34"
            textAnchor="middle"
            fill="#071D36"
            fontFamily="Outfit, Inter, sans-serif"
            fontSize="9.5"
            fontWeight="800"
            letterSpacing="0.2"
          >
            {yearLabel}
          </text>
        </svg>
      );
    case 'eco_leaf':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <defs>
            <linearGradient
              id={`tp-leaf-${uid}`}
              x1="8"
              y1="34"
              x2="35"
              y2="8"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#059669" />
              <stop offset="55%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#6EE7B7" />
            </linearGradient>
          </defs>
          <path
            d="M8.5 31.5C7.2 21.8 13.8 11.4 33.8 8.2C32.2 24.4 22.8 33.4 10.6 32.8C9.8 32.8 8.8 32.3 8.5 31.5Z"
            fill={`url(#tp-leaf-${uid})`}
          />
          <path
            d="M9.5 31.2C14.8 25.4 21.4 19.6 29.5 13.5"
            stroke="#065F46"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16.5 24.2L15.6 18.6M21.2 20.2L26.8 20.6M20 20.8L19.6 15.8"
            stroke="#ECFDF5"
            strokeOpacity="0.65"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M6.5 34.5C7.8 32.8 9.2 31.4 10.8 30.2"
            stroke="#059669"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'confidence_shield':
      return (
        <svg width="42" height="44" viewBox="0 0 42 44" fill="none" aria-hidden="true">
          <defs>
            <linearGradient
              id={`tp-shield-${uid}`}
              x1="20"
              y1="3"
              x2="20"
              y2="39"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#64B5F6" />
              <stop offset="50%" stopColor="#2C82C9" />
              <stop offset="100%" stopColor="#1E609A" />
            </linearGradient>
          </defs>
          <path
            d="M20 2.5L6.5 7.6V19.6C6.5 28.9 12.2 36.7 20 39.8C27.8 36.7 33.5 28.9 33.5 19.6V7.6L20 2.5Z"
            fill={`url(#tp-shield-${uid})`}
            stroke="#BAE6FD"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <path
            d="M10.5 27.2L17.4 16.8L22.2 23.6L25 19.8L29.5 27.2H10.5Z"
            fill="#FFFFFF"
            fillOpacity="0.92"
          />
          <path
            d="M17.4 16.8L20.1 20.6L17.8 21.8L16.3 20.3L14.9 21.6L17.4 16.8Z"
            fill="#E0F2FE"
          />
          <circle cx="30" cy="31.5" r="8.5" fill="#10B981" stroke="#F8FAFC" strokeWidth="2" />
          <path
            d="M26.2 31.6L28.8 34.2L34 28.8"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'mountain_guide':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`tp-peak-${uid}`} x1="21" y1="6" x2="21" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F2C4D" />
              <stop offset="100%" stopColor="#1E4E79" />
            </linearGradient>
          </defs>
          <circle cx="21" cy="21" r="19" fill="#E0F2FE" stroke="#BAE6FD" strokeWidth="1.2" />
          <path d="M6.5 30.5L17 13L23.5 23L27.5 17.5L35.5 30.5H6.5Z" fill={`url(#tp-peak-${uid})`} />
          <path d="M17 13L20.5 18.8L18 20L16 18.2L14 19.6L17 13Z" fill="#FFFFFF" />
          <path d="M27.5 17.5L30 21.6L27.8 22.3L26 21L27.5 17.5Z" fill="#FFFFFF" />
        </svg>
      );
    case 'safety_heart':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <circle cx="21" cy="21" r="19" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.4" />
          <path
            d="M21 32.2C21 32.2 10.5 25.8 10.5 17.8C10.5 13.8 13.6 11 17.2 11C19.3 11 20.5 12.1 21 13.2C21.5 12.1 22.7 11 24.8 11C28.4 11 31.5 13.8 31.5 17.8C31.5 25.8 21 32.2 21 32.2Z"
            fill="#10B981"
          />
          <path d="M21 16.5V24.5M17 20.5H25" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'star_rating':
    default:
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <circle cx="21" cy="21" r="19" fill="#FEF3C7" stroke="#FDE68A" strokeWidth="1.4" />
          <path
            d="M21 9.5L24.4 16.6L32.2 17.7L26.5 23.2L27.9 31L21 27.3L14.1 31L15.5 23.2L9.8 17.7L17.6 16.6L21 9.5Z"
            fill="#F59E0B"
            stroke="#D97706"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export interface HomeTrustedPartnerSectionEditorProps {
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

export function HomeTrustedPartnerSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeTrustedPartnerSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('media');
  const [selectedBadgeIdx, setSelectedBadgeIdx] = useState<number>(0);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const data = useMemo(() => normalizeHomeTrustedPartnerData(contentJson), [contentJson]);

  const sectionHeading =
    heading !== null && heading !== undefined ? heading : DEFAULT_TRUSTED_PARTNER_HEADING;

  const safeBadgeIdx =
    data.badges.length > 0 ? Math.min(selectedBadgeIdx, data.badges.length - 1) : -1;
  const selectedBadge: TrustedPartnerBadge | null =
    safeBadgeIdx >= 0 ? data.badges[safeBadgeIdx] : null;

  function commit(
    nextData: HomeTrustedPartnerData,
    headingOverride?: string,
    subheadingOverride?: string | null
  ) {
    onChange({
      ...(headingOverride !== undefined ? { heading: headingOverride } : {}),
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomeTrustedPartnerContent(contentJson, nextData),
    });
  }

  function updateData(patch: Partial<HomeTrustedPartnerData>) {
    commit({ ...data, ...patch });
  }

  function updateParagraph(idx: number, value: string) {
    const next = data.paragraphs.map((p, i) => (i === idx ? value : p));
    updateData({ paragraphs: next });
  }

  function addParagraph() {
    updateData({
      paragraphs: [
        ...data.paragraphs,
        'Add another authentic highlight about **Namaste Hiking Trek**, local expertise, or safety standards.',
      ],
    });
  }

  function moveParagraph(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.paragraphs.length) return;
    const copy = data.paragraphs.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    updateData({ paragraphs: copy });
  }

  function removeParagraph(idx: number) {
    updateData({ paragraphs: data.paragraphs.filter((_, i) => i !== idx) });
  }

  function updateBadge(idx: number, patch: Partial<TrustedPartnerBadge>) {
    const next = data.badges.map((b, i) => (i === idx ? { ...b, ...patch } : b));
    updateData({ badges: next });
  }

  function addBadge() {
    const created = createBlankTrustedPartnerBadge(data.badges.length);
    const next = [...data.badges, created];
    updateData({ badges: next });
    setSelectedBadgeIdx(next.length - 1);
    setActiveTab('badges');
  }

  function duplicateBadge(idx: number) {
    const orig = data.badges[idx];
    if (!orig) return;
    const copy: TrustedPartnerBadge = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    const next = [...data.badges.slice(0, idx + 1), copy, ...data.badges.slice(idx + 1)];
    updateData({ badges: next });
    setSelectedBadgeIdx(idx + 1);
  }

  function moveBadge(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.badges.length) return;
    const copy = data.badges.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    updateData({ badges: copy });
    if (safeBadgeIdx === idx) setSelectedBadgeIdx(target);
  }

  function removeBadge(idx: number) {
    const next = data.badges.filter((_, i) => i !== idx);
    updateData({ badges: next });
    setSelectedBadgeIdx(next.length > 0 ? Math.min(idx, next.length - 1) : 0);
  }

  function handleApplyDefaults() {
    commit(cloneDefaultHomeTrustedPartnerData(), DEFAULT_TRUSTED_PARTNER_HEADING, null);
    setSelectedBadgeIdx(0);
    setPreviewExpanded(false);
  }

  function handleMediaPick(item: PickableMedia) {
    updateData({
      imageUrl: item.secureUrl,
      imageAlt: item.altText || item.title || data.imageAlt,
    });
    setMediaPickerOpen(false);
  }

  const imagePreviewUrl = resolvePreviewUrl(data.imageUrl);

  return (
    <div className="home-hero-studio">
      {/* Studio Header Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Trusted Partner Showcase Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#trusted-partner</code> on <code>index.html</code> — light showcase card with 16:10 trail photo, floating traveler video pill, expandable brand story, and 3-column trust badge strip. Click any zone below to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-secondary btn-sm${previewExpanded ? ' is-active-toggle' : ''}`}
            onClick={() => setPreviewExpanded((v) => !v)}
            title="Toggle collapsed fade vs expanded full story in the live preview"
          >
            {previewExpanded ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{previewExpanded ? 'Collapse Story Preview' : 'Expand Full Story'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact Trusted Partner content from index.html"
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

      {/* Live Interactive Showcase Canvas (Mirrors .trusted-partner-section) */}
      <div className="home-tp-canvas">
        <div
          role="button"
          tabIndex={0}
          className={`home-tp-title-zone${activeTab === 'header' ? ' is-selected' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('header');
            }
          }}
          title="Click to edit section title"
        >
          <h2 className="home-tp-preview-title">
            {sectionHeading || DEFAULT_TRUSTED_PARTNER_HEADING}
          </h2>
          {subheading?.trim() && <p className="home-tp-preview-subtitle">{subheading}</p>}
        </div>

        <div className="home-tp-card">
          <div className="home-tp-top">
            {/* Left Media Column */}
            <div
              role="button"
              tabIndex={0}
              className={`home-tp-media${activeTab === 'media' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('media')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('media');
                }
              }}
              title="Click to edit photo & floating video pill"
            >
              {imagePreviewUrl ? (
                <img
                  src={imagePreviewUrl}
                  alt={data.imageAlt || sectionHeading}
                  style={{ objectPosition: data.imageFocalPosition || 'center 35%' }}
                />
              ) : (
                <div className="home-tp-media-empty">
                  <ImageIcon size={24} />
                  <span>Choose a team / trail photo</span>
                </div>
              )}

              {activeTab === 'media' && <span className="home-tp-editing-chip">Editing Media</span>}

              {data.showVideoPill && (
                <span className="home-tp-video-pill">
                  <span className="home-tp-play-circle" aria-hidden="true">
                    <Play size={12} fill="currentColor" stroke="none" style={{ marginLeft: 1 }} />
                  </span>
                  <span>{data.videoPillLabel || 'What our travelers say'}</span>
                </span>
              )}
            </div>

            {/* Right Narrative Story Column */}
            <div
              role="button"
              tabIndex={0}
              className={`home-tp-story${activeTab === 'story' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('story')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('story');
                }
              }}
              title="Click to edit narrative paragraphs & action links"
            >
              <div
                className={`home-tp-copy-wrap${
                  previewExpanded || !data.showReadMoreToggle ? ' is-expanded' : ''
                }`}
              >
                {data.paragraphs.length === 0 ? (
                  <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>
                    No narrative paragraphs yet. Add your company story in the Narrative &amp; Links tab.
                  </p>
                ) : (
                  data.paragraphs.map((para, pIdx) => (
                    <p key={pIdx}>
                      {parseInlineBoldSegments(para).map((seg, sIdx) =>
                        seg.bold ? (
                          <strong key={sIdx}>{seg.text}</strong>
                        ) : (
                          <span key={sIdx}>{seg.text}</span>
                        )
                      )}
                    </p>
                  ))
                )}
              </div>

              <div className="home-tp-actions">
                {data.showReadMoreToggle && (
                  <button
                    type="button"
                    className="home-tp-link-btn"
                    aria-expanded={previewExpanded}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewExpanded((v) => !v);
                    }}
                  >
                    <span>
                      {previewExpanded
                        ? data.readLessLabel || 'Read less'
                        : data.readMoreLabel || 'Read more'}
                    </span>
                    <ChevronDown
                      size={14}
                      className={`home-tp-chevron${previewExpanded ? ' is-open' : ''}`}
                    />
                  </button>
                )}

                {data.aboutLinkLabel.trim() && (
                  <span
                    className="home-tp-link"
                    title={`Links to /${data.aboutLinkUrl.replace(/^\/+/, '')}`}
                  >
                    {data.aboutLinkLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Bottom 3-Column Trust Strip */}
          <div
            className="home-tp-badges"
            style={{
              gridTemplateColumns:
                data.badges.length > 0
                  ? `repeat(${Math.min(3, Math.max(1, data.badges.length))}, minmax(0, 1fr))`
                  : '1fr',
            }}
          >
            {data.badges.length === 0 ? (
              <div className="home-tp-badges-empty">
                No trust pillars yet. Add your first trust badge in the Trust Pillars tab.
              </div>
            ) : (
              data.badges.map((badge, bIdx) => {
                const isSelected = activeTab === 'badges' && safeBadgeIdx === bIdx;
                return (
                  <div
                    key={`${badge.id}-${bIdx}`}
                    role="button"
                    tabIndex={0}
                    className={`home-tp-badge-item${isSelected ? ' is-selected' : ''}`}
                    onClick={() => {
                      setSelectedBadgeIdx(bIdx);
                      setActiveTab('badges');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedBadgeIdx(bIdx);
                        setActiveTab('badges');
                      }
                    }}
                    title={`Click to edit "${badge.title || `Pillar #${bIdx + 1}`}"`}
                  >
                    <div className="home-tp-badge-icon">
                      {renderTrustedPartnerBadgeSvg(
                        badge.icon,
                        `prev-${bIdx}`,
                        badge.awardYear
                      )}
                    </div>
                    <div className="home-tp-badge-content">
                      <h3>{badge.title || 'Untitled Pillar'}</h3>
                      <p>{badge.description || 'Add pillar summary…'}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Zone Editor Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Trusted Partner editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'media'}
          className={`home-hero-tab${activeTab === 'media' ? ' active' : ''}`}
          onClick={() => setActiveTab('media')}
        >
          <ImageIcon size={14} />
          <span>1. Media &amp; Video Pill</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'story'}
          className={`home-hero-tab${activeTab === 'story' ? ' active' : ''}`}
          onClick={() => setActiveTab('story')}
        >
          <BookOpen size={14} />
          <span>2. Narrative &amp; Links</span>
          <span className="home-hero-tab-count">{data.paragraphs.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'badges'}
          className={`home-hero-tab${activeTab === 'badges' ? ' active' : ''}`}
          onClick={() => setActiveTab('badges')}
        >
          <Award size={14} />
          <span>3. Trust Pillars</span>
          <span className="home-hero-tab-count">{data.badges.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          <Type size={14} />
          <span>4. Section Heading</span>
        </button>
      </div>

      {/* TAB 1: Media & Floating Video Pill */}
      {activeTab === 'media' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Left Showcase Photo &amp; Video Pill CTA</h3>
              <p className="home-hero-panel-sub">
                Controls the 16:10 trail photograph and the floating bottom-left white pill with emerald play icon.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Showcase Trail Photograph</strong>
            </div>

            <div className="form-field">
              <label>Photo URL or Media Library Asset</label>
              <div className="nht-img-field-row">
                {imagePreviewUrl && (
                  <img
                    src={imagePreviewUrl}
                    alt={data.imageAlt || 'Trusted partner preview'}
                    className="nht-img-preview"
                  />
                )}
                <input
                  style={{ flex: '1 1 260px' }}
                  value={data.imageUrl}
                  onChange={(e) => updateData({ imageUrl: e.target.value })}
                  placeholder="images/treks/everest-base-camp/everest-base-camp-trekkers-team-circle-02.jpg"
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMediaPickerOpen(true)}
                >
                  <ImagePlus size={14} /> Choose Photo
                </button>
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Image Alt Text (SEO &amp; Accessibility)</label>
                <input
                  value={data.imageAlt}
                  onChange={(e) => updateData({ imageAlt: e.target.value })}
                  placeholder="Namaste Hiking Trek group huddling together on the Everest Base Camp trail..."
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Image Focal Position</label>
                <select
                  value={data.imageFocalPosition}
                  onChange={(e) => updateData({ imageFocalPosition: e.target.value })}
                >
                  {TRUSTED_PARTNER_FOCAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Floating Video Pill Overlay</strong>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={data.showVideoPill}
                  onChange={(e) => updateData({ showVideoPill: e.target.checked })}
                />
                <span>Show floating video pill</span>
              </label>
            </div>

            {data.showVideoPill && (
              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Pill Button Label</label>
                  <input
                    value={data.videoPillLabel}
                    onChange={(e) => updateData({ videoPillLabel: e.target.value })}
                    placeholder="What our travelers say"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Click Behavior</label>
                  <select
                    value={data.videoPillTargetMode}
                    onChange={(e) =>
                      updateData({
                        videoPillTargetMode:
                          e.target.value === 'custom_url' ? 'custom_url' : 'reviews_video_tab',
                      })
                    }
                  >
                    <option value="reviews_video_tab">
                      Smooth-scroll to #reviews-section (Video Reviews tab)
                    </option>
                    <option value="custom_url">Link to Custom URL / Anchor</option>
                  </select>
                </div>
                {data.videoPillTargetMode === 'custom_url' && (
                  <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                    <label>Custom Target URL or Anchor</label>
                    <input
                      value={data.videoPillUrl}
                      onChange={(e) => updateData({ videoPillUrl: e.target.value })}
                      placeholder="reviews or #reviews-section"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Narrative Story & Action Links */}
      {activeTab === 'story' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Brand Narrative Paragraphs ({data.paragraphs.length})
              </h3>
              <p className="home-hero-panel-sub">
                Wrap key phrases in <code>**double asterisks**</code> (e.g.{' '}
                <code>**Namaste Hiking Trek**</code>) to highlight them in bold navy matching{' '}
                <code>index.html</code>.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={addParagraph}>
              <Plus size={14} /> Add Paragraph
            </button>
          </div>

          {data.paragraphs.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px', marginBottom: 12 }}>
              No story paragraphs yet. Click &ldquo;Add Paragraph&rdquo; to write your narrative.
            </div>
          ) : (
            <div className="home-tp-para-list">
              {data.paragraphs.map((para, pIdx) => (
                <div key={pIdx} className="home-hero-subcard">
                  <div className="home-hero-subcard-head">
                    <strong>
                      Paragraph #{pIdx + 1}
                      {pIdx === 0 ? ' (Lead — visible before Read more)' : ' (Revealed on Read more)'}
                    </strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', marginRight: 6 }}>
                        {para.length} chars
                      </span>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Move paragraph up"
                        disabled={pIdx === 0}
                        onClick={() => moveParagraph(pIdx, -1)}
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Move paragraph down"
                        disabled={pIdx === data.paragraphs.length - 1}
                        onClick={() => moveParagraph(pIdx, 1)}
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Remove paragraph"
                        onClick={() => removeParagraph(pIdx)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <RichTextarea
                      rows={pIdx === 0 ? 4 : 3}
                      value={para}
                      onChange={(e) => updateParagraph(pIdx, e.target.value)}
                      placeholder="Write a paragraph about your company story, credentials, and commitment..."
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action Links Row */}
          <div className="home-hero-subcard" style={{ marginTop: 14 }}>
            <div className="home-hero-subcard-head">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Link2 size={14} />
                <strong>Action Links Bar (Emerald Underline Links)</strong>
              </span>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={data.showReadMoreToggle}
                  onChange={(e) => updateData({ showReadMoreToggle: e.target.checked })}
                />
                <span>Enable collapsible &ldquo;Read more&rdquo; fade</span>
              </label>
            </div>

            <div className="cms-form-grid">
              {data.showReadMoreToggle && (
                <>
                  <div className="form-field">
                    <label>Expand Button Label</label>
                    <input
                      value={data.readMoreLabel}
                      onChange={(e) => updateData({ readMoreLabel: e.target.value })}
                      placeholder="Read more"
                    />
                  </div>
                  <div className="form-field">
                    <label>Collapse Button Label</label>
                    <input
                      value={data.readLessLabel}
                      onChange={(e) => updateData({ readLessLabel: e.target.value })}
                      placeholder="Read less"
                    />
                  </div>
                </>
              )}
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Secondary Link Label</label>
                <input
                  value={data.aboutLinkLabel}
                  onChange={(e) => updateData({ aboutLinkLabel: e.target.value })}
                  placeholder="Read more about us"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Secondary Link URL / Slug</label>
                <input
                  list="nht-tp-routes"
                  value={data.aboutLinkUrl}
                  onChange={(e) => updateData({ aboutLinkUrl: e.target.value })}
                  placeholder="about-us"
                />
                <datalist id="nht-tp-routes">
                  {TRUSTED_PARTNER_ROUTE_SUGGESTIONS.map((route) => (
                    <option key={route} value={route} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Bottom 3-Column Trust Pillars */}
      {activeTab === 'badges' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Bottom Trust Strip Pillars ({data.badges.length})
              </h3>
              <p className="home-hero-panel-sub">
                Appears as the 3-column snow-tinted badge bar with subtle dividers at the bottom of the card. Select a pillar below or click directly in the preview.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={addBadge}>
              <Plus size={14} /> Add Trust Pillar
            </button>
          </div>

          {/* Quick Pillar Selector Bar */}
          {data.badges.length > 0 && (
            <div className="home-tp-pillar-selector">
              {data.badges.map((badge, bIdx) => (
                <button
                  key={`${badge.id}-${bIdx}`}
                  type="button"
                  className={`home-tp-pillar-chip${safeBadgeIdx === bIdx ? ' active' : ''}`}
                  onClick={() => setSelectedBadgeIdx(bIdx)}
                >
                  <span className="home-tp-pillar-chip-num">{bIdx + 1}</span>
                  <span>{badge.title || `Pillar #${bIdx + 1}`}</span>
                </button>
              ))}
            </div>
          )}

          {!selectedBadge || safeBadgeIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No trust pillars yet. Click &ldquo;Add Trust Pillar&rdquo; to create one.
            </div>
          ) : (
            <div className="home-hero-subcard">
              <div className="home-hero-subcard-head">
                <strong>
                  Editing Pillar #{safeBadgeIdx + 1}: {selectedBadge.title || 'Untitled Pillar'}
                </strong>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeBadgeIdx === 0}
                    onClick={() => moveBadge(safeBadgeIdx, -1)}
                    title="Move pillar left"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeBadgeIdx === data.badges.length - 1}
                    onClick={() => moveBadge(safeBadgeIdx, 1)}
                    title="Move pillar right"
                  >
                    <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicateBadge(safeBadgeIdx)}
                  >
                    <Copy size={13} /> Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeBadge(safeBadgeIdx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label>Badge Emblem Icon</label>
                <div className="home-tp-icon-grid">
                  {TRUSTED_PARTNER_ICON_OPTIONS.map((opt) => {
                    const isActive = selectedBadge.icon === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`home-tp-icon-option${isActive ? ' active' : ''}`}
                        onClick={() =>
                          updateBadge(safeBadgeIdx, {
                            icon: opt.value,
                            ...(opt.value === 'tripadvisor_award' && !selectedBadge.awardYear
                              ? { awardYear: '2025' }
                              : {}),
                          })
                        }
                      >
                        <span className="home-tp-icon-option-svg">
                          {renderTrustedPartnerBadgeSvg(
                            opt.value,
                            `opt-${opt.value}`,
                            selectedBadge.awardYear
                          )}
                        </span>
                        <span className="home-tp-icon-option-copy">
                          <span className="home-tp-icon-option-label">{opt.label}</span>
                          <span className="home-tp-icon-option-desc">{opt.desc}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Pillar Title</label>
                  <input
                    value={selectedBadge.title}
                    onChange={(e) => updateBadge(safeBadgeIdx, { title: e.target.value })}
                    placeholder="TripAdvisor Best of the Best"
                  />
                </div>
                {selectedBadge.icon === 'tripadvisor_award' && (
                  <div className="form-field">
                    <label>Award Crest Year Stamp</label>
                    <input
                      value={selectedBadge.awardYear || ''}
                      maxLength={6}
                      onChange={(e) => updateBadge(safeBadgeIdx, { awardYear: e.target.value })}
                      placeholder="2025"
                    />
                  </div>
                )}
                <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                  <label>Pillar Description</label>
                  <RichTextarea
                    rows={3}
                    value={selectedBadge.description}
                    onChange={(e) => updateBadge(safeBadgeIdx, { description: e.target.value })}
                    placeholder="Winner in 2025 & 2024, plus Travelers’ Choice 2021–2023..."
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Section Heading */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Section Heading</h3>
              <p className="home-hero-panel-sub">
                Centered <code>&lt;h2&gt;</code> headline displayed above the white Trusted Partner showcase card.
              </p>
            </div>
          </div>

          <div className="form-field">
            <label>Section Title (H2)</label>
            <input
              value={sectionHeading}
              onChange={(e) => commit(data, e.target.value)}
              placeholder={DEFAULT_TRUSTED_PARTNER_HEADING}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Optional Subheading (Hidden by default on Homepage)</label>
            <input
              value={subheading || ''}
              onChange={(e) => commit(data, undefined, e.target.value || null)}
              placeholder="Leave blank to match the clean homepage design"
            />
          </div>
        </div>
      )}

      {mediaPickerOpen && (
        <MediaPickerModal
          title="Choose Trusted Partner Showcase Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
        />
      )}
    </div>
  );
}
