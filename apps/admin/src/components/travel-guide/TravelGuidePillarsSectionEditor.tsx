import { useMemo, useState } from 'react';
import { ArrowRight, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_TRAVEL_GUIDE_PILLARS_DATA,
  normalizeTravelGuidePillarsData,
  serializeTravelGuidePillarsContent,
  TravelGuideIconKey,
  TravelGuidePillarCard,
  TravelGuidePillarsData,
} from '../../lib/travelGuidePresets';
import {
  TRAVEL_GUIDE_ICON_OPTIONS,
  TravelGuideIcon,
  TravelGuideSectionEditorBaseProps,
} from './TravelGuideSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type PillarsTab = 'header' | 'cards';

export function TravelGuidePillarsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<PillarsTab>('cards');
  const [selectedCard, setSelectedCard] = useState<number>(0);

  const data = useMemo(
    () => normalizeTravelGuidePillarsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelGuidePillarsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeTravelGuidePillarsContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuidePillarsData>) {
    commit({ ...data, ...patch });
  }

  function updatePillar(idx: number, patch: Partial<TravelGuidePillarCard>) {
    update({
      pillars: data.pillars.map((card, i) => (i === idx ? { ...card, ...patch } : card)),
    });
  }

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · 4 Pillars Bento Grid Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the light-slate <code>.guide-hub-grid</code> bento section on <code>nepal-travel-guide.html</code> — centered heading + 4 interactive sub-guide cards (Visa, Equipment, Insurance, Medical Kit) with soft alpine icon badges and emerald action links. Click any card to edit it.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TRAVEL_GUIDE_PILLARS_DATA,
                pillars: DEFAULT_TRAVEL_GUIDE_PILLARS_DATA.pillars.map((p) => ({ ...p })),
              })
            }
          >
            <RotateCcw size={13} /> Load 4 Pillars Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring .guide-hub-grid */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="tg-studio-pillars-grid">
          {data.pillars.map((card, idx) => {
            const isSelected = activeTab === 'cards' && selectedCard === idx;
            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`tg-studio-pillar-card about-studio-zone${isSelected ? ' is-active' : ''}`}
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
                <div className="tg-studio-pillar-icon">
                  <TravelGuideIcon name={card.icon} size={22} />
                </div>
                <div className="tg-studio-pillar-title">{card.title || `Pillar ${idx + 1}`}</div>
                <p className="tg-studio-pillar-desc">{card.description}</p>
                <div className="tg-studio-pillar-link">
                  <span>{card.linkLabel || 'Read Guide'}</span>
                  <ArrowRight size={14} />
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
          Section Heading
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          Pillar Cards ({data.pillars.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section H2 Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              placeholder="4 Pillars of Nepal Trekking Preparation"
            />
          </div>
          <div className="form-field">
            <label>Section Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.pillars.map((card, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedCard === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedCard(idx)}
              >
                <div className="nht-repeat-head">
                  <strong>Pillar {idx + 1}: {card.title || 'Untitled'}</strong>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.pillars.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = data.pillars.filter((_, i) => i !== idx);
                      update({ pillars: next });
                      setSelectedCard(Math.max(0, Math.min(selectedCard, next.length - 1)));
                    }}
                    title="Remove pillar card"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Card Title</label>
                    <input
                      value={card.title}
                      onChange={(e) => updatePillar(idx, { title: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Icon Badge</label>
                    <select
                      value={card.icon}
                      onChange={(e) =>
                        updatePillar(idx, { icon: e.target.value as TravelGuideIconKey })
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
                <div className="form-field">
                  <label>Description</label>
                  <RichTextarea
                    rows={3}
                    value={card.description}
                    onChange={(e) => updatePillar(idx, { description: e.target.value })}
                  />
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Action Link Label</label>
                    <input
                      value={card.linkLabel}
                      onChange={(e) => updatePillar(idx, { linkLabel: e.target.value })}
                      placeholder="Read Visa Guide & Fees"
                    />
                  </div>
                  <div className="form-field">
                    <label>Destination URL</label>
                    <input
                      value={card.linkUrl}
                      onChange={(e) => updatePillar(idx, { linkUrl: e.target.value })}
                      placeholder="nepal-visa"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [
                ...data.pillars,
                {
                  icon: 'compass' as TravelGuideIconKey,
                  title: 'New Travel Pillar',
                  description: 'Describe what trekkers learn in this dedicated sub-guide.',
                  linkLabel: 'Explore Guide',
                  linkUrl: 'nepal-travel-guide',
                },
              ];
              update({ pillars: next });
              setSelectedCard(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Pillar Card
          </button>
        </div>
      )}
    </div>
  );
}
