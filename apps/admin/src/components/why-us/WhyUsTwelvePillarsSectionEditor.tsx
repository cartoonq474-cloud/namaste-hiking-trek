import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_WHY_US_PILLARS_DATA,
  normalizeWhyUsPillarsData,
  serializeWhyUsPillarsContent,
  WhyUsIconKey,
  WhyUsTone,
  WhyUsTwelvePillarsData,
} from '../../lib/whyUsPresets';
import { WHY_US_ICON_OPTIONS, WhyUsIcon, WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type PillarsTab = 'header' | 'pillars';

export function WhyUsTwelvePillarsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<PillarsTab>('pillars');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeWhyUsPillarsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsTwelvePillarsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeWhyUsPillarsContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsTwelvePillarsData>) {
    commit({ ...data, ...patch });
  }

  function movePillar(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.pillars.length) return;
    const copy = [...data.pillars];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ pillars: copy });
    setSelectedIdx(target);
  }

  const activePillar = data.pillars[selectedIdx] || data.pillars[0];

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · 12 Himalayan Pillars Grid (#pillars)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#pillars</code> (<code>.pillars-grid</code>) on <code>/why-us</code> — 3-column grid of 12 pillar cards with alternating emerald &amp; alpine icon badges, description copy, and separated bullet takeaways. Click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_PILLARS_DATA,
                pillars: DEFAULT_WHY_US_PILLARS_DATA.pillars.map((p) => ({
                  ...p,
                  bullets: [...p.bullets],
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load 12 Pillars Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Feature Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface">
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

        <div className="whyus-pillars-grid">
          {data.pillars.map((p, idx) => (
            <button
              key={idx}
              type="button"
              className={`whyus-pillar-card${activeTab === 'pillars' && selectedIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('pillars');
              }}
            >
              <span
                className={`whyus-icon-box${p.tone === 'alpine' ? ' whyus-icon-box--alpine' : ''}`}
              >
                <WhyUsIcon name={p.icon} size={18} />
              </span>
              <h4 className="whyus-pillar-title">{p.title || `Pillar #${idx + 1}`}</h4>
              <p className="whyus-pillar-desc">{p.description}</p>
              {p.bullets.length > 0 && (
                <ul className="whyus-pillar-bullets">
                  {p.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}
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
          className={`about-studio-tab${activeTab === 'pillars' ? ' active' : ''}`}
          onClick={() => setActiveTab('pillars')}
        >
          Pillar Cards ({data.pillars.length})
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

      {activeTab === 'pillars' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {data.pillars.map((p, idx) => (
              <button
                key={idx}
                type="button"
                className={`whyus-route-pill${selectedIdx === idx ? ' is-active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                {idx + 1}. {p.title || 'Pillar'}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next = [
                  ...data.pillars,
                  {
                    icon: 'shield_check' as WhyUsIconKey,
                    tone: (data.pillars.length % 2 === 0 ? 'emerald' : 'alpine') as WhyUsTone,
                    title: 'New Pillar Reason',
                    description: '',
                    bullets: [''],
                  },
                ];
                update({ pillars: next });
                setSelectedIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Pillar
            </button>
          </div>

          {activePillar && (
            <div className="nht-repeat-item is-selected-card">
              <div className="nht-repeat-item-head">
                <span>
                  Editing Pillar #{selectedIdx + 1}: {activePillar.title}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={selectedIdx === 0}
                    onClick={() => movePillar(selectedIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={selectedIdx === data.pillars.length - 1}
                    onClick={() => movePillar(selectedIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.pillars.length <= 1}
                    onClick={() => {
                      const next = data.pillars.filter((_, i) => i !== selectedIdx);
                      update({ pillars: next });
                      setSelectedIdx(Math.max(0, selectedIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Pillar Title</label>
                  <input
                    value={activePillar.title}
                    onChange={(e) =>
                      update({
                        pillars: data.pillars.map((p, i) =>
                          i === selectedIdx ? { ...p, title: e.target.value } : p
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Icon &amp; Accent Tone</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <select
                      value={activePillar.icon}
                      style={{ flex: 1 }}
                      onChange={(e) =>
                        update({
                          pillars: data.pillars.map((p, i) =>
                            i === selectedIdx
                              ? { ...p, icon: e.target.value as WhyUsIconKey }
                              : p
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
                    <select
                      value={activePillar.tone}
                      onChange={(e) =>
                        update({
                          pillars: data.pillars.map((p, i) =>
                            i === selectedIdx ? { ...p, tone: e.target.value as WhyUsTone } : p
                          ),
                        })
                      }
                    >
                      <option value="emerald">Emerald</option>
                      <option value="alpine">Alpine Blue</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-field">
                <label>Description</label>
                <RichTextarea
                  rows={3}
                  value={activePillar.description}
                  onChange={(e) =>
                    update({
                      pillars: data.pillars.map((p, i) =>
                        i === selectedIdx ? { ...p, description: e.target.value } : p
                      ),
                    })
                  }
                />
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Key Bullet Points (one per line)</label>
                <textarea
                  rows={3}
                  value={activePillar.bullets.join('\n')}
                  onChange={(e) =>
                    update({
                      pillars: data.pillars.map((p, i) =>
                        i === selectedIdx
                          ? {
                              ...p,
                              bullets: e.target.value
                                .split('\n')
                                .map((l) => l.trim())
                                .filter(Boolean),
                            }
                          : p
                      ),
                    })
                  }
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
