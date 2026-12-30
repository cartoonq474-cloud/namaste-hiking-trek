import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Backpack,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  FileText,
  Film,
  Hash,
  HeartHandshake,
  ImagePlus,
  Layers,
  Map,
  Mountain,
  Plane,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Users,
} from 'lucide-react';
import {
  cloneDefaultHomeHowItWorksData,
  composeHowItWorksHeading,
  createBlankHowItWorksStep,
  DEFAULT_HOME_HOW_IT_WORKS_SUBHEADING,
  formatStepBadge,
  HomeHowItWorksData,
  HomeHowItWorksStep,
  HOW_IT_WORKS_ICON_OPTIONS,
  HowItWorksIconKey,
  normalizeHomeHowItWorksData,
  serializeHomeHowItWorksContent,
} from '../lib/homeHowItWorksPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'steps' | 'header' | 'media';
type MediaTarget = 'videoThumb' | 'background' | null;

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';
const PREVIEW_VISIBLE_COUNT = 4;

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export function renderHowItWorksIcon(icon: HowItWorksIconKey, size = 24) {
  switch (icon) {
    case 'sliders':
      return <SlidersHorizontal size={size} />;
    case 'file-text':
      return <FileText size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'mountain':
      return <Mountain size={size} />;
    case 'map':
      return <Map size={size} />;
    case 'calendar':
      return <Calendar size={size} />;
    case 'shield-check':
      return <ShieldCheck size={size} />;
    case 'backpack':
      return <Backpack size={size} />;
    case 'plane':
      return <Plane size={size} />;
    case 'award':
      return <Award size={size} />;
    case 'heart-handshake':
      return <HeartHandshake size={size} />;
    case 'compass':
    default:
      return <Compass size={size} />;
  }
}

export interface HomeHowItWorksSectionEditorProps {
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

export function HomeHowItWorksSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeHowItWorksSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);

  const data = useMemo(
    () => normalizeHomeHowItWorksData(contentJson, heading),
    [contentJson, heading]
  );

  const sectionSubheading =
    subheading !== null && subheading !== undefined
      ? subheading
      : DEFAULT_HOME_HOW_IT_WORKS_SUBHEADING;

  const totalSteps = data.steps.length;
  const safeSelectedIdx = totalSteps > 0 ? Math.min(selectedIdx, totalSteps - 1) : -1;
  const selectedStep: HomeHowItWorksStep | null =
    safeSelectedIdx >= 0 ? data.steps[safeSelectedIdx] : null;

  const visibleCount = Math.min(PREVIEW_VISIBLE_COUNT, Math.max(1, totalSteps));
  const maxCarouselIndex = Math.max(0, totalSteps - visibleCount);
  const safeCarouselIndex = Math.min(carouselIndex, maxCarouselIndex);
  const progressPct =
    totalSteps === 0
      ? 0
      : maxCarouselIndex === 0
        ? 100
        : Math.min(100, ((safeCarouselIndex + visibleCount) / totalSteps) * 100);

  useEffect(() => {
    if (carouselIndex > maxCarouselIndex) {
      setCarouselIndex(maxCarouselIndex);
    }
  }, [carouselIndex, maxCarouselIndex]);

  function ensureCardInCarouselView(idx: number, count: number) {
    const maxIdx = Math.max(0, count - PREVIEW_VISIBLE_COUNT);
    setCarouselIndex((prev) => {
      const clampedPrev = Math.min(prev, maxIdx);
      if (idx < clampedPrev) return idx;
      if (idx >= clampedPrev + PREVIEW_VISIBLE_COUNT) {
        return Math.min(maxIdx, idx - PREVIEW_VISIBLE_COUNT + 1);
      }
      return clampedPrev;
    });
  }

  function commit(nextData: HomeHowItWorksData, nextSubheading?: string) {
    const composedHeading = composeHowItWorksHeading(
      nextData.titlePrefix,
      nextData.titleHighlight,
      nextData.titleSuffix
    );
    onChange({
      heading: composedHeading,
      ...(nextSubheading !== undefined ? { subheading: nextSubheading } : {}),
      contentJson: serializeHomeHowItWorksContent(contentJson, nextData),
    });
  }

  function updateStep(idx: number, patch: Partial<HomeHowItWorksStep>) {
    const nextSteps = data.steps.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    commit({ ...data, steps: nextSteps });
  }

  function selectStep(idx: number, switchToInspector = true) {
    setSelectedIdx(idx);
    ensureCardInCarouselView(idx, data.steps.length);
    if (switchToInspector) setActiveTab('inspector');
  }

  function addStep() {
    const created = createBlankHowItWorksStep(data.steps.length);
    const nextSteps = [...data.steps, created];
    commit({ ...data, steps: nextSteps });
    const nextIdx = nextSteps.length - 1;
    setSelectedIdx(nextIdx);
    ensureCardInCarouselView(nextIdx, nextSteps.length);
    setActiveTab('inspector');
  }

  function duplicateStep(idx: number) {
    const orig = data.steps[idx];
    if (!orig) return;
    const copy: HomeHowItWorksStep = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      badge: formatStepBadge(idx + 1),
      title: `${orig.title} (Copy)`,
    };
    const nextSteps = [...data.steps.slice(0, idx + 1), copy, ...data.steps.slice(idx + 1)];
    commit({ ...data, steps: nextSteps });
    setSelectedIdx(idx + 1);
    ensureCardInCarouselView(idx + 1, nextSteps.length);
  }

  function moveStep(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.steps.length) return;
    const copy = data.steps.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, steps: copy });
    if (selectedIdx === idx) {
      setSelectedIdx(target);
      ensureCardInCarouselView(target, copy.length);
    }
  }

  function removeStep(idx: number) {
    const nextSteps = data.steps.filter((_, i) => i !== idx);
    commit({ ...data, steps: nextSteps });
    if (nextSteps.length === 0) {
      setSelectedIdx(0);
    } else {
      const nextIdx = Math.min(idx, nextSteps.length - 1);
      setSelectedIdx(nextIdx);
      ensureCardInCarouselView(nextIdx, nextSteps.length);
    }
  }

  function autoNumberStepBadges() {
    const nextSteps = data.steps.map((s, idx) => ({
      ...s,
      badge: formatStepBadge(idx),
    }));
    commit({ ...data, steps: nextSteps });
  }

  function handleApplyDefaults() {
    commit(cloneDefaultHomeHowItWorksData(), DEFAULT_HOME_HOW_IT_WORKS_SUBHEADING);
    setSelectedIdx(0);
    setCarouselIndex(0);
  }

  function handleMediaPick(item: PickableMedia) {
    if (mediaTarget === 'videoThumb') {
      commit({
        ...data,
        videoPreview: {
          ...data.videoPreview,
          imageUrl: item.secureUrl,
          imageAlt: item.altText || item.title || data.videoPreview.imageAlt,
        },
      });
    } else if (mediaTarget === 'background') {
      commit({
        ...data,
        backgroundImageUrl: item.secureUrl,
      });
    }
    setMediaTarget(null);
  }

  const backdropSrc = resolvePreviewUrl(data.backgroundImageUrl);
  const videoThumbSrc = resolvePreviewUrl(data.videoPreview.imageUrl);
  const canvasStyle = backdropSrc
    ? {
        backgroundImage: `linear-gradient(to bottom, rgba(241, 245, 249, 0.92) 0%, rgba(241, 245, 249, 0.88) 50%, rgba(241, 245, 249, 0.94) 100%), url("${backdropSrc}")`,
      }
    : undefined;

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage How It Works Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#how-it-works</code> on <code>index.html</code> — frosted mountain backdrop, emerald-badge heading, video preview play button, 5-step carousel (4 visible at once), and bottom progress bar. Click any zone or step card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={addStep}
            title="Append a new step card to the carousel"
          >
            <Plus size={13} /> Add Step
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact 5 steps, video preview, and headline from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Switch to Standard Timeline
            </button>
          )}
        </div>
      </div>

      {/* Live Homepage Preview Canvas */}
      <div className="home-hiw-canvas" style={canvasStyle}>
        {/* Header Zone */}
        <div
          role="button"
          tabIndex={0}
          className={`home-hiw-header-preview${activeTab === 'header' ? ' is-selected' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('header');
            }
          }}
          title="Click to edit heading, emerald highlight badge, description & Learn More link"
        >
          {data.eyebrow.trim() && (
            <div className="home-hiw-eyebrow-pill">{data.eyebrow}</div>
          )}
          <h2 className="home-hiw-title">
            {data.titlePrefix ? <>{data.titlePrefix} </> : null}
            {data.titleHighlight ? (
              <span className="home-hiw-emerald-badge">{data.titleHighlight}</span>
            ) : null}
            {data.titleSuffix ? <> {data.titleSuffix}</> : null}
          </h2>
          <p className="home-hiw-desc">
            {sectionSubheading || DEFAULT_HOME_HOW_IT_WORKS_SUBHEADING}{' '}
            {data.ctaLabel.trim() && (
              <span className="home-hiw-inline-link">{data.ctaLabel}</span>
            )}
          </p>
        </div>

        {/* Centered Video Preview Button Zone */}
        {data.videoPreview.visible && (
          <div className="home-hiw-video-row">
            <button
              type="button"
              className={`home-hiw-video-btn${activeTab === 'media' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('media')}
              title={data.videoPreview.tooltip || 'Click to edit video preview thumbnail'}
            >
              <div className="home-hiw-video-thumb">
                {videoThumbSrc ? (
                  <img
                    src={videoThumbSrc}
                    alt={data.videoPreview.imageAlt || 'How Booking Works Video Preview'}
                    loading="lazy"
                  />
                ) : (
                  <div className="home-hiw-video-placeholder">No Thumb</div>
                )}
                <span className="home-hiw-video-play" aria-hidden="true">
                  <Play size={14} fill="#FFFFFF" color="#FFFFFF" />
                </span>
              </div>
            </button>
          </div>
        )}

        {/* Step Cards Carousel Viewport (4 visible on desktop, slides smoothly) */}
        <div className="home-hiw-carousel-viewport">
          {data.steps.length === 0 ? (
            <div className="home-regions-empty-strip">
              No steps configured yet. Click &ldquo;Add Step&rdquo; above to add Step 01.
            </div>
          ) : (
            <div
              className="home-hiw-cards-track"
              style={{
                transform: `translateX(calc(-${safeCarouselIndex} * (25% + 4px)))`,
              }}
            >
              {data.steps.map((step, idx) => {
                const isSelected = safeSelectedIdx === idx;
                return (
                  <div
                    key={`${step.id}-${idx}`}
                    role="button"
                    tabIndex={0}
                    className={`home-hiw-step-card${isSelected ? ' is-selected' : ''}`}
                    onClick={() => selectStep(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectStep(idx);
                      }
                    }}
                    title={`Click to edit ${step.badge || `Step ${idx + 1}`}: ${step.title}`}
                  >
                    {isSelected && <span className="home-hiw-editing-pill">Editing</span>}
                    <div className="home-hiw-icon-circle" aria-hidden="true">
                      {renderHowItWorksIcon(step.icon, 24)}
                    </div>
                    <span className="home-hiw-step-badge">
                      {step.badge || formatStepBadge(idx)}
                    </span>
                    <h3 className="home-hiw-step-title">
                      {step.title || `Untitled Step ${idx + 1}`}
                    </h3>
                    <p className="home-hiw-step-desc">
                      {step.description || 'Add concise step description…'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Controls & Emerald Progress Track */}
        <div className="home-hiw-bottom-bar">
          <div className="home-hiw-nav-btns">
            <button
              type="button"
              className={`home-hiw-nav-btn prev-btn${safeCarouselIndex <= 0 ? ' disabled' : ''}`}
              aria-label="Previous Step"
              disabled={safeCarouselIndex <= 0}
              onClick={() => setCarouselIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              className={`home-hiw-nav-btn next-btn${safeCarouselIndex >= maxCarouselIndex ? ' disabled' : ''}`}
              aria-label="Next Step"
              disabled={safeCarouselIndex >= maxCarouselIndex}
              onClick={() => setCarouselIndex((i) => Math.min(maxCarouselIndex, i + 1))}
            >
              <ChevronRight size={17} />
            </button>
          </div>
          <div className="home-hiw-progress-track" aria-label="Carousel progress">
            <div
              className="home-hiw-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {totalSteps > 0 && (
            <span className="home-hiw-carousel-count">
              {totalSteps > PREVIEW_VISIBLE_COUNT
                ? `Showing ${safeCarouselIndex + 1}–${Math.min(totalSteps, safeCarouselIndex + visibleCount)} of ${totalSteps}`
                : `${totalSteps} ${totalSteps === 1 ? 'step' : 'steps'}`}
            </span>
          )}
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="How It Works editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <Compass size={14} />
          <span>
            1. Selected Step
            {selectedStep?.title ? `: ${selectedStep.title}` : ''}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'steps'}
          className={`home-hero-tab${activeTab === 'steps' ? ' active' : ''}`}
          onClick={() => setActiveTab('steps')}
        >
          <Layers size={14} />
          <span>2. All Steps &amp; Order</span>
          <span className="home-hero-tab-count">{data.steps.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          <Type size={14} />
          <span>3. Header &amp; Inline CTA</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'media'}
          className={`home-hero-tab${activeTab === 'media' ? ' active' : ''}`}
          onClick={() => setActiveTab('media')}
        >
          <Film size={14} />
          <span>4. Video Preview &amp; Backdrop</span>
        </button>
      </div>

      {/* Tab 1: Selected Step Inspector */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedStep || safeSelectedIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
              No steps yet. Click &ldquo;Add Step&rdquo; above to create Step 01.
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Editing Step #{safeSelectedIdx + 1}: {selectedStep.title || 'Untitled Step'}
                  </h3>
                  <p className="home-hero-panel-sub">
                    Updates the live carousel card above in real time.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === 0}
                    onClick={() => moveStep(safeSelectedIdx, -1)}
                    title="Move step earlier"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === data.steps.length - 1}
                    onClick={() => moveStep(safeSelectedIdx, 1)}
                    title="Move step later"
                  >
                    <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicateStep(safeSelectedIdx)}
                  >
                    <Copy size={13} /> Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeStep(safeSelectedIdx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>

              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Step Badge, Heading &amp; Copy</strong>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Amber Step Pill Badge</label>
                    <input
                      value={selectedStep.badge}
                      onChange={(e) => updateStep(safeSelectedIdx, { badge: e.target.value })}
                      placeholder="Step 01"
                    />
                  </div>
                  <div className="form-field">
                    <label>Step Card Heading (H3)</label>
                    <input
                      value={selectedStep.title}
                      onChange={(e) => updateStep(safeSelectedIdx, { title: e.target.value })}
                      placeholder="Choose Your Trail"
                    />
                  </div>
                  <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                    <label>Step Description (Concise 1–2 lines)</label>
                    <RichTextarea
                      rows={2}
                      value={selectedStep.description}
                      onChange={(e) =>
                        updateStep(safeSelectedIdx, { description: e.target.value })
                      }
                      placeholder="Browse by region, difficulty level, or altitude profile."
                    />
                  </div>
                </div>
              </div>

              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Step Icon (Emerald Circle Badge)</strong>
                  <span style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                    Rendered as crisp inline SVG matching <code>index.html</code>
                  </span>
                </div>
                <div className="home-hiw-icon-picker">
                  {HOW_IT_WORKS_ICON_OPTIONS.map((opt) => {
                    const active = selectedStep.icon === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`home-hiw-icon-opt${active ? ' active' : ''}`}
                        onClick={() => updateStep(safeSelectedIdx, { icon: opt.value })}
                        title={opt.label}
                      >
                        <span className="home-hiw-icon-opt-glyph">
                          {renderHowItWorksIcon(opt.value, 18)}
                        </span>
                        <span className="home-hiw-icon-opt-label">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: All Steps Sortable Manager */}
      {activeTab === 'steps' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                All Journey Steps ({data.steps.length})
              </h3>
              <p className="home-hero-panel-sub">
                Desktop displays 4 step cards at a time with Prev/Next arrows and a progress bar.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {data.steps.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={autoNumberStepBadges}
                  title="Renumber all step badges sequentially (Step 01, Step 02, ...)"
                >
                  <Hash size={13} /> Auto-Number Badges
                </button>
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={addStep}>
                <Plus size={14} /> Add Step Card
              </button>
            </div>
          </div>

          {data.steps.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No steps added yet.
            </div>
          ) : (
            <div className="home-regions-manage-list">
              {data.steps.map((step, idx) => (
                <div key={`${step.id}-${idx}`} className="home-regions-manage-row">
                  <span className="home-hiw-manage-icon" aria-hidden="true">
                    {renderHowItWorksIcon(step.icon, 18)}
                  </span>
                  <div className="home-regions-manage-info">
                    <div className="home-regions-manage-title">
                      <span className="home-hiw-mini-badge">
                        {step.badge || formatStepBadge(idx)}
                      </span>
                      <span>{step.title || `Untitled Step ${idx + 1}`}</span>
                    </div>
                    <div className="home-regions-manage-sub">
                      {step.description || 'No description'}
                    </div>
                  </div>
                  <div className="home-regions-manage-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => selectStep(idx)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move up"
                      disabled={idx === 0}
                      onClick={() => moveStep(idx, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move down"
                      disabled={idx === data.steps.length - 1}
                      onClick={() => moveStep(idx, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Duplicate step"
                      onClick={() => duplicateStep(idx)}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Delete step"
                      onClick={() => removeStep(idx)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Header & Inline CTA */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Section Header, Emerald Brand Highlight &amp; Inline CTA
              </h3>
              <p className="home-hero-panel-sub">
                Controls the centered H2 with <code>.badge-emerald-highlight</code>, lead copy, and emerald Learn More link.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Split-Highlight Headline (H2)</strong>
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label>Headline Prefix</label>
                <input
                  value={data.titlePrefix}
                  onChange={(e) => commit({ ...data, titlePrefix: e.target.value })}
                  placeholder="How does"
                />
              </div>
              <div className="form-field">
                <label>Emerald Highlight Badge</label>
                <input
                  value={data.titleHighlight}
                  onChange={(e) => commit({ ...data, titleHighlight: e.target.value })}
                  placeholder="Namaste Hiking Trek"
                />
              </div>
              <div className="form-field">
                <label>Headline Suffix</label>
                <input
                  value={data.titleSuffix}
                  onChange={(e) => commit({ ...data, titleSuffix: e.target.value })}
                  placeholder="Work?"
                />
              </div>
              <div className="form-field">
                <label>Optional Top Pill / Eyebrow</label>
                <input
                  value={data.eyebrow}
                  onChange={(e) => commit({ ...data, eyebrow: e.target.value })}
                  placeholder="Leave blank to match live homepage"
                />
              </div>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Lead Description &amp; Inline Link</strong>
            </div>
            <div className="form-field">
              <label>Section Description</label>
              <RichTextarea
                rows={3}
                value={sectionSubheading}
                onChange={(e) => commit(data, e.target.value)}
                placeholder={DEFAULT_HOME_HOW_IT_WORKS_SUBHEADING}
              />
            </div>
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Inline Link Label</label>
                <input
                  value={data.ctaLabel}
                  onChange={(e) => commit({ ...data, ctaLabel: e.target.value })}
                  placeholder="Learn More →"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Inline Link URL / Slug</label>
                <input
                  value={data.ctaUrl}
                  onChange={(e) => commit({ ...data, ctaUrl: e.target.value })}
                  placeholder="custom-plan"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Video Preview & Mountain Backdrop */}
      {activeTab === 'media' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Video Preview Button &amp; Mountain Background
              </h3>
              <p className="home-hero-panel-sub">
                Controls the centered video thumbnail pill below the header and the frosted mountain photo behind the section.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Centered Video Preview Button</strong>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={data.videoPreview.visible}
                  onChange={(e) =>
                    commit({
                      ...data,
                      videoPreview: { ...data.videoPreview, visible: e.target.checked },
                    })
                  }
                />
                <span>Show Video Preview Button</span>
              </label>
            </div>

            {data.videoPreview.visible && (
              <>
                <div className="form-field">
                  <label>Video Thumbnail Image</label>
                  <div className="nht-img-field-row">
                    {videoThumbSrc && (
                      <img
                        src={videoThumbSrc}
                        alt={data.videoPreview.imageAlt || 'Video preview'}
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      style={{ flex: '1 1 240px' }}
                      value={data.videoPreview.imageUrl}
                      onChange={(e) =>
                        commit({
                          ...data,
                          videoPreview: { ...data.videoPreview, imageUrl: e.target.value },
                        })
                      }
                      placeholder="https://images.unsplash.com/photo-..."
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaTarget('videoThumb')}
                    >
                      <ImagePlus size={14} /> Choose Thumbnail
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Hover Tooltip Title</label>
                    <input
                      value={data.videoPreview.tooltip}
                      onChange={(e) =>
                        commit({
                          ...data,
                          videoPreview: { ...data.videoPreview, tooltip: e.target.value },
                        })
                      }
                      placeholder="Watch How Booking Works"
                    />
                  </div>
                  <div className="form-field">
                    <label>Thumbnail Alt Text</label>
                    <input
                      value={data.videoPreview.imageAlt}
                      onChange={(e) =>
                        commit({
                          ...data,
                          videoPreview: { ...data.videoPreview, imageAlt: e.target.value },
                        })
                      }
                      placeholder="How Booking Works Video Preview"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <label className="home-hero-toggle-label">
                    <input
                      type="checkbox"
                      checked={data.videoPreview.opensInquiryModal}
                      onChange={(e) =>
                        commit({
                          ...data,
                          videoPreview: {
                            ...data.videoPreview,
                            opensInquiryModal: e.target.checked,
                          },
                        })
                      }
                    />
                    <span>
                      Clicking opens the Inquiry / Booking Modal (<code>.open-inquiry-btn</code>)
                    </span>
                  </label>

                  {!data.videoPreview.opensInquiryModal && (
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>Custom Link / Video URL</label>
                      <input
                        value={data.videoPreview.actionUrl}
                        onChange={(e) =>
                          commit({
                            ...data,
                            videoPreview: { ...data.videoPreview, actionUrl: e.target.value },
                          })
                        }
                        placeholder="https://www.youtube.com/watch?v=... or /custom-plan"
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Section Frosted Mountain Backdrop</strong>
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Background Photo URL (overlaid with light slate glass gradient)</label>
              <div className="nht-img-field-row">
                {backdropSrc && (
                  <img
                    src={backdropSrc}
                    alt="Section backdrop preview"
                    className="nht-img-preview"
                  />
                )}
                <input
                  style={{ flex: '1 1 240px' }}
                  value={data.backgroundImageUrl}
                  onChange={(e) => commit({ ...data, backgroundImageUrl: e.target.value })}
                  placeholder="images/himalayan-bg.jpg"
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMediaTarget('background')}
                >
                  <ImagePlus size={14} /> Choose Backdrop
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {mediaTarget && (
        <MediaPickerModal
          title={
            mediaTarget === 'videoThumb'
              ? 'Choose Video Preview Thumbnail'
              : 'Choose Section Backdrop Image'
          }
          onSelect={handleMediaPick}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </div>
  );
}
