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
  DEFAULT_TREKS_HUB_WHY_BOOK_CARDS,
  DEFAULT_TREKS_HUB_WHY_BOOK_DATA,
  normalizeTreksHubWhyBookData,
  serializeTreksHubWhyBookContent,
  TreksHubHighlightCard,
  TreksHubIconKey,
  TreksHubWhyBookData,
} from '../../lib/treksHubPresets';
import {
  TREKS_HUB_ICON_OPTIONS,
  TreksHubIcon,
  type TreksHubSectionEditorBaseProps,
} from './TreksHubIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type WhyTab = 'cards' | 'header';

export function TreksHubWhyBookSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TreksHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<WhyTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTreksHubWhyBookData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TreksHubWhyBookData) {
    onChange({
      heading: next.heading,
      subheading: next.intro || null,
      contentJson: serializeTreksHubWhyBookContent(contentJson, next),
    });
  }

  function update(patch: Partial<TreksHubWhyBookData>) {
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
        id: `why-${Date.now()}`,
        icon: 'star' as TreksHubIconKey,
        title: 'New Booking Guarantee',
        description: 'Explain why trekkers trust booking directly with our Kathmandu team.',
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
            <span>Section 7 · Why Book Your Nepal Trek Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors Section D (<code>.why-book-container</code> &amp; <code>.why-book-grid</code>) on <code>nepal-trekking-packages.html</code> — centered headline, intro copy, and 2×2 horizontal icon+content trust cards (Accreditations, Direct Local Pricing, Guaranteed Small Groups, 5.0-Rated Support).
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_TREKS_HUB_WHY_BOOK_DATA,
                cards: DEFAULT_TREKS_HUB_WHY_BOOK_CARDS.map((c) => ({ ...c })),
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

        <div className="thub-why-grid">
          {data.cards.map((card, idx) => (
            <button
              key={card.id || idx}
              type="button"
              className={`thub-why-card${activeTab === 'cards' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('cards');
              }}
            >
              <span className="thub-why-icon-box">
                <TreksHubIcon name={card.icon} size={18} />
              </span>
              <div className="thub-why-content">
                <h4>{card.title}</h4>
                <p>{card.description}</p>
              </div>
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
          Trust Pillars ({data.cards.length})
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
                  Pillar #{idx + 1}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addCard}>
              <Plus size={14} /> Add Trust Pillar
            </button>
          </div>

          {activeCard && safeIdx >= 0 && (
            <div className="thub-selected-editor">
              <div className="thub-selected-editor-head">
                <strong>
                  Pillar #{safeIdx + 1}: {activeCard.title || 'Untitled'}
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
                  <label>Pillar Title</label>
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
                <label>Pillar Description</label>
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
