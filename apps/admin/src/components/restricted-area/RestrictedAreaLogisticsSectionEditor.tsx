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
  DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA,
  normalizeRestrictedAreaLogisticsData,
  RESTRICTED_LOGISTICS_ICON_OPTIONS,
  RestrictedAreaLogisticsCard,
  RestrictedAreaLogisticsData,
  RestrictedLogisticsIconKey,
  serializeRestrictedAreaLogisticsContent,
} from '../../lib/restrictedAreaPresets';
import {
  moveArrayItem,
  renderRestrictedLogisticsIcon,
  type RestrictedAreaSectionEditorBaseProps,
} from './RestrictedAreaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function RestrictedAreaLogisticsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RestrictedAreaSectionEditorBaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeRestrictedAreaLogisticsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.cards.length - 1));
  const selectedCard = data.cards[safeIdx];

  function commit(next: RestrictedAreaLogisticsData) {
    onChange({
      heading: next.heading || null,
      subheading: next.subtitle || null,
      contentJson: serializeRestrictedAreaLogisticsContent(contentJson, next),
    });
  }

  function updateCard(idx: number, patch: Partial<RestrictedAreaLogisticsCard>) {
    commit({
      ...data,
      cards: data.cards.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  }

  function addCard() {
    const nextCards: RestrictedAreaLogisticsCard[] = [
      ...data.cards,
      {
        icon: 'compass',
        title: 'New Logistics Card',
        items: ['Add operational detail'],
        linkLabel: 'Learn More →',
        linkUrl: 'nepal-travel-guide',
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

  return (
    <div className="home-hero-studio ra-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Essential Travel Logistics ({data.cards.length} Cards)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#restricted-area-travel-logistics</code> — 4-column operational cards covering RAP Permits &amp; Regulations, Accommodation &amp; Food, Getting to These Regions, and Peak Climbing add-ons. Click any card to edit it.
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
                ...DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA,
                cards: DEFAULT_RESTRICTED_AREA_LOGISTICS_DATA.cards.map((c) => ({
                  ...c,
                  items: [...c.items],
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load 4 Live Cards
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

      {/* Live 4-Column Logistics Preview */}
      <div className={`ra-studio-surface-snow${viewport === 'mobile' ? ' ra-studio-mobile-frame' : ''}`}>
        <div className="ra-studio-section-header">
          <h3 className="ra-studio-section-title">{data.heading}</h3>
          <p className="ra-studio-section-subtitle">{data.subtitle}</p>
        </div>

        <div className="ra-logistics-preview-grid">
          {data.cards.map((card, idx) => (
            <div
              key={`${card.title}-${idx}`}
              role="button"
              tabIndex={0}
              className={`ra-logistics-card${safeIdx === idx ? ' is-selected' : ''}`}
              onClick={() => setSelectedIdx(idx)}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedIdx(idx)}
            >
              <div>
                <h4>
                  <span className="ra-guide-icon">
                    {renderRestrictedLogisticsIcon(card.icon)}
                  </span>
                  <span>{card.title}</span>
                </h4>
                <ul>
                  {card.items.slice(0, 4).map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                  {card.items.length > 4 && (
                    <li style={{ color: '#64748b', fontStyle: 'italic' }}>
                      +{card.items.length - 4} more item(s)…
                    </li>
                  )}
                </ul>
              </div>
              <span className="ra-text-link">{card.linkLabel}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section Header */}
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

      {/* Selected Logistics Card Editor */}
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
              <label>Card Icon</label>
              <select
                value={selectedCard.icon}
                onChange={(e) =>
                  updateCard(safeIdx, {
                    icon: e.target.value as RestrictedLogisticsIconKey,
                  })
                }
              >
                {RESTRICTED_LOGISTICS_ICON_OPTIONS.map((opt) => (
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

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Bullet Points ({selectedCard.items.length})</label>
            {selectedCard.items.map((item, bIdx) => (
              <div key={bIdx} className="ra-inline-row">
                <input
                  value={item}
                  onChange={(e) => {
                    const nextItems = selectedCard.items.slice();
                    nextItems[bIdx] = e.target.value;
                    updateCard(safeIdx, { items: nextItems });
                  }}
                />
                <button
                  type="button"
                  className="region-studio-icon-btn"
                  disabled={bIdx === 0}
                  onClick={() =>
                    updateCard(safeIdx, {
                      items: moveArrayItem(selectedCard.items, bIdx, bIdx - 1),
                    })
                  }
                >
                  <ArrowUp size={12} />
                </button>
                <button
                  type="button"
                  className="region-studio-icon-btn"
                  disabled={bIdx === selectedCard.items.length - 1}
                  onClick={() =>
                    updateCard(safeIdx, {
                      items: moveArrayItem(selectedCard.items, bIdx, bIdx + 1),
                    })
                  }
                >
                  <ArrowDown size={12} />
                </button>
                <button
                  type="button"
                  className="region-studio-icon-btn region-studio-icon-btn--danger"
                  onClick={() =>
                    updateCard(safeIdx, {
                      items: selectedCard.items.filter((_, i) => i !== bIdx),
                    })
                  }
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 6 }}
              onClick={() =>
                updateCard(safeIdx, { items: [...selectedCard.items, ''] })
              }
            >
              <Plus size={13} /> Add Bullet Point
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
