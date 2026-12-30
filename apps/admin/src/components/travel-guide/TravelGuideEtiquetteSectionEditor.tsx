import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA,
  normalizeTravelGuideEtiquetteData,
  serializeTravelGuideEtiquetteContent,
  TravelGuideEtiquetteCard,
  TravelGuideEtiquetteData,
  TravelGuideIconKey,
} from '../../lib/travelGuidePresets';
import {
  TRAVEL_GUIDE_ICON_OPTIONS,
  TravelGuideIcon,
  TravelGuideSectionEditorBaseProps,
} from './TravelGuideSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type EtiquetteTab = 'header' | 'cards';

export function TravelGuideEtiquetteSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<EtiquetteTab>('cards');
  const [selectedCard, setSelectedCard] = useState<number>(0);

  const data = useMemo(
    () => normalizeTravelGuideEtiquetteData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelGuideEtiquetteData) {
    onChange({
      heading: next.heading,
      subheading: next.intro || null,
      contentJson: serializeTravelGuideEtiquetteContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuideEtiquetteData>) {
    commit({ ...data, ...patch });
  }

  function updateCard(idx: number, patch: Partial<TravelGuideEtiquetteCard>) {
    update({
      cards: data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Local Customs, Cultural Etiquette &amp; Trail Ethics (#etiquette)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#etiquette</code> on <code>nepal-travel-guide.html</code> — mountain communities intro and 2×2 cultural etiquette cards with soft emerald inline icon badges (Namaste Greeting, Walk Clockwise, Photography Courtesy, Tipping).
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA,
                cards: DEFAULT_TRAVEL_GUIDE_ETIQUETTE_DATA.cards.map((c) => ({ ...c })),
              })
            }
          >
            <RotateCcw size={13} /> Load Etiquette Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #etiquette */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-article-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="about-studio-left-h3">{data.heading}</h3>
          <p className="about-studio-body-p">{data.intro}</p>
        </div>

        <div className="about-studio-2col">
          {data.cards.map((card, idx) => {
            const isSelected = activeTab === 'cards' && selectedCard === idx;
            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`tg-studio-etiquette-card about-studio-zone${isSelected ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveTab('cards');
                  setSelectedCard(idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setActiveTab('cards');
                    setSelectedCard(idx);
                  }
                }}
              >
                <div className="tg-studio-etiquette-head">
                  <span className="tg-studio-etiquette-icon">
                    <TravelGuideIcon name={card.icon} size={16} />
                  </span>
                  <span className="tg-studio-etiquette-title">{card.title}</span>
                </div>
                <p className="tg-studio-etiquette-desc">{card.description}</p>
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
          Heading &amp; Intro
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          Etiquette Cards ({data.cards.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section H2 Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Cultural Overview Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.cards.map((card, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedCard === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedCard(idx)}
              >
                <div className="nht-repeat-head">
                  <strong>Etiquette {idx + 1}: {card.title || 'Untitled'}</strong>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.cards.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = data.cards.filter((_, i) => i !== idx);
                      update({ cards: next });
                      setSelectedCard(Math.max(0, Math.min(selectedCard, next.length - 1)));
                    }}
                    title="Remove card"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Card Title</label>
                    <input
                      value={card.title}
                      onChange={(e) => updateCard(idx, { title: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Icon Badge</label>
                    <select
                      value={card.icon}
                      onChange={(e) =>
                        updateCard(idx, { icon: e.target.value as TravelGuideIconKey })
                      }
                    >
                      {TRAVEL_GUIDE_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Cultural Guidance</label>
                  <RichTextarea
                    rows={3}
                    value={card.description}
                    onChange={(e) => updateCard(idx, { description: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [
                ...data.cards,
                {
                  icon: 'handshake' as TravelGuideIconKey,
                  title: 'New Trail Etiquette Rule',
                  description: 'Add respectful trail practice guidance for Nepal trekkers.',
                },
              ];
              update({ cards: next });
              setSelectedCard(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Etiquette Card
          </button>
        </div>
      )}
    </div>
  );
}
