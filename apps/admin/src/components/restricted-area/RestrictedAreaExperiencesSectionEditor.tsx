import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA,
  normalizeRestrictedAreaExperiencesData,
  resolveRestrictedAreaPreviewUrl,
  RestrictedAreaExperienceCard,
  RestrictedAreaExperiencesData,
  serializeRestrictedAreaExperiencesContent,
} from '../../lib/restrictedAreaPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  moveArrayItem,
  type RestrictedAreaSectionEditorBaseProps,
} from './RestrictedAreaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function RestrictedAreaExperiencesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RestrictedAreaSectionEditorBaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [mediaIdx, setMediaIdx] = useState<number | null>(null);

  const data = useMemo(
    () => normalizeRestrictedAreaExperiencesData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.cards.length - 1));
  const selectedCard = data.cards[safeIdx];

  function commit(next: RestrictedAreaExperiencesData) {
    onChange({
      heading: next.heading || null,
      subheading: next.subtitle || null,
      contentJson: serializeRestrictedAreaExperiencesContent(contentJson, next),
    });
  }

  function updateCard(idx: number, patch: Partial<RestrictedAreaExperienceCard>) {
    commit({
      ...data,
      cards: data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function addCard() {
    const nextCards: RestrictedAreaExperienceCard[] = [
      ...data.cards,
      {
        title: 'New Frontier Style',
        description: 'Describe the ideal restricted corridor for this traveler profile.',
        imageSrc: 'images/gallery-pass.jpg',
        imageAlt: 'New Frontier Style',
        linkLabel: 'View Treks →',
        linkUrl: 'treks/',
      },
    ];
    commit({ ...data, cards: nextCards });
    setSelectedIdx(nextCards.length - 1);
  }

  function removeCard(idx: number) {
    const nextCards = data.cards.filter((_, i) => i !== idx);
    commit({ ...data, cards: nextCards });
    setSelectedIdx(Math.max(0, Math.min(safeIdx, nextCards.length - 1)));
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
            <span>Section 4 · Choose Your Trek by Experience ({data.cards.length} Cards)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the snow-surface 3-column <code>.experience-grid</code> — 6 terrain &amp; traveler persona photo cards (Forbidden Kingdom, Untouched Wilderness, Sacred Valley, Solitude, Summer Monsoon, High Pass Collectors). Click any card to edit it below.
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
                ...DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA,
                cards: DEFAULT_RESTRICTED_AREA_EXPERIENCES_DATA.cards.map((c) => ({ ...c })),
              })
            }
          >
            <RotateCcw size={13} /> Load 6 Live Cards
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={addCard}>
            <Plus size={13} /> Add Card
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className={`ra-studio-surface-snow${viewport === 'mobile' ? ' ra-studio-mobile-frame' : ''}`}>
        <div className="ra-studio-section-header">
          <h3 className="ra-studio-section-title">{data.heading}</h3>
          <p className="ra-studio-section-subtitle">{data.subtitle}</p>
        </div>

        <div className="ra-exp-preview-grid">
          {data.cards.map((card, idx) => (
            <button
              key={`${card.title}-${idx}`}
              type="button"
              className={`ra-exp-card${safeIdx === idx ? ' is-selected' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <img
                src={resolveRestrictedAreaPreviewUrl(card.imageSrc)}
                alt={card.imageAlt || card.title}
                className="ra-exp-img"
                loading="lazy"
              />
              <div className="ra-exp-body">
                <div>
                  <h4 className="ra-exp-title">{card.title}</h4>
                  <p className="ra-exp-desc">{card.description}</p>
                </div>
                <span className="ra-text-link">{card.linkLabel}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Header Fields */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Heading</label>
            <input
              value={data.heading}
              onChange={(e) => commit({ ...data, heading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subtitle}
              onChange={(e) => commit({ ...data, subtitle: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Selected Experience Card Editor */}
      {selectedCard && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="cms-role-pill">Card #{safeIdx + 1}</span>
              <strong style={{ color: '#0c2b4e' }}>{selectedCard.title}</strong>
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
                <ArrowUp size={13} /> Up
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
                <ArrowDown size={13} /> Down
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
              <label>Card Title</label>
              <input
                value={selectedCard.title}
                onChange={(e) => updateCard(safeIdx, { title: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Image Alt Text</label>
              <input
                value={selectedCard.imageAlt}
                onChange={(e) => updateCard(safeIdx, { imageAlt: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Link Label</label>
              <input
                value={selectedCard.linkLabel}
                onChange={(e) => updateCard(safeIdx, { linkLabel: e.target.value })}
                placeholder="View Treks →"
              />
            </div>
            <div className="form-field">
              <label>Link URL</label>
              <input
                value={selectedCard.linkUrl}
                onChange={(e) => updateCard(safeIdx, { linkUrl: e.target.value })}
                placeholder="treks/upper-mustang-trek"
              />
            </div>
          </div>

          <div className="form-field">
            <label>Card Photo</label>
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

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Card Description</label>
            <RichTextarea
              rows={2}
              value={selectedCard.description}
              onChange={(e) => updateCard(safeIdx, { description: e.target.value })}
            />
          </div>
        </div>
      )}

      {mediaIdx !== null && (
        <MediaPickerModal
          title="Choose Experience Card Photo"
          onSelect={handleMediaPick}
          onClose={() => setMediaIdx(null)}
        />
      )}
    </div>
  );
}
