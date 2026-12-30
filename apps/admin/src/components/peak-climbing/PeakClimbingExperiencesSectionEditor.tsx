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
  DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA,
  normalizePeakClimbingExperiencesData,
  PeakClimbingExperiencesData,
  PeakExperienceCard,
  resolvePeakClimbingPreviewUrl,
  serializePeakClimbingExperiencesContent,
} from '../../lib/peakClimbingPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { PeakClimbingSectionEditorBaseProps } from './PeakClimbingSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ExpTab = 'header' | 'cards';

export function PeakClimbingExperiencesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PeakClimbingSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ExpTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizePeakClimbingExperiencesData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.cards.length - 1));
  const selectedCard = data.cards[safeIdx] || null;

  function commit(next: PeakClimbingExperiencesData) {
    onChange({
      heading: next.heading,
      subheading: next.subtitle || null,
      contentJson: serializePeakClimbingExperiencesContent(contentJson, next),
    });
  }

  function updateCard(index: number, patch: Partial<PeakExperienceCard>) {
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
    const nextCard: PeakExperienceCard = {
      id: `exp-${Date.now()}`,
      title: 'Private 1:1 Guided Ascents',
      description:
        'Custom dates, dedicated personal Sherpa climbing ratio, and flexible weather contingency days built around your summit goals.',
      imageSrc: 'images/gallery-peak.jpg',
      imageAlt: 'Private 1:1 Guided Ascents',
      linkLabel: 'View Treks →',
      linkUrl: 'custom-plan',
    };
    const nextCards = [...data.cards, nextCard];
    commit({ ...data, cards: nextCards });
    setSelectedIdx(nextCards.length - 1);
    setActiveTab('cards');
  }

  function removeCard(index: number) {
    commit({ ...data, cards: data.cards.filter((_, i) => i !== index) });
    setSelectedIdx(Math.max(0, index - 1));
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
            <span>Section 4 · Choose Your Trek by Experience</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the 3-column <code>.experience-grid</code> on{' '}
            <code>peak-climbing-nepal.html</code> — 6 visual climber-persona cards pairing top
            alpine photography with concise skill-level guidance and emerald route links. Click any
            card to edit.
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
                ...DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA,
                cards: DEFAULT_PEAK_CLIMBING_EXPERIENCES_DATA.cards.map((c) => ({ ...c })),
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

        <div className="pc-exp-grid">
          {data.cards.map((card, idx) => {
            const img = resolvePeakClimbingPreviewUrl(card.imageSrc);
            return (
              <div
                key={card.id || idx}
                role="button"
                tabIndex={0}
                className={`pc-exp-card${activeTab === 'cards' && safeIdx === idx ? ' is-selected' : ''}`}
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
                {img && <img src={img} alt={card.imageAlt || card.title} className="pc-exp-img" />}
                <div className="pc-exp-body">
                  <div>
                    <h4 className="pc-exp-title">{card.title}</h4>
                    <p className="pc-exp-desc">{card.description}</p>
                  </div>
                  <span className="pc-text-link">{card.linkLabel}</span>
                </div>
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
          Experience Cards ({data.cards.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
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
              <Plus size={13} /> Add Card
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
                  <label>Experience Title</label>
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
                    placeholder="treks/mera-peak-climbing"
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Card Top Image</label>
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
                <label>Card Description</label>
                <RichTextarea
                  rows={3}
                  value={selectedCard.description}
                  onChange={(e) => updateCard(safeIdx, { description: e.target.value })}
                />
              </div>
            </>
          ) : (
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
              No experience cards yet. Click &ldquo;Add Card&rdquo; above.
            </p>
          )}
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Experience Card Image"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
