import { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  MapPin,
  Mountain,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  cloneDefaultHomePeakData,
  composePeakHeading,
  createBlankPeakCard,
  DEFAULT_HOME_PEAK_HEADING,
  DEFAULT_HOME_PEAK_SUBHEADING,
  HomePeakCard,
  HomePeakClimbingData,
  normalizeHomePeakClimbingData,
  PEAK_DIFFICULTY_OPTIONS,
  PEAK_ROUTE_SUGGESTIONS,
  serializeHomePeakClimbingContent,
} from '../lib/homePeakClimbingPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'cards' | 'header';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export interface HomePeakClimbingSectionEditorProps {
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

export function HomePeakClimbingSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomePeakClimbingSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [activeDotIdx, setActiveDotIdx] = useState<number>(0);
  const [peekDrawers, setPeekDrawers] = useState<boolean>(false);
  const [openDrawerIds, setOpenDrawerIds] = useState<Record<string, boolean>>({});
  const [newTagText, setNewTagText] = useState('');
  const [newHighlightText, setNewHighlightText] = useState('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);

  const data = useMemo(() => normalizeHomePeakClimbingData(contentJson), [contentJson]);

  const sectionSubheading =
    subheading !== null && subheading !== undefined ? subheading : DEFAULT_HOME_PEAK_SUBHEADING;

  const safeSelectedIdx =
    data.cards.length > 0 ? Math.min(selectedIdx, data.cards.length - 1) : -1;
  const selectedCard: HomePeakCard | null =
    safeSelectedIdx >= 0 ? data.cards[safeSelectedIdx] : null;

  function commit(
    nextData: HomePeakClimbingData,
    headingOverride?: string,
    subheadingOverride?: string
  ) {
    const computedHeading =
      headingOverride !== undefined ? headingOverride : composePeakHeading(nextData) || heading || DEFAULT_HOME_PEAK_HEADING;
    onChange({
      heading: computedHeading,
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomePeakClimbingContent(contentJson, nextData),
    });
  }

  function updateCard(idx: number, patch: Partial<HomePeakCard>) {
    const nextCards = data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    commit({ ...data, cards: nextCards });
  }

  function selectCard(idx: number, switchToInspector = true) {
    setSelectedIdx(idx);
    if (switchToInspector) setActiveTab('inspector');
  }

  function addCard() {
    const created = createBlankPeakCard(data.cards.length + 1);
    const nextCards = [...data.cards, created];
    commit({ ...data, cards: nextCards });
    setSelectedIdx(nextCards.length - 1);
    setActiveTab('inspector');
    requestAnimationFrame(() => {
      if (trackRef.current) {
        trackRef.current.scrollTo({ left: trackRef.current.scrollWidth, behavior: 'smooth' });
      }
    });
  }

  function duplicateCard(idx: number) {
    const orig = data.cards[idx];
    if (!orig) return;
    const copy: HomePeakCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
      inquiryTitle: `${orig.inquiryTitle || orig.title} (Copy)`,
      tags: [...orig.tags],
      highlights: [...orig.highlights],
    };
    const nextCards = [...data.cards.slice(0, idx + 1), copy, ...data.cards.slice(idx + 1)];
    commit({ ...data, cards: nextCards });
    setSelectedIdx(idx + 1);
  }

  function moveCard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.cards.length) return;
    const copy = data.cards.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, cards: copy });
    if (selectedIdx === idx) setSelectedIdx(target);
  }

  function removeCard(idx: number) {
    const nextCards = data.cards.filter((_, i) => i !== idx);
    commit({ ...data, cards: nextCards });
    if (nextCards.length === 0) {
      setSelectedIdx(0);
    } else {
      setSelectedIdx(Math.min(idx, nextCards.length - 1));
    }
  }

  function handleApplyDefaults() {
    const defaults = cloneDefaultHomePeakData();
    commit(defaults, DEFAULT_HOME_PEAK_HEADING, DEFAULT_HOME_PEAK_SUBHEADING);
    setSelectedIdx(0);
    setOpenDrawerIds({});
  }

  function toggleCardDrawer(cardKey: string) {
    setOpenDrawerIds((prev) => ({ ...prev, [cardKey]: !prev[cardKey] }));
  }

  function getScrollStep(): number {
    const el = trackRef.current;
    if (!el) return 290;
    const firstCard = el.querySelector<HTMLElement>('.home-peaks-card');
    if (!firstCard) return el.offsetWidth;
    const styles = window.getComputedStyle(el);
    const gap = parseFloat(styles.columnGap || styles.gap) || 18;
    return firstCard.offsetWidth + gap;
  }

  function scrollCarousel(dir: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * getScrollStep(), behavior: 'smooth' });
  }

  function scrollToDot(index: number) {
    const el = trackRef.current;
    if (!el) return;
    setActiveDotIdx(index);
    el.scrollTo({ left: index * getScrollStep(), behavior: 'smooth' });
  }

  function handleTrackScroll() {
    const el = trackRef.current;
    if (!el || data.cards.length === 0) return;
    const step = getScrollStep();
    if (step <= 0) return;
    const idx = Math.max(0, Math.min(Math.round(el.scrollLeft / step), data.cards.length - 1));
    if (idx !== activeDotIdx) setActiveDotIdx(idx);
  }

  function handleAddTag() {
    if (!selectedCard || safeSelectedIdx < 0) return;
    const cleaned = newTagText.trim().toUpperCase();
    if (!cleaned) return;
    if (!selectedCard.tags.includes(cleaned)) {
      updateCard(safeSelectedIdx, { tags: [...selectedCard.tags, cleaned] });
    }
    setNewTagText('');
  }

  function handleAddHighlight() {
    if (!selectedCard || safeSelectedIdx < 0) return;
    const cleaned = newHighlightText.trim();
    if (!cleaned) return;
    updateCard(safeSelectedIdx, { highlights: [...selectedCard.highlights, cleaned] });
    setNewHighlightText('');
  }

  function handleMediaPick(item: PickableMedia) {
    if (safeSelectedIdx >= 0 && selectedCard) {
      updateCard(safeSelectedIdx, {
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
            <Mountain size={13} />
            <span>Homepage Peak Climbing Carousel Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#peak-climbing</code> on <code>index.html</code> — 3-up horizontal carousel with full-bleed summit photography cards, emerald badge heading, expandable glassmorphic details drawers, carousel arrows, and pagination dots. Click any card to edit, or click <code>+</code> on a card to test its drawer.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-secondary btn-sm${peekDrawers ? ' is-active-toggle' : ''}`}
            onClick={() => setPeekDrawers((v) => !v)}
            title="Expand or collapse the glassmorphic details drawer on all peak cards"
          >
            {peekDrawers ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{peekDrawers ? 'Hide All Drawers' : 'Peek All Drawers'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={addCard}
          >
            <Plus size={13} /> Add Peak Card
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact 5 homepage peak climbing packages from index.html"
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

      {/* Live Interactive Peak Climbing Carousel Canvas */}
      <div className="home-peaks-canvas">
        {/* Centered Header Preview with .badge-emerald-highlight */}
        <div
          role="button"
          tabIndex={0}
          className={`home-regions-header-preview${activeTab === 'header' ? ' is-selected' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('header');
            }
          }}
          title="Click to edit section heading, highlight pill & description"
        >
          <h2 className="home-peaks-preview-title">
            {data.headingPrefix.trim() && <span>{data.headingPrefix.trim()} </span>}
            {data.headingHighlight.trim() && (
              <span className="home-peaks-emerald-badge">{data.headingHighlight.trim()}</span>
            )}
            {data.headingSuffix.trim() && <span> {data.headingSuffix.trim()}</span>}
            {!data.headingPrefix.trim() &&
              !data.headingHighlight.trim() &&
              !data.headingSuffix.trim() &&
              (heading || DEFAULT_HOME_PEAK_HEADING)}
          </h2>
          <p className="home-regions-preview-desc">
            {sectionSubheading || DEFAULT_HOME_PEAK_SUBHEADING}
          </p>
        </div>

        {/* 3-Up Carousel Wrapper with Floating Left & Right Arrows */}
        <div className="home-peaks-carousel-wrapper">
          {data.showCarouselArrows && data.cards.length > 1 && (
            <button
              type="button"
              className="home-peaks-arrow home-peaks-arrow--left"
              aria-label="Scroll peak carousel left"
              onClick={() => scrollCarousel(-1)}
            >
              <ArrowLeft size={16} />
            </button>
          )}

          <div
            ref={trackRef}
            className="home-peaks-track"
            onScroll={handleTrackScroll}
          >
            {data.cards.length === 0 ? (
              <div className="home-regions-empty-strip">
                No peak climbing packages yet. Click &ldquo;Add Peak Card&rdquo; to create one.
              </div>
            ) : (
              data.cards.map((card, idx) => {
                const cardKey = `${card.id}-${idx}`;
                const isSelected = safeSelectedIdx === idx;
                const isDrawerOpen = peekDrawers || Boolean(openDrawerIds[cardKey]);
                const imgSrc = resolvePreviewUrl(card.imageUrl);
                const starArray = Array.from({ length: card.starCount || 5 });

                return (
                  <article
                    key={cardKey}
                    role="button"
                    tabIndex={0}
                    className={`home-peaks-card${isSelected ? ' is-selected' : ''}${isDrawerOpen ? ' is-drawer-open' : ''}`}
                    onClick={() => selectCard(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectCard(idx);
                      }
                    }}
                    title={`Click to edit ${card.title || `Peak #${idx + 1}`}`}
                  >
                    {imgSrc ? (
                      <img
                        className="home-peaks-card-bg"
                        src={imgSrc}
                        alt={card.imageAlt || card.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="home-peaks-card-bg-placeholder">No Cover Photo</div>
                    )}
                    <div className="home-peaks-card-scrim" aria-hidden="true" />

                    {/* Top-Left White Duration Pill + Editing Indicator */}
                    <div className="home-peaks-card-top">
                      <span className="home-peaks-duration-pill">
                        <Clock size={12} />
                        <span>{card.duration || '18 Days'}</span>
                      </span>
                      {isSelected && <span className="home-peaks-editing-pill">Editing</span>}
                    </div>

                    {/* Expandable Glassmorphic Details Drawer (.trip-card-drawer) */}
                    <div
                      className="home-peaks-drawer"
                      aria-hidden={!isDrawerOpen}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectCard(idx);
                      }}
                    >
                      <div className="home-peaks-drawer-stack">
                        <div className="home-peaks-drawer-head">
                          <div>
                            <div className="home-peaks-drawer-title">
                              {card.title || 'Untitled Peak'}
                            </div>
                            <div className="home-peaks-drawer-sub">
                              {card.subregion || 'Himalayas, Nepal'}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="home-peaks-drawer-close"
                            aria-label="Close details preview"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (peekDrawers) {
                                setPeekDrawers(false);
                              } else {
                                toggleCardDrawer(cardKey);
                              }
                            }}
                          >
                            <X size={12} />
                          </button>
                        </div>

                        {card.tags.length > 0 && (
                          <div className="home-peaks-drawer-tags">
                            {card.tags.slice(0, 3).map((tag, tIdx) => (
                              <span key={tIdx} className="home-peaks-drawer-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="home-peaks-drawer-stats">
                          {card.maxAltitude && (
                            <>
                              <span>
                                Max: <strong>{card.maxAltitude}</strong>
                              </span>
                              <span>•</span>
                            </>
                          )}
                          {card.difficulty && (
                            <>
                              <span>
                                Level: <strong>{card.difficulty}</strong>
                              </span>
                              <span>•</span>
                            </>
                          )}
                          <span>
                            Duration: <strong>{card.duration || '—'}</strong>
                          </span>
                        </div>

                        <p className="home-peaks-drawer-summary">
                          {card.summary || 'Add expedition summary…'}
                        </p>

                        {card.highlights.length > 0 && (
                          <div className="home-peaks-drawer-highlights">
                            {card.highlights.slice(0, 3).map((hl, hIdx) => (
                              <div key={hIdx} className="home-peaks-drawer-hl">
                                <Check size={12} color="#10B981" strokeWidth={2.8} style={{ flexShrink: 0 }} />
                                <span>{hl}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="home-peaks-drawer-footer">
                        <span className="home-peaks-drawer-trust">
                          {card.trustNote || '✓ Licensed Local Operator'}
                        </span>
                        <span className="home-peaks-drawer-link">
                          {card.itineraryLinkLabel || 'Explore Peak Climbing →'}
                        </span>
                      </div>
                    </div>

                    {/* Full-Bleed Card Front Body (.trip-card-body) */}
                    <div className="home-peaks-card-body">
                      <div className="home-peaks-subregion">
                        <MapPin size={11} />
                        <span>{card.subregion || 'Himalayas, Nepal'}</span>
                      </div>

                      <h3 className="home-peaks-card-title">
                        {card.title || 'Untitled Peak'}
                      </h3>

                      <div className="home-peaks-rating">
                        <span className="home-peaks-stars">
                          {starArray.map((_, sIdx) => (
                            <Star key={sIdx} size={12} fill="#F59E0B" color="#F59E0B" />
                          ))}
                        </span>
                        <span>{card.ratingText || '5.0 · Verified'}</span>
                      </div>

                      <button
                        type="button"
                        className="home-peaks-trigger"
                        aria-expanded={isDrawerOpen}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectCard(idx, false);
                          toggleCardDrawer(cardKey);
                        }}
                      >
                        <span>{isDrawerOpen ? 'Hide details' : 'Trip highlights & details'}</span>
                        <span className="home-peaks-plus">
                          <Plus size={12} />
                        </span>
                      </button>

                      <div className="home-peaks-footer">
                        <div className="home-peaks-price-wrap">
                          <span className="home-peaks-price-label">
                            {card.priceLabel || 'Starting from'}
                          </span>
                          <span className="home-peaks-price-value">
                            {card.priceValue || '$2,200'}
                          </span>
                        </div>
                        <span className="home-peaks-cta">
                          {card.ctaLabel || 'Inquire Now'}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {data.showCarouselArrows && data.cards.length > 1 && (
            <button
              type="button"
              className="home-peaks-arrow home-peaks-arrow--right"
              aria-label="Scroll peak carousel right"
              onClick={() => scrollCarousel(1)}
            >
              <ArrowRight size={16} />
            </button>
          )}
        </div>

        {/* Carousel Pagination Dots */}
        {data.showCarouselDots && data.cards.length > 1 && (
          <div className="home-peaks-dots" role="tablist" aria-label="Peak carousel pagination">
            {data.cards.map((card, dIdx) => {
              const isActive = dIdx === Math.min(activeDotIdx, data.cards.length - 1);
              return (
                <button
                  key={`${card.id}-dot-${dIdx}`}
                  type="button"
                  className={`home-peaks-dot${isActive ? ' active' : ''}`}
                  aria-label={`Jump to ${card.title || `slide ${dIdx + 1}`}`}
                  onClick={() => scrollToDot(dIdx)}
                />
              );
            })}
          </div>
        )}

        {/* Bottom Outline CTA Button Preview */}
        {data.bottomCtaLabel.trim() && (
          <div className="home-regions-bottom-cta-row">
            <button
              type="button"
              className={`home-regions-outline-cta${activeTab === 'header' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('header')}
              title="Click to edit bottom CTA button"
            >
              {data.bottomCtaLabel}
            </button>
          </div>
        )}
      </div>

      {/* Workspace Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Peak climbing editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <Mountain size={14} />
          <span>
            1. Selected Peak{selectedCard?.title ? `: ${selectedCard.title}` : ''}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'cards'}
          className={`home-hero-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          <Layers size={14} />
          <span>2. All Peak Cards &amp; Order</span>
          <span className="home-hero-tab-count">{data.cards.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          <Type size={14} />
          <span>3. Header, Carousel &amp; CTA</span>
        </button>
      </div>

      {/* Tab 1: Selected Peak Card Inspector */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedCard || safeSelectedIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
              No peak climbing packages available. Click &ldquo;Add Peak Card&rdquo; above to start editing.
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Editing Peak Card #{safeSelectedIdx + 1}: {selectedCard.title || 'Untitled Peak'}
                  </h3>
                  <p className="home-hero-panel-sub">
                    Updates both the full-bleed card front and its expandable <code>.trip-card-drawer</code> in real time.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === 0}
                    onClick={() => moveCard(safeSelectedIdx, -1)}
                    title="Move card left"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === data.cards.length - 1}
                    onClick={() => moveCard(safeSelectedIdx, 1)}
                    title="Move card right"
                  >
                    <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicateCard(safeSelectedIdx)}
                  >
                    <Copy size={13} /> Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeCard(safeSelectedIdx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>

              {/* Card Front Details */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Card Front (Full-Bleed Photo, Duration Pill, Title, Rating &amp; Price CTA)</strong>
                </div>

                <div className="form-field">
                  <label>Peak Cover Photo</label>
                  <div className="nht-img-field-row">
                    {selectedCard.imageUrl && (
                      <img
                        src={resolvePreviewUrl(selectedCard.imageUrl)}
                        alt={selectedCard.imageAlt || selectedCard.title}
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      style={{ flex: '1 1 240px' }}
                      value={selectedCard.imageUrl}
                      onChange={(e) => updateCard(safeSelectedIdx, { imageUrl: e.target.value })}
                      placeholder="images/treks/mera-peak/..."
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
                    <label>Peak Title (H3)</label>
                    <input
                      value={selectedCard.title}
                      onChange={(e) => updateCard(safeSelectedIdx, { title: e.target.value })}
                      placeholder="Island Peak Climbing"
                    />
                  </div>
                  <div className="form-field">
                    <label>Subregion / Valley (Pin Label)</label>
                    <input
                      value={selectedCard.subregion}
                      onChange={(e) => updateCard(safeSelectedIdx, { subregion: e.target.value })}
                      placeholder="Solukhumbu, Everest Region"
                    />
                  </div>
                  <div className="form-field">
                    <label>Top-Left Duration Pill</label>
                    <input
                      value={selectedCard.duration}
                      onChange={(e) => updateCard(safeSelectedIdx, { duration: e.target.value })}
                      placeholder="20 Days"
                    />
                  </div>
                  <div className="form-field">
                    <label>Rating &amp; Review Count</label>
                    <input
                      value={selectedCard.ratingText}
                      onChange={(e) => updateCard(safeSelectedIdx, { ratingText: e.target.value })}
                      placeholder="5.0 · 58 reviews"
                    />
                  </div>
                  <div className="form-field">
                    <label>Price Caption</label>
                    <input
                      value={selectedCard.priceLabel}
                      onChange={(e) => updateCard(safeSelectedIdx, { priceLabel: e.target.value })}
                      placeholder="Starting from"
                    />
                  </div>
                  <div className="form-field">
                    <label>Price Display Value</label>
                    <input
                      value={selectedCard.priceValue}
                      onChange={(e) => updateCard(safeSelectedIdx, { priceValue: e.target.value })}
                      placeholder="$2,420"
                    />
                  </div>
                  <div className="form-field">
                    <label>Card CTA Button Text</label>
                    <input
                      value={selectedCard.ctaLabel}
                      onChange={(e) => updateCard(safeSelectedIdx, { ctaLabel: e.target.value })}
                      placeholder="Inquire Now"
                    />
                  </div>
                  <div className="form-field">
                    <label>Inquiry Modal Trip Name (data-trek-title)</label>
                    <input
                      value={selectedCard.inquiryTitle}
                      onChange={(e) => updateCard(safeSelectedIdx, { inquiryTitle: e.target.value })}
                      placeholder="Island Peak Climbing"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Destination / Itinerary URL</label>
                    <input
                      list="nht-peak-route-suggestions"
                      value={selectedCard.href}
                      onChange={(e) => updateCard(safeSelectedIdx, { href: e.target.value })}
                      placeholder="treks/mera-peak-climbing"
                    />
                    <datalist id="nht-peak-route-suggestions">
                      {PEAK_ROUTE_SUGGESTIONS.map((slug) => (
                        <option key={slug} value={slug} />
                      ))}
                    </datalist>
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Image Alt Text (Accessibility &amp; SEO)</label>
                    <input
                      value={selectedCard.imageAlt}
                      onChange={(e) => updateCard(safeSelectedIdx, { imageAlt: e.target.value })}
                      placeholder="Island Peak Climbing"
                    />
                  </div>
                </div>
              </div>

              {/* Expandable Details Drawer (.trip-card-drawer) */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Expandable Glassmorphic Drawer (Summit Stats, Tags, Highlights &amp; Trust Note)</strong>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Max Summit Elevation</label>
                    <input
                      value={selectedCard.maxAltitude}
                      onChange={(e) => updateCard(safeSelectedIdx, { maxAltitude: e.target.value })}
                      placeholder="6189 m"
                    />
                  </div>
                  <div className="form-field">
                    <label>Climbing Grade / Difficulty Level</label>
                    <input
                      list="nht-peak-difficulty-options"
                      value={selectedCard.difficulty}
                      onChange={(e) => updateCard(safeSelectedIdx, { difficulty: e.target.value })}
                      placeholder="Challenging"
                    />
                    <datalist id="nht-peak-difficulty-options">
                      {PEAK_DIFFICULTY_OPTIONS.map((lvl) => (
                        <option key={lvl} value={lvl} />
                      ))}
                    </datalist>
                  </div>
                  <div className="form-field">
                    <label>Drawer Trust Note (Bottom-Left)</label>
                    <input
                      value={selectedCard.trustNote}
                      onChange={(e) => updateCard(safeSelectedIdx, { trustNote: e.target.value })}
                      placeholder="✓ 100% Summit Success Rate"
                    />
                  </div>
                  <div className="form-field">
                    <label>Drawer Itinerary Link Label (Bottom-Right)</label>
                    <input
                      value={selectedCard.itineraryLinkLabel}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, { itineraryLinkLabel: e.target.value })
                      }
                      placeholder="Explore Peak Climbing →"
                    />
                  </div>
                </div>

                {/* Summit Tag Pills */}
                <div className="form-field">
                  <label>Drawer Tag Pills (Uppercase, up to 3)</label>
                  <div className="home-regions-tag-editor">
                    {selectedCard.tags.map((tag, tIdx) => (
                      <span key={`${tag}-${tIdx}`} className="home-regions-tag-chip">
                        <span>{tag}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${tag}`}
                          onClick={() =>
                            updateCard(safeSelectedIdx, {
                              tags: selectedCard.tags.filter((_, i) => i !== tIdx),
                            })
                          }
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                    <div className="home-regions-tag-input-row">
                      <input
                        value={newTagText}
                        onChange={(e) => setNewTagText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddTag();
                          }
                        }}
                        placeholder="Add tag (e.g. 6,189m SUMMIT)"
                      />
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleAddTag}
                      >
                        <Plus size={13} /> Add
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expedition Summary */}
                <div className="form-field">
                  <label>Drawer Expedition Summary</label>
                  <RichTextarea
                    rows={2}
                    value={selectedCard.summary}
                    onChange={(e) => updateCard(safeSelectedIdx, { summary: e.target.value })}
                    placeholder="Iconic trekking peak in Solukhumbu with breathtaking views of Lhotse and Ama Dablam."
                  />
                </div>

                {/* Emerald Checkmark Highlights */}
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Drawer Checkmark Highlights (Recommended: 3 key inclusions)</label>
                  <div className="home-peaks-hl-editor">
                    {selectedCard.highlights.map((hl, hIdx) => (
                      <div key={hIdx} className="home-peaks-hl-row">
                        <Check size={14} color="#059669" style={{ flexShrink: 0 }} />
                        <input
                          value={hl}
                          onChange={(e) => {
                            const next = selectedCard.highlights.slice();
                            next[hIdx] = e.target.value;
                            updateCard(safeSelectedIdx, { highlights: next });
                          }}
                          placeholder="IFMGA Lead Sherpa Guide"
                        />
                        <button
                          type="button"
                          className="nht-icon-btn"
                          title="Remove highlight"
                          onClick={() =>
                            updateCard(safeSelectedIdx, {
                              highlights: selectedCard.highlights.filter((_, i) => i !== hIdx),
                            })
                          }
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                    <div className="home-peaks-hl-add-row">
                      <input
                        value={newHighlightText}
                        onChange={(e) => setNewHighlightText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddHighlight();
                          }
                        }}
                        placeholder="Add checkmark highlight (e.g. Fixed Ropes & Gear Included)"
                      />
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleAddHighlight}
                      >
                        <Plus size={13} /> Add Highlight
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: All Peak Cards & Carousel Order Manager */}
      {activeTab === 'cards' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Peak Climbing Carousel Cards ({data.cards.length})
              </h3>
              <p className="home-hero-panel-sub">
                Desktop displays 3 full cards per frame (2 on tablet, 1 on mobile). Reorder slides, duplicate expeditions, or jump into a card&apos;s inspector.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={addCard}>
              <Plus size={14} /> Add Peak Package
            </button>
          </div>

          {data.cards.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No peak climbing cards configured yet.
            </div>
          ) : (
            <div className="home-regions-manage-list">
              {data.cards.map((card, idx) => (
                <div key={`${card.id}-${idx}`} className="home-regions-manage-row">
                  {card.imageUrl ? (
                    <img
                      src={resolvePreviewUrl(card.imageUrl)}
                      alt={card.title}
                      className="home-regions-manage-thumb"
                    />
                  ) : (
                    <span className="home-regions-manage-thumb home-regions-manage-thumb--empty">
                      #{idx + 1}
                    </span>
                  )}
                  <div className="home-regions-manage-info">
                    <div className="home-regions-manage-title">
                      <span>{card.title || 'Untitled Peak'}</span>
                      {card.maxAltitude && (
                        <span className="home-regions-mini-badge">{card.maxAltitude}</span>
                      )}
                      {card.duration && (
                        <span className="home-peaks-mini-pill">{card.duration}</span>
                      )}
                      {card.priceValue && (
                        <span className="home-peaks-mini-price">{card.priceValue}</span>
                      )}
                    </div>
                    <div className="home-regions-manage-sub">
                      {card.subregion || 'No valley'} · {card.difficulty || 'Challenging'} ·{' '}
                      {card.ratingText || '5.0'} · <code>/{card.href || 'peak-climbing-nepal'}</code>
                    </div>
                  </div>
                  <div className="home-regions-manage-actions">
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
                      disabled={idx === data.cards.length - 1}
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

      {/* Tab 3: Header, Emerald Highlight Pill, Carousel Controls & Bottom CTA */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Section Header, Emerald Highlight Badge &amp; Carousel Settings
              </h3>
              <p className="home-hero-panel-sub">
                Matches <code>h2.section-title</code> with inline <code>.badge-emerald-highlight</code>, carousel controls, and the bottom outline button.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Headline Composition (Prefix + Emerald Highlight Badge + Suffix)</strong>
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label>Heading Prefix</label>
                <input
                  value={data.headingPrefix}
                  onChange={(e) => commit({ ...data, headingPrefix: e.target.value })}
                  placeholder="Nepal"
                />
              </div>
              <div className="form-field">
                <label>Emerald Highlight Pill (.badge-emerald-highlight)</label>
                <input
                  value={data.headingHighlight}
                  onChange={(e) => commit({ ...data, headingHighlight: e.target.value })}
                  placeholder="Peak Climbing"
                />
              </div>
              <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                <label>Heading Suffix</label>
                <input
                  value={data.headingSuffix}
                  onChange={(e) => commit({ ...data, headingSuffix: e.target.value })}
                  placeholder="& Himalayan Expeditions"
                />
              </div>
              <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                <label>Section Description</label>
                <RichTextarea
                  rows={2}
                  value={sectionSubheading}
                  onChange={(e) => commit(data, undefined, e.target.value)}
                  placeholder={DEFAULT_HOME_PEAK_SUBHEADING}
                />
              </div>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Carousel Controls &amp; Bottom Outline CTA</strong>
            </div>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 14 }}>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={data.showCarouselArrows}
                  onChange={(e) => commit({ ...data, showCarouselArrows: e.target.checked })}
                />
                <span>Show Left / Right Floating Arrow Buttons</span>
              </label>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={data.showCarouselDots}
                  onChange={(e) => commit({ ...data, showCarouselDots: e.target.checked })}
                />
                <span>Show Pagination Track Dots</span>
              </label>
            </div>
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Bottom Outline Button Label</label>
                <input
                  value={data.bottomCtaLabel}
                  onChange={(e) => commit({ ...data, bottomCtaLabel: e.target.value })}
                  placeholder="View All Peak Climbing Expeditions →"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Bottom Outline Button Link</label>
                <input
                  value={data.bottomCtaUrl}
                  onChange={(e) => commit({ ...data, bottomCtaUrl: e.target.value })}
                  placeholder="peak-climbing-nepal"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {mediaPickerOpen && (
        <MediaPickerModal
          title="Choose Peak Expedition Cover Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
        />
      )}
    </div>
  );
}
