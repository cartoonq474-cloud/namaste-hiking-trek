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
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA,
  normalizeRestrictedAreaBestTreksData,
  resolveRestrictedAreaPreviewUrl,
  RestrictedAreaBestTreksData,
  RestrictedAreaTrekCard,
  serializeRestrictedAreaBestTreksContent,
} from '../../lib/restrictedAreaPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  moveArrayItem,
  type RestrictedAreaSectionEditorBaseProps,
} from './RestrictedAreaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function RestrictedAreaBestTreksSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RestrictedAreaSectionEditorBaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [drawerPreviewIdx, setDrawerPreviewIdx] = useState<number | null>(null);
  const [mediaIdx, setMediaIdx] = useState<number | null>(null);

  const data = useMemo(
    () => normalizeRestrictedAreaBestTreksData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.cards.length - 1));
  const selectedCard = data.cards[safeIdx];

  function commit(next: RestrictedAreaBestTreksData) {
    onChange({
      heading: next.heading || null,
      subheading: next.subtitle || null,
      contentJson: serializeRestrictedAreaBestTreksContent(contentJson, next),
    });
  }

  function updateCard(idx: number, patch: Partial<RestrictedAreaTrekCard>) {
    const nextCards = data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    commit({ ...data, cards: nextCards });
  }

  function addCard() {
    const newCard: RestrictedAreaTrekCard = {
      title: 'New Restricted Area Trek',
      url: 'treks/',
      imageSrc:
        'images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg',
      imageAlt: 'New Restricted Area Trek',
      durationLabel: '14 Days',
      subregionLabel: 'Restricted Area, Nepal',
      ratingText: '5.0 · Verified',
      starCount: 5,
      priceLabel: 'Starting from',
      priceText: '$1,500',
      statPrimaryLabel: 'Max',
      statPrimaryValue: '5,100 m',
      difficultyLabel: 'Challenging',
      tags: ['HIMALAYAN TREK', 'RESTRICTED AREA', 'CHALLENGING'],
      summary: 'Government-permitted restricted corridor itinerary led by licensed local guides.',
      detailsTriggerLabel: 'Trip highlights & details',
      ctaLabel: 'Inquire Now',
      inquiryTitle: 'New Restricted Area Trek',
      trustNote: '✓ Licensed Local Operator',
      itineraryLinkLabel: 'View Itinerary →',
    };
    const nextCards = [...data.cards, newCard];
    commit({ ...data, cards: nextCards });
    setSelectedIdx(nextCards.length - 1);
  }

  function removeCard(idx: number) {
    const nextCards = data.cards.filter((_, i) => i !== idx);
    commit({ ...data, cards: nextCards });
    setSelectedIdx(Math.max(0, Math.min(safeIdx, nextCards.length - 1)));
    if (drawerPreviewIdx === idx) setDrawerPreviewIdx(null);
  }

  function handleMediaPick(item: PickableMedia) {
    if (mediaIdx !== null && data.cards[mediaIdx]) {
      updateCard(mediaIdx, {
        imageSrc: item.secureUrl,
        imageAlt: data.cards[mediaIdx].imageAlt || item.altText || data.cards[mediaIdx].title,
      });
    }
    setMediaIdx(null);
  }

  return (
    <div className="home-hero-studio ra-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Best Restricted Area Treks Grid ({data.cards.length} Cards)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#best-treks.region-section--snow</code> — 3-column interactive <code>.trip-card</code> showcase with slide-up highlight drawers, duration pills, star ratings, pricing, and inquiry CTAs. Click any card to edit it below or toggle its drawer preview.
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
            onClick={() =>
              commit({
                ...DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA,
                cards: DEFAULT_RESTRICTED_AREA_BEST_TREKS_DATA.cards.map((c) => ({
                  ...c,
                  tags: [...c.tags],
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load 8 Live Treks
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={addCard}>
            <Plus size={13} /> Add Trek Card
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #best-treks */}
      <div className={`ra-studio-surface-snow${viewport === 'mobile' ? ' ra-studio-mobile-frame' : ''}`}>
        <div className="ra-studio-section-header">
          <h3 className="ra-studio-section-title">{data.heading}</h3>
          <p className="ra-studio-section-subtitle">{data.subtitle}</p>
        </div>

        <div className="ra-trip-preview-grid">
          {data.cards.map((card, idx) => {
            const bg = resolveRestrictedAreaPreviewUrl(card.imageSrc);
            const isDrawerOpen = drawerPreviewIdx === idx;
            return (
              <div
                key={`${card.title}-${idx}`}
                role="button"
                tabIndex={0}
                className={`ra-trip-preview-card${safeIdx === idx ? ' is-selected' : ''}`}
                onClick={() => setSelectedIdx(idx)}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedIdx(idx)}
              >
                {bg && <img src={bg} alt={card.imageAlt || card.title} className="ra-trip-preview-bg" loading="lazy" />}
                <div className="ra-trip-preview-scrim" />

                <div className="ra-trip-preview-top">
                  <span className="ra-trip-pill-light">
                    <Clock size={12} />
                    <span>{card.durationLabel}</span>
                  </span>
                  <button
                    type="button"
                    className="ra-trip-drawer-toggle"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIdx(idx);
                      setDrawerPreviewIdx(isDrawerOpen ? null : idx);
                    }}
                  >
                    {isDrawerOpen ? 'Close Drawer' : 'Preview Drawer'}
                  </button>
                </div>

                {isDrawerOpen ? (
                  <div className="ra-trip-drawer-overlay">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>{card.title}</div>
                          <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{card.subregionLabel}</div>
                        </div>
                        <button
                          type="button"
                          className="ra-trip-drawer-toggle"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDrawerPreviewIdx(null);
                          }}
                        >
                          ✕
                        </button>
                      </div>
                      <div className="ra-trip-drawer-tags">
                        {card.tags.map((t, tIdx) => (
                          <span key={tIdx} className="ra-trip-drawer-tag">{t}</span>
                        ))}
                      </div>
                      <div className="ra-trip-drawer-stats">
                        <span>{card.statPrimaryLabel}: <strong>{card.statPrimaryValue}</strong></span>
                        <span>•</span>
                        <span>Level: <strong>{card.difficultyLabel}</strong></span>
                        <span>•</span>
                        <span>Duration: <strong>{card.durationLabel}</strong></span>
                      </div>
                      <p className="ra-trip-drawer-summary">{card.summary}</p>
                    </div>
                    <div className="ra-trip-drawer-footer">
                      <span style={{ color: '#6ee7b7', fontWeight: 600 }}>{card.trustNote}</span>
                      <span style={{ color: '#ffffff', fontWeight: 700 }}>{card.itineraryLinkLabel}</span>
                    </div>
                  </div>
                ) : (
                  <div className="ra-trip-preview-body">
                    <div className="ra-trip-subregion">
                      <MapPin size={11} />
                      <span>{card.subregionLabel}</span>
                    </div>
                    <h4 className="ra-trip-title">{card.title}</h4>
                    <div className="ra-trip-rating">
                      <span className="ra-trip-stars">{'★'.repeat(card.starCount)}</span>
                      <span>{card.ratingText}</span>
                    </div>
                    <div className="ra-trip-trigger-bar">
                      <span>{card.detailsTriggerLabel}</span>
                      <span style={{ fontWeight: 800 }}>+</span>
                    </div>
                    <div className="ra-trip-footer">
                      <div>
                        <span className="ra-trip-price-label">{card.priceLabel}</span>
                        <span className="ra-trip-price-val">{card.priceText}</span>
                      </div>
                      <span className="ra-trip-cta-pill">{card.ctaLabel}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Section Header Controls */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Section H2 Heading</label>
            <input
              value={data.heading}
              onChange={(e) => commit({ ...data, heading: e.target.value })}
              placeholder="Best Restricted Area Treks in Nepal"
            />
          </div>
          <div className="form-field">
            <label>Section Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subtitle}
              onChange={(e) => commit({ ...data, subtitle: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Selected Card Editor */}
      {selectedCard && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="cms-role-pill">Editing Card #{safeIdx + 1} of {data.cards.length}</span>
              <strong style={{ color: '#0c2b4e' }}>{selectedCard.title || 'Untitled Trek'}</strong>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeIdx === 0}
                onClick={() => {
                  commit({ ...data, cards: moveArrayItem(data.cards, safeIdx, safeIdx - 1) });
                  setSelectedIdx(safeIdx - 1);
                }}
              >
                <ArrowUp size={13} /> Move Earlier
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeIdx === data.cards.length - 1}
                onClick={() => {
                  commit({ ...data, cards: moveArrayItem(data.cards, safeIdx, safeIdx + 1) });
                  setSelectedIdx(safeIdx + 1);
                }}
              >
                <ArrowDown size={13} /> Move Later
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removeCard(safeIdx)}
              >
                <Trash2 size={13} /> Remove Card
              </button>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Trek Title</label>
              <input
                value={selectedCard.title}
                onChange={(e) => updateCard(safeIdx, { title: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Itinerary Link URL</label>
              <input
                value={selectedCard.url}
                onChange={(e) => updateCard(safeIdx, { url: e.target.value })}
                placeholder="treks/upper-mustang-trek"
              />
            </div>
            <div className="form-field">
              <label>Subregion Label</label>
              <input
                value={selectedCard.subregionLabel}
                onChange={(e) => updateCard(safeIdx, { subregionLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Duration Pill</label>
              <input
                value={selectedCard.durationLabel}
                onChange={(e) => updateCard(safeIdx, { durationLabel: e.target.value })}
                placeholder="14 Days"
              />
            </div>
            <div className="form-field">
              <label>Starting Price</label>
              <input
                value={selectedCard.priceText}
                onChange={(e) => updateCard(safeIdx, { priceText: e.target.value })}
                placeholder="$1,650"
              />
            </div>
            <div className="form-field">
              <label>Rating Label</label>
              <input
                value={selectedCard.ratingText}
                onChange={(e) => updateCard(safeIdx, { ratingText: e.target.value })}
                placeholder="5.0 · Verified"
              />
            </div>
            <div className="form-field">
              <label>Drawer Primary Stat Label</label>
              <input
                value={selectedCard.statPrimaryLabel}
                onChange={(e) => updateCard(safeIdx, { statPrimaryLabel: e.target.value })}
                placeholder="Max (or Location)"
              />
            </div>
            <div className="form-field">
              <label>Drawer Primary Stat Value</label>
              <input
                value={selectedCard.statPrimaryValue}
                onChange={(e) => updateCard(safeIdx, { statPrimaryValue: e.target.value })}
                placeholder="3,840 m"
              />
            </div>
            <div className="form-field">
              <label>Difficulty Level</label>
              <input
                value={selectedCard.difficultyLabel}
                onChange={(e) => updateCard(safeIdx, { difficultyLabel: e.target.value })}
                placeholder="Challenging"
              />
            </div>
            <div className="form-field">
              <label>Drawer Tags (comma-separated, max 5)</label>
              <input
                value={selectedCard.tags.join(', ')}
                onChange={(e) =>
                  updateCard(safeIdx, {
                    tags: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 5),
                  })
                }
              />
            </div>
          </div>

          <div className="form-field">
            <label>Card Background Image</label>
            <div className="nht-img-field-row">
              {selectedCard.imageSrc && (
                <img
                  src={resolveRestrictedAreaPreviewUrl(selectedCard.imageSrc)}
                  alt=""
                  className="nht-img-preview"
                />
              )}
              <input
                value={selectedCard.imageSrc}
                onChange={(e) => updateCard(safeIdx, { imageSrc: e.target.value })}
                placeholder="images/treks/..."
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setMediaIdx(safeIdx)}
              >
                <ImagePlus size={14} /> Media Library
              </button>
            </div>
          </div>

          <div className="form-field">
            <label>Slide-Up Drawer Summary</label>
            <RichTextarea
              rows={3}
              value={selectedCard.summary}
              onChange={(e) => updateCard(safeIdx, { summary: e.target.value })}
            />
          </div>

          <div className="cms-form-grid" style={{ marginBottom: 0 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>CTA Button Label</label>
              <input
                value={selectedCard.ctaLabel}
                onChange={(e) => updateCard(safeIdx, { ctaLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Inquiry Modal Subject</label>
              <input
                value={selectedCard.inquiryTitle}
                onChange={(e) => updateCard(safeIdx, { inquiryTitle: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Drawer Trust Note</label>
              <input
                value={selectedCard.trustNote}
                onChange={(e) => updateCard(safeIdx, { trustNote: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Drawer Link Label</label>
              <input
                value={selectedCard.itineraryLinkLabel}
                onChange={(e) => updateCard(safeIdx, { itineraryLinkLabel: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {mediaIdx !== null && (
        <MediaPickerModal
          title="Choose Trek Card Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaIdx(null)}
        />
      )}
    </div>
  );
}
