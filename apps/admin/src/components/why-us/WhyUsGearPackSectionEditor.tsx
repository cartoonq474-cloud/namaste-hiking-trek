import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_WHY_US_GEAR_DATA,
  normalizeWhyUsGearData,
  serializeWhyUsGearContent,
  WhyUsGearPackData,
  WhyUsIconKey,
  WhyUsTone,
} from '../../lib/whyUsPresets';
import { WHY_US_ICON_OPTIONS, WhyUsIcon, WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type GearTab = 'header' | 'cards';

export function WhyUsGearPackSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<GearTab>('cards');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeWhyUsGearData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsGearPackData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeWhyUsGearContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsGearPackData>) {
    commit({ ...data, ...patch });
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

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Complimentary 4-Season Expedition Gear Pack (#gear-kit)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#gear-kit</code> (<code>.gear-grid</code>) on <code>/why-us</code> — 4-column gear cards showcasing complimentary loan items (800-fill down jacket, -20°C sleeping bag, 70L duffel) and keepsake pack.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_GEAR_DATA,
                cards: DEFAULT_WHY_US_GEAR_DATA.cards.map((c) => ({ ...c })),
              })
            }
          >
            <RotateCcw size={13} /> Load 4 Gear Cards
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Feature Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head whyus-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="whyus-gear-grid">
          {data.cards.map((c, idx) => (
            <button
              key={idx}
              type="button"
              className={`whyus-gear-card${activeTab === 'cards' && selectedIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('cards');
              }}
            >
              <span
                className={`whyus-icon-box${c.tone === 'alpine' ? ' whyus-icon-box--alpine' : ''}`}
              >
                <WhyUsIcon name={c.icon} size={18} />
              </span>
              <h4 className="whyus-pillar-title">{c.title}</h4>
              <div
                className={`whyus-gear-status${c.tone === 'alpine' ? ' whyus-gear-status--alpine' : ''}`}
              >
                {c.statusLabel}
              </div>
              <p className="whyus-safety-desc">{c.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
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
          Gear Pack Items ({data.cards.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Subheading</label>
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
            {data.cards.map((c, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Gear Item #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveCard(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.cards.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveCard(idx, 1);
                      }}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.cards.length <= 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        update({ cards: data.cards.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Gear Title</label>
                    <input
                      value={c.title}
                      onChange={(e) =>
                        update({
                          cards: data.cards.map((x, i) =>
                            i === idx ? { ...x, title: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Status Tag</label>
                    <input
                      value={c.statusLabel}
                      placeholder="Complimentary trek loan"
                      onChange={(e) =>
                        update({
                          cards: data.cards.map((x, i) =>
                            i === idx ? { ...x, statusLabel: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Icon</label>
                    <select
                      value={c.icon}
                      onChange={(e) =>
                        update({
                          cards: data.cards.map((x, i) =>
                            i === idx ? { ...x, icon: e.target.value as WhyUsIconKey } : x
                          ),
                        })
                      }
                    >
                      {WHY_US_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Accent Tone</label>
                    <select
                      value={c.tone}
                      onChange={(e) =>
                        update({
                          cards: data.cards.map((x, i) =>
                            i === idx ? { ...x, tone: e.target.value as WhyUsTone } : x
                          ),
                        })
                      }
                    >
                      <option value="emerald">Emerald</option>
                      <option value="alpine">Alpine Blue</option>
                    </select>
                  </div>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Description</label>
                  <RichTextarea
                    rows={2}
                    value={c.description}
                    onChange={(e) =>
                      update({
                        cards: data.cards.map((x, i) =>
                          i === idx ? { ...x, description: e.target.value } : x
                        ),
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() =>
              update({
                cards: [
                  ...data.cards,
                  {
                    icon: 'package' as WhyUsIconKey,
                    tone: (data.cards.length % 2 === 0 ? 'emerald' : 'alpine') as WhyUsTone,
                    title: 'Alpine Microspikes',
                    statusLabel: 'Complimentary trek loan',
                    description: '',
                  },
                ],
              })
            }
          >
            <Plus size={14} /> Add Gear Card
          </button>
        </div>
      )}
    </div>
  );
}
