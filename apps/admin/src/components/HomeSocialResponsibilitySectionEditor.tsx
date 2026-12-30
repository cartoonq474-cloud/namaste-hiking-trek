import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bold,
  BookOpen,
  Copy,
  Eye,
  EyeOff,
  Globe,
  Heart,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  Leaf,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Type,
  Users,
} from 'lucide-react';
import {
  cloneDefaultHomeSocialResponsibilityData,
  createBlankCsrGalleryCard,
  createBlankCsrImpactPillar,
  CSR_CARD_SIZE_OPTIONS,
  CSR_FOCAL_POSITION_PRESETS,
  CSR_ICON_OPTIONS,
  CSR_ROUTE_SUGGESTIONS,
  CsrGalleryCardSize,
  CsrImpactIcon,
  DEFAULT_HOME_CSR_HEADING,
  DEFAULT_HOME_CSR_SUBHEADING,
  formatCsrSubheadingWithDefaultBold,
  HomeCsrGalleryCard,
  HomeCsrImpactPillar,
  HomeSocialResponsibilityData,
  normalizeHomeSocialResponsibilityData,
  parseCsrInlineBold,
  serializeHomeSocialResponsibilityContent,
} from '../lib/homeSocialResponsibilityPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'gallery' | 'pillars' | 'header';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function CsrPillarIconSvg({ icon }: { icon: CsrImpactIcon }) {
  switch (icon) {
    case 'heart':
      return <Heart size={18} strokeWidth={2.1} aria-hidden="true" />;
    case 'users':
      return <Users size={18} strokeWidth={2.1} aria-hidden="true" />;
    case 'shield':
      return <Shield size={18} strokeWidth={2.1} aria-hidden="true" />;
    case 'book':
      return <BookOpen size={18} strokeWidth={2.1} aria-hidden="true" />;
    case 'leaf':
      return <Leaf size={18} strokeWidth={2.1} aria-hidden="true" />;
    case 'globe':
    default:
      return <Globe size={18} strokeWidth={2.1} aria-hidden="true" />;
  }
}

export interface HomeSocialResponsibilitySectionEditorProps {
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

export function HomeSocialResponsibilitySectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeSocialResponsibilitySectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedCardIdx, setSelectedCardIdx] = useState<number>(0);
  const [selectedPillarIdx, setSelectedPillarIdx] = useState<number>(0);
  const [peekCaptions, setPeekCaptions] = useState<boolean>(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState<boolean>(false);

  const data = useMemo(
    () => normalizeHomeSocialResponsibilityData(contentJson),
    [contentJson]
  );

  const sectionHeading =
    heading !== null && heading !== undefined ? heading : DEFAULT_HOME_CSR_HEADING;
  const sectionSubheading = useMemo(
    () =>
      subheading !== null && subheading !== undefined
        ? formatCsrSubheadingWithDefaultBold(subheading)
        : DEFAULT_HOME_CSR_SUBHEADING,
    [subheading]
  );

  const subheadingSegments = useMemo(
    () => parseCsrInlineBold(sectionSubheading),
    [sectionSubheading]
  );

  const safeCardIdx =
    data.galleryCards.length > 0
      ? Math.min(selectedCardIdx, data.galleryCards.length - 1)
      : -1;
  const selectedCard: HomeCsrGalleryCard | null =
    safeCardIdx >= 0 ? data.galleryCards[safeCardIdx] : null;

  const safePillarIdx =
    data.impactPillars.length > 0
      ? Math.min(selectedPillarIdx, data.impactPillars.length - 1)
      : -1;

  const galleryGridTemplate = useMemo(() => {
    if (data.galleryCards.length === 0) return '1fr';
    return data.galleryCards
      .map((card) => (card.size === 'wide' ? '1.6fr' : '1fr'))
      .join(' ');
  }, [data.galleryCards]);

  function commit(
    nextData: HomeSocialResponsibilityData,
    headingOverride?: string,
    subheadingOverride?: string
  ) {
    onChange({
      ...(headingOverride !== undefined ? { heading: headingOverride } : {}),
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomeSocialResponsibilityContent(contentJson, nextData),
    });
  }

  function updateCard(idx: number, patch: Partial<HomeCsrGalleryCard>) {
    commit({
      ...data,
      galleryCards: data.galleryCards.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function selectCard(idx: number, switchToInspector = true) {
    setSelectedCardIdx(idx);
    if (switchToInspector) setActiveTab('inspector');
  }

  function addCard() {
    const created = createBlankCsrGalleryCard(data.galleryCards.length + 1);
    const nextCards = [...data.galleryCards, created];
    commit({ ...data, galleryCards: nextCards });
    setSelectedCardIdx(nextCards.length - 1);
    setActiveTab('inspector');
  }

  function duplicateCard(idx: number) {
    const orig = data.galleryCards[idx];
    if (!orig) return;
    const copy: HomeCsrGalleryCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    const nextCards = [
      ...data.galleryCards.slice(0, idx + 1),
      copy,
      ...data.galleryCards.slice(idx + 1),
    ];
    commit({ ...data, galleryCards: nextCards });
    setSelectedCardIdx(idx + 1);
  }

  function moveCard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.galleryCards.length) return;
    const copy = data.galleryCards.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, galleryCards: copy });
    if (safeCardIdx === idx) setSelectedCardIdx(target);
  }

  function removeCard(idx: number) {
    const nextCards = data.galleryCards.filter((_, i) => i !== idx);
    commit({ ...data, galleryCards: nextCards });
    setSelectedCardIdx(Math.max(0, Math.min(idx, nextCards.length - 1)));
  }

  function updatePillar(idx: number, patch: Partial<HomeCsrImpactPillar>) {
    commit({
      ...data,
      impactPillars: data.impactPillars.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  }

  function addPillar() {
    const created = createBlankCsrImpactPillar(data.impactPillars.length + 1);
    const nextPillars = [...data.impactPillars, created];
    commit({ ...data, impactPillars: nextPillars });
    setSelectedPillarIdx(nextPillars.length - 1);
    setActiveTab('pillars');
  }

  function movePillar(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.impactPillars.length) return;
    const copy = data.impactPillars.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, impactPillars: copy });
    if (safePillarIdx === idx) setSelectedPillarIdx(target);
  }

  function duplicatePillar(idx: number) {
    const orig = data.impactPillars[idx];
    if (!orig) return;
    const copy: HomeCsrImpactPillar = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    const nextPillars = [
      ...data.impactPillars.slice(0, idx + 1),
      copy,
      ...data.impactPillars.slice(idx + 1),
    ];
    commit({ ...data, impactPillars: nextPillars });
    setSelectedPillarIdx(idx + 1);
  }

  function removePillar(idx: number) {
    const nextPillars = data.impactPillars.filter((_, i) => i !== idx);
    commit({ ...data, impactPillars: nextPillars });
    setSelectedPillarIdx(Math.max(0, Math.min(idx, nextPillars.length - 1)));
  }

  function handleApplyDefaults() {
    commit(
      cloneDefaultHomeSocialResponsibilityData(),
      DEFAULT_HOME_CSR_HEADING,
      DEFAULT_HOME_CSR_SUBHEADING
    );
    setSelectedCardIdx(0);
    setSelectedPillarIdx(0);
  }

  function handleMediaPick(item: PickableMedia) {
    if (safeCardIdx >= 0 && selectedCard) {
      updateCard(safeCardIdx, {
        imageUrl: item.secureUrl,
        imageAlt: item.altText || item.title || selectedCard.imageAlt || selectedCard.title,
      });
    }
    setMediaPickerOpen(false);
  }

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Social Responsibility &amp; CSR Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#social-responsibility</code> on <code>index.html</code> — centered
            outreach story, 3 horizontal emerald impact pillars, 5-card asymmetric one-frame photo
            gallery (Tall <code>1fr</code> &amp; Wide <code>1.6fr</code> with hover descriptions),
            and centered CSR timeline CTA. Click any pillar or photo card below to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-secondary btn-sm${peekCaptions ? ' is-active-toggle' : ''}`}
            onClick={() => setPeekCaptions((v) => !v)}
            title="Show or hide the hover-reveal descriptions across all gallery cards"
          >
            {peekCaptions ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{peekCaptions ? 'Hide Hover Captions' : 'Peek All Captions'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact homepage CSR pillars, 5 photos, and CTA from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Switch to Standard Gallery
            </button>
          )}
        </div>
      </div>

      {/* Live Visual Canvas Mirroring #social-responsibility */}
      <div className="home-csr-canvas">
        {/* Centered Header & Story Block */}
        <div
          role="button"
          tabIndex={0}
          className={`home-csr-header-preview${activeTab === 'header' ? ' is-selected' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('header');
            }
          }}
          title="Click to edit section heading and outreach narrative"
        >
          <h2 className="home-csr-preview-title">
            {sectionHeading || DEFAULT_HOME_CSR_HEADING}
          </h2>
          <p className="home-csr-preview-desc">
            {subheadingSegments.length > 0
              ? subheadingSegments.map((seg, i) =>
                  seg.bold ? (
                    <strong key={i} className="home-csr-desc-strong">
                      {seg.text}
                    </strong>
                  ) : (
                    <span key={i}>{seg.text}</span>
                  )
                )
              : DEFAULT_HOME_CSR_SUBHEADING}
          </p>
        </div>

        {/* 3 Impact Pillars in 1 Horizontal Line (.csr-impact-row) */}
        <div
          className="home-csr-impact-row"
          style={{
            gridTemplateColumns: `repeat(${Math.min(4, Math.max(1, data.impactPillars.length))}, minmax(0, 1fr))`,
          }}
        >
          {data.impactPillars.map((pillar, pIdx) => {
            const isSelected = activeTab === 'pillars' && pIdx === safePillarIdx;
            return (
              <button
                key={`${pillar.id}-${pIdx}`}
                type="button"
                className={`home-csr-impact-card${isSelected ? ' is-selected' : ''}`}
                onClick={() => {
                  setSelectedPillarIdx(pIdx);
                  setActiveTab('pillars');
                }}
                title={`Click to edit ${pillar.title || `Impact Pillar #${pIdx + 1}`}`}
              >
                <span className="home-csr-impact-icon">
                  <CsrPillarIconSvg icon={pillar.icon} />
                </span>
                <span className="home-csr-impact-copy">
                  <span className="home-csr-impact-eyebrow">
                    {pillar.eyebrow || 'IMPACT PILLAR'}
                  </span>
                  <strong className="home-csr-impact-title">
                    {pillar.title || `Initiative #${pIdx + 1}`}
                  </strong>
                </span>
              </button>
            );
          })}
        </div>

        {/* 5-Card Asymmetric One-Frame Gallery Grid (.trekking-gallery-track) */}
        <div className="home-csr-gallery-bar">
          <div className="home-csr-gallery-meta">
            <span className="home-csr-gallery-pill">One-Frame CSR Gallery</span>
            <span className="home-csr-gallery-count">
              {data.galleryCards.length} {data.galleryCards.length === 1 ? 'card' : 'cards'} ·
              Desktop grid: <code>{galleryGridTemplate}</code>
            </span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addCard}>
            <Plus size={13} /> Add Gallery Card
          </button>
        </div>

        {data.galleryCards.length === 0 ? (
          <div className="home-csr-empty-gallery">
            No CSR gallery cards yet. Click &ldquo;Add Gallery Card&rdquo; or &ldquo;Load Homepage
            Defaults&rdquo; to populate the 5-card outreach collage.
          </div>
        ) : (
          <div
            className="home-csr-gallery-grid"
            style={{ gridTemplateColumns: galleryGridTemplate }}
          >
            {data.galleryCards.map((card, cIdx) => {
              const isSelected = cIdx === safeCardIdx;
              const imgUrl = resolvePreviewUrl(card.imageUrl);
              return (
                <article
                  key={`${card.id}-${cIdx}`}
                  role="button"
                  tabIndex={0}
                  className={`home-csr-gallery-card${card.size === 'wide' ? ' is-wide' : ' is-tall'}${isSelected ? ' is-selected' : ''}${peekCaptions ? ' is-peeking' : ''}`}
                  style={{
                    backgroundImage: imgUrl ? `url("${imgUrl}")` : undefined,
                    backgroundPosition: card.focalPosition || 'center center',
                  }}
                  onClick={() => selectCard(cIdx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectCard(cIdx);
                    }
                  }}
                  title={`Click to edit ${card.title || `Card #${cIdx + 1}`}`}
                >
                  <div className="home-csr-card-top">
                    <span className="home-csr-size-pill">
                      {card.size === 'wide' ? 'Wide · 1.6fr' : 'Tall · 1fr'}
                    </span>
                    {isSelected && <span className="home-csr-editing-pill">Editing</span>}
                  </div>

                  <div className="home-csr-card-overlay">
                    <span className="home-csr-card-badge">
                      {card.badge || 'COMMUNITY IMPACT'}
                    </span>
                    <h3 className="home-csr-card-title">
                      {card.title || `CSR Card #${cIdx + 1}`}
                    </h3>
                    <p className="home-csr-card-desc">
                      {card.description || 'Add hover-reveal impact description…'}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Centered CSR CTA Button Below Gallery (.csr-cta-wrap) */}
        {data.showCta && data.ctaLabel.trim() && (
          <div className="home-csr-cta-wrap">
            <button
              type="button"
              className={`home-csr-cta-btn${activeTab === 'header' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('header')}
              title="Click to edit CTA button label and destination link"
            >
              <span>{data.ctaLabel}</span>
              <ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Workspace Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Social responsibility editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <ImageIcon size={14} />
          <span>1. Selected Card{selectedCard?.title ? `: ${selectedCard.title}` : ''}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'gallery'}
          className={`home-hero-tab${activeTab === 'gallery' ? ' active' : ''}`}
          onClick={() => setActiveTab('gallery')}
        >
          <Layers size={14} />
          <span>2. Gallery Cards</span>
          <span className="home-hero-tab-count">{data.galleryCards.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pillars'}
          className={`home-hero-tab${activeTab === 'pillars' ? ' active' : ''}`}
          onClick={() => setActiveTab('pillars')}
        >
          <Heart size={14} />
          <span>3. Impact Pillars</span>
          <span className="home-hero-tab-count">{data.impactPillars.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          <Type size={14} />
          <span>4. Header, Story &amp; CTA</span>
        </button>
      </div>

      {/* Tab 1: Selected Gallery Card Inspector */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedCard || safeCardIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
              No gallery card selected. Add a gallery card to start editing.
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Editing Gallery Card #{safeCardIdx + 1}:{' '}
                    {selectedCard.title || 'Untitled CSR Card'}
                  </h3>
                  <p className="home-hero-panel-sub">
                    Controls the full-bleed photo, focal crop, Tall/Wide grid span, emerald badge,
                    and hover-reveal caption on the homepage collage.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeCardIdx === 0}
                    onClick={() => moveCard(safeCardIdx, -1)}
                    title="Move card left"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeCardIdx === data.galleryCards.length - 1}
                    onClick={() => moveCard(safeCardIdx, 1)}
                    title="Move card right"
                  >
                    <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicateCard(safeCardIdx)}
                  >
                    <Copy size={13} /> Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeCard(safeCardIdx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>

              {/* Photo, Size & Focal Position */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Photo, Aspect Span &amp; Focal Crop</strong>
                </div>

                <div className="form-field">
                  <label>CSR Outreach Photo</label>
                  <div className="nht-img-field-row">
                    {selectedCard.imageUrl && (
                      <img
                        src={resolvePreviewUrl(selectedCard.imageUrl)}
                        alt={selectedCard.imageAlt || selectedCard.title}
                        className="nht-img-preview"
                        style={{ objectPosition: selectedCard.focalPosition || 'center center' }}
                      />
                    )}
                    <input
                      style={{ flex: '1 1 240px' }}
                      value={selectedCard.imageUrl}
                      onChange={(e) => updateCard(safeCardIdx, { imageUrl: e.target.value })}
                      placeholder="images/csr/csr-sponsored-students-pair.webp"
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
                  <div className="form-field">
                    <label>Desktop Grid Span (Card Width)</label>
                    <select
                      value={selectedCard.size}
                      onChange={(e) =>
                        updateCard(safeCardIdx, {
                          size: e.target.value as CsrGalleryCardSize,
                        })
                      }
                    >
                      {CSR_CARD_SIZE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label>Photo Focal Position (CSS background-position)</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input
                        style={{ flex: 1 }}
                        value={selectedCard.focalPosition}
                        onChange={(e) =>
                          updateCard(safeCardIdx, { focalPosition: e.target.value })
                        }
                        placeholder="center 15%"
                      />
                      <select
                        aria-label="Focal position presets"
                        value={
                          CSR_FOCAL_POSITION_PRESETS.some(
                            (p) => p.value === selectedCard.focalPosition
                          )
                            ? selectedCard.focalPosition
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            updateCard(safeCardIdx, { focalPosition: e.target.value });
                          }
                        }}
                        style={{ width: 170 }}
                      >
                        <option value="">Quick preset…</option>
                        {CSR_FOCAL_POSITION_PRESETS.map((preset) => (
                          <option key={preset.value} value={preset.value}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Overlay Copy */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Overlay Badge, Headline &amp; Hover Description</strong>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Emerald Category Badge (Uppercase)</label>
                    <input
                      value={selectedCard.badge}
                      onChange={(e) =>
                        updateCard(safeCardIdx, { badge: e.target.value.toUpperCase() })
                      }
                      placeholder="STUDENT SPONSORSHIP"
                    />
                  </div>
                  <div className="form-field">
                    <label>Card Title</label>
                    <input
                      value={selectedCard.title}
                      onChange={(e) => updateCard(safeCardIdx, { title: e.target.value })}
                      placeholder="Multi-Year Education Support"
                    />
                  </div>
                  <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                    <label>Hover-Reveal Description</label>
                    <RichTextarea
                      rows={3}
                      value={selectedCard.description}
                      onChange={(e) => updateCard(safeCardIdx, { description: e.target.value })}
                      placeholder="Sponsoring rural Himalayan students across academic years..."
                    />
                  </div>
                  <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                    <label>Image Alt Text (Accessibility &amp; SEO)</label>
                    <input
                      value={selectedCard.imageAlt}
                      onChange={(e) => updateCard(safeCardIdx, { imageAlt: e.target.value })}
                      placeholder="Sponsored rural Himalayan students supported by Namaste Hiking Trek"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: All Gallery Cards Manager */}
      {activeTab === 'gallery' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                CSR Photo Collage Cards ({data.galleryCards.length})
              </h3>
              <p className="home-hero-panel-sub">
                Homepage displays 5 cards in one frame (Card #2 Wide <code>1.6fr</code>, others Tall{' '}
                <code>1fr</code>). Reorder, toggle Wide/Tall, or add new outreach moments.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={addCard}>
              <Plus size={14} /> Add Gallery Card
            </button>
          </div>

          {data.galleryCards.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No gallery cards configured yet.
            </div>
          ) : (
            <div className="home-csr-manage-list">
              {data.galleryCards.map((card, idx) => (
                <div
                  key={`${card.id}-${idx}`}
                  className={`home-csr-manage-row${idx === safeCardIdx ? ' is-current' : ''}`}
                >
                  {card.imageUrl ? (
                    <img
                      src={resolvePreviewUrl(card.imageUrl)}
                      alt={card.title}
                      className="home-csr-manage-thumb"
                      style={{ objectPosition: card.focalPosition || 'center center' }}
                    />
                  ) : (
                    <span className="home-csr-manage-thumb home-csr-manage-thumb--empty">
                      #{idx + 1}
                    </span>
                  )}
                  <div className="home-csr-manage-info">
                    <div className="home-csr-manage-title">
                      <span>{card.title || `CSR Card #${idx + 1}`}</span>
                      {card.badge && <span className="home-csr-mini-badge">{card.badge}</span>}
                      <span className="home-csr-mini-size">
                        {card.size === 'wide' ? 'Wide (1.6fr)' : 'Tall (1fr)'}
                      </span>
                    </div>
                    <div className="home-csr-manage-sub">
                      {card.description || 'No description'} · Focal:{' '}
                      <code>{card.focalPosition || 'center'}</code>
                    </div>
                  </div>
                  <div className="home-csr-manage-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        updateCard(idx, { size: card.size === 'wide' ? 'tall' : 'wide' })
                      }
                      title="Toggle between Tall (1fr) and Wide (1.6fr)"
                    >
                      {card.size === 'wide' ? 'Make Tall' : 'Make Wide'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => selectCard(idx)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move up"
                      disabled={idx === 0}
                      onClick={() => moveCard(idx, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move down"
                      disabled={idx === data.galleryCards.length - 1}
                      onClick={() => moveCard(idx, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Duplicate card"
                      onClick={() => duplicateCard(idx)}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Delete card"
                      onClick={() => removeCard(idx)}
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

      {/* Tab 3: Impact Pillars (3 Horizontal Cards) */}
      {activeTab === 'pillars' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Impact Pillars Row ({data.impactPillars.length})
              </h3>
              <p className="home-hero-panel-sub">
                Displayed in one horizontal line right below the outreach narrative (3 pillars
                recommended for balanced desktop framing).
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={addPillar}>
              <Plus size={14} /> Add Impact Pillar
            </button>
          </div>

          {data.impactPillars.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No impact pillars yet. Click &ldquo;Add Impact Pillar&rdquo; to add one.
            </div>
          ) : (
            <div className="home-csr-pillar-manager-list">
              {data.impactPillars.map((pillar, idx) => (
                <div
                  key={`${pillar.id}-${idx}`}
                  className={`home-csr-pillar-manager-row${idx === safePillarIdx ? ' is-current' : ''}`}
                  onClick={() => setSelectedPillarIdx(idx)}
                >
                  <span className="home-csr-impact-icon">
                    <CsrPillarIconSvg icon={pillar.icon} />
                  </span>
                  <div className="home-csr-pillar-fields">
                    <select
                      aria-label={`Pillar ${idx + 1} icon`}
                      value={pillar.icon}
                      onChange={(e) =>
                        updatePillar(idx, { icon: e.target.value as CsrImpactIcon })
                      }
                    >
                      {CSR_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      aria-label={`Pillar ${idx + 1} eyebrow`}
                      value={pillar.eyebrow}
                      onChange={(e) =>
                        updatePillar(idx, { eyebrow: e.target.value.toUpperCase() })
                      }
                      placeholder="EMERGENCY RELIEF"
                    />
                    <input
                      aria-label={`Pillar ${idx + 1} title`}
                      value={pillar.title}
                      onChange={(e) => updatePillar(idx, { title: e.target.value })}
                      placeholder="Rasuwa & Nuwakot Floods"
                    />
                  </div>
                  <div className="home-csr-manage-actions">
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move up"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        movePillar(idx, -1);
                      }}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Move down"
                      disabled={idx === data.impactPillars.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        movePillar(idx, 1);
                      }}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Duplicate pillar"
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicatePillar(idx);
                      }}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      title="Remove pillar"
                      onClick={(e) => {
                        e.stopPropagation();
                        removePillar(idx);
                      }}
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

      {/* Tab 4: Section Header, Outreach Narrative & CTA Button */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Section Header, Outreach Story &amp; CTA</h3>
              <p className="home-hero-panel-sub">
                Customize the centered title, outreach fund statement (wrap words in{' '}
                <code>**double asterisks**</code> for bold emphasis), and the bottom CSR timeline
                button.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="form-field">
              <label>Section Heading</label>
              <input
                value={sectionHeading}
                onChange={(e) => commit(data, e.target.value)}
                placeholder={DEFAULT_HOME_CSR_HEADING}
              />
            </div>

            <div className="form-field" style={{ marginBottom: 0 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 4,
                }}
              >
                <label style={{ marginBottom: 0 }}>Outreach Narrative</label>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.74rem',
                    color: 'var(--nht-muted)',
                  }}
                >
                  <Bold size={12} /> Use <code>**Fund Name**</code> to bold phrases
                </span>
              </div>
              <RichTextarea
                rows={4}
                value={sectionSubheading}
                onChange={(e) => commit(data, undefined, e.target.value)}
                placeholder={DEFAULT_HOME_CSR_SUBHEADING}
              />
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Bottom CSR Timeline CTA Button</strong>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={data.showCta}
                  onChange={(e) => commit({ ...data, showCta: e.target.checked })}
                />
                <span>Show CTA Button</span>
              </label>
            </div>

            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>CTA Button Label</label>
                <input
                  value={data.ctaLabel}
                  disabled={!data.showCta}
                  onChange={(e) => commit({ ...data, ctaLabel: e.target.value })}
                  placeholder="Explore Our 10-Year CSR Record & Timeline"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>CTA Destination URL / Slug</label>
                <input
                  list="nht-csr-cta-routes"
                  value={data.ctaUrl}
                  disabled={!data.showCta}
                  onChange={(e) => commit({ ...data, ctaUrl: e.target.value })}
                  placeholder="csr"
                />
                <datalist id="nht-csr-cta-routes">
                  {CSR_ROUTE_SUGGESTIONS.map((route) => (
                    <option key={route} value={route} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>
        </div>
      )}

      {mediaPickerOpen && (
        <MediaPickerModal
          title="Choose CSR Outreach Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
        />
      )}
    </div>
  );
}
