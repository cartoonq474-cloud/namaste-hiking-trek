import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_WHY_US_SAFETY_DATA,
  normalizeWhyUsSafetyData,
  serializeWhyUsSafetyContent,
  WhyUsIconKey,
  WhyUsSafetySystemData,
  WhyUsTone,
} from '../../lib/whyUsPresets';
import { WHY_US_ICON_OPTIONS, WhyUsIcon, WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type SafetyTab = 'header' | 'steps' | 'rescue';

export function WhyUsSafetySystemSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<SafetyTab>('steps');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeWhyUsSafetyData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsSafetySystemData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeWhyUsSafetyContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsSafetySystemData>) {
    commit({ ...data, ...patch });
  }

  function moveStep(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.steps.length) return;
    const copy = [...data.steps];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ steps: copy });
    setSelectedIdx(target);
  }

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · &quot;Namaste 360°&quot; Daily Safety System (#safety-care)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#safety-care</code> on <code>/why-us</code> — 4-stage daily safety timeline (Morning SpO2, Controlled Ascent, Kitchen &amp; Water Audit, Lake Louise Scorecard) plus the bottom Emergency Airborne Rescue callout banner.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_SAFETY_DATA,
                steps: DEFAULT_WHY_US_SAFETY_DATA.steps.map((s) => ({ ...s })),
              })
            }
          >
            <RotateCcw size={13} /> Load Safety Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Timeline Block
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

        <div className="whyus-safety-grid">
          {data.steps.map((s, idx) => (
            <button
              key={idx}
              type="button"
              className={`whyus-safety-card${activeTab === 'steps' && selectedIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('steps');
              }}
            >
              <span
                className={`whyus-icon-box${s.tone === 'alpine' ? ' whyus-icon-box--alpine' : ''}`}
              >
                <WhyUsIcon name={s.icon} size={17} />
              </span>
              <span
                className={`whyus-safety-time${s.tone === 'alpine' ? ' whyus-safety-time--alpine' : ''}`}
              >
                {s.timeLabel}
              </span>
              <h4 className="whyus-safety-title">{s.title}</h4>
              <p className="whyus-safety-desc">{s.description}</p>
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`whyus-rescue-callout${activeTab === 'rescue' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('rescue')}
        >
          <span className="whyus-icon-box" style={{ marginBottom: 0 }}>
            <WhyUsIcon name={data.calloutIcon} size={19} />
          </span>
          <div>
            <div className="whyus-safety-title" style={{ marginBottom: 3 }}>
              {data.calloutTitle}
            </div>
            <div className="whyus-safety-desc">{data.calloutDescription}</div>
          </div>
        </button>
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
          className={`about-studio-tab${activeTab === 'steps' ? ' active' : ''}`}
          onClick={() => setActiveTab('steps')}
        >
          Daily Safety Steps ({data.steps.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'rescue' ? ' active' : ''}`}
          onClick={() => setActiveTab('rescue')}
        >
          Emergency Rescue Callout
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

      {activeTab === 'steps' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.steps.map((s, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Step #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveStep(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.steps.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveStep(idx, 1);
                      }}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.steps.length <= 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        update({ steps: data.steps.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Time / Phase Label</label>
                    <input
                      value={s.timeLabel}
                      onChange={(e) =>
                        update({
                          steps: data.steps.map((x, i) =>
                            i === idx ? { ...x, timeLabel: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Icon &amp; Tone</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <select
                        value={s.icon}
                        style={{ flex: 1 }}
                        onChange={(e) =>
                          update({
                            steps: data.steps.map((x, i) =>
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
                      <select
                        value={s.tone}
                        onChange={(e) =>
                          update({
                            steps: data.steps.map((x, i) =>
                              i === idx ? { ...x, tone: e.target.value as WhyUsTone } : x
                            ),
                          })
                        }
                      >
                        <option value="emerald">Emerald</option>
                        <option value="alpine">Alpine</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="form-field">
                  <label>Step Title</label>
                  <input
                    value={s.title}
                    onChange={(e) =>
                      update({
                        steps: data.steps.map((x, i) =>
                          i === idx ? { ...x, title: e.target.value } : x
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Description</label>
                  <RichTextarea
                    rows={3}
                    value={s.description}
                    onChange={(e) =>
                      update({
                        steps: data.steps.map((x, i) =>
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
            onClick={() => {
              const next = [
                ...data.steps,
                {
                  icon: 'activity' as WhyUsIconKey,
                  tone: (data.steps.length % 2 === 0 ? 'emerald' : 'alpine') as WhyUsTone,
                  timeLabel: 'Daily Check',
                  title: 'New Safety Protocol Step',
                  description: '',
                },
              ];
              update({ steps: next });
              setSelectedIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Safety Step
          </button>
        </div>
      )}

      {activeTab === 'rescue' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Callout Title</label>
              <input
                value={data.calloutTitle}
                onChange={(e) => update({ calloutTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Callout Icon</label>
              <select
                value={data.calloutIcon}
                onChange={(e) => update({ calloutIcon: e.target.value as WhyUsIconKey })}
              >
                {WHY_US_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Rescue Callout Description</label>
            <RichTextarea
              rows={3}
              value={data.calloutDescription}
              onChange={(e) => update({ calloutDescription: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
