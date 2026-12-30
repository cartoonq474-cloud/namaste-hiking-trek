import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Award,
  CalendarCheck,
  Compass,
  Copy,
  Headphones,
  HeartHandshake,
  ImagePlus,
  Layers,
  Leaf,
  Link2,
  MessageSquare,
  Mountain,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  ThumbsUp,
  Trash2,
  Type,
  Users,
} from 'lucide-react';
import {
  cloneDefaultHomeTrustSafetyData,
  composeTrustSafetyHeading,
  createBlankTrustSafetyPoint,
  DEFAULT_HOME_TRUST_SAFETY_HEADING,
  DEFAULT_HOME_TRUST_SAFETY_SUBHEADING,
  HomeTrustSafetyData,
  HomeTrustSafetyPhotoStat,
  HomeTrustSafetyPoint,
  normalizeHomeTrustSafetyData,
  serializeHomeTrustSafetyContent,
  TRUST_SAFETY_ICON_OPTIONS,
  TRUST_SAFETY_ROUTE_SUGGESTIONS,
  TrustSafetyActionType,
  TrustSafetyIconKey,
} from '../lib/homeTrustSafetyPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'points' | 'photo' | 'header';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export function renderTrustSafetyIcon(icon: TrustSafetyIconKey, size = 22) {
  switch (icon) {
    case 'users':
      return <Users size={size} strokeWidth={1.7} />;
    case 'medical':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="6" width="18" height="15" rx="3" />
          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M12 10v6" />
          <path d="M9 13h6" />
        </svg>
      );
    case 'thumbs-up':
      return <ThumbsUp size={size} strokeWidth={1.7} />;
    case 'star':
      return <Star size={size} strokeWidth={1.7} />;
    case 'leaf':
      return <Leaf size={size} strokeWidth={1.7} />;
    case 'calendar-check':
      return <CalendarCheck size={size} strokeWidth={1.7} />;
    case 'headphones':
      return <Headphones size={size} strokeWidth={1.7} />;
    case 'compass':
      return <Compass size={size} strokeWidth={1.7} />;
    case 'mountain':
      return <Mountain size={size} strokeWidth={1.7} />;
    case 'award':
      return <Award size={size} strokeWidth={1.7} />;
    case 'heart-handshake':
      return <HeartHandshake size={size} strokeWidth={1.7} />;
    case 'shield-check':
    default:
      return <ShieldCheck size={size} strokeWidth={1.7} />;
  }
}

export interface HomeTrustSafetySectionEditorProps {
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

export function HomeTrustSafetySectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeTrustSafetySectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [mediaPickerOpen, setMediaPickerOpen] = useState<boolean>(false);

  const data = useMemo(
    () => normalizeHomeTrustSafetyData(contentJson, heading),
    [contentJson, heading]
  );

  const sectionSubheading =
    subheading !== null && subheading !== undefined
      ? subheading
      : DEFAULT_HOME_TRUST_SAFETY_SUBHEADING;

  const totalPoints = data.points.length;
  const safeSelectedIdx = totalPoints > 0 ? Math.min(selectedIdx, totalPoints - 1) : -1;
  const selectedPoint: HomeTrustSafetyPoint | null =
    safeSelectedIdx >= 0 ? data.points[safeSelectedIdx] : null;

  function commit(nextData: HomeTrustSafetyData, nextSubheading?: string) {
    const composedHeading =
      composeTrustSafetyHeading(
        nextData.headingLine1,
        nextData.headingLine2Prefix,
        nextData.headingHighlight
      ) || DEFAULT_HOME_TRUST_SAFETY_HEADING;
    onChange({
      heading: composedHeading,
      ...(nextSubheading !== undefined ? { subheading: nextSubheading } : {}),
      contentJson: serializeHomeTrustSafetyContent(contentJson, nextData),
    });
  }

  function updatePhotoCard(patch: Partial<HomeTrustSafetyData['photoCard']>) {
    commit({ ...data, photoCard: { ...data.photoCard, ...patch } });
  }

  function updatePhotoStat(idx: number, patch: Partial<HomeTrustSafetyPhotoStat>) {
    const nextStats = data.photoCard.stats.map((st, i) => (i === idx ? { ...st, ...patch } : st));
    updatePhotoCard({ stats: nextStats });
  }

  function addPhotoStat() {
    updatePhotoCard({
      stats: [...data.photoCard.stats, { value: '100%', label: 'Licensed Local Crew' }],
    });
  }

  function removePhotoStat(idx: number) {
    updatePhotoCard({ stats: data.photoCard.stats.filter((_, i) => i !== idx) });
  }

  function movePhotoStat(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.photoCard.stats.length) return;
    const copy = data.photoCard.stats.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    updatePhotoCard({ stats: copy });
  }

  function updateCtaBar(patch: Partial<HomeTrustSafetyData['ctaBar']>) {
    commit({ ...data, ctaBar: { ...data.ctaBar, ...patch } });
  }

  function updatePoint(idx: number, patch: Partial<HomeTrustSafetyPoint>) {
    const nextPoints = data.points.map((pt, i) => (i === idx ? { ...pt, ...patch } : pt));
    commit({ ...data, points: nextPoints });
  }

  function selectPoint(idx: number, switchToInspector = true) {
    setSelectedIdx(idx);
    if (switchToInspector) setActiveTab('inspector');
  }

  function addPoint() {
    const created = createBlankTrustSafetyPoint(data.points.length + 1);
    const nextPoints = [...data.points, created];
    commit({ ...data, points: nextPoints });
    setSelectedIdx(nextPoints.length - 1);
    setActiveTab('inspector');
  }

  function duplicatePoint(idx: number) {
    const orig = data.points[idx];
    if (!orig) return;
    const copy: HomeTrustSafetyPoint = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    const nextPoints = [
      ...data.points.slice(0, idx + 1),
      copy,
      ...data.points.slice(idx + 1),
    ];
    commit({ ...data, points: nextPoints });
    setSelectedIdx(idx + 1);
    setActiveTab('inspector');
  }

  function movePoint(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.points.length) return;
    const copy = data.points.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, points: copy });
    if (safeSelectedIdx === idx) setSelectedIdx(target);
  }

  function removePoint(idx: number) {
    const nextPoints = data.points.filter((_, i) => i !== idx);
    commit({ ...data, points: nextPoints });
    setSelectedIdx(Math.max(0, Math.min(idx, nextPoints.length - 1)));
  }

  function handleApplyDefaults() {
    commit(cloneDefaultHomeTrustSafetyData(), DEFAULT_HOME_TRUST_SAFETY_SUBHEADING);
    setSelectedIdx(0);
  }

  function handleMediaPick(item: PickableMedia) {
    updatePhotoCard({
      imageUrl: item.secureUrl,
      imageAlt: item.altText || item.title || data.photoCard.imageAlt,
    });
    setMediaPickerOpen(false);
  }

  const photoPreviewUrl = resolvePreviewUrl(data.photoCard.imageUrl);

  return (
    <div className="home-hero-studio home-ts-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Trust &amp; Safety Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the live <code>#trust-safety</code> split editorial showcase on{' '}
            <code>index.html</code> — click the sticky office photo card, header, any trust pillar,
            or the bottom CTA bar to customize it directly.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact Trust & Safety section content from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
              title="Switch to the standard feature grid form"
            >
              Switch to Standard Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Visual Replica of .why-namaste-redesign-section */}
      <div className="home-ts-canvas">
        <div className="home-ts-split">
          {/* Left Column: Editorial Office Photo Card with Asymmetric Corners, Stats Scrim & Corner CTA */}
          <div className="home-ts-visual-col">
            <div
              role="button"
              tabIndex={0}
              className={`home-ts-photo-wrap${activeTab === 'photo' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('photo')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('photo');
                }
              }}
              title="Click to edit Editorial Office Photo, Overlay Stats & Corner Link"
            >
              <div className="home-ts-photo-frame">
                {photoPreviewUrl ? (
                  <img
                    src={photoPreviewUrl}
                    alt={data.photoCard.imageAlt || 'Kathmandu Office'}
                    className="home-ts-photo-img"
                    loading="lazy"
                  />
                ) : (
                  <div className="home-ts-photo-placeholder">Choose Office / Team Photo</div>
                )}
                <div className="home-ts-photo-scrim" aria-hidden="true" />
                <span className="home-ts-photo-tag">
                  {activeTab === 'photo' ? 'Editing Photo & Stats' : 'Photo & Stats'}
                </span>

                {data.photoCard.stats.length > 0 && (
                  <div className="home-ts-photo-stats">
                    {data.photoCard.stats.map((st, sIdx) => (
                      <div key={sIdx} className="home-ts-stat-slot">
                        {sIdx > 0 && <div className="home-ts-stat-divider" aria-hidden="true" />}
                        <div className="home-ts-stat">
                          <span className="home-ts-stat-num">{st.value || '—'}</span>
                          <span className="home-ts-stat-label">{st.label || 'Add stat label'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <span
                className="home-ts-corner-btn"
                title={`Corner button links to /${data.photoCard.cornerHref || 'why-us'}`}
                aria-hidden="true"
              >
                <ArrowUpRight size={18} strokeWidth={2.2} />
              </span>
            </div>
          </div>

          {/* Right Column: Editorial Header, 2-Column Trust Points Grid & Bottom CTA Bar */}
          <div className="home-ts-content-col">
            {/* Editorial Header */}
            <div
              role="button"
              tabIndex={0}
              className={`home-ts-header-preview${activeTab === 'header' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('header')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('header');
                }
              }}
              title="Click to edit Section Headline & Lead Description"
            >
              <h2 className="home-ts-main-title">
                {data.headingLine1 && (
                  <>
                    <span>{data.headingLine1}</span>
                    <br />
                  </>
                )}
                {data.headingLine2Prefix && <span>{data.headingLine2Prefix} </span>}
                {data.headingHighlight && (
                  <span className="home-ts-highlight">{data.headingHighlight}</span>
                )}
              </h2>
              <p className="home-ts-description">
                {sectionSubheading || 'Add a concise lead statement about your local expertise and safety standards…'}
              </p>
            </div>

            {/* 8-Point Editorial Grid (2 Columns) */}
            {data.points.length === 0 ? (
              <div className="home-ts-empty-grid">
                No trust pillars yet.{' '}
                <button type="button" className="btn btn-primary btn-sm" onClick={addPoint}>
                  <Plus size={13} /> Add First Trust Pillar
                </button>
              </div>
            ) : (
              <div className="home-ts-points-grid">
                {data.points.map((pt, idx) => {
                  const isSelected = safeSelectedIdx === idx && activeTab === 'inspector';
                  return (
                    <div
                      key={`${pt.id}-${idx}`}
                      role="button"
                      tabIndex={0}
                      className={`home-ts-point${isSelected ? ' is-selected' : ''}`}
                      onClick={() => selectPoint(idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectPoint(idx);
                        }
                      }}
                      title={`Click to edit "${pt.title || `Pillar #${idx + 1}`}"`}
                    >
                      <div className="home-ts-point-icon-rail" aria-hidden="true">
                        {renderTrustSafetyIcon(pt.icon, 21)}
                        <span className="home-ts-icon-dash" />
                      </div>
                      <div className="home-ts-point-body">
                        <div className="home-ts-point-head-row">
                          <h3 className="home-ts-point-title">{pt.title || `Trust Pillar #${idx + 1}`}</h3>
                          {isSelected && <span className="home-ts-editing-badge">Editing</span>}
                        </div>
                        <p className="home-ts-point-desc">
                          {pt.description || 'Add a clear description for this safety or service pillar…'}
                        </p>
                        <div className="home-ts-point-link-row">
                          <span className="home-ts-point-link">
                            <span>{pt.linkLabel || 'Learn more'}</span>
                            <span aria-hidden="true">↗</span>
                          </span>
                          <span
                            className={`home-ts-action-chip${pt.actionType === 'inquiry' ? ' is-inquiry' : ''}`}
                          >
                            {pt.actionType === 'inquiry' ? 'Inquiry Modal' : `/${pt.linkUrl || '—'}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Bottom Divider & CTA Bar */}
            <div
              role="button"
              tabIndex={0}
              className={`home-ts-cta-bar${activeTab === 'header' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('header')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('header');
                }
              }}
              title="Click to edit Bottom CTA Button & Supporting Note"
            >
              <span className="home-ts-cta-btn">
                <span>{data.ctaBar.ctaLabel || 'Plan Your Himalayan Trek'}</span>
                <span aria-hidden="true">↗</span>
              </span>
              <p className="home-ts-cta-note">
                {data.ctaBar.note || 'Direct local pricing, guaranteed departures & 24/7 Kathmandu support.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Focused Sub-Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Trust and safety editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <ShieldCheck size={14} />
          <span>
            Selected Pillar{selectedPoint ? ` (#${safeSelectedIdx + 1})` : ''}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'points'}
          className={`home-hero-tab${activeTab === 'points' ? ' active' : ''}`}
          onClick={() => setActiveTab('points')}
        >
          <Layers size={14} />
          <span>All Pillars ({totalPoints})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'photo'}
          className={`home-hero-tab${activeTab === 'photo' ? ' active' : ''}`}
          onClick={() => setActiveTab('photo')}
        >
          <ImagePlus size={14} />
          <span>Photo &amp; Stats ({data.photoCard.stats.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          <Type size={14} />
          <span>Header &amp; CTA Bar</span>
        </button>
      </div>

      {/* TAB 1: Selected Trust Pillar Inspector */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedPoint || safeSelectedIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '22px 14px' }}>
              No pillar selected.{' '}
              <button type="button" className="btn btn-primary btn-sm" onClick={addPoint}>
                <Plus size={13} /> Add Trust Pillar
              </button>
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Pillar #{safeSelectedIdx + 1}: {selectedPoint.title || 'Untitled Pillar'}
                  </h3>
                  <p className="home-hero-panel-sub">
                    Customize the emerald rail icon, headline, copy, and whether the link navigates
                    to a page or opens the quick inquiry modal.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === 0}
                    onClick={() => movePoint(safeSelectedIdx, -1)}
                    title="Move pillar up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === totalPoints - 1}
                    onClick={() => movePoint(safeSelectedIdx, 1)}
                    title="Move pillar down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicatePoint(safeSelectedIdx)}
                    title="Duplicate pillar"
                  >
                    <Copy size={13} /> Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={addPoint}
                  >
                    <Plus size={13} /> Add Pillar
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removePoint(safeSelectedIdx)}
                    title="Remove this pillar"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Icon Picker Grid */}
              <div className="form-field">
                <label>Rail Icon</label>
                <div className="home-ts-icon-picker">
                  {TRUST_SAFETY_ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`home-ts-icon-option${selectedPoint.icon === opt.value ? ' active' : ''}`}
                      onClick={() => updatePoint(safeSelectedIdx, { icon: opt.value })}
                    >
                      {renderTrustSafetyIcon(opt.value, 16)}
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Pillar Title</label>
                  <input
                    value={selectedPoint.title}
                    onChange={(e) => updatePoint(safeSelectedIdx, { title: e.target.value })}
                    placeholder="e.g. High Safety Standard"
                  />
                </div>

                <div className="form-field">
                  <label>Action Link Label</label>
                  <input
                    value={selectedPoint.linkLabel}
                    onChange={(e) => updatePoint(safeSelectedIdx, { linkLabel: e.target.value })}
                    placeholder="e.g. Explore safety protocols"
                  />
                </div>

                <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                  <label>Description</label>
                  <RichTextarea
                    rows={3}
                    value={selectedPoint.description}
                    onChange={(e) => updatePoint(safeSelectedIdx, { description: e.target.value })}
                    placeholder="Concise 1–2 sentence proof statement…"
                  />
                </div>

                <div className="form-field">
                  <label>Action Behavior</label>
                  <div className="home-ts-mode-toggle">
                    <button
                      type="button"
                      className={`home-ts-mode-btn${selectedPoint.actionType === 'link' ? ' active' : ''}`}
                      onClick={() =>
                        updatePoint(safeSelectedIdx, { actionType: 'link' as TrustSafetyActionType })
                      }
                    >
                      <Link2 size={14} /> Page Link
                    </button>
                    <button
                      type="button"
                      className={`home-ts-mode-btn${selectedPoint.actionType === 'inquiry' ? ' active' : ''}`}
                      onClick={() =>
                        updatePoint(safeSelectedIdx, {
                          actionType: 'inquiry' as TrustSafetyActionType,
                        })
                      }
                    >
                      <MessageSquare size={14} /> Open Inquiry Modal
                    </button>
                  </div>
                </div>

                {selectedPoint.actionType === 'link' ? (
                  <div className="form-field">
                    <label>Destination Page / Anchor URL</label>
                    <input
                      list="home-ts-route-suggestions"
                      value={selectedPoint.linkUrl}
                      onChange={(e) => updatePoint(safeSelectedIdx, { linkUrl: e.target.value })}
                      placeholder="e.g. why-us#safety-care"
                    />
                  </div>
                ) : (
                  <div className="form-field">
                    <label>Inquiry Modal Topic (`data-trek-title`)</label>
                    <input
                      value={selectedPoint.inquiryTitle}
                      onChange={(e) =>
                        updatePoint(safeSelectedIdx, { inquiryTitle: e.target.value })
                      }
                      placeholder="e.g. Guaranteed Departures"
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: All Trust Pillars Sortable Manager */}
      {activeTab === 'points' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">All Trust &amp; Safety Pillars ({totalPoints})</h3>
              <p className="home-hero-panel-sub">
                Reorder pillars in the 2-column editorial grid, duplicate entries, or add new safety
                and value guarantees. The live homepage uses 8 balanced points (2×4).
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={addPoint}>
              <Plus size={14} /> Add Pillar
            </button>
          </div>

          {data.points.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No pillars added yet.
            </div>
          ) : (
            <div className="home-ts-manage-list">
              {data.points.map((pt, idx) => (
                <div
                  key={`${pt.id}-${idx}`}
                  className={`home-ts-manage-row${safeSelectedIdx === idx ? ' is-current' : ''}`}
                >
                  <span className="home-ts-manage-icon" aria-hidden="true">
                    {renderTrustSafetyIcon(pt.icon, 17)}
                  </span>
                  <div className="home-ts-manage-info">
                    <div className="home-ts-manage-title">
                      <span>
                        {idx + 1}. {pt.title || 'Untitled Pillar'}
                      </span>
                      <span
                        className={`home-ts-action-chip${pt.actionType === 'inquiry' ? ' is-inquiry' : ''}`}
                      >
                        {pt.actionType === 'inquiry'
                          ? `Inquiry: ${pt.inquiryTitle || pt.title}`
                          : `Link: /${pt.linkUrl || '—'}`}
                      </span>
                    </div>
                    <div className="home-ts-manage-sub">
                      {pt.description || 'No description'}
                    </div>
                  </div>
                  <div className="home-ts-manage-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => selectPoint(idx)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move up"
                      disabled={idx === 0}
                      onClick={() => movePoint(idx, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move down"
                      disabled={idx === totalPoints - 1}
                      onClick={() => movePoint(idx, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Duplicate pillar"
                      onClick={() => duplicatePoint(idx)}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Remove pillar"
                      onClick={() => removePoint(idx)}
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

      {/* TAB 3: Left Editorial Photo Card & Overlay Stats */}
      {activeTab === 'photo' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Sticky Editorial Office Photo &amp; Overlay Stats</h3>
              <p className="home-hero-panel-sub">
                Controls the left portrait frame (with asymmetric rounded corners), bottom dark-emerald
                stats scrim, and floating emerald corner arrow link.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Editorial Photo Image</label>
              <div className="nht-img-field-row">
                {photoPreviewUrl && (
                  <img
                    src={photoPreviewUrl}
                    alt={data.photoCard.imageAlt || 'Preview'}
                    className="nht-img-preview"
                  />
                )}
                <input
                  value={data.photoCard.imageUrl}
                  onChange={(e) => updatePhotoCard({ imageUrl: e.target.value })}
                  placeholder="images/namaste-kathmandu-office.jpg"
                  style={{ flex: 1, minWidth: 200 }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMediaPickerOpen(true)}
                >
                  <ImagePlus size={14} /> Media Library
                </button>
              </div>
            </div>

            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Image Alt Text (SEO &amp; Accessibility)</label>
              <input
                value={data.photoCard.imageAlt}
                onChange={(e) => updatePhotoCard({ imageAlt: e.target.value })}
                placeholder="Namaste Hiking Trek Pvt. Ltd. licensed local office in Kathmandu, Nepal"
              />
            </div>

            <div className="form-field">
              <label>Corner Arrow Button URL</label>
              <input
                list="home-ts-route-suggestions"
                value={data.photoCard.cornerHref}
                onChange={(e) => updatePhotoCard({ cornerHref: e.target.value })}
                placeholder="why-us"
              />
            </div>

            <div className="form-field">
              <label>Corner Arrow Accessibility Label</label>
              <input
                value={data.photoCard.cornerAriaLabel}
                onChange={(e) => updatePhotoCard({ cornerAriaLabel: e.target.value })}
                placeholder="Discover why trekkers choose Namaste Hiking Trek"
              />
            </div>
          </div>

          <div className="home-ts-stats-editor">
            <div className="home-hero-panel-head" style={{ marginBottom: 10 }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--nht-navy)' }}>
                  Photo Overlay Stats ({data.photoCard.stats.length})
                </h4>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
                  Displayed inside the dark-emerald gradient at the bottom of the photo card (2 stats
                  recommended for clean balance).
                </p>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addPhotoStat}>
                <Plus size={13} /> Add Stat
              </button>
            </div>

            {data.photoCard.stats.map((st, sIdx) => (
              <div key={sIdx} className="home-ts-stat-edit-row">
                <span className="home-hero-clip-num">#{sIdx + 1}</span>
                <input
                  value={st.value}
                  onChange={(e) => updatePhotoStat(sIdx, { value: e.target.value })}
                  placeholder="e.g. 20+ or 5.0 ★"
                  style={{ maxWidth: 150, fontWeight: 700 }}
                />
                <input
                  value={st.label}
                  onChange={(e) => updatePhotoStat(sIdx, { label: e.target.value })}
                  placeholder="e.g. Years of Himalayan guiding"
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Move up"
                  disabled={sIdx === 0}
                  onClick={() => movePhotoStat(sIdx, -1)}
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Move down"
                  disabled={sIdx === data.photoCard.stats.length - 1}
                  onClick={() => movePhotoStat(sIdx, 1)}
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Remove stat"
                  onClick={() => removePhotoStat(sIdx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Header Headline & Bottom CTA Bar */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Editorial Header &amp; Bottom CTA Bar</h3>
              <p className="home-hero-panel-sub">
                Edit the two-line heading with the emerald highlight badge, lead paragraph, and the
                conversion bar below the 8 trust pillars.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Headline Line 1</label>
              <input
                value={data.headingLine1}
                onChange={(e) => commit({ ...data, headingLine1: e.target.value })}
                placeholder="Why Choose"
              />
            </div>
            <div className="form-field">
              <label>Headline Line 2 Prefix</label>
              <input
                value={data.headingLine2Prefix}
                onChange={(e) => commit({ ...data, headingLine2Prefix: e.target.value })}
                placeholder="Namaste"
              />
            </div>
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Emerald Highlight Pill Text</label>
              <input
                value={data.headingHighlight}
                onChange={(e) => commit({ ...data, headingHighlight: e.target.value })}
                placeholder="Hiking Trek?"
              />
            </div>
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Lead Description Paragraph</label>
              <RichTextarea
                rows={3}
                value={sectionSubheading}
                onChange={(e) => commit(data, e.target.value)}
                placeholder={DEFAULT_HOME_TRUST_SAFETY_SUBHEADING}
              />
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid var(--nht-border)',
              marginTop: 14,
              paddingTop: 16,
            }}
          >
            <h4 style={{ margin: '0 0 12px', fontSize: '0.92rem', color: 'var(--nht-navy)' }}>
              Bottom Divider &amp; CTA Bar
            </h4>
            <div className="cms-form-grid">
              <div className="form-field">
                <label>CTA Button Label</label>
                <input
                  value={data.ctaBar.ctaLabel}
                  onChange={(e) => updateCtaBar({ ctaLabel: e.target.value })}
                  placeholder="Plan Your Himalayan Trek"
                />
              </div>

              <div className="form-field">
                <label>CTA Button Behavior</label>
                <div className="home-ts-mode-toggle">
                  <button
                    type="button"
                    className={`home-ts-mode-btn${data.ctaBar.actionType === 'inquiry' ? ' active' : ''}`}
                    onClick={() => updateCtaBar({ actionType: 'inquiry' })}
                  >
                    <MessageSquare size={14} /> Open Inquiry Modal
                  </button>
                  <button
                    type="button"
                    className={`home-ts-mode-btn${data.ctaBar.actionType === 'link' ? ' active' : ''}`}
                    onClick={() => updateCtaBar({ actionType: 'link' })}
                  >
                    <Link2 size={14} /> Page Link
                  </button>
                </div>
              </div>

              {data.ctaBar.actionType === 'inquiry' ? (
                <div className="form-field">
                  <label>Inquiry Modal Topic (`data-trek-title`)</label>
                  <input
                    value={data.ctaBar.inquiryTitle}
                    onChange={(e) => updateCtaBar({ inquiryTitle: e.target.value })}
                    placeholder="Plan Your Himalayan Trek"
                  />
                </div>
              ) : (
                <div className="form-field">
                  <label>CTA Destination URL</label>
                  <input
                    list="home-ts-route-suggestions"
                    value={data.ctaBar.ctaUrl}
                    onChange={(e) => updateCtaBar({ ctaUrl: e.target.value })}
                    placeholder="custom-plan"
                  />
                </div>
              )}

              <div className="form-field">
                <label>Supporting CTA Note</label>
                <input
                  value={data.ctaBar.note}
                  onChange={(e) => updateCtaBar({ note: e.target.value })}
                  placeholder="Direct local pricing, guaranteed departures & 24/7 Kathmandu support."
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <datalist id="home-ts-route-suggestions">
        {TRUST_SAFETY_ROUTE_SUGGESTIONS.map((route) => (
          <option key={route} value={route} />
        ))}
      </datalist>

      {mediaPickerOpen && (
        <MediaPickerModal
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
          title="Select Kathmandu Office / Editorial Photo"
        />
      )}
    </div>
  );
}
