import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TREKS_HUB_PREPARATION_CARDS,
  DEFAULT_TREKS_HUB_PREPARATION_DATA,
  normalizeTreksHubPreparationData,
  serializeTreksHubPreparationContent,
  TreksHubHighlightCard,
  TreksHubIconKey,
  TreksHubPreparationData,
} from '../../lib/treksHubPresets';
import {
  TREKS_HUB_ICON_OPTIONS,
  TreksHubIcon,
  type TreksHubSectionEditorBaseProps,
} from './TreksHubIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type PrepTab = 'cards' | 'header';

export function TreksHubPreparationSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TreksHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<PrepTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTreksHubPreparationData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TreksHubPreparationData) {
    onChange({
      heading: next.heading,
      subheading: next.intro || null,
      contentJson: serializeTreksHubPreparationContent(contentJson, next),
    });
  }

  function update(patch: Partial<TreksHubPreparationData>) {
    commit({ ...data, ...patch });
  }

  function updateCard(idx: number, patch: Partial<TreksHubHighlightCard>) {
    update({
      cards: data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function moveCard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.cards.length) return;
    const copy = [...data.cards];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ cards: copy });
    setSelectedIdx(target);
  }

  function addCard() {
    const next = [
      ...data.cards,
      {
        id: `prep-${Date.now()}`,
        icon: 'shield' as TreksHubIconKey,
        title: 'New Logistics Standard',
        description: 'Explain how our local team handles this preparation step before departure.',
      },
    ];
    update({ cards: next });
    setSelectedIdx(next.length - 1);
    setActiveTab('cards');
  }

  function removeCard(idx: number) {
    const next = data.cards.filter((_, i) => i !== idx);
    update({ cards: next });
    setSelectedIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  }

  const safeIdx =
    data.cards.length > 0 ? Math.min(selectedIdx, data.cards.length - 1) : -1;
  const activeCard = safeIdx >= 0 ? data.cards[safeIdx] : null;

  return (
    <div className="home-hero-studio thub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Essential Preparation &amp; Logistics Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors Section C (<code>.ebc-highlights-section</code> &amp; <code>.ebc-highlights-grid</code>) on <code>nepal-trekking-packages.html</code> — soft tint surface with centered header and 2×2 emerald-icon highlight cards (Permits, Acclimatization, Thamel Rentals, Salaried Guides).
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_TREKS_HUB_PREPARATION_DATA,
                cards: DEFAULT_TREKS_HUB_PREPARATION_CARDS.map((c) => ({ ...c })),
              });
              setSelectedIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load Page Defaults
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

      {/* Live Preview Canvas */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-lead-p">{data.intro}</p>
        </div>

        <div className="thub-prep-grid">
          {data.cards.map((card, idx) => (
            <button
              key={card.id || idx}
              type="button"
              className={`thub-prep-card${activeTab === 'cards' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('cards');
              }}
            >
              <div className="thub-prep-top">
                <span className="thub-prep-icon-box">
                  <TreksHubIcon name={card.icon} size={18} />
                </span>
                <h4>{card.title}</h4>
              </div>
              <p>{card.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          Logistics Cards ({data.cards.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Heading &amp; Intro
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {data.cards.map((c, idx) => (
                <button
                  key={c.id || idx}
                  type="button"
                  className={`btn btn-sm ${safeIdx === idx ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedIdx(idx)}
                >
                  Card #{idx + 1}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addCard}>
              <Plus size={14} /> Add Highlight Card
            </button>
          </div>

          {activeCard && safeIdx >= 0 && (
            <div className="thub-selected-editor">
              <div className="thub-selected-editor-head">
                <strong>
                  Card #{safeIdx + 1}: {activeCard.title || 'Untitled'}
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
                    disabled={data.cards.length <= 1}
                    onClick={() => removeCard(safeIdx)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Card Title (H3)</label>
                  <input
                    value={activeCard.title}
                    onChange={(e) => updateCard(safeIdx, { title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Icon</label>
                  <select
                    value={activeCard.icon}
                    onChange={(e) =>
                      updateCard(safeIdx, { icon: e.target.value as TreksHubIconKey })
                    }
                  >
                    {TREKS_HUB_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label>Card Description</label>
                <RichTextarea
                  rows={3}
                  value={activeCard.description}
                  onChange={(e) => updateCard(safeIdx, { description: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
