import { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  MapPin,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import {
  cloneDefaultHomeTourPackagesData,
  composeTourPackagesHeading,
  createBlankTourPackageCard,
  DEFAULT_HOME_TOUR_PACKAGES_SUBHEADING,
  HomeTourPackageCard,
  HomeTourPackagesData,
  normalizeHomeTourPackagesData,
  serializeHomeTourPackagesContent,
  TOUR_LEVEL_OPTIONS,
  TOUR_PACKAGE_ROUTE_SUGGESTIONS,
} from '../lib/homeTourPackagesPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'cards' | 'header';

interface CmsTourListItem {
  id: string;
  title: string;
  slug: string;
  category?: string;
  durationDays?: number;
  durationLabel?: string | null;
  priceAmount?: string | number | null;
  currency?: string | null;
  difficulty?: string | null;
  shortDescription?: string | null;
  status?: string;
  region?: { name?: string | null } | null;
  featuredImage?: { secureUrl?: string | null; altText?: string | null } | null;
}

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function formatTourPrice(currency: string | null | undefined, amount: string | number | null | undefined): string {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return '$390';
  const code = String(currency || 'USD').toUpperCase();
  const formatted = Number.isInteger(num) ? num.toLocaleString('en-US') : num.toFixed(0);
  return code === 'USD' ? `$${formatted}` : `${code} ${formatted}`;
}

function humanizeLevel(raw: string | null | undefined): string {
  const clean = String(raw || '').trim();
  if (!clean) return 'Easy';
  return clean
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export interface HomeTourPackagesSectionEditorProps {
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

export function HomeTourPackagesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeTourPackagesSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [peekDrawers, setPeekDrawers] = useState(false);
  const [openDrawerIdx, setOpenDrawerIdx] = useState<number | null>(null);
  const [newTagText, setNewTagText] = useState('');
  const [newHighlightText, setNewHighlightText] = useState('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  // Optional CMS Tours importer state
  const [showCmsImport, setShowCmsImport] = useState(false);
  const [cmsTours, setCmsTours] = useState<CmsTourListItem[]>([]);
  const [loadingCmsTours, setLoadingCmsTours] = useState(false);
  const [cmsToursError, setCmsToursError] = useState<string | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);

  const data = useMemo(
    () => normalizeHomeTourPackagesData(contentJson, heading),
    [contentJson, heading]
  );

  const sectionSubheading =
    subheading !== null && subheading !== undefined
      ? subheading
      : DEFAULT_HOME_TOUR_PACKAGES_SUBHEADING;

  const safeSelectedIdx =
    data.cards.length > 0 ? Math.min(selectedIdx, data.cards.length - 1) : -1;
  const selectedCard: HomeTourPackageCard | null =
    safeSelectedIdx >= 0 ? data.cards[safeSelectedIdx] : null;

  function commit(
    nextData: HomeTourPackagesData,
    subheadingOverride?: string
  ) {
    const composedHeading = composeTourPackagesHeading(
      nextData.headingPrefix,
      nextData.headingHighlight,
      nextData.headingSuffix
    );
    onChange({
      heading: composedHeading,
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomeTourPackagesContent(contentJson, nextData),
    });
  }

  function updateCard(idx: number, patch: Partial<HomeTourPackageCard>) {
    const nextCards = data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    commit({ ...data, cards: nextCards });
  }

  function selectCard(idx: number, switchToInspector = true) {
    setSelectedIdx(idx);
    if (switchToInspector) setActiveTab('inspector');
  }

  function addCard(card?: HomeTourPackageCard) {
    const created = card || createBlankTourPackageCard(data.cards.length + 1);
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
    const copy: HomeTourPackageCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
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
    if (openDrawerIdx === idx) setOpenDrawerIdx(target);
  }

  function removeCard(idx: number) {
    const nextCards = data.cards.filter((_, i) => i !== idx);
    commit({ ...data, cards: nextCards });
    if (openDrawerIdx === idx) setOpenDrawerIdx(null);
    if (nextCards.length === 0) {
      setSelectedIdx(0);
    } else if (selectedIdx >= nextCards.length) {
      setSelectedIdx(nextCards.length - 1);
    }
  }

  function handleApplyDefaults() {
    commit(cloneDefaultHomeTourPackagesData(), DEFAULT_HOME_TOUR_PACKAGES_SUBHEADING);
    setSelectedIdx(0);
    setOpenDrawerIdx(null);
  }

  function scrollCarousel(dir: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>('.home-tours-card');
    const step = card ? card.offsetWidth + 16 : 300;
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  }

  function scrollToCard(idx: number) {
    setSelectedIdx(idx);
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelectorAll<HTMLElement>('.home-tours-card')[idx];
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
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

  function updateHighlight(hlIdx: number, val: string) {
    if (!selectedCard || safeSelectedIdx < 0) return;
    const next = selectedCard.highlights.map((h, i) => (i === hlIdx ? val : h));
    updateCard(safeSelectedIdx, { highlights: next });
  }

  function moveHighlight(hlIdx: number, dir: -1 | 1) {
    if (!selectedCard || safeSelectedIdx < 0) return;
    const target = hlIdx + dir;
    if (target < 0 || target >= selectedCard.highlights.length) return;
    const copy = selectedCard.highlights.slice();
    const [moved] = copy.splice(hlIdx, 1);
    copy.splice(target, 0, moved);
    updateCard(safeSelectedIdx, { highlights: copy });
  }

  function removeHighlight(hlIdx: number) {
    if (!selectedCard || safeSelectedIdx < 0) return;
    updateCard(safeSelectedIdx, {
      highlights: selectedCard.highlights.filter((_, i) => i !== hlIdx),
    });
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

  async function handleToggleCmsImport() {
    const nextOpen = !showCmsImport;
    setShowCmsImport(nextOpen);
    if (nextOpen && cmsTours.length === 0 && !loadingCmsTours) {
      setLoadingCmsTours(true);
      setCmsToursError(null);
      try {
        const res = await apiRequest<CmsTourListItem[]>('/api/v1/admin/tours?limit=50');
        setCmsTours(Array.isArray(res.data) ? res.data : []);
      } catch {
        setCmsToursError('Could not load CMS tour packages right now.');
      } finally {
        setLoadingCmsTours(false);
      }
    }
  }

  function handleImportCmsTour(tour: CmsTourListItem) {
    const days = Number(tour.durationDays) || 4;
    const duration = tour.durationLabel?.trim() || `${days} Days`;
    const regionLabel = tour.region?.name?.trim() || 'Nepal';
    const categoryTag = tour.category ? tour.category.replace(/_/g, ' ').toUpperCase() : 'CULTURAL TOUR';
    const card: HomeTourPackageCard = {
      id: tour.slug || `tour-${tour.id}`,
      title: tour.title,
      subregion: regionLabel,
      duration,
      imageUrl: tour.featuredImage?.secureUrl || 'images/tours/kathmandu-cultural-heritage-tour/boudhanath-stupa-golden-hour.jpg',
      imageAlt: tour.featuredImage?.altText || tour.title,
      ratingScore: 5,
      ratingText: '5.0 · Verified reviews',
      priceLabel: 'Starting from',
      priceValue: formatTourPrice(tour.currency, tour.priceAmount),
      ctaLabel: 'Inquire Now',
      detailsTriggerLabel: 'Trip highlights & details',
      tags: [categoryTag, 'GUIDED TOUR', 'PRIVATE'],
      location: regionLabel,
      level: humanizeLevel(tour.difficulty),
      summary:
        tour.shortDescription?.trim() ||
        `Discover ${tour.title} with our licensed local Nepali guides and private transport.`,
      highlights: ['Licensed Local Guide', 'Private Transport', 'Curated Boutique Stays'],
      trustNote: '✓ Curated Local Tour',
      itineraryLinkLabel: 'View Tour Itinerary →',
      href: `tour/${tour.slug}`,
    };
    addCard(card);
    setShowCmsImport(false);
  }

  const isSelectedDrawerOpen =
    safeSelectedIdx >= 0 && (peekDrawers || openDrawerIdx === safeSelectedIdx);

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Tour Packages Carousel Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#tour-packages</code> on <code>index.html</code> — interactive carousel of full-bleed tour cards with duration pill, 5-star ratings, expandable glassmorphism details drawer, starting price, and Inquire Now CTA.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-secondary btn-sm${peekDrawers ? ' is-active-toggle' : ''}`}
            onClick={() => {
              setPeekDrawers((v) => !v);
              setOpenDrawerIdx(null);
            }}
            title="Flip open or close the expandable glassmorphism details drawer on every preview card"
          >
            {peekDrawers ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{peekDrawers ? 'Close All Drawers' : 'Peek All Drawers'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact 5 homepage tour packages from index.html"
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

      {/* Live Interactive Carousel Preview Canvas */}
      <div className="home-tours-canvas">
        {/* Centered Header Preview with Emerald Highlight Pill */}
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
          title="Click to edit section heading, emerald highlight pill & description"
        >
          <h2 className="home-tours-preview-title">
            {data.headingPrefix && <span>{data.headingPrefix} </span>}
            {data.headingHighlight && (
              <span className="home-tours-emerald-badge">{data.headingHighlight}</span>
            )}
            {data.headingSuffix && <span> {data.headingSuffix}</span>}
          </h2>
          <p className="home-regions-preview-desc">
            {sectionSubheading || DEFAULT_HOME_TOUR_PACKAGES_SUBHEADING}
          </p>
        </div>

        {/* Carousel Track + Floating Prev/Next Arrows */}
        <div className="home-tours-carousel-wrap">
          {data.showCarouselArrows && data.cards.length > 1 && (
            <button
              type="button"
              className="home-tours-arrow home-tours-arrow--left"
              onClick={() => scrollCarousel(-1)}
              aria-label="Scroll tour carousel left"
              title="Previous tour package"
            >
              <ArrowLeft size={16} />
            </button>
          )}

          <div ref={trackRef} className="home-tours-track">
            {data.cards.length === 0 ? (
              <div className="home-regions-empty-strip">
                No tour package cards yet. Click &ldquo;Add Tour Package&rdquo; below to create one.
              </div>
            ) : (
              data.cards.map((card, idx) => {
                const isSelected = safeSelectedIdx === idx;
                const isDrawerOpen = peekDrawers || openDrawerIdx === idx;
                const imgSrc = resolvePreviewUrl(card.imageUrl);
                const starCount = Math.min(5, Math.max(1, Math.round(card.ratingScore || 5)));

                return (
                  <article
                    key={`${card.id}-${idx}`}
                    role="button"
                    tabIndex={0}
                    className={`home-tours-card${isSelected ? ' is-selected' : ''}${isDrawerOpen ? ' is-drawer-open' : ''}`}
                    onClick={() => selectCard(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectCard(idx);
                      }
                    }}
                    title={`Click to edit ${card.title || `Tour #${idx + 1}`}`}
                  >
                    {imgSrc ? (
                      <img
                        className="home-tours-card-bg"
                        src={imgSrc}
                        alt={card.imageAlt || card.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="home-tours-card-bg-placeholder">No Cover Photo</div>
                    )}
                    <div className="home-tours-card-scrim" aria-hidden="true" />

                    {/* Top Duration Pill + Editing Indicator */}
                    <div className="home-tours-card-top">
                      <span className="home-tours-duration-pill">
                        <Clock size={12} />
                        <span>{card.duration || '4 Days'}</span>
                      </span>
                      {isSelected && <span className="home-tours-editing-pill">Editing</span>}
                    </div>

                    {/* Expandable Glassmorphism Details Drawer (stays above footer) */}
                    <div
                      className="home-tours-drawer"
                      aria-hidden={!isDrawerOpen}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectCard(idx);
                      }}
                    >
                      <div className="home-tours-drawer-stack">
                        <div className="home-tours-drawer-head">
                          <div>
                            <div className="home-tours-drawer-title">
                              {card.title || 'Untitled Tour'}
                            </div>
                            <div className="home-tours-drawer-sub">
                              {card.subregion || 'Nepal'}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="home-tours-drawer-close"
                            aria-label="Close drawer preview"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (peekDrawers) setPeekDrawers(false);
                              setOpenDrawerIdx(null);
                            }}
                          >
                            <X size={12} />
                          </button>
                        </div>

                        {card.tags.length > 0 && (
                          <div className="home-tours-drawer-tags">
                            {card.tags.slice(0, 3).map((tag, tIdx) => (
                              <span key={tIdx} className="home-tours-drawer-tag">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="home-tours-drawer-stats">
                          <span>
                            Location: <strong>{card.location || '—'}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Level: <strong>{card.level || 'Easy'}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Duration: <strong>{card.duration || '—'}</strong>
                          </span>
                        </div>

                        <p className="home-tours-drawer-summary">
                          {card.summary || 'Add a concise tour overview for the expandable details drawer…'}
                        </p>

                        {card.highlights.length > 0 && (
                          <div className="home-tours-drawer-hl-list">
                            {card.highlights.slice(0, 3).map((hl, hIdx) => (
                              <div key={hIdx} className="home-tours-drawer-hl">
                                <Check size={12} color="#10B981" strokeWidth={2.8} />
                                <span>{hl}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="home-tours-drawer-footer">
                        <span className="home-tours-drawer-trust">
                          {card.trustNote || '✓ Curated Local Tour'}
                        </span>
                        <span className="home-tours-drawer-link">
                          {card.itineraryLinkLabel || 'View Tour Itinerary →'}
                        </span>
                      </div>
                    </div>

                    {/* Card Front Body + Pinned Footer */}
                    <div className="home-tours-card-body">
                      <div className="home-tours-subregion">
                        <MapPin size={11} />
                        <span>{card.subregion || 'Nepal'}</span>
                      </div>
                      <h3 className="home-tours-card-title">{card.title || 'Untitled Tour'}</h3>
                      <div className="home-tours-rating">
                        <span className="home-tours-stars" aria-label={`${starCount} out of 5 stars`}>
                          {Array.from({ length: starCount }).map((_, sIdx) => (
                            <Star key={sIdx} size={12} fill="currentColor" stroke="none" />
                          ))}
                        </span>
                        <span>{card.ratingText || '5.0 · reviews'}</span>
                      </div>

                      <button
                        type="button"
                        className="home-tours-details-trigger"
                        aria-expanded={isDrawerOpen}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedIdx(idx);
                          if (peekDrawers) {
                            setPeekDrawers(false);
                            setOpenDrawerIdx(null);
                          } else {
                            setOpenDrawerIdx((prev) => (prev === idx ? null : idx));
                          }
                        }}
                      >
                        <span>{card.detailsTriggerLabel || 'Trip highlights & details'}</span>
                        <span className="home-tours-plus-circle">
                          <Plus size={12} />
                        </span>
                      </button>

                      <div className="home-tours-card-footer">
                        <div className="home-tours-price-wrap">
                          <span className="home-tours-price-label">
                            {card.priceLabel || 'Starting from'}
                          </span>
                          <span className="home-tours-price-val">
                            {card.priceValue || '$390'}
                          </span>
                        </div>
                        <span className="home-tours-cta-pill">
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
              className="home-tours-arrow home-tours-arrow--right"
              onClick={() => scrollCarousel(1)}
              aria-label="Scroll tour carousel right"
              title="Next tour package"
            >
              <ArrowRight size={16} />
            </button>
          )}
        </div>

        {/* Carousel Pagination Dots */}
        {data.showPaginationDots && data.cards.length > 1 && (
          <div className="home-tours-dots" role="tablist" aria-label="Tour package cards">
            {data.cards.map((card, idx) => {
              const active = safeSelectedIdx === idx;
              return (
                <button
                  key={`${card.id}-dot-${idx}`}
                  type="button"
                  className={`home-tours-dot${active ? ' active' : ''}`}
                  aria-label={`Jump to ${card.title || `Tour #${idx + 1}`}`}
                  onClick={() => scrollToCard(idx)}
                />
              );
            })}
          </div>
        )}

        {/* Bottom Outline CTA */}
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
      <div className="home-hero-tabs" role="tablist" aria-label="Tour packages carousel editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <MapPin size={14} />
          <span>
            1. Selected Tour{selectedCard?.title ? `: ${selectedCard.title}` : ''}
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
          <span>2. All Tour Cards</span>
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

      {/* Tab 1: Selected Tour Package Card Inspector */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedCard || safeSelectedIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
              No tour cards available yet.{' '}
              <button type="button" className="btn btn-primary btn-sm" onClick={() => addCard()}>
                <Plus size={13} /> Add Tour Package
              </button>
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Editing Tour #{safeSelectedIdx + 1}: {selectedCard.title || 'Untitled Tour'}
                  </h3>
                  <p className="home-hero-panel-sub">
                    Edits sync live to the full-bleed carousel preview above. Click the card&apos;s <strong>+</strong> bar to inspect its glassmorphism drawer.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className={`btn btn-secondary btn-sm${isSelectedDrawerOpen ? ' is-active-toggle' : ''}`}
                    onClick={() => {
                      if (peekDrawers) {
                        setPeekDrawers(false);
                        setOpenDrawerIdx(null);
                      } else {
                        setOpenDrawerIdx((prev) => (prev === safeSelectedIdx ? null : safeSelectedIdx));
                      }
                    }}
                  >
                    {isSelectedDrawerOpen ? <EyeOff size={13} /> : <Eye size={13} />}
                    <span>{isSelectedDrawerOpen ? 'Close Drawer' : 'Preview Drawer'}</span>
                  </button>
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

              {/* Subcard 1: Card Front */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Card Front (Full-Bleed Photo, Duration Pill, Title, Rating, Price &amp; CTA)</strong>
                </div>

                <div className="form-field">
                  <label>Full-Bleed Cover Photo</label>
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
                      placeholder="images/tours/kathmandu-cultural-heritage-tour/..."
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
                    <label>Tour Package Title</label>
                    <input
                      value={selectedCard.title}
                      onChange={(e) => updateCard(safeSelectedIdx, { title: e.target.value })}
                      placeholder="Kathmandu Valley Heritage Tour"
                    />
                  </div>
                  <div className="form-field">
                    <label>Subregion / Destination Line</label>
                    <input
                      value={selectedCard.subregion}
                      onChange={(e) => updateCard(safeSelectedIdx, { subregion: e.target.value })}
                      placeholder="Kathmandu, Patan & Bhaktapur"
                    />
                  </div>
                  <div className="form-field">
                    <label>Top-Left Duration Pill</label>
                    <input
                      value={selectedCard.duration}
                      onChange={(e) => updateCard(safeSelectedIdx, { duration: e.target.value })}
                      placeholder="5 Days"
                    />
                  </div>
                  <div className="form-field">
                    <label>Tour Detail Page URL / Slug</label>
                    <input
                      list="nht-tour-package-routes"
                      value={selectedCard.href}
                      onChange={(e) => updateCard(safeSelectedIdx, { href: e.target.value })}
                      placeholder="tour/kathmandu-cultural-heritage-tour"
                    />
                    <datalist id="nht-tour-package-routes">
                      {TOUR_PACKAGE_ROUTE_SUGGESTIONS.map((slug) => (
                        <option key={slug} value={slug} />
                      ))}
                    </datalist>
                  </div>
                  <div className="form-field">
                    <label>Star Count (1–5)</label>
                    <select
                      value={selectedCard.ratingScore}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, { ratingScore: Number(e.target.value) || 5 })
                      }
                    >
                      <option value={5}>★★★★★ (5 Stars)</option>
                      <option value={4}>★★★★ (4 Stars)</option>
                      <option value={3}>★★★ (3 Stars)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Rating &amp; Review Count Label</label>
                    <input
                      value={selectedCard.ratingText}
                      onChange={(e) => updateCard(safeSelectedIdx, { ratingText: e.target.value })}
                      placeholder="5.0 · 92 reviews"
                    />
                  </div>
                  <div className="form-field">
                    <label>Price Prefix Label</label>
                    <input
                      value={selectedCard.priceLabel}
                      onChange={(e) => updateCard(safeSelectedIdx, { priceLabel: e.target.value })}
                      placeholder="Starting from"
                    />
                  </div>
                  <div className="form-field">
                    <label>Starting Price</label>
                    <input
                      value={selectedCard.priceValue}
                      onChange={(e) => updateCard(safeSelectedIdx, { priceValue: e.target.value })}
                      placeholder="$450"
                    />
                  </div>
                  <div className="form-field">
                    <label>Primary CTA Button Label</label>
                    <input
                      value={selectedCard.ctaLabel}
                      onChange={(e) => updateCard(safeSelectedIdx, { ctaLabel: e.target.value })}
                      placeholder="Inquire Now"
                    />
                  </div>
                  <div className="form-field">
                    <label>Drawer Trigger Label</label>
                    <input
                      value={selectedCard.detailsTriggerLabel}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, { detailsTriggerLabel: e.target.value })
                      }
                      placeholder="Trip highlights & details"
                    />
                  </div>
                  <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                    <label>Image Alt Text (Accessibility &amp; SEO)</label>
                    <input
                      value={selectedCard.imageAlt}
                      onChange={(e) => updateCard(safeSelectedIdx, { imageAlt: e.target.value })}
                      placeholder="Kathmandu Valley Heritage Tour"
                    />
                  </div>
                </div>
              </div>

              {/* Subcard 2: Expandable Glassmorphism Details Drawer */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Expandable Details Drawer (Tags, Stats Bar, Summary, Highlights &amp; Trust Note)</strong>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Drawer Stat · Location</label>
                    <input
                      value={selectedCard.location}
                      onChange={(e) => updateCard(safeSelectedIdx, { location: e.target.value })}
                      placeholder="Kathmandu Valley"
                    />
                  </div>
                  <div className="form-field">
                    <label>Drawer Stat · Difficulty / Level</label>
                    <input
                      list="nht-tour-level-options"
                      value={selectedCard.level}
                      onChange={(e) => updateCard(safeSelectedIdx, { level: e.target.value })}
                      placeholder="Easy"
                    />
                    <datalist id="nht-tour-level-options">
                      {TOUR_LEVEL_OPTIONS.map((lvl) => (
                        <option key={lvl} value={lvl} />
                      ))}
                    </datalist>
                  </div>
                  <div className="form-field">
                    <label>Drawer Trust Note (Bottom Left)</label>
                    <input
                      value={selectedCard.trustNote}
                      onChange={(e) => updateCard(safeSelectedIdx, { trustNote: e.target.value })}
                      placeholder="✓ Best Seller Tour"
                    />
                  </div>
                  <div className="form-field">
                    <label>Drawer Itinerary Link Label (Bottom Right)</label>
                    <input
                      value={selectedCard.itineraryLinkLabel}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, { itineraryLinkLabel: e.target.value })
                      }
                      placeholder="View Tour Itinerary →"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Drawer Tag Pills (Uppercase, shown at top of drawer — up to 3)</label>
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
                        placeholder="Add tag (e.g. UNESCO SITES)"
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

                <div className="form-field">
                  <label>Drawer Summary (2–3 sentences)</label>
                  <RichTextarea
                    rows={2}
                    value={selectedCard.summary}
                    onChange={(e) => updateCard(safeSelectedIdx, { summary: e.target.value })}
                    placeholder="Explore seven UNESCO World Heritage Sites including Pashupatinath, Boudhanath, Swayambhunath…"
                  />
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Key Checkmark Highlights ({selectedCard.highlights.length})</label>
                  <div className="home-tours-hl-editor">
                    {selectedCard.highlights.map((hl, hlIdx) => (
                      <div key={hlIdx} className="home-tours-hl-row">
                        <span className="home-tours-hl-check" aria-hidden="true">
                          <Check size={13} />
                        </span>
                        <input
                          value={hl}
                          onChange={(e) => updateHighlight(hlIdx, e.target.value)}
                          placeholder="e.g. 7 UNESCO Heritage Sites"
                        />
                        <button
                          type="button"
                          className="nht-icon-btn"
                          title="Move up"
                          disabled={hlIdx === 0}
                          onClick={() => moveHighlight(hlIdx, -1)}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="nht-icon-btn"
                          title="Move down"
                          disabled={hlIdx === selectedCard.highlights.length - 1}
                          onClick={() => moveHighlight(hlIdx, 1)}
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="nht-icon-btn"
                          title="Remove highlight"
                          onClick={() => removeHighlight(hlIdx)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}

                    <div className="home-tours-hl-add">
                      <input
                        value={newHighlightText}
                        onChange={(e) => setNewHighlightText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddHighlight();
                          }
                        }}
                        placeholder="Add highlight bullet (e.g. Boutique Hotel Stay)"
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

      {/* Tab 2: All Tour Cards Manager */}
      {activeTab === 'cards' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Carousel Tour Packages ({data.cards.length})
              </h3>
              <p className="home-hero-panel-sub">
                Reorder cards in the homepage carousel, import directly from your CMS Tours catalog, or add a custom tour card.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void handleToggleCmsImport()}
              >
                <Download size={13} /> {showCmsImport ? 'Hide CMS Catalog' : 'Import from CMS Tours'}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => addCard()}
              >
                <Plus size={14} /> Add Tour Package
              </button>
            </div>
          </div>

          {showCmsImport && (
            <div className="home-tours-cms-import-box">
              <div className="home-tours-cms-import-head">
                <strong>Add a Tour Package from your CMS Tours Catalog</strong>
                <button
                  type="button"
                  className="nht-icon-btn"
                  aria-label="Close CMS tours list"
                  onClick={() => setShowCmsImport(false)}
                >
                  <X size={14} />
                </button>
              </div>
              {loadingCmsTours ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)', padding: '8px 0' }}>
                  Loading CMS tours…
                </div>
              ) : cmsToursError ? (
                <div style={{ fontSize: '0.82rem', color: '#b91c1c', padding: '8px 0' }}>
                  {cmsToursError}
                </div>
              ) : cmsTours.length === 0 ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)', padding: '8px 0' }}>
                  No tour packages found in the CMS catalog yet.
                </div>
              ) : (
                <div className="home-tours-cms-import-grid">
                  {cmsTours.map((tour) => {
                    const alreadyAdded = data.cards.some(
                      (c) =>
                        c.href.replace(/^\/+/, '').replace(/\.html$/i, '') === `tour/${tour.slug}` ||
                        c.title.toLowerCase() === tour.title.toLowerCase()
                    );
                    return (
                      <div key={tour.id} className="home-tours-cms-import-item">
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--nht-navy)' }}>
                            {tour.title}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--nht-muted)' }}>
                            {tour.durationLabel || `${tour.durationDays || 4} Days`} ·{' '}
                            {formatTourPrice(tour.currency, tour.priceAmount)} ·{' '}
                            <code>tour/{tour.slug}</code>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleImportCmsTour(tour)}
                        >
                          <Plus size={12} /> {alreadyAdded ? 'Add Again' : 'Add to Carousel'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {data.cards.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No tour cards in the carousel yet.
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
                      <span>{card.title || 'Untitled Tour'}</span>
                      <span className="home-regions-mini-badge">{card.duration || '—'}</span>
                      <span className="home-tours-price-badge">{card.priceValue || '—'}</span>
                    </div>
                    <div className="home-regions-manage-sub">
                      {card.subregion || 'No location'} · {card.ratingText || '5.0'} · Level:{' '}
                      {card.level || 'Easy'} · <code>/{card.href || '—'}</code>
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

      {/* Tab 3: Section Header, Carousel Controls & Bottom CTA */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Section Header, Carousel Controls &amp; Bottom CTA</h3>
              <p className="home-hero-panel-sub">
                Customize the emerald-highlighted H2 title, intro description, carousel arrows/dots, and the outline button underneath.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Heading Prefix (Before Pill)</label>
              <input
                value={data.headingPrefix}
                onChange={(e) => commit({ ...data, headingPrefix: e.target.value })}
                placeholder="Best"
              />
            </div>
            <div className="form-field">
              <label>Emerald Highlight Pill Text</label>
              <input
                value={data.headingHighlight}
                onChange={(e) => commit({ ...data, headingHighlight: e.target.value })}
                placeholder="Tour Packages"
              />
            </div>
            <div className="form-field">
              <label>Heading Suffix (After Pill)</label>
              <input
                value={data.headingSuffix}
                onChange={(e) => commit({ ...data, headingSuffix: e.target.value })}
                placeholder="in Nepal"
              />
            </div>
            <div className="form-field">
              <label>Carousel UI Controls</label>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', paddingTop: 8 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={data.showCarouselArrows}
                    onChange={(e) => commit({ ...data, showCarouselArrows: e.target.checked })}
                  />
                  <span>Show Left/Right Arrows</span>
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={data.showPaginationDots}
                    onChange={(e) => commit({ ...data, showPaginationDots: e.target.checked })}
                  />
                  <span>Show Pagination Dots</span>
                </label>
              </div>
            </div>
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Section Subtitle / Description</label>
              <RichTextarea
                rows={2}
                value={sectionSubheading}
                onChange={(e) => commit(data, e.target.value)}
                placeholder={DEFAULT_HOME_TOUR_PACKAGES_SUBHEADING}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Outline Button Label</label>
              <input
                value={data.bottomCtaLabel}
                onChange={(e) => commit({ ...data, bottomCtaLabel: e.target.value })}
                placeholder="Explore All Nepal Tour Packages →"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Outline Button Link</label>
              <input
                value={data.bottomCtaUrl}
                onChange={(e) => commit({ ...data, bottomCtaUrl: e.target.value })}
                placeholder="nepal-tour-packages"
              />
            </div>
          </div>
        </div>
      )}

      {mediaPickerOpen && (
        <MediaPickerModal
          title="Choose Tour Package Cover Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
        />
      )}
    </div>
  );
}
