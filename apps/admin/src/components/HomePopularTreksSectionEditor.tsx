import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Clock,
  Compass,
  Copy,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  MapPin,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import {
  cloneDefaultHomePopularTreksData,
  createBlankPopularTrekCard,
  DEFAULT_HOME_POPULAR_TREKS_HEADING,
  DEFAULT_HOME_POPULAR_TREKS_SUBHEADING,
  DIFFICULTY_OPTIONS,
  formatDifficultyLabel,
  HomePopularTrekCard,
  HomePopularTrekRegionTab,
  HomePopularTreksData,
  normalizeDifficulty,
  normalizeHomePopularTreksData,
  normalizeRegionKey,
  PopularTrekDifficulty,
  PopularTrekSeason,
  SEASON_OPTIONS,
  serializeHomePopularTreksContent,
} from '../lib/homePopularTreksPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'cards' | 'finder' | 'header';

interface CmsPackageOption {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string | null;
  durationDays?: number | null;
  difficulty?: string | null;
  maxAltitudeM?: number | null;
  priceAmount?: string | number | null;
  bestSeason?: string | null;
  region?: { id: string; name: string; slug: string } | null;
  featuredImage?: { secureUrl: string; altText?: string | null } | null;
}

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function parseSeasonsFromString(raw?: string | null): PopularTrekSeason[] {
  const s = String(raw || '').toLowerCase();
  const out: PopularTrekSeason[] = [];
  if (s.includes('spring') || s.includes('mar') || s.includes('apr') || s.includes('may')) {
    out.push('spring');
  }
  if (s.includes('autumn') || s.includes('sep') || s.includes('oct') || s.includes('nov')) {
    out.push('autumn');
  }
  if (s.includes('winter') || s.includes('dec') || s.includes('jan') || s.includes('feb')) {
    out.push('winter');
  }
  if (s.includes('monsoon') || s.includes('summer') || s.includes('jun') || s.includes('jul')) {
    out.push('monsoon');
  }
  return out.length > 0 ? out : ['spring', 'autumn'];
}

export interface HomePopularTreksSectionEditorProps {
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

export function HomePopularTreksSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomePopularTreksSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [peekDrawers, setPeekDrawers] = useState(false);
  const [openDrawerIds, setOpenDrawerIds] = useState<Record<string, boolean>>({});
  const [newTagText, setNewTagText] = useState('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  // Interactive preview region filter (mirrors live Region Pill Bar)
  const [previewRegion, setPreviewRegion] = useState('all');

  // Optional CMS Package Importer drawer
  const [cmsPickerOpen, setCmsPickerOpen] = useState(false);
  const [cmsPackages, setCmsPackages] = useState<CmsPackageOption[]>([]);
  const [cmsLoading, setCmsLoading] = useState(false);
  const [cmsQuery, setCmsQuery] = useState('');
  const [cmsError, setCmsError] = useState<string | null>(null);

  const data = useMemo(() => normalizeHomePopularTreksData(contentJson), [contentJson]);

  const sectionHeading =
    heading !== null && heading !== undefined ? heading : DEFAULT_HOME_POPULAR_TREKS_HEADING;
  const sectionSubheading =
    subheading !== null && subheading !== undefined
      ? subheading
      : DEFAULT_HOME_POPULAR_TREKS_SUBHEADING;

  const safeSelectedIdx =
    data.cards.length > 0 ? Math.min(selectedIdx, data.cards.length - 1) : -1;
  const selectedCard: HomePopularTrekCard | null =
    safeSelectedIdx >= 0 ? data.cards[safeSelectedIdx] : null;

  const filteredPreviewEntries = useMemo(() => {
    return data.cards
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => {
        if (previewRegion !== 'all' && card.region !== previewRegion) return false;
        return true;
      });
  }, [data.cards, previewRegion]);

  const hasActivePreviewFilter = previewRegion !== 'all';

  function commit(
    nextData: HomePopularTreksData,
    headingOverride?: string,
    subheadingOverride?: string
  ) {
    onChange({
      ...(headingOverride !== undefined ? { heading: headingOverride } : {}),
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomePopularTreksContent(contentJson, nextData),
    });
  }

  function updateCard(idx: number, patch: Partial<HomePopularTrekCard>) {
    commit({
      ...data,
      cards: data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function selectCard(idx: number, switchToInspector = true) {
    setSelectedIdx(idx);
    if (switchToInspector) setActiveTab('inspector');
  }

  function addBlankCard() {
    const created = createBlankPopularTrekCard(data.cards.length + 1, previewRegion);
    const nextCards = [...data.cards, created];
    commit({ ...data, cards: nextCards });
    setSelectedIdx(nextCards.length - 1);
    setActiveTab('inspector');
  }

  function duplicateCard(idx: number) {
    const orig = data.cards[idx];
    if (!orig) return;
    const copy: HomePopularTrekCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
      tags: [...orig.tags],
      bestSeason: [...orig.bestSeason],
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
    else if (selectedIdx === target) setSelectedIdx(idx);
  }

  function removeCard(idx: number) {
    const nextCards = data.cards.filter((_, i) => i !== idx);
    commit({ ...data, cards: nextCards });
    if (nextCards.length === 0) setSelectedIdx(0);
    else setSelectedIdx(Math.min(idx, nextCards.length - 1));
  }

  function handleApplyDefaults() {
    commit(
      cloneDefaultHomePopularTreksData(),
      DEFAULT_HOME_POPULAR_TREKS_HEADING,
      DEFAULT_HOME_POPULAR_TREKS_SUBHEADING
    );
    setSelectedIdx(0);
    resetPreviewFilters();
  }

  function resetPreviewFilters() {
    setPreviewRegion('all');
  }

  function toggleCardDrawer(cardId: string) {
    setOpenDrawerIds((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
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

  function toggleSeason(season: PopularTrekSeason) {
    if (!selectedCard || safeSelectedIdx < 0) return;
    const has = selectedCard.bestSeason.includes(season);
    const next = has
      ? selectedCard.bestSeason.filter((s) => s !== season)
      : [...selectedCard.bestSeason, season];
    updateCard(safeSelectedIdx, { bestSeason: next.length > 0 ? next : [season] });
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

  async function handleToggleCmsPicker() {
    const nextOpen = !cmsPickerOpen;
    setCmsPickerOpen(nextOpen);
    if (nextOpen && cmsPackages.length === 0 && !cmsLoading) {
      setCmsLoading(true);
      setCmsError(null);
      try {
        const res = await apiRequest<CmsPackageOption[]>('/api/v1/admin/packages?limit=60');
        setCmsPackages(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        setCmsError(err instanceof Error ? err.message : 'Could not load CMS trekking packages.');
      } finally {
        setCmsLoading(false);
      }
    }
  }

  function importCmsPackage(pkg: CmsPackageOption) {
    const regionKey = normalizeRegionKey(pkg.region?.slug || pkg.region?.name || 'everest');
    const newCard: HomePopularTrekCard = {
      id: `${pkg.slug}-${Date.now()}`,
      slug: pkg.slug,
      title: pkg.title,
      region: regionKey,
      subregion: pkg.region?.name ? `${pkg.region.name}, Nepal` : 'Nepal Himalaya',
      durationDays: Number(pkg.durationDays) || 12,
      difficulty: normalizeDifficulty(pkg.difficulty),
      maxAltitudeM: Number(pkg.maxAltitudeM) || 4500,
      basePriceUSD: Math.round(Number(pkg.priceAmount) || 950),
      ratingScore: '5.0',
      reviews: 45,
      bestSeason: parseSeasonsFromString(pkg.bestSeason),
      imageUrl: pkg.featuredImage?.secureUrl || 'images/hero-himalayas.jpg',
      imageAlt: pkg.featuredImage?.altText || pkg.title,
      tags: ['CLASSIC', 'TEAHOUSE', regionKey.toUpperCase()],
      summary:
        pkg.shortDescription?.trim() ||
        `Guided Himalayan adventure along ${pkg.title} with licensed local Sherpa leaders.`,
      trustNote: 'Licensed Local Operator',
      itineraryLabel: 'View Itinerary →',
      ctaLabel: 'Inquire Now',
    };
    const nextCards = [...data.cards, newCard];
    commit({ ...data, cards: nextCards });
    setSelectedIdx(nextCards.length - 1);
    setCmsPickerOpen(false);
    setActiveTab('inspector');
  }

  function updateRegionTab(idx: number, patch: Partial<HomePopularTrekRegionTab>) {
    const nextTabs = data.regionTabs.map((t, i) => (i === idx ? { ...t, ...patch } : t));
    commit({ ...data, regionTabs: nextTabs });
  }

  function moveRegionTab(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.regionTabs.length) return;
    const copy = data.regionTabs.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, regionTabs: copy });
  }

  function removeRegionTab(idx: number) {
    if (data.regionTabs.length <= 1) return;
    commit({ ...data, regionTabs: data.regionTabs.filter((_, i) => i !== idx) });
  }

  const regionSelectTabs = data.regionTabs.filter((t) => t.key !== 'all');
  const existingSlugs = new Set(data.cards.map((c) => c.slug.toLowerCase()));
  const filteredCmsPackages = cmsPackages.filter((p) => {
    const q = cmsQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      (p.region?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Popular Treks Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#popular-treks</code> on <code>index.html</code> — region pill bar and full-bleed <code>.trip-card</code> grid with expandable details drawers. Test region pills directly or click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-secondary btn-sm${peekDrawers ? ' is-active-toggle' : ''}`}
            onClick={() => setPeekDrawers((v) => !v)}
            title="Open or close the glassmorphism Trip highlights & details drawer on all cards"
          >
            {peekDrawers ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{peekDrawers ? 'Close All Drawers' : 'Peek All Drawers'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact homepage Popular Treks region tabs and 9 trek cards"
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

      {/* ====================================================================
          LIVE VISUAL PREVIEW CANVAS (Mirrors index.html #popular-treks)
         ==================================================================== */}
      <div className="home-popular-canvas">
        {/* 1. Centered Section Header */}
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
          title="Click to edit section heading & description"
        >
          <h2 className="home-regions-preview-title">
            {sectionHeading || DEFAULT_HOME_POPULAR_TREKS_HEADING}
          </h2>
          <p className="home-regions-preview-desc">
            {sectionSubheading || DEFAULT_HOME_POPULAR_TREKS_SUBHEADING}
          </p>
        </div>

        {/* 3. Region Filter Pill Bar */}
        <div className="home-popular-pill-bar-wrap">
          <div className="home-popular-pill-nav" role="tablist" aria-label="Region filter pills">
            {data.regionTabs.map((tab) => {
              const count =
                tab.key === 'all'
                  ? data.cards.length
                  : data.cards.filter((c) => c.region === tab.key).length;
              const isActive = previewRegion === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`home-popular-pill-btn${isActive ? ' active' : ''}`}
                  onClick={() => setPreviewRegion(tab.key)}
                >
                  <span>{tab.label}</span>
                  <span className="home-popular-pill-count">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preview Grid Status & Quick Add Toolbar */}
        <div className="home-regions-row-meta">
          <div className="home-regions-row-label-group">
            <span className="home-regions-row-pill">3-Column Trip Card Grid</span>
            <span className="home-regions-row-count">
              Showing {filteredPreviewEntries.length} of {data.cards.length}{' '}
              {data.cards.length === 1 ? 'trek' : 'treks'}
            </span>
            {hasActivePreviewFilter && (
              <button
                type="button"
                className="home-popular-clear-link"
                onClick={resetPreviewFilters}
              >
                Clear filters
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addBlankCard}>
              <Plus size={13} /> Add Trek Card
            </button>
          </div>
        </div>

        {/* 4. 3-Column Full-Bleed .trip-card Preview Grid */}
        {filteredPreviewEntries.length === 0 ? (
          <div className="home-regions-empty-strip">
            {data.cards.length === 0
              ? 'No popular trek cards yet. Click "Add Trek Card" or "Load Homepage Defaults".'
              : 'No treks match your current preview filters. Try switching the region pill or clicking "Clear filters".'}
          </div>
        ) : (
          <div className="home-popular-grid">
            {filteredPreviewEntries.map(({ card, idx }) => {
              const isSelected = safeSelectedIdx === idx;
              const drawerOpen = peekDrawers || Boolean(openDrawerIds[card.id]);
              const imgSrc = resolvePreviewUrl(card.imageUrl);
              return (
                <article
                  key={`${card.id}-${idx}`}
                  role="button"
                  tabIndex={0}
                  className={`home-popular-card${isSelected ? ' is-selected' : ''}${drawerOpen ? ' is-details-open' : ''}`}
                  onClick={() => selectCard(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectCard(idx);
                    }
                  }}
                  title={`Click to edit ${card.title}`}
                >
                  {imgSrc ? (
                    <img
                      className="home-popular-card-bg"
                      src={imgSrc}
                      alt={card.imageAlt || card.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="home-popular-card-bg-empty">No Photo</div>
                  )}
                  <div className="home-popular-card-scrim" aria-hidden="true" />

                  {/* Top Row: Duration Pill + Editing Pill */}
                  <div className="home-popular-card-top">
                    <span className="home-popular-duration-pill">
                      <Clock size={12} />
                      <span>
                        {card.durationDays} {card.durationDays === 1 ? 'Day' : 'Days'}
                      </span>
                    </span>
                    {isSelected && <span className="home-popular-editing-pill">Editing</span>}
                  </div>

                  {/* Expandable Glassmorphic Details Drawer */}
                  <div
                    className="home-popular-drawer"
                    aria-hidden={!drawerOpen}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="home-popular-drawer-stack">
                      <div className="home-popular-drawer-head">
                        <div>
                          <div className="home-popular-drawer-title">{card.title}</div>
                          <div className="home-popular-drawer-sub">{card.subregion}</div>
                        </div>
                        <button
                          type="button"
                          className="home-popular-drawer-close"
                          aria-label="Close trip details"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (peekDrawers) setPeekDrawers(false);
                            setOpenDrawerIds((prev) => ({ ...prev, [card.id]: false }));
                          }}
                        >
                          <X size={13} />
                        </button>
                      </div>

                      {card.tags.length > 0 && (
                        <div className="home-popular-drawer-tags">
                          {card.tags.slice(0, 4).map((tag, tIdx) => (
                            <span key={tIdx} className="home-popular-drawer-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="home-popular-drawer-stats">
                        <span>
                          Max: <strong>{card.maxAltitudeM.toLocaleString('en-US')} m</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Level: <strong>{formatDifficultyLabel(card.difficulty)}</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Duration: <strong>{card.durationDays} Days</strong>
                        </span>
                      </div>

                      <p className="home-popular-drawer-summary">
                        {card.summary || 'Add a concise 2-line highlight summary…'}
                      </p>
                    </div>

                    <div className="home-popular-drawer-foot">
                      <span className="home-popular-drawer-trust">
                        ✓ {card.trustNote || 'Licensed Local Operator'}
                      </span>
                      <span className="home-popular-drawer-link">
                        {card.itineraryLabel || 'View Itinerary →'}
                      </span>
                    </div>
                  </div>

                  {/* Card Front Body */}
                  <div className="home-popular-card-body">
                    <div className="home-popular-subregion">
                      <MapPin size={12} />
                      <span>{card.subregion || 'Nepal Himalaya'}</span>
                    </div>

                    <h3 className="home-popular-card-title">
                      {card.title || 'Untitled Trek Package'}
                    </h3>

                    <div className="home-popular-rating">
                      <span className="home-popular-stars" aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <Star key={i} size={12} fill="#F59E0B" stroke="none" />
                        ))}
                      </span>
                      <span>
                        {card.ratingScore || '5.0'} · {card.reviews} reviews
                      </span>
                    </div>

                    <button
                      type="button"
                      className="home-popular-details-trigger"
                      aria-expanded={drawerOpen}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCardDrawer(card.id);
                      }}
                    >
                      <span>{drawerOpen ? 'Hide details' : 'Trip highlights & details'}</span>
                      <span className="home-popular-plus-circle">
                        <Plus size={12} />
                      </span>
                    </button>

                    <div className="home-popular-card-footer">
                      <div className="home-popular-price-wrap">
                        <span className="home-popular-price-label">Starting from</span>
                        <span className="home-popular-price-val">
                          ${card.basePriceUSD.toLocaleString('en-US')}
                        </span>
                      </div>
                      <span className="home-popular-cta-btn">
                        {card.ctaLabel || 'Inquire Now'}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* 5. Bottom Outline CTA Row */}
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

      {/* ====================================================================
          WORKSPACE TABS
         ==================================================================== */}
      <div className="home-hero-tabs" role="tablist" aria-label="Popular treks studio tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <Compass size={14} />
          <span>
            1. Selected Trek{selectedCard?.title ? `: ${selectedCard.title}` : ''}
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
          <span>2. All Trek Cards</span>
          <span className="home-hero-tab-count">{data.cards.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'finder'}
          className={`home-hero-tab${activeTab === 'finder' ? ' active' : ''}`}
          onClick={() => setActiveTab('finder')}
        >
          <SlidersHorizontal size={14} />
          <span>3. Region Filter Pills</span>
          <span className="home-hero-tab-count">{data.regionTabs.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          <Type size={14} />
          <span>4. Header &amp; Bottom CTA</span>
        </button>
      </div>

      {/* ====================================================================
          TAB 1: SELECTED TREK CARD INSPECTOR
         ==================================================================== */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedCard || safeSelectedIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
              No popular trek cards yet. Add a card or load homepage defaults to begin editing.
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Editing Card #{safeSelectedIdx + 1} of {data.cards.length}:{' '}
                    {selectedCard.title || 'Untitled Trek'}
                  </h3>
                  <p className="home-hero-panel-sub">
                    All edits sync live to the full-bleed <code>.trip-card</code> preview and filterable drawer above.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === 0}
                    onClick={() => moveCard(safeSelectedIdx, -1)}
                    title="Move card earlier in grid"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === data.cards.length - 1}
                    onClick={() => moveCard(safeSelectedIdx, 1)}
                    title="Move card later in grid"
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

              {/* Subcard A: Card Front */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Card Front (Full-Bleed Cover Photo, Title, Pricing &amp; Rating)</strong>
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
                      placeholder="images/treks/everest-base-camp/..."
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
                    <label>Trek Title</label>
                    <input
                      value={selectedCard.title}
                      onChange={(e) => updateCard(safeSelectedIdx, { title: e.target.value })}
                      placeholder="Everest Base Camp Trek"
                    />
                  </div>
                  <div className="form-field">
                    <label>Package URL Slug (links to treks/&#123;slug&#125;)</label>
                    <input
                      value={selectedCard.slug}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, {
                          slug: e.target.value
                            .trim()
                            .replace(/^\/+/, '')
                            .replace(/^treks\//i, '')
                            .replace(/\.html$/i, ''),
                        })
                      }
                      placeholder="everest-base-camp-trek"
                    />
                  </div>
                  <div className="form-field">
                    <label>Region Filter Key (Matches Pill Bar)</label>
                    <select
                      value={selectedCard.region}
                      onChange={(e) => updateCard(safeSelectedIdx, { region: e.target.value })}
                    >
                      {regionSelectTabs.map((t) => (
                        <option key={t.key} value={t.key}>
                          {t.label} ({t.key})
                        </option>
                      ))}
                      {!regionSelectTabs.some((t) => t.key === selectedCard.region) && (
                        <option value={selectedCard.region}>{selectedCard.region}</option>
                      )}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Subregion / Location Pin Label</label>
                    <input
                      value={selectedCard.subregion}
                      onChange={(e) => updateCard(safeSelectedIdx, { subregion: e.target.value })}
                      placeholder="Solukhumbu, Everest Region"
                    />
                  </div>
                  <div className="form-field">
                    <label>Duration (Days — Top Pill &amp; Filter)</label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={selectedCard.durationDays}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, {
                          durationDays: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Starting Price (USD)</label>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={selectedCard.basePriceUSD}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, {
                          basePriceUSD: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Rating Score &amp; Review Count</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        style={{ maxWidth: 90 }}
                        value={selectedCard.ratingScore}
                        onChange={(e) =>
                          updateCard(safeSelectedIdx, { ratingScore: e.target.value })
                        }
                        placeholder="5.0"
                      />
                      <input
                        type="number"
                        min={0}
                        value={selectedCard.reviews}
                        onChange={(e) =>
                          updateCard(safeSelectedIdx, {
                            reviews: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        placeholder="142"
                      />
                    </div>
                  </div>
                  <div className="form-field">
                    <label>Card CTA Button Label</label>
                    <input
                      value={selectedCard.ctaLabel}
                      onChange={(e) => updateCard(safeSelectedIdx, { ctaLabel: e.target.value })}
                      placeholder="Inquire Now"
                    />
                  </div>
                  <div className="form-field" style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
                    <label>Cover Image Alt Text (SEO &amp; Accessibility)</label>
                    <input
                      value={selectedCard.imageAlt}
                      onChange={(e) => updateCard(safeSelectedIdx, { imageAlt: e.target.value })}
                      placeholder="Everest Base Camp Trek Panoramic View"
                    />
                  </div>
                </div>
              </div>

              {/* Subcard B: Expandable Details Drawer & Card Metadata */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>
                    Expandable Details Drawer &amp; Card Metadata (Tags, Elevation, Difficulty &amp; Seasons)
                  </strong>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Max Elevation (meters)</label>
                    <input
                      type="number"
                      min={500}
                      max={8849}
                      value={selectedCard.maxAltitudeM}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, {
                          maxAltitudeM: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      placeholder="5545"
                    />
                  </div>
                  <div className="form-field">
                    <label>Difficulty Level (Drawer Stat)</label>
                    <select
                      value={selectedCard.difficulty}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, {
                          difficulty: e.target.value as PopularTrekDifficulty,
                        })
                      }
                    >
                      {DIFFICULTY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label>Best Trekking Seasons</label>
                  <div className="home-popular-season-row">
                    {SEASON_OPTIONS.map((season) => {
                      const active = selectedCard.bestSeason.includes(season.value);
                      return (
                        <button
                          key={season.value}
                          type="button"
                          className={`home-popular-season-chip${active ? ' active' : ''}`}
                          onClick={() => toggleSeason(season.value)}
                        >
                          {season.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-field">
                  <label>Drawer Highlight Tag Pills (Uppercase Emerald Badges)</label>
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
                        placeholder="Add tag (e.g. HIGH ALTITUDE)"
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
                  <label>Drawer Summary (2–3 lines)</label>
                  <RichTextarea
                    rows={2}
                    value={selectedCard.summary}
                    onChange={(e) => updateCard(safeSelectedIdx, { summary: e.target.value })}
                    placeholder="Full teahouse trek to Everest Base Camp (5,364m) and Kala Patthar (5,545m)..."
                  />
                </div>

                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Drawer Trust Note (Bottom Left)</label>
                    <input
                      value={selectedCard.trustNote}
                      onChange={(e) => updateCard(safeSelectedIdx, { trustNote: e.target.value })}
                      placeholder="Licensed Local Operator"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Drawer Itinerary Link Label (Bottom Right)</label>
                    <input
                      value={selectedCard.itineraryLabel}
                      onChange={(e) =>
                        updateCard(safeSelectedIdx, { itineraryLabel: e.target.value })
                      }
                      placeholder="View Itinerary →"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: ALL TREK CARDS MANAGER + CMS PACKAGE IMPORTER
         ==================================================================== */}
      {activeTab === 'cards' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Popular Trek Cards ({data.cards.length})
              </h3>
              <p className="home-hero-panel-sub">
                Reorder cards in the 3-column homepage grid, add custom cards, or pull directly from your CMS Trekking Packages catalog.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-secondary btn-sm${cmsPickerOpen ? ' is-active-toggle' : ''}`}
                onClick={() => void handleToggleCmsPicker()}
              >
                <Download size={13} /> Import from CMS Packages
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={addBlankCard}>
                <Plus size={14} /> Add Trek Card
              </button>
            </div>
          </div>

          {cmsPickerOpen && (
            <div className="home-hero-subcard" style={{ marginBottom: 14 }}>
              <div className="home-hero-subcard-head">
                <strong>Import a Trekking Package from CMS Catalog</strong>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() => setCmsPickerOpen(false)}
                  title="Close importer"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="form-field" style={{ marginBottom: 10 }}>
                <input
                  value={cmsQuery}
                  onChange={(e) => setCmsQuery(e.target.value)}
                  placeholder="Search CMS trekking packages by title, slug, or region…"
                />
              </div>
              {cmsLoading ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)', padding: '8px 0' }}>
                  Loading CMS trekking packages…
                </div>
              ) : cmsError ? (
                <div style={{ fontSize: '0.82rem', color: '#b91c1c', padding: '6px 0' }}>
                  {cmsError}
                </div>
              ) : filteredCmsPackages.length === 0 ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)', padding: '6px 0' }}>
                  No matching trekking packages found.
                </div>
              ) : (
                <div className="home-popular-cms-list">
                  {filteredCmsPackages.slice(0, 12).map((pkg) => {
                    const alreadyAdded = existingSlugs.has(pkg.slug.toLowerCase());
                    return (
                      <div key={pkg.id} className="home-popular-cms-row">
                        <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--nht-navy)' }}>
                            {pkg.title}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--nht-muted)' }}>
                            {pkg.region?.name || 'Nepal'} · {pkg.durationDays || 12} Days · $
                            {Number(pkg.priceAmount || 0).toLocaleString('en-US')}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => importCmsPackage(pkg)}
                        >
                          <Plus size={13} /> {alreadyAdded ? 'Add Another' : 'Add to Grid'}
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
              No popular trek cards yet.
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
                      <span>{card.title || 'Untitled Trek'}</span>
                      <span className="home-regions-mini-badge">{card.region}</span>
                      <span className="home-popular-meta-chip">{card.durationDays} Days</span>
                      <span className="home-popular-meta-chip home-popular-meta-chip--price">
                        ${card.basePriceUSD.toLocaleString('en-US')}
                      </span>
                    </div>
                    <div className="home-regions-manage-sub">
                      {card.subregion} · Max {card.maxAltitudeM.toLocaleString('en-US')} m ·{' '}
                      {formatDifficultyLabel(card.difficulty)} · <code>treks/{card.slug}</code>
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

      {/* ====================================================================
          TAB 3: REGION FILTER PILLS
         ==================================================================== */}
      {activeTab === 'finder' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Region Filter Pills
              </h3>
              <p className="home-hero-panel-sub">
                Customize the horizontal region filter pills (<code>.dest-pill-nav</code>) shown above the popular treks grid.
              </p>
            </div>
          </div>

          {/* Region Pill Bar */}
          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Region Filter Pills ({data.regionTabs.length})</strong>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  commit({
                    ...data,
                    regionTabs: [
                      ...data.regionTabs,
                      { key: `region-${data.regionTabs.length}`, label: 'New Region' },
                    ],
                  })
                }
              >
                <Plus size={13} /> Add Region Pill
              </button>
            </div>

            <div className="home-hero-clip-list">
              {data.regionTabs.map((tab, idx) => (
                <div key={`${tab.key}-${idx}`} className="home-hero-clip-row">
                  <span className="home-hero-clip-num">#{idx + 1}</span>
                  <input
                    value={tab.label}
                    onChange={(e) => updateRegionTab(idx, { label: e.target.value })}
                    placeholder="Pill Label (e.g. Everest)"
                  />
                  <input
                    style={{ maxWidth: 160, fontFamily: 'monospace' }}
                    value={tab.key}
                    disabled={tab.key === 'all'}
                    onChange={(e) =>
                      updateRegionTab(idx, {
                        key: e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]+/g, '-'),
                      })
                    }
                    placeholder="data-region key"
                  />
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={() => moveRegionTab(idx, -1)}
                    title="Move left"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.regionTabs.length - 1}
                    onClick={() => moveRegionTab(idx, 1)}
                    title="Move right"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={tab.key === 'all' || data.regionTabs.length <= 1}
                    onClick={() => removeRegionTab(idx)}
                    title={tab.key === 'all' ? 'All Treks tab is required' : 'Remove pill'}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 4: SECTION HEADER & BOTTOM CTA
         ==================================================================== */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Section Header &amp; Bottom Outline CTA</h3>
              <p className="home-hero-panel-sub">
                Controls the centered title above the pill bar and the &ldquo;Browse All&rdquo; outline button below the 3-column grid.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Section Heading (H2)</label>
              <input
                value={sectionHeading}
                onChange={(e) => commit(data, e.target.value, undefined)}
                placeholder="Explore Nepal Trekking Regions & Routes"
              />
            </div>
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label>Section Description</label>
              <RichTextarea
                rows={3}
                value={sectionSubheading}
                onChange={(e) => commit(data, undefined, e.target.value)}
                placeholder="Embark on a journey to far-flung mountain trails of the globe..."
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Outline Button Label</label>
              <input
                value={data.bottomCtaLabel}
                onChange={(e) => commit({ ...data, bottomCtaLabel: e.target.value })}
                placeholder="Browse All 39 Nepal Trekking Packages →"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Outline Button Link</label>
              <input
                value={data.bottomCtaUrl}
                onChange={(e) => commit({ ...data, bottomCtaUrl: e.target.value })}
                placeholder="nepal-trekking-packages"
              />
            </div>
          </div>
        </div>
      )}

      {mediaPickerOpen && (
        <MediaPickerModal
          title="Choose Popular Trek Cover Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
        />
      )}
    </div>
  );
}
