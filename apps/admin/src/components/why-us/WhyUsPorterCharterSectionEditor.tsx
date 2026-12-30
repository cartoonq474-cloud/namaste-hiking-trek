import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_WHY_US_PORTER_DATA,
  normalizeWhyUsPorterData,
  serializeWhyUsPorterContent,
  WeightBarTone,
  WhyUsPorterCharterData,
} from '../../lib/whyUsPresets';
import type { WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type PorterTab = 'copy' | 'commitments' | 'bars';

const BAR_COLORS: Record<WeightBarTone, string> = {
  emerald: '#10b981',
  alpine: '#2c82c9',
  slate: '#94a3b8',
  danger: '#b91c1c',
};

const VALUE_COLORS: Record<WeightBarTone, string> = {
  emerald: '#059669',
  alpine: '#475569',
  slate: '#475569',
  danger: '#b91c1c',
};

export function WhyUsPorterCharterSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<PorterTab>('commitments');
  const [selectedCommitIdx, setSelectedCommitIdx] = useState<number>(0);
  const [selectedBarIdx, setSelectedBarIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeWhyUsPorterData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsPorterCharterData) {
    onChange({
      heading: next.heading,
      subheading: next.intro,
      contentJson: serializeWhyUsPorterContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsPorterCharterData>) {
    commit({ ...data, ...patch });
  }

  function moveCommitment(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.commitments.length) return;
    const copy = [...data.commitments];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ commitments: copy });
    setSelectedCommitIdx(target);
  }

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Ethical Porter Welfare Charter (#porter-charter)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#porter-charter</code> (<code>.porter-charter-grid</code>) on <code>/why-us</code> — two-column split with the 4-point porter welfare checklist on the left and the operator weight-limit comparison bar chart on the right.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_PORTER_DATA,
                commitments: DEFAULT_WHY_US_PORTER_DATA.commitments.map((c) => ({ ...c })),
                bars: DEFAULT_WHY_US_PORTER_DATA.bars.map((b) => ({ ...b })),
              })
            }
          >
            <RotateCcw size={13} /> Load Porter Charter Defaults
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
        <div className="whyus-porter-grid">
          <div>
            <div
              role="button"
              tabIndex={0}
              className={`whyus-studio-zone${activeTab === 'copy' ? ' is-active' : ''}`}
              style={{ padding: 8, marginBottom: 10 }}
              onClick={() => setActiveTab('copy')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
            >
              <h3 className="about-studio-left-h3">{data.heading}</h3>
              <p className="about-studio-body-p" style={{ marginBottom: 0 }}>
                {data.intro}
              </p>
            </div>

            <div className="whyus-porter-checklist">
              {data.commitments.map((c, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`whyus-porter-item${activeTab === 'commitments' && selectedCommitIdx === idx ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedCommitIdx(idx);
                    setActiveTab('commitments');
                  }}
                >
                  <span className="whyus-porter-check">
                    <Check size={13} strokeWidth={2.8} />
                  </span>
                  <div>
                    <strong style={{ color: '#0c2b4e', fontSize: '0.82rem', display: 'block' }}>
                      {c.title}
                    </strong>
                    <span style={{ color: '#475569', fontSize: '0.75rem', lineHeight: 1.45 }}>
                      {c.description}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="whyus-porter-panel">
            <h4
              style={{
                margin: '0 0 14px',
                fontSize: '0.96rem',
                fontWeight: 800,
                color: '#0c2b4e',
                textAlign: 'center',
                fontFamily: 'Outfit, Inter, sans-serif',
              }}
            >
              {data.panelTitle}
            </h4>

            {data.bars.map((b, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                className={`whyus-weight-bar-row${activeTab === 'bars' && selectedBarIdx === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedBarIdx(idx);
                  setActiveTab('bars');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedBarIdx(idx);
                    setActiveTab('bars');
                  }
                }}
              >
                <div className={`whyus-weight-bar-meta${b.highlight ? ' is-brand' : ''}`}>
                  <span>{b.label}</span>
                  <span style={{ color: VALUE_COLORS[b.tone] }}>{b.valueLabel}</span>
                </div>
                <div className="whyus-weight-track">
                  <div
                    className="whyus-weight-fill"
                    style={{ width: `${b.percent}%`, background: BAR_COLORS[b.tone] }}
                  />
                </div>
              </div>
            ))}

            {data.footnote && (
              <p
                style={{
                  fontSize: '0.7rem',
                  color: '#64748b',
                  textAlign: 'center',
                  lineHeight: 1.5,
                  margin: '14px 0 0',
                }}
              >
                {data.footnote}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'copy' ? ' active' : ''}`}
          onClick={() => setActiveTab('copy')}
        >
          Charter Heading &amp; Intro
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'commitments' ? ' active' : ''}`}
          onClick={() => setActiveTab('commitments')}
        >
          Porter Commitments ({data.commitments.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'bars' ? ' active' : ''}`}
          onClick={() => setActiveTab('bars')}
        >
          Weight Comparison Chart ({data.bars.length})
        </button>
      </div>

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Charter Title</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Intro Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'commitments' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.commitments.map((c, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedCommitIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedCommitIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Commitment #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveCommitment(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.commitments.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveCommitment(idx, 1);
                      }}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.commitments.length <= 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        update({ commitments: data.commitments.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Title</label>
                  <input
                    value={c.title}
                    onChange={(e) =>
                      update({
                        commitments: data.commitments.map((x, i) =>
                          i === idx ? { ...x, title: e.target.value } : x
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Description</label>
                  <RichTextarea
                    rows={2}
                    value={c.description}
                    onChange={(e) =>
                      update({
                        commitments: data.commitments.map((x, i) =>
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
                commitments: [...data.commitments, { title: 'New Welfare Standard', description: '' }],
              })
            }
          >
            <Plus size={14} /> Add Welfare Commitment
          </button>
        </div>
      )}

      {activeTab === 'bars' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Comparison Panel Heading</label>
              <input
                value={data.panelTitle}
                onChange={(e) => update({ panelTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Compliance Footnote</label>
              <input
                value={data.footnote}
                onChange={(e) => update({ footnote: e.target.value })}
              />
            </div>
          </div>

          <div className="about-studio-repeat-grid">
            {data.bars.map((b, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedBarIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedBarIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Bar #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.bars.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      update({ bars: data.bars.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Operator Label</label>
                    <input
                      value={b.label}
                      onChange={(e) =>
                        update({
                          bars: data.bars.map((x, i) =>
                            i === idx ? { ...x, label: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Weight Label</label>
                    <input
                      value={b.valueLabel}
                      onChange={(e) =>
                        update({
                          bars: data.bars.map((x, i) =>
                            i === idx ? { ...x, valueLabel: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Bar Fill Width ({b.percent}%)</label>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      value={b.percent}
                      onChange={(e) =>
                        update({
                          bars: data.bars.map((x, i) =>
                            i === idx ? { ...x, percent: Number(e.target.value) } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Bar Color Tone</label>
                    <select
                      value={b.tone}
                      onChange={(e) =>
                        update({
                          bars: data.bars.map((x, i) =>
                            i === idx ? { ...x, tone: e.target.value as WeightBarTone } : x
                          ),
                        })
                      }
                    >
                      <option value="emerald">Emerald (Safe Standard)</option>
                      <option value="alpine">Alpine Blue (Mid-Tier)</option>
                      <option value="slate">Slate Gray (Heavy)</option>
                      <option value="danger">Crimson Red (Overload)</option>
                    </select>
                  </div>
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
                bars: [
                  ...data.bars,
                  {
                    label: 'Other Operator',
                    valueLabel: '28 kg',
                    percent: 80,
                    tone: 'slate',
                    highlight: false,
                  },
                ],
              })
            }
          >
            <Plus size={14} /> Add Comparison Bar
          </button>
        </div>
      )}
    </div>
  );
}
