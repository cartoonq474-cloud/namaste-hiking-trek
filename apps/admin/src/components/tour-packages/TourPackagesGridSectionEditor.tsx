import { useMemo, useState } from 'react';
import {
  ArrowDown,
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
  MessageSquare,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import {
  cloneDefaultTourPackagesGridData,
  createBlankTourGridCard,
  normalizeTourPackagesGridData,
  resolveTourPackagesPreviewUrl,
  serializeTourPackagesGridContent,
  TOUR_HUB_LEVEL_OPTIONS,
  TOUR_HUB_ROUTE_SUGGESTIONS,
  TourPackageGridCard,
  TourPackagesGridData,
} from '../../lib/nepalTourPackagesPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { TourPackagesSectionEditorBaseProps } from './TourPackagesHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

type GridEditorTab = 'card' | 'drawer' | 'list' | 'section';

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

function formatCmsTourPrice(
  currency: string | null | undefined,
  amount: string | number | null | undefined
): string {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return '$399';
  const code = String(currency || 'USD').toUpperCase();
  const formatted = Number.isInteger(num)
    ? num.toLocaleString('en-US')
    : num.toFixed(0);
  return code === 'USD' ? `$${formatted}` : `${code} ${formatted}`;
}

function humanizeTourCategory(raw: string | null | undefined): string {
  const clean = String(raw || '').trim();
  if (!clean) return 'Cultural & Heritage';
  return clean
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function TourPackagesGridSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TourPackagesSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<GridEditorTab>('card');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [peekAllDrawers, setPeekAllDrawers] = useState(false);
  const [openDrawerIdx, setOpenDrawerIdx] = useState<number | null>(null);
  const [newTagText, setNewTagText] = useState('');
  const [newHighlightText, setNewHighlightText] = useState('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  // CMS Tours importer
  const [showCmsImport, setShowCmsImport] = useState(false);
  const [cmsTours, setCmsTours] = useState<CmsTourListItem[]>([]);
  const [loadingCmsTours, setLoadingCmsTours] = useState(false);
  const [cmsToursError, setCmsToursError] = useState<string | null>(null);

  const data = useMemo(
    () => normalizeTourPackagesGridData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx =
    data.cards.length > 0 ? Math.min(selectedIdx, data.cards.length - 1) : -1;
  const selectedCard: TourPackageGridCard | null =
    safeIdx >= 0 ? data.cards[safeIdx] : null;

  function commit(next: TourPackagesGridData) {
    onChange({
      heading: next.heading || 'Browse All Nepal Tour Packages',
      subheading: next.subheading.trim() ? next.subheading : null,
      contentJson: serializeTourPackagesGridContent(contentJson, next),
    });
  }

  function update(patch: Partial<TourPackagesGridData>) {
    commit({ ...data, ...patch });
  }

  function updateCard(idx: number, patch: Partial<TourPackageGridCard>) {
    update({
      cards: data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function addCard(card?: TourPackageGridCard) {
    const created = card || createBlankTourGridCard(data.cards.length + 1);
    const nextCards = [...data.cards, created];
    update({ cards: nextCards });
    setSelectedIdx(nextCards.length - 1);
    setActiveTab('card');
  }

  function duplicateCard(idx: number) {
    const orig = data.cards[idx];
    if (!orig) return;
    const copy: TourPackageGridCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
      inquiryTitle: `${orig.inquiryTitle || orig.title} (Copy)`,
      tags: [...orig.tags],
      highlights: [...orig.highlights],
    };
    const nextCards = [
      ...data.cards.slice(0, idx + 1),
      copy,
      ...data.cards.slice(idx + 1),
    ];
    update({ cards: nextCards });
    setSelectedIdx(idx + 1);
  }

  function moveCard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.cards.length) return;
    const copy = data.cards.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ cards: copy });
    if (selectedIdx === idx) setSelectedIdx(target);
    if (openDrawerIdx === idx) setOpenDrawerIdx(target);
  }

  function removeCard(idx: number) {
    const nextCards = data.cards.filter((_, i) => i !== idx);
    update({ cards: nextCards });
    if (openDrawerIdx === idx) setOpenDrawerIdx(null);
    if (nextCards.length === 0) setSelectedIdx(0);
    else if (selectedIdx >= nextCards.length) setSelectedIdx(nextCards.length - 1);
  }

  function handleAddTag() {
    if (!selectedCard || safeIdx < 0) return;
    const cleaned = newTagText.trim().toUpperCase();
    if (!cleaned) return;
    if (!selectedCard.tags.includes(cleaned)) {
      updateCard(safeIdx, { tags: [...selectedCard.tags, cleaned] });
    }
    setNewTagText('');
  }

  function handleAddHighlight() {
    if (!selectedCard || safeIdx < 0) return;
    const cleaned = newHighlightText.trim();
    if (!cleaned) return;
    updateCard(safeIdx, { highlights: [...selectedCard.highlights, cleaned] });
    setNewHighlightText('');
  }

  function handleMediaPick(item: PickableMedia) {
    if (safeIdx >= 0 && selectedCard) {
      updateCard(safeIdx, {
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
    const categoryLabel = humanizeTourCategory(tour.category || tour.region?.name);
    const categoryTag = tour.category
      ? tour.category.replace(/_/g, ' ').toUpperCase()
      : 'CULTURAL TOUR';
    const card: TourPackageGridCard = {
      id: tour.slug || `tour-${tour.id}`,
      title: tour.title,
      subregion: categoryLabel,
      duration,
      imageUrl:
        tour.featuredImage?.secureUrl ||
        'images/tours/kathmandu-cultural-heritage-tour/boudhanath-stupa-golden-hour.jpg',
      imageAlt: tour.featuredImage?.altText || tour.title,
      ratingScore: 5,
      ratingText: '5.0 · Verified',
      priceLabel: 'Starting from',
      priceValue: formatCmsTourPrice(tour.currency, tour.priceAmount),
      ctaLabel: 'Inquire Now',
      inquiryTitle: tour.title,
      detailsTriggerLabel: 'Trip highlights & details',
      tags: [categoryTag, 'EASY'],
      location: tour.region?.name?.trim() || categoryLabel,
      level: `Easy / ${categoryLabel}`,
      summary:
        tour.shortDescription?.trim() ||
        `Explore ${tour.title} with our licensed Nepali tour specialists.`,
      highlights: [],
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Tour Itinerary →',
      href: `tour/${tour.slug}`,
    };
    addCard(card);
    setShowCmsImport(false);
  }

  const isSelectedDrawerOpen =
    safeIdx >= 0 && (peekAllDrawers || openDrawerIdx === safeIdx);

  return (
    <div className="home-hero-studio tour-pkg-studio-wrap">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Nepal Tour Packages Grid Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section.section-padding</code> &amp; <code>#tours-container</code> on{' '}
            <code>nepal-tour-packages.html</code> — 3-column full-bleed <code>.trip-card</code>{' '}
            showcase with duration pill, category pin, 5-star reviews, interactive glassmorphism details drawer, starting price, and <code>Inquire Now</code> modal trigger. Click any card to edit it.
          </p>
        </div>

        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-sm ${peekAllDrawers ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setPeekAllDrawers((v) => !v)}
            title="Preview the expandable glassmorphism details drawer on every tour card"
          >
            {peekAllDrawers ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{peekAllDrawers ? 'Close Drawers' : 'Peek Drawers'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => void handleToggleCmsImport()}
          >
            <Download size={13} /> Import CMS Tour
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => addCard()}
          >
            <Plus size={13} /> Add Card
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit(cloneDefaultTourPackagesGridData());
              setSelectedIdx(0);
              setOpenDrawerIdx(null);
            }}
          >
            <RotateCcw size={13} /> Load 7 Official Tours
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Card Grid
            </button>
          )}
        </div>
      </div>

      {/* Optional CMS Tours Import Tray */}
      {showCmsImport && (
        <div className="tour-pkg-import-tray">
          <div className="tour-pkg-import-head">
            <div>
              <strong>Import from Tour Packages CMS</strong>
              <span>Pick any tour in the database to append it as a full-bleed card in this grid.</span>
            </div>
            <button
              type="button"
              className="nht-icon-btn"
              onClick={() => setShowCmsImport(false)}
              aria-label="Close importer"
            >
              <X size={15} />
            </button>
          </div>
          {loadingCmsTours ? (
            <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)', padding: '8px 0' }}>
              Loading tour packages from CMS…
            </div>
          ) : cmsToursError ? (
            <div style={{ fontSize: '0.82rem', color: '#b91c1c', padding: '8px 0' }}>
              {cmsToursError}
            </div>
          ) : cmsTours.length === 0 ? (
            <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)', padding: '8px 0' }}>
              No tour packages found in CMS yet.
            </div>
          ) : (
            <div className="tour-pkg-import-list">
              {cmsTours.map((t) => {
                const alreadyAdded = data.cards.some(
                  (c) => c.href === `tour/${t.slug}` || c.id === t.slug
                );
                return (
                  <button
                    key={t.id}
                    type="button"
                    className="tour-pkg-import-item"
                    onClick={() => handleImportCmsTour(t)}
                  >
                    <div>
                      <div className="tour-pkg-import-title">{t.title}</div>
                      <div className="tour-pkg-import-meta">
                        {t.durationLabel || `${t.durationDays || 4} Days`} ·{' '}
                        {formatCmsTourPrice(t.currency, t.priceAmount)} ·{' '}
                        <code>tour/{t.slug}</code>
                      </div>
                    </div>
                    <span className="tour-pkg-import-pill">
                      {alreadyAdded ? '+ Add Again' : '+ Add Card'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Live Preview Canvas mirroring section.section-padding + #tours-container */}
      <div
        className={`tour-pkg-grid-canvas${data.surfaceBg === 'white' ? ' is-white' : ''}`}
      >
        <div className="tour-pkg-grid-head">
          <div className="tour-pkg-grid-head-copy">
            <h3>{data.heading || 'Browse All Nepal Tour Packages'}</h3>
            {data.subheading && <p>{data.subheading}</p>}
          </div>
          <div className="tour-pkg-grid-badges">
            <span className="tour-pkg-count-pill">
              <Layers size={12} /> {data.cards.length}{' '}
              {data.cards.length === 1 ? 'package' : 'packages'}
            </span>
            {data.enableCmsLiveSync && (
              <span
                className="blogs-studio-sync-pill"
                title="js/cms-sync.js appends newly published CMS tours to #tours-container automatically"
              >
                <RefreshCw size={11} /> Live CMS Auto-Sync (#tours-container)
              </span>
            )}
            {data.enableInquiryModal && (
              <span
                className="tour-pkg-modal-pill"
                title="Clicking Inquire Now opens the #inquiry-modal custom trip quote form"
              >
                <MessageSquare size={11} /> Inquiry Modal Linked
              </span>
            )}
          </div>
        </div>

        {data.cards.length === 0 ? (
          <div className="nht-empty-state" style={{ padding: '32px 16px' }}>
            No tour cards yet. Click <strong>Add Card</strong> or <strong>Load 7 Official Tours</strong>.
          </div>
        ) : (
          <div
            className={`tour-pkg-cards-grid${data.columns === 2 ? ' is-2col' : ''}`}
          >
            {data.cards.map((card, idx) => {
              const isSelected = safeIdx === idx;
              const isDrawerOpen = peekAllDrawers || openDrawerIdx === idx;
              const bgUrl = resolveTourPackagesPreviewUrl(card.imageUrl);
              const starsCount = Math.min(5, Math.max(1, card.ratingScore || 5));

              return (
                <div
                  key={`${card.id}-${idx}`}
                  role="button"
                  tabIndex={0}
                  className={`tour-pkg-card${isSelected ? ' is-selected' : ''}${isDrawerOpen ? ' is-drawer-open' : ''}`}
                  onClick={() => {
                    setSelectedIdx(idx);
                    if (activeTab === 'list' || activeTab === 'section') {
                      setActiveTab('card');
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedIdx(idx);
                    }
                  }}
                >
                  {bgUrl ? (
                    <img
                      src={bgUrl}
                      alt={card.imageAlt || card.title}
                      className="tour-pkg-card-bg"
                    />
                  ) : (
                    <div className="tour-pkg-card-bg-placeholder">No cover photo</div>
                  )}
                  <div className="tour-pkg-card-scrim" aria-hidden="true" />

                  {/* Top Duration Pill + Card Index Tag */}
                  <div className="tour-pkg-card-top">
                    <span className="tour-pkg-pill-light">
                      <Clock size={12} />
                      <span>{card.duration || '4 Days'}</span>
                    </span>
                    <span className="tour-pkg-card-index">#{idx + 1}</span>
                  </div>

                  {/* Expandable Glassmorphism Details Drawer */}
                  <div
                    className="tour-pkg-card-drawer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="tour-pkg-drawer-stack">
                      <div className="tour-pkg-drawer-header">
                        <div>
                          <div className="tour-pkg-drawer-title">
                            {card.title || 'Untitled Tour'}
                          </div>
                          <div className="tour-pkg-drawer-sub">
                            {card.subregion || 'Cultural & Heritage'}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="tour-pkg-drawer-close"
                          aria-label="Close drawer preview"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPeekAllDrawers(false);
                            setOpenDrawerIdx(null);
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>

                      {card.tags.length > 0 && (
                        <div className="tour-pkg-drawer-tags">
                          {card.tags.map((tag, tIdx) => (
                            <span key={`${tag}-${tIdx}`} className="tour-pkg-drawer-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="tour-pkg-drawer-stats">
                        <span>
                          Location: <strong>{card.location || card.subregion}</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Level: <strong>{card.level || 'Easy'}</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Duration: <strong>{card.duration || '4 Days'}</strong>
                        </span>
                      </div>

                      {card.summary && (
                        <p className="tour-pkg-drawer-summary">{card.summary}</p>
                      )}

                      {card.highlights.length > 0 && (
                        <div className="tour-pkg-drawer-highlights">
                          {card.highlights.slice(0, 3).map((hl, hIdx) => (
                            <div key={hIdx} className="tour-pkg-drawer-hl">
                              <Check size={12} />
                              <span>{hl}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="tour-pkg-drawer-footer">
                      <span className="tour-pkg-drawer-trust">
                        {card.trustNote || '✓ Licensed Local Operator'}
                      </span>
                      <span className="tour-pkg-drawer-link">
                        {card.itineraryLinkLabel || 'View Tour Itinerary →'}
                      </span>
                    </div>
                  </div>

                  {/* Card Front Body */}
                  <div className="tour-pkg-card-body">
                    <div className="tour-pkg-card-subregion">
                      <MapPin size={12} />
                      <span>{card.subregion || 'Cultural & Heritage'}</span>
                    </div>
                    <h4 className="tour-pkg-card-title">
                      {card.title || 'Untitled Tour Package'}
                    </h4>
                    <div className="tour-pkg-card-rating">
                      <span className="tour-pkg-card-stars">
                        {Array.from({ length: starsCount }).map((_, sIdx) => (
                          <Star key={sIdx} size={12} fill="currentColor" strokeWidth={0} />
                        ))}
                      </span>
                      <span>{card.ratingText || '5.0 · Verified'}</span>
                    </div>

                    <button
                      type="button"
                      className="tour-pkg-details-trigger"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedIdx(idx);
                        if (peekAllDrawers) {
                          setPeekAllDrawers(false);
                          setOpenDrawerIdx(null);
                        } else {
                          setOpenDrawerIdx((prev) => (prev === idx ? null : idx));
                        }
                      }}
                    >
                      <span>{card.detailsTriggerLabel || 'Trip highlights & details'}</span>
                      <span className="tour-pkg-plus-circle">
                        <Plus size={12} />
                      </span>
                    </button>

                    <div className="tour-pkg-card-footer">
                      <div className="tour-pkg-price-wrap">
                        <span className="tour-pkg-price-label">
                          {card.priceLabel || 'Starting from'}
                        </span>
                        <span className="tour-pkg-price-val">
                          {card.priceValue || '$399'}
                        </span>
                      </div>
                      <span className="tour-pkg-card-cta">
                        {card.ctaLabel || 'Inquire Now'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Inspector Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'card' ? ' active' : ''}`}
          onClick={() => setActiveTab('card')}
        >
          Selected Card {selectedCard ? `(#${safeIdx + 1})` : ''}
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'drawer' ? ' active' : ''}`}
          onClick={() => setActiveTab('drawer')}
        >
          Details Drawer {selectedCard ? `(#${safeIdx + 1})` : ''}
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'list' ? ' active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          All Packages ({data.cards.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'section' ? ' active' : ''}`}
          onClick={() => setActiveTab('section')}
        >
          Section &amp; Inquiry Modal
        </button>
      </div>

      {/* TAB 1: Selected Card Front Face Inspector */}
      {activeTab === 'card' && selectedCard && (
        <div className="about-studio-panel">
          <div className="tour-pkg-inspector-bar">
            <div>
              <strong>
                Card #{safeIdx + 1}: {selectedCard.title || 'Untitled Tour'}
              </strong>
              <span className="tour-pkg-inspector-sub">
                Front face — background photo, duration badge, category pin, rating, price &amp; CTA
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => moveCard(safeIdx, -1)}
                disabled={safeIdx === 0}
                title="Move card left/up"
              >
                <ArrowUp size={13} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => moveCard(safeIdx, 1)}
                disabled={safeIdx === data.cards.length - 1}
                title="Move card right/down"
              >
                <ArrowDown size={13} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => duplicateCard(safeIdx)}
              >
                <Copy size={13} /> Duplicate
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removeCard(safeIdx)}
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          </div>

          <div className="form-field">
            <label>Card Title *</label>
            <input
              value={selectedCard.title}
              onChange={(e) => updateCard(safeIdx, { title: e.target.value })}
              placeholder="e.g. Kathmandu Valley UNESCO World Heritage Cultural Tour"
            />
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Category / Subregion Pin</label>
              <input
                value={selectedCard.subregion}
                onChange={(e) => updateCard(safeIdx, { subregion: e.target.value })}
                placeholder="e.g. Cultural & Heritage"
              />
            </div>
            <div className="form-field">
              <label>Top Duration Pill</label>
              <input
                value={selectedCard.duration}
                onChange={(e) => updateCard(safeIdx, { duration: e.target.value })}
                placeholder="e.g. 4 Days"
              />
            </div>
            <div className="form-field">
              <label>Star Rating (1–5)</label>
              <select
                value={selectedCard.ratingScore}
                onChange={(e) =>
                  updateCard(safeIdx, { ratingScore: Number(e.target.value) || 5 })
                }
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Rating / Reviews Text</label>
              <input
                value={selectedCard.ratingText}
                onChange={(e) => updateCard(safeIdx, { ratingText: e.target.value })}
                placeholder="e.g. 5.0 · 92 reviews or 5.0 · Verified"
              />
            </div>
            <div className="form-field">
              <label>Price Prefix Label</label>
              <input
                value={selectedCard.priceLabel}
                onChange={(e) => updateCard(safeIdx, { priceLabel: e.target.value })}
                placeholder="Starting from"
              />
            </div>
            <div className="form-field">
              <label>Starting Price Value</label>
              <input
                value={selectedCard.priceValue}
                onChange={(e) => updateCard(safeIdx, { priceValue: e.target.value })}
                placeholder="e.g. $399"
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Button Label</label>
              <input
                value={selectedCard.ctaLabel}
                onChange={(e) => updateCard(safeIdx, { ctaLabel: e.target.value })}
                placeholder="Inquire Now"
              />
            </div>
            <div className="form-field">
              <label>Tour Detail Page Link (href)</label>
              <input
                list="tour-pkg-hub-routes"
                value={selectedCard.href}
                onChange={(e) => updateCard(safeIdx, { href: e.target.value })}
                placeholder="tour/kathmandu-cultural-heritage-tour"
              />
              <datalist id="tour-pkg-hub-routes">
                {TOUR_HUB_ROUTE_SUGGESTIONS.map((route) => (
                  <option key={route} value={route} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="form-field">
            <label>Full-Bleed Background Photo</label>
            <div className="nht-img-field-row">
              {selectedCard.imageUrl && (
                <img
                  src={resolveTourPackagesPreviewUrl(selectedCard.imageUrl)}
                  alt={selectedCard.imageAlt || selectedCard.title}
                  className="nht-img-preview"
                />
              )}
              <input
                value={selectedCard.imageUrl}
                onChange={(e) => updateCard(safeIdx, { imageUrl: e.target.value })}
                placeholder="images/tours/..."
                style={{ flex: 1, minWidth: 180 }}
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

          <div className="cms-form-grid" style={{ marginBottom: 0 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Image Alt Text (SEO)</label>
              <input
                value={selectedCard.imageAlt}
                onChange={(e) => updateCard(safeIdx, { imageAlt: e.target.value })}
                placeholder="Accessible photo description"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Inquiry Modal Pre-Filled Trip Title</label>
              <input
                value={selectedCard.inquiryTitle}
                onChange={(e) => updateCard(safeIdx, { inquiryTitle: e.target.value })}
                placeholder={selectedCard.title}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Expandable Glassmorphism Details Drawer Inspector */}
      {activeTab === 'drawer' && selectedCard && (
        <div className="about-studio-panel">
          <div className="tour-pkg-inspector-bar">
            <div>
              <strong>Expandable Drawer · Card #{safeIdx + 1}</strong>
              <span className="tour-pkg-inspector-sub">
                Shown when visitors click "{selectedCard.detailsTriggerLabel || 'Trip highlights & details'}"
              </span>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${isSelectedDrawerOpen ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                if (peekAllDrawers) {
                  setPeekAllDrawers(false);
                  setOpenDrawerIdx(null);
                } else {
                  setOpenDrawerIdx((prev) => (prev === safeIdx ? null : safeIdx));
                }
              }}
            >
              {isSelectedDrawerOpen ? <EyeOff size={13} /> : <Eye size={13} />}
              <span>{isSelectedDrawerOpen ? 'Hide Drawer Preview' : 'Open Drawer Preview'}</span>
            </button>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Drawer Location Stat</label>
              <input
                value={selectedCard.location}
                onChange={(e) => updateCard(safeIdx, { location: e.target.value })}
                placeholder="e.g. Lumbini Sacred Garden"
              />
            </div>
            <div className="form-field">
              <label>Drawer Level Stat</label>
              <input
                list="tour-pkg-level-options"
                value={selectedCard.level}
                onChange={(e) => updateCard(safeIdx, { level: e.target.value })}
                placeholder="e.g. Easy / Cultural"
              />
              <datalist id="tour-pkg-level-options">
                {TOUR_HUB_LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="form-field">
            <label>Drawer Summary Paragraph</label>
            <RichTextarea
              rows={3}
              value={selectedCard.summary}
              onChange={(e) => updateCard(safeIdx, { summary: e.target.value })}
              placeholder="Concise 1–2 sentence overview displayed inside the dark glassmorphism drawer…"
            />
          </div>

          {/* Drawer Tag Pills */}
          <div className="form-field">
            <label>Uppercase Tag Pills ({selectedCard.tags.length})</label>
            <div className="tour-pkg-tags-editor">
              {selectedCard.tags.map((tag, tIdx) => (
                <span key={`${tag}-${tIdx}`} className="tour-pkg-tag-chip">
                  <span>{tag}</span>
                  <button
                    type="button"
                    aria-label={`Remove tag ${tag}`}
                    onClick={() =>
                      updateCard(safeIdx, {
                        tags: selectedCard.tags.filter((_, i) => i !== tIdx),
                      })
                    }
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <input
                value={newTagText}
                onChange={(e) => setNewTagText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add pill e.g. CULTURAL TOUR, UNESCO SITE, EASY"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleAddTag}
              >
                + Add Tag
              </button>
            </div>
          </div>

          {/* Optional Drawer Highlights */}
          <div className="form-field">
            <label>Optional Bullet Highlights ({selectedCard.highlights.length})</label>
            {selectedCard.highlights.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
                {selectedCard.highlights.map((hl, hIdx) => (
                  <div key={hIdx} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input
                      value={hl}
                      onChange={(e) => {
                        const next = selectedCard.highlights.map((x, i) =>
                          i === hIdx ? e.target.value : x
                        );
                        updateCard(safeIdx, { highlights: next });
                      }}
                    />
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() =>
                        updateCard(safeIdx, {
                          highlights: selectedCard.highlights.filter((_, i) => i !== hIdx),
                        })
                      }
                      aria-label="Remove highlight"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={newHighlightText}
                onChange={(e) => setNewHighlightText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddHighlight();
                  }
                }}
                placeholder="Optional checklist bullet (e.g. 7 UNESCO Heritage Sites)"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleAddHighlight}
              >
                + Add Highlight
              </button>
            </div>
          </div>

          <div className="cms-form-grid" style={{ marginBottom: 0 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Drawer Trust Note</label>
              <input
                value={selectedCard.trustNote}
                onChange={(e) => updateCard(safeIdx, { trustNote: e.target.value })}
                placeholder="✓ Licensed Local Operator"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Drawer Itinerary Link Text</label>
              <input
                value={selectedCard.itineraryLinkLabel}
                onChange={(e) =>
                  updateCard(safeIdx, { itineraryLinkLabel: e.target.value })
                }
                placeholder="View Tour Itinerary →"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: All Packages Order Manager */}
      {activeTab === 'list' && (
        <div className="about-studio-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 12,
              flexWrap: 'wrap',
            }}
          >
            <strong style={{ fontSize: '0.9rem' }}>
              Ordered Tour Packages ({data.cards.length})
            </strong>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void handleToggleCmsImport()}
              >
                <Download size={13} /> Import from CMS Tours
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => addCard()}
              >
                <Plus size={13} /> Add Tour Card
              </button>
            </div>
          </div>

          <div className="tour-pkg-order-list">
            {data.cards.map((card, idx) => (
              <div
                key={`${card.id}-${idx}`}
                className={`tour-pkg-order-row${safeIdx === idx ? ' is-selected' : ''}`}
              >
                <button
                  type="button"
                  className="tour-pkg-order-main"
                  onClick={() => {
                    setSelectedIdx(idx);
                    setActiveTab('card');
                  }}
                >
                  <span className="tour-pkg-order-num">{idx + 1}</span>
                  {card.imageUrl && (
                    <img
                      src={resolveTourPackagesPreviewUrl(card.imageUrl)}
                      alt=""
                      className="tour-pkg-order-thumb"
                    />
                  )}
                  <div className="tour-pkg-order-copy">
                    <div className="tour-pkg-order-title">
                      {card.title || 'Untitled Tour'}
                    </div>
                    <div className="tour-pkg-order-meta">
                      {card.duration} · {card.subregion} · <strong>{card.priceValue}</strong> ·{' '}
                      <code>{card.href || 'no link'}</code>
                    </div>
                  </div>
                </button>
                <div className="tour-pkg-order-actions">
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={() => moveCard(idx, -1)}
                    title="Move up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.cards.length - 1}
                    onClick={() => moveCard(idx, 1)}
                    title="Move down"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => duplicateCard(idx)}
                    title="Duplicate"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => removeCard(idx)}
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Section Layout, Live CMS Sync & Inquiry Modal Settings */}
      {activeTab === 'section' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading (H2)</label>
              <input
                value={data.heading}
                onChange={(e) => update({ heading: e.target.value })}
                placeholder="Browse All Nepal Tour Packages"
              />
            </div>
            <div className="form-field">
              <label>Desktop Grid Columns</label>
              <select
                value={data.columns}
                onChange={(e) =>
                  update({ columns: Number(e.target.value) === 2 ? 2 : 3 })
                }
              >
                <option value={3}>3 Columns (Live page default — .grid-3)</option>
                <option value={2}>2 Columns (.grid-2)</option>
              </select>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Optional Section Intro</label>
              <input
                value={data.subheading}
                onChange={(e) => update({ subheading: e.target.value })}
                placeholder="Leave blank to match live centered H2-only layout"
              />
            </div>
            <div className="form-field">
              <label>Section Surface Background</label>
              <select
                value={data.surfaceBg}
                onChange={(e) =>
                  update({
                    surfaceBg: e.target.value === 'white' ? 'white' : 'slate',
                  })
                }
              >
                <option value="slate">Soft Slate (#F8FAFC — Live default)</option>
                <option value="white">Pure White (#FFFFFF)</option>
              </select>
            </div>
          </div>

          <div className="tour-pkg-toggles-box">
            <label className="tour-pkg-check-row">
              <input
                type="checkbox"
                checked={data.enableCmsLiveSync}
                onChange={(e) => update({ enableCmsLiveSync: e.target.checked })}
              />
              <span>
                <strong>Enable live CMS tour auto-sync</strong> — outputs{' '}
                <code>id="tours-container"</code> so <code>js/cms-sync.js</code> automatically appends newly published CMS tours.
              </span>
            </label>

            <label className="tour-pkg-check-row">
              <input
                type="checkbox"
                checked={data.enableInquiryModal}
                onChange={(e) => update({ enableInquiryModal: e.target.checked })}
              />
              <span>
                <strong>Include Custom Trip Inquiry Modal</strong> — outputs{' '}
                <code>#inquiry-modal</code> triggered by every card&apos;s <code>Inquire Now</code> button.
              </span>
            </label>
          </div>

          {data.enableInquiryModal && (
            <div className="tour-pkg-modal-settings">
              <div className="tour-pkg-modal-settings-title">
                <MessageSquare size={14} />
                <span>Custom Trip Inquiry Modal (#inquiry-modal)</span>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Fallback Modal Heading</label>
                  <input
                    value={data.inquiryModalHeading}
                    onChange={(e) =>
                      update({ inquiryModalHeading: e.target.value })
                    }
                    placeholder="Request a Custom Trip Quote"
                  />
                </div>
                <div className="form-field">
                  <label>Submit Button Label</label>
                  <input
                    value={data.inquiryModalButtonLabel}
                    onChange={(e) =>
                      update({ inquiryModalButtonLabel: e.target.value })
                    }
                    placeholder="Send Custom Inquiry Request"
                  />
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Modal Subtitle</label>
                <RichTextarea
                  rows={2}
                  value={data.inquiryModalSubtitle}
                  onChange={(e) =>
                    update({ inquiryModalSubtitle: e.target.value })
                  }
                  placeholder="Tell us your preferences, and our senior trip planner will craft a detailed itinerary..."
                />
              </div>
            </div>
          )}
        </div>
      )}

      {mediaPickerOpen && (
        <MediaPickerModal
          title="Select Tour Package Cover Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
        />
      )}
    </div>
  );
}
