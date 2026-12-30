import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA,
  normalizePeakClimbingLogisticsData,
  PeakClimbingLogisticsData,
  PeakLogisticsCard,
  PeakLogisticsIconKey,
  serializePeakClimbingLogisticsContent,
} from '../../lib/peakClimbingPresets';
import {
  PEAK_LOGISTICS_ICON_OPTIONS,
  PeakLogisticsIcon,
  type PeakClimbingSectionEditorBaseProps,
} from './PeakClimbingSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type LogisticsTab = 'header' | 'cards';

export function PeakClimbingLogisticsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PeakClimbingSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<LogisticsTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const data = useMemo(
    () => normalizePeakClimbingLogisticsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.cards.length - 1));
  const selectedCard = data.cards[safeIdx] || null;

  function commit(next: PeakClimbingLogisticsData) {
    onChange({
      heading: next.heading,
      subheading: next.subtitle || null,
      contentJson: serializePeakClimbingLogisticsContent(contentJson, next),
    });
  }

  function updateCard(index: number, patch: Partial<PeakLogisticsCard>) {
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
    const nextCard: PeakLogisticsCard = {
      id: `log-${Date.now()}`,
      icon: 'shield',
      title: 'Insurance & Evacuation',
      items: [
        'Policy must explicitly cover trekking peaks up to 6,500m with technical ropes/crampons',
        'Direct helicopter evacuation coverage verified prior to Kathmandu departure',
      ],
      linkLabel: 'Insurance Guide →',
      linkUrl: 'travel-insurance',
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

  return (
    <div className="home-hero-studio pc-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Essential Travel Logistics (4-Card Grid)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#peak-climbing-travel-logistics</code> (
            <code>.region-travel-grid</code>) on <code>peak-climbing-nepal.html</code> — 4 white
            logistics cards covering NMA permits, teahouse/camp lodging, flights/overland access,
            and communal vs. personal climbing gear. Click any card to edit.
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
                ...DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA,
                cards: DEFAULT_PEAK_CLIMBING_LOGISTICS_DATA.cards.map((c) => ({
                  ...c,
                  items: [...c.items],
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

        <div className="pc-logistics-grid">
          {data.cards.map((card, idx) => (
            <div
              key={card.id || idx}
              role="button"
              tabIndex={0}
              className={`pc-logistics-card${activeTab === 'cards' && safeIdx === idx ? ' is-selected' : ''}`}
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
              <div>
                <h4>
                  <span className="pc-guide-icon">
                    <PeakLogisticsIcon icon={card.icon} size={15} />
                  </span>
                  <span>{card.title}</span>
                </h4>
                <ul>
                  {card.items.slice(0, 3).map((item, bIdx) => (
                    <li key={bIdx}>{item}</li>
                  ))}
                  {card.items.length > 3 && (
                    <li style={{ color: '#64748b', listStyle: 'none', fontStyle: 'italic' }}>
                      +{card.items.length - 3} more items…
                    </li>
                  )}
                </ul>
              </div>
              {card.linkLabel && <span className="pc-text-link">{card.linkLabel}</span>}
            </div>
          ))}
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
          Logistics Cards ({data.cards.length})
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
                  <label>Card Title</label>
                  <input
                    value={selectedCard.title}
                    onChange={(e) => updateCard(safeIdx, { title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Header Icon</label>
                  <select
                    value={selectedCard.icon}
                    onChange={(e) =>
                      updateCard(safeIdx, { icon: e.target.value as PeakLogisticsIconKey })
                    }
                  >
                    {PEAK_LOGISTICS_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Footer Link Label</label>
                  <input
                    value={selectedCard.linkLabel}
                    onChange={(e) => updateCard(safeIdx, { linkLabel: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Footer Link URL</label>
                  <input
                    value={selectedCard.linkUrl}
                    onChange={(e) => updateCard(safeIdx, { linkUrl: e.target.value })}
                  />
                </div>
              </div>

              <label
                style={{ display: 'block', fontWeight: 700, fontSize: '0.8rem', marginBottom: 6 }}
              >
                Logistics Bullet Points
              </label>
              {selectedCard.items.map((item, bIdx) => (
                <div key={bIdx} className="pc-list-row">
                  <input
                    value={item}
                    onChange={(e) =>
                      updateCard(safeIdx, {
                        items: selectedCard.items.map((v, i) =>
                          i === bIdx ? e.target.value : v
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      updateCard(safeIdx, {
                        items: selectedCard.items.filter((_, i) => i !== bIdx),
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  updateCard(safeIdx, { items: [...selectedCard.items, ''] })
                }
              >
                <Plus size={13} /> Add Bullet
              </button>
            </>
          ) : (
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
              No logistics cards yet. Click &ldquo;Add Card&rdquo; above.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
