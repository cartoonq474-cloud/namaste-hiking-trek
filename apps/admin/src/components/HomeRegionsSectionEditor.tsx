import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Copy,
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
import {
  cloneDefaultHomeRegionsData,
  createBlankRegionCard,
  DEFAULT_HOME_REGIONS_HEADING,
  DEFAULT_HOME_REGIONS_SUBHEADING,
  HomeRegionCard,
  HomeRegionsData,
  normalizeHomeRegionsData,
  REGION_HUB_ROUTE_SUGGESTIONS,
  serializeHomeRegionsContent,
} from '../lib/homeRegionsPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type RowKey = 'row1' | 'row2';
type EditorTab = 'inspector' | 'row1' | 'row2' | 'header';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export interface HomeRegionsSectionEditorProps {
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

export function HomeRegionsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeRegionsSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedRow, setSelectedRow] = useState<RowKey>('row1');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [peekOverlays, setPeekOverlays] = useState(false);
  const [newTagText, setNewTagText] = useState('');
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const data = useMemo(() => normalizeHomeRegionsData(contentJson), [contentJson]);

  const sectionHeading =
    heading !== null && heading !== undefined ? heading : DEFAULT_HOME_REGIONS_HEADING;
  const sectionSubheading =
    subheading !== null && subheading !== undefined ? subheading : DEFAULT_HOME_REGIONS_SUBHEADING;

  const activeRowCards = selectedRow === 'row1' ? data.row1Cards : data.row2Cards;
  const safeSelectedIdx =
    activeRowCards.length > 0 ? Math.min(selectedIdx, activeRowCards.length - 1) : -1;
  const selectedCard: HomeRegionCard | null =
    safeSelectedIdx >= 0 ? activeRowCards[safeSelectedIdx] : null;

  function commit(
    nextData: HomeRegionsData,
    headingOverride?: string,
    subheadingOverride?: string
  ) {
    onChange({
      ...(headingOverride !== undefined ? { heading: headingOverride } : {}),
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomeRegionsContent(contentJson, nextData),
    });
  }

  function getRowList(row: RowKey): HomeRegionCard[] {
    return row === 'row1' ? data.row1Cards : data.row2Cards;
  }

  function setRowList(row: RowKey, cards: HomeRegionCard[]) {
    commit(row === 'row1' ? { ...data, row1Cards: cards } : { ...data, row2Cards: cards });
  }

  function updateCard(row: RowKey, idx: number, patch: Partial<HomeRegionCard>) {
    const list = getRowList(row).map((c, i) => (i === idx ? { ...c, ...patch } : c));
    setRowList(row, list);
  }

  function selectCard(row: RowKey, idx: number, switchToInspector = true) {
    setSelectedRow(row);
    setSelectedIdx(idx);
    if (switchToInspector) setActiveTab('inspector');
  }

  function addCardToRow(row: RowKey) {
    const current = getRowList(row);
    const created = createBlankRegionCard(current.length + 1);
    const next = [...current, created];
    setRowList(row, next);
    setSelectedRow(row);
    setSelectedIdx(next.length - 1);
    setActiveTab('inspector');
  }

  function duplicateCard(row: RowKey, idx: number) {
    const current = getRowList(row);
    const orig = current[idx];
    if (!orig) return;
    const copy: HomeRegionCard = {
      ...orig,
      id: `${orig.id}-copy-${Date.now()}`,
      title: `${orig.title} (Copy)`,
      tags: [...orig.tags],
    };
    const next = [...current.slice(0, idx + 1), copy, ...current.slice(idx + 1)];
    setRowList(row, next);
    setSelectedRow(row);
    setSelectedIdx(idx + 1);
  }

  function moveCardWithinRow(row: RowKey, idx: number, dir: -1 | 1) {
    const current = getRowList(row);
    const target = idx + dir;
    if (target < 0 || target >= current.length) return;
    const copy = current.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setRowList(row, copy);
    if (selectedRow === row && selectedIdx === idx) {
      setSelectedIdx(target);
    }
  }

  function moveCardAcrossRow(fromRow: RowKey, idx: number) {
    const toRow: RowKey = fromRow === 'row1' ? 'row2' : 'row1';
    const source = getRowList(fromRow).slice();
    const [moved] = source.splice(idx, 1);
    if (!moved) return;
    const target = [...getRowList(toRow), moved];
    commit(
      fromRow === 'row1'
        ? { ...data, row1Cards: source, row2Cards: target }
        : { ...data, row1Cards: target, row2Cards: source }
    );
    setSelectedRow(toRow);
    setSelectedIdx(target.length - 1);
  }

  function removeCard(row: RowKey, idx: number) {
    const next = getRowList(row).filter((_, i) => i !== idx);
    setRowList(row, next);
    if (selectedRow === row) {
      if (next.length === 0) {
        const otherRow: RowKey = row === 'row1' ? 'row2' : 'row1';
        if (getRowList(otherRow).length > 0) {
          setSelectedRow(otherRow);
          setSelectedIdx(0);
        } else {
          setSelectedIdx(0);
        }
      } else {
        setSelectedIdx(Math.min(idx, next.length - 1));
      }
    }
  }

  function handleApplyDefaults() {
    commit(
      cloneDefaultHomeRegionsData(),
      DEFAULT_HOME_REGIONS_HEADING,
      DEFAULT_HOME_REGIONS_SUBHEADING
    );
    setSelectedRow('row1');
    setSelectedIdx(0);
  }

  function handleAddTag() {
    if (!selectedCard || safeSelectedIdx < 0) return;
    const cleaned = newTagText.trim().toUpperCase();
    if (!cleaned) return;
    if (!selectedCard.tags.includes(cleaned)) {
      updateCard(selectedRow, safeSelectedIdx, { tags: [...selectedCard.tags, cleaned] });
    }
    setNewTagText('');
  }

  function handleMediaPick(item: PickableMedia) {
    if (safeSelectedIdx >= 0 && selectedCard) {
      updateCard(selectedRow, safeSelectedIdx, {
        imageUrl: item.secureUrl,
        imageAlt: item.altText || item.title || selectedCard.imageAlt || selectedCard.title,
      });
    }
    setMediaPickerOpen(false);
  }

  const totalCards = data.row1Cards.length + data.row2Cards.length;

  function renderPreviewRow(rowKey: RowKey, cards: HomeRegionCard[], dir: 'left' | 'right') {
    const label = rowKey === 'row1' ? 'Row 1' : 'Row 2';
    const dirLabel = dir === 'left' ? 'Auto-scrolls Right → Left' : 'Auto-scrolls Left → Right';
    return (
      <div className="home-regions-preview-row-block">
        <div className="home-regions-row-meta">
          <div className="home-regions-row-label-group">
            <span className="home-regions-row-pill">{label}</span>
            <span className="home-regions-row-dir">
              {dir === 'left' ? <ArrowLeft size={12} /> : <ArrowRight size={12} />}
              <span>{dirLabel}</span>
            </span>
            <span className="home-regions-row-count">{cards.length} cards</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => addCardToRow(rowKey)}
          >
            <Plus size={12} /> Add to {label}
          </button>
        </div>

        <div className="home-regions-preview-strip">
          {cards.length === 0 ? (
            <div className="home-regions-empty-strip">
              No region cards in {label}. Click &ldquo;Add to {label}&rdquo; to create one.
            </div>
          ) : (
            cards.map((card, idx) => {
              const isSelected = selectedRow === rowKey && safeSelectedIdx === idx;
              const imgSrc = resolvePreviewUrl(card.imageUrl);
              return (
                <div
                  key={`${card.id}-${idx}`}
                  role="button"
                  tabIndex={0}
                  className={`home-regions-card${isSelected ? ' is-selected' : ''}${peekOverlays ? ' is-peeking' : ''}`}
                  onClick={() => selectCard(rowKey, idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectCard(rowKey, idx);
                    }
                  }}
                  title={`Click to edit ${card.title || `Card #${idx + 1}`}`}
                >
                  <div className="home-regions-card-media">
                    {imgSrc ? (
                      <img src={imgSrc} alt={card.imageAlt || card.title} loading="lazy" />
                    ) : (
                      <div className="home-regions-card-media-placeholder">No Photo</div>
                    )}
                    {card.badge && <span className="home-regions-card-badge">{card.badge}</span>}
                    {isSelected && <span className="home-regions-editing-pill">Editing</span>}

                    {/* Glassmorphism Hover Overlay matching .dest-img-hover-overlay */}
                    <div className="home-regions-hover-overlay">
                      <div className="home-regions-hover-tags">
                        {card.tags.slice(0, 3).map((tag, tIdx) => (
                          <span key={tIdx} className="home-regions-hover-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="home-regions-hover-meta">
                        <span className="home-regions-hover-meta-item">
                          <MapPin size={11} color="#EF4444" />
                          <span>
                            Max: <strong>{card.maxAltitude || '—'}</strong>
                          </span>
                        </span>
                        <span className="home-regions-hover-meta-item">
                          <Star size={11} color="#10B981" />
                          <span>{card.packageCount || '—'}</span>
                        </span>
                      </div>
                      <p className="home-regions-hover-summary">
                        {card.summary || 'Add hover overlay summary…'}
                      </p>
                      <div className="home-regions-hover-hint">
                        {card.hoverHint || 'Explore Region →'}
                      </div>
                    </div>
                  </div>

                  <div className="home-regions-card-body">
                    <div>
                      <div className="home-regions-card-title">{card.title || 'Untitled Region'}</div>
                      <div className="home-regions-card-sub">
                        {card.subregion || 'District, Nepal'}
                      </div>
                    </div>
                    <div className="home-regions-card-footer">
                      <span className="home-regions-card-cta">
                        {card.ctaLabel || 'Explore Region →'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  function renderRowManagerList(rowKey: RowKey, cards: HomeRegionCard[]) {
    const label = rowKey === 'row1' ? 'Row 1' : 'Row 2';
    const otherLabel = rowKey === 'row1' ? 'Row 2' : 'Row 1';
    return (
      <div className="home-hero-panel">
        <div className="home-hero-panel-head">
          <div>
            <h3 className="home-hero-panel-title">
              {label} Region Cards ({cards.length})
            </h3>
            <p className="home-hero-panel-sub">
              Reorder cards, move cards between rows, or jump straight into editing a card&apos;s photo, badge, and hover overlay.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => addCardToRow(rowKey)}
          >
            <Plus size={14} /> Add Card to {label}
          </button>
        </div>

        {cards.length === 0 ? (
          <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
            No cards in {label} yet.
          </div>
        ) : (
          <div className="home-regions-manage-list">
            {cards.map((card, idx) => (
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
                    <span>{card.title || 'Untitled Region'}</span>
                    {card.badge && <span className="home-regions-mini-badge">{card.badge}</span>}
                  </div>
                  <div className="home-regions-manage-sub">
                    {card.subregion || 'No district'} · Max {card.maxAltitude || '—'} ·{' '}
                    {card.packageCount || '—'} · <code>/{card.href || '—'}</code>
                  </div>
                </div>
                <div className="home-regions-manage-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => selectCard(rowKey, idx)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    title={`Move to ${otherLabel}`}
                    onClick={() => moveCardAcrossRow(rowKey, idx)}
                  >
                    <ArrowUpDown size={13} /> {otherLabel}
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move up"
                    disabled={idx === 0}
                    onClick={() => moveCardWithinRow(rowKey, idx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move down"
                    disabled={idx === cards.length - 1}
                    onClick={() => moveCardWithinRow(rowKey, idx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Duplicate card"
                    onClick={() => duplicateCard(rowKey, idx)}
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Delete card"
                    onClick={() => removeCard(rowKey, idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Trekking Regions Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#regions</code> on <code>index.html</code> — dual-row auto-scrolling region cards with glassmorphism altitude, package count, and tag overlays. Hover any card to preview its overlay, or click to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-secondary btn-sm${peekOverlays ? ' is-active-toggle' : ''}`}
            onClick={() => setPeekOverlays((v) => !v)}
            title="Show or hide the glassmorphism hover overlay across all preview cards"
          >
            {peekOverlays ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{peekOverlays ? 'Hide Hover Overlays' : 'Peek All Overlays'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact 10 homepage region cards from index.html"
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

      {/* Live Dual-Row Regions Canvas */}
      <div className="home-regions-canvas">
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
            {sectionHeading || DEFAULT_HOME_REGIONS_HEADING}
          </h2>
          <p className="home-regions-preview-desc">
            {sectionSubheading || DEFAULT_HOME_REGIONS_SUBHEADING}
          </p>
        </div>

        {renderPreviewRow('row1', data.row1Cards, data.row1Direction)}
        {renderPreviewRow('row2', data.row2Cards, data.row2Direction)}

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
      <div className="home-hero-tabs" role="tablist" aria-label="Regions showcase editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <MapPin size={14} />
          <span>
            1. Selected Card{selectedCard?.title ? `: ${selectedCard.title}` : ''}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'row1'}
          className={`home-hero-tab${activeTab === 'row1' ? ' active' : ''}`}
          onClick={() => setActiveTab('row1')}
        >
          <Layers size={14} />
          <span>2. Row 1 (Scrolls Left)</span>
          <span className="home-hero-tab-count">{data.row1Cards.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'row2'}
          className={`home-hero-tab${activeTab === 'row2' ? ' active' : ''}`}
          onClick={() => setActiveTab('row2')}
        >
          <Layers size={14} />
          <span>3. Row 2 (Scrolls Right)</span>
          <span className="home-hero-tab-count">{data.row2Cards.length}</span>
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
          <span className="home-hero-tab-count">{totalCards}</span>
        </button>
      </div>

      {/* Tab 1: Selected Region Card Inspector */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedCard || safeSelectedIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
              No region cards available. Add a card to Row 1 or Row 2 to start editing.
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Editing {selectedRow === 'row1' ? 'Row 1' : 'Row 2'} · Card #
                    {safeSelectedIdx + 1}: {selectedCard.title || 'Untitled Region'}
                  </h3>
                  <p className="home-hero-panel-sub">
                    Changes reflect immediately in the dual-row preview canvas above.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === 0}
                    onClick={() => moveCardWithinRow(selectedRow, safeSelectedIdx, -1)}
                    title="Move card left in row"
                  >
                    <ArrowLeft size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeSelectedIdx === activeRowCards.length - 1}
                    onClick={() => moveCardWithinRow(selectedRow, safeSelectedIdx, 1)}
                    title="Move card right in row"
                  >
                    <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => moveCardAcrossRow(selectedRow, safeSelectedIdx)}
                  >
                    <ArrowUpDown size={13} /> Move to {selectedRow === 'row1' ? 'Row 2' : 'Row 1'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicateCard(selectedRow, safeSelectedIdx)}
                  >
                    <Copy size={13} /> Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeCard(selectedRow, safeSelectedIdx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>

              {/* Card Front Details */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Card Front (Photo, Badge, Title &amp; Destination Link)</strong>
                </div>

                <div className="form-field">
                  <label>Region Cover Photo</label>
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
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, { imageUrl: e.target.value })
                      }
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
                    <label>Region Title</label>
                    <input
                      value={selectedCard.title}
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, { title: e.target.value })
                      }
                      placeholder="Everest (Khumbu) Region"
                    />
                  </div>
                  <div className="form-field">
                    <label>Subregion / District</label>
                    <input
                      value={selectedCard.subregion}
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, { subregion: e.target.value })
                      }
                      placeholder="Solukhumbu District, Nepal"
                    />
                  </div>
                  <div className="form-field">
                    <label>Top-Left Photo Badge (Uppercase)</label>
                    <input
                      value={selectedCard.badge}
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, {
                          badge: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="KHUMBU VALLEY"
                    />
                  </div>
                  <div className="form-field">
                    <label>Region Hub URL / Slug</label>
                    <input
                      list="nht-region-hub-routes"
                      value={selectedCard.href}
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, { href: e.target.value })
                      }
                      placeholder="everest-region-treks"
                    />
                    <datalist id="nht-region-hub-routes">
                      {REGION_HUB_ROUTE_SUGGESTIONS.map((slug) => (
                        <option key={slug} value={slug} />
                      ))}
                    </datalist>
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Card Button Label</label>
                    <input
                      value={selectedCard.ctaLabel}
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, { ctaLabel: e.target.value })
                      }
                      placeholder="Explore Region →"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Image Alt Text (Accessibility &amp; SEO)</label>
                    <input
                      value={selectedCard.imageAlt}
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, { imageAlt: e.target.value })
                      }
                      placeholder="Everest Khumbu Region Trek with Namaste Hiking Trek"
                    />
                  </div>
                </div>
              </div>

              {/* Glassmorphism Hover Overlay Details */}
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Glassmorphism Hover Overlay (Tags, Elevation, Packages &amp; Summary)</strong>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Max Elevation (Pin Stat)</label>
                    <input
                      value={selectedCard.maxAltitude}
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, { maxAltitude: e.target.value })
                      }
                      placeholder="5545 m"
                    />
                  </div>
                  <div className="form-field">
                    <label>Package Count (Star Stat)</label>
                    <input
                      value={selectedCard.packageCount}
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, { packageCount: e.target.value })
                      }
                      placeholder="14 Packages"
                    />
                  </div>
                  <div className="form-field">
                    <label>Hover Bottom Hint</label>
                    <input
                      value={selectedCard.hoverHint}
                      onChange={(e) =>
                        updateCard(selectedRow, safeSelectedIdx, { hoverHint: e.target.value })
                      }
                      placeholder="Explore Everest Region →"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label>Highlight Tag Pills (Shown at Top of Hover Overlay, up to 3)</label>
                  <div className="home-regions-tag-editor">
                    {selectedCard.tags.map((tag, tIdx) => (
                      <span key={`${tag}-${tIdx}`} className="home-regions-tag-chip">
                        <span>{tag}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${tag}`}
                          onClick={() =>
                            updateCard(selectedRow, safeSelectedIdx, {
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
                        placeholder="Add tag (e.g. SHERPA CULTURE)"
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

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Hover Overlay Summary (2–3 lines)</label>
                  <RichTextarea
                    rows={2}
                    value={selectedCard.summary}
                    onChange={(e) =>
                      updateCard(selectedRow, safeSelectedIdx, { summary: e.target.value })
                    }
                    placeholder="Home to Mt. Everest (8,848.86m), Sherpa heritage, Tengboche Monastery, and turquoise Gokyo Lakes."
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: Row 1 Manager */}
      {activeTab === 'row1' && renderRowManagerList('row1', data.row1Cards)}

      {/* Tab 3: Row 2 Manager */}
      {activeTab === 'row2' && renderRowManagerList('row2', data.row2Cards)}

      {/* Tab 4: Section Header, Scroll Direction & Bottom CTA */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Section Header, Scroll Directions &amp; Bottom CTA</h3>
              <p className="home-hero-panel-sub">
                Controls the centered title above the dual-row ticker and the outline CTA pill underneath.
              </p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading (H2)</label>
              <input
                value={sectionHeading}
                onChange={(e) => commit(data, e.target.value, undefined)}
                placeholder="Explore Nepal by Trekking Region"
              />
            </div>
            <div className="form-field">
              <label>Section Subtitle</label>
              <input
                value={sectionSubheading}
                onChange={(e) => commit(data, undefined, e.target.value)}
                placeholder="Each region offers unique cultural landscapes, high-altitude mountain ranges, and sacred lakes."
              />
            </div>
            <div className="form-field">
              <label>Row 1 Ticker Scroll Direction</label>
              <select
                value={data.row1Direction}
                onChange={(e) =>
                  commit({ ...data, row1Direction: e.target.value === 'right' ? 'right' : 'left' })
                }
              >
                <option value="left">Right → Left (Leftward Infinite Scroll)</option>
                <option value="right">Left → Right (Rightward Infinite Scroll)</option>
              </select>
            </div>
            <div className="form-field">
              <label>Row 2 Ticker Scroll Direction</label>
              <select
                value={data.row2Direction}
                onChange={(e) =>
                  commit({ ...data, row2Direction: e.target.value === 'left' ? 'left' : 'right' })
                }
              >
                <option value="right">Left → Right (Rightward Infinite Scroll)</option>
                <option value="left">Right → Left (Leftward Infinite Scroll)</option>
              </select>
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Outline Button Label</label>
              <input
                value={data.bottomCtaLabel}
                onChange={(e) => commit({ ...data, bottomCtaLabel: e.target.value })}
                placeholder="Explore All 12 Trekking Regions →"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom Outline Button Link</label>
              <input
                value={data.bottomCtaUrl}
                onChange={(e) => commit({ ...data, bottomCtaUrl: e.target.value })}
                placeholder="trekking-regions-nepal"
              />
            </div>
          </div>
        </div>
      )}

      {mediaPickerOpen && (
        <MediaPickerModal
          title="Choose Region Cover Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaPickerOpen(false)}
        />
      )}
    </div>
  );
}
