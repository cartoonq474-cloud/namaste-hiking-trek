import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  ImagePlus,
  MapPin,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA,
  normalizePeakClimbingExpeditionsData,
  PeakClimbingExpeditionsData,
  PeakExpeditionCard,
  resolvePeakClimbingPreviewUrl,
  serializePeakClimbingExpeditionsContent,
} from '../../lib/peakClimbingPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { PeakClimbingSectionEditorBaseProps } from './PeakClimbingSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type EditorTab = 'header' | 'cards';

export function PeakClimbingExpeditionsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PeakClimbingSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [drawerPreviewIdx, setDrawerPreviewIdx] = useState<number | null>(null);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizePeakClimbingExpeditionsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.cards.length - 1));
  const selectedCard = data.cards[safeIdx] || null;

  function commit(next: PeakClimbingExpeditionsData) {
    onChange({
      heading: next.heading,
      subheading: next.subtitle || null,
      contentJson: serializePeakClimbingExpeditionsContent(contentJson, next),
    });
  }

  function updateCard(index: number, patch: Partial<PeakExpeditionCard>) {
    commit({
      ...data,
      cards: data.cards.map((c, i) => (i === index ? { ...c, ...patch } : c)),
    });
  }

  function moveCard(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= data.cards.length) return;
    const copy = [...data.cards];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, cards: copy });
    setSelectedIdx(target);
  }

  function addCard() {
    const nextCard: PeakExpeditionCard = {
      id: `peak-card-${Date.now()}`,
      title: 'Pisang Peak Climbing (6,091m)',
      url: 'treks/annapurna-circuit-trek',
      imageSrc: 'images/gallery-peak.jpg',
      imageAlt: 'Pisang Peak Climbing',
      durationLabel: '17 Days',
      subregionLabel: 'Annapurna Region',
      ratingText: '5.0 · Verified',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$2,150',
      maxAltitude: '6,091 m',
      difficultyLabel: 'Alpine PD (Moderate Snow)',
      tags: ['PEAK CLIMBING', 'ANNAPURNA REGION', 'ALPINE PD'],
      summary:
        'Combine the classic Annapurna Circuit acclimatization trail with the dramatic pyramid snow crest of Pisang Peak facing Annapurna II and IV.',
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'Pisang Peak Climbing (6,091m)',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    };
    const nextCards = [...data.cards, nextCard];
    commit({ ...data, cards: nextCards });
    setSelectedIdx(nextCards.length - 1);
    setActiveTab('cards');
  }

  function removeCard(index: number) {
    const nextCards = data.cards.filter((_, i) => i !== index);
    commit({ ...data, cards: nextCards });
    setSelectedIdx(Math.max(0, index - 1));
    if (drawerPreviewIdx === index) setDrawerPreviewIdx(null);
  }

  function handleMediaPick(item: PickableMedia) {
    if (!selectedCard) return;
    updateCard(safeIdx, {
      imageSrc: item.secureUrl,
      imageAlt: item.altText || item.title || selectedCard.title,
    });
    setShowMediaPicker(false);
  }

  return (
    <div className="home-hero-studio pc-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Best Peak Climbing Expeditions Grid</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#best-treks</code> (<code>.region-trip-grid</code>) on{' '}
            <code>peak-climbing-nepal.html</code> — full-bleed photography expedition cards with
            duration pills, star ratings, interactive slide-up highlights drawer, starting prices,
            and inquiry CTAs. Click any card to edit it or toggle its drawer preview.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <div className="home-nl-viewport-toggle" role="group" aria-label="Preview viewport">
            <button
              type="button"
              className={`home-nl-viewport-btn${viewport === 'desktop' ? ' active' : ''}`}
              onClick={() => setViewport('desktop')}
            >
              <Monitor size={13} />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              className={`home-nl-viewport-btn${viewport === 'mobile' ? ' active' : ''}`}
              onClick={() => setViewport('mobile')}
            >
              <Smartphone size={13} />
              <span>Mobile</span>
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA,
                cards: DEFAULT_PEAK_CLIMBING_EXPEDITIONS_DATA.cards.map((c) => ({
                  ...c,
                  tags: [...c.tags],
                })),
              });
              setSelectedIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load Live Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className={`pc-studio-canvas pc-studio-canvas--snow${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}
      >
        <div
          role="button"
          tabIndex={0}
          className={`pc-studio-section-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="pc-studio-section-title">{data.heading}</h3>
          <p className="pc-studio-section-subtitle">{data.subtitle}</p>
        </div>

        <div className="pc-trip-grid">
          {data.cards.map((card, idx) => {
            const img = resolvePeakClimbingPreviewUrl(card.imageSrc);
            const isDrawerOpen = drawerPreviewIdx === idx;
            return (
              <div
                key={card.id || idx}
                role="button"
                tabIndex={0}
                className={`pc-trip-card${activeTab === 'cards' && safeIdx === idx ? ' is-selected' : ''}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveTab('cards');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedIdx(idx);
                    setActiveTab('cards');
                  }
                }}
              >
                {img && <img src={img} alt={card.imageAlt || card.title} className="pc-trip-card-bg" />}
                <div className="pc-trip-card-scrim" />

                <div className="pc-trip-card-top">
                  <span className="pc-trip-pill">
                    <Clock size={12} />
                    <span>{card.durationLabel}</span>
                  </span>
                  <button
                    type="button"
                    className="pc-trip-drawer-toggle"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIdx(idx);
                      setActiveTab('cards');
                      setDrawerPreviewIdx(isDrawerOpen ? null : idx);
                    }}
                  >
                    {isDrawerOpen ? 'Close Drawer' : 'Preview Drawer'}
                  </button>
                </div>

                {isDrawerOpen ? (
                  <div className="pc-trip-drawer">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>{card.title}</div>
                        <div style={{ fontSize: '0.72rem', color: '#6ee7b7' }}>
                          {card.subregionLabel}
                        </div>
                      </div>
                      <div className="pc-trip-drawer-tags">
                        {card.tags.map((tag, tIdx) => (
                          <span key={tIdx} className="pc-trip-drawer-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="pc-trip-drawer-stats">
                        <span>
                          Max: <strong>{card.maxAltitude}</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Level: <strong>{card.difficultyLabel}</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Duration: <strong>{card.durationLabel}</strong>
                        </span>
                      </div>
                      <p className="pc-trip-drawer-summary">{card.summary}</p>
                    </div>
                    <div className="pc-trip-drawer-footer">
                      <span style={{ color: '#6ee7b7', fontWeight: 600 }}>{card.trustNote}</span>
                      <span style={{ fontWeight: 700 }}>{card.itineraryLinkLabel}</span>
                    </div>
                  </div>
                ) : (
                  <div className="pc-trip-card-body">
                    <div className="pc-trip-subregion">
                      <MapPin size={12} />
                      <span>{card.subregionLabel}</span>
                    </div>
                    <h4 className="pc-trip-title">{card.title}</h4>
                    <div className="pc-trip-rating">
                      <span className="pc-trip-stars">
                        {Array.from({ length: card.starCount || 5 }).map((_, sIdx) => (
                          <Star key={sIdx} size={12} fill="currentColor" />
                        ))}
                      </span>
                      <span>{card.ratingText}</span>
                    </div>
                    <div className="pc-trip-details-pill">
                      <span>{card.detailsTriggerLabel}</span>
                      <span>+</span>
                    </div>
                    <div className="pc-trip-footer">
                      <div>
                        <span className="pc-trip-price-label">{card.priceLabel}</span>
                        <span className="pc-trip-price-value">{card.priceText}</span>
                      </div>
                      <span className="pc-trip-cta">{card.ctaLabel}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          Expedition Cards ({data.cards.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => commit({ ...data, heading: e.target.value })}
              placeholder="Best Peak Climbing Expeditions in Nepal"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Subtitle</label>
            <RichTextarea
              rows={3}
              value={data.subtitle}
              onChange={(e) => commit({ ...data, subtitle: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div className="pc-item-pills">
            {data.cards.map((card, idx) => (
              <button
                key={card.id || idx}
                type="button"
                className={`pc-item-pill${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                {idx + 1}. {card.title || `Card ${idx + 1}`}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addCard}>
              <Plus size={13} /> Add Expedition Card
            </button>
          </div>

          {selectedCard ? (
            <>
              <div className="pc-item-toolbar">
                <strong style={{ fontSize: '0.86rem', color: '#0c2b4e' }}>
                  Editing Card {safeIdx + 1}: {selectedCard.title}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === 0}
                    onClick={() => moveCard(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === data.cards.length - 1}
                    onClick={() => moveCard(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeCard(safeIdx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Expedition Title</label>
                  <input
                    value={selectedCard.title}
                    onChange={(e) => updateCard(safeIdx, { title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Itinerary URL</label>
                  <input
                    value={selectedCard.url}
                    onChange={(e) => updateCard(safeIdx, { url: e.target.value })}
                    placeholder="treks/mera-peak-climbing"
                  />
                </div>
                <div className="form-field">
                  <label>Subregion / Region Label</label>
                  <input
                    value={selectedCard.subregionLabel}
                    onChange={(e) => updateCard(safeIdx, { subregionLabel: e.target.value })}
                    placeholder="Everest Region"
                  />
                </div>
                <div className="form-field">
                  <label>Duration Pill</label>
                  <input
                    value={selectedCard.durationLabel}
                    onChange={(e) => updateCard(safeIdx, { durationLabel: e.target.value })}
                    placeholder="18 Days"
                  />
                </div>
                <div className="form-field">
                  <label>Price Label</label>
                  <input
                    value={selectedCard.priceLabel}
                    onChange={(e) => updateCard(safeIdx, { priceLabel: e.target.value })}
                    placeholder="Starting from"
                  />
                </div>
                <div className="form-field">
                  <label>Starting Price</label>
                  <input
                    value={selectedCard.priceText}
                    onChange={(e) => updateCard(safeIdx, { priceText: e.target.value })}
                    placeholder="$2,280"
                  />
                </div>
                <div className="form-field">
                  <label>Max Altitude (Drawer Stat)</label>
                  <input
                    value={selectedCard.maxAltitude}
                    onChange={(e) => updateCard(safeIdx, { maxAltitude: e.target.value })}
                    placeholder="6,476 m"
                  />
                </div>
                <div className="form-field">
                  <label>Difficulty / Alpine Grade</label>
                  <input
                    value={selectedCard.difficultyLabel}
                    onChange={(e) => updateCard(safeIdx, { difficultyLabel: e.target.value })}
                    placeholder="Alpine PD (Strenuous Glaciated)"
                  />
                </div>
                <div className="form-field">
                  <label>Rating Text</label>
                  <input
                    value={selectedCard.ratingText}
                    onChange={(e) => updateCard(safeIdx, { ratingText: e.target.value })}
                    placeholder="5.0 · 74 reviews"
                  />
                </div>
                <div className="form-field">
                  <label>Drawer Tags (comma-separated)</label>
                  <input
                    value={selectedCard.tags.join(', ')}
                    onChange={(e) =>
                      updateCard(safeIdx, {
                        tags: e.target.value
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="PEAK CLIMBING, EVEREST REGION, MODERATE"
                  />
                </div>
                <div className="form-field">
                  <label>CTA Button Label</label>
                  <input
                    value={selectedCard.ctaLabel}
                    onChange={(e) => updateCard(safeIdx, { ctaLabel: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Drawer Itinerary Link Label</label>
                  <input
                    value={selectedCard.itineraryLinkLabel}
                    onChange={(e) => updateCard(safeIdx, { itineraryLinkLabel: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Card Background Photo</label>
                <div className="nht-img-field-row">
                  {resolvePeakClimbingPreviewUrl(selectedCard.imageSrc) && (
                    <img
                      src={resolvePeakClimbingPreviewUrl(selectedCard.imageSrc)}
                      alt=""
                      className="nht-img-preview"
                    />
                  )}
                  <input
                    value={selectedCard.imageSrc}
                    onChange={(e) => updateCard(safeIdx, { imageSrc: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowMediaPicker(true)}
                  >
                    <ImagePlus size={14} /> Media Library
                  </button>
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Drawer Highlights Summary</label>
                <RichTextarea
                  rows={3}
                  value={selectedCard.summary}
                  onChange={(e) => updateCard(safeIdx, { summary: e.target.value })}
                />
              </div>
            </>
          ) : (
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
              No expedition cards yet. Click &ldquo;Add Expedition Card&rdquo; above.
            </p>
          )}
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Expedition Card Photo"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
