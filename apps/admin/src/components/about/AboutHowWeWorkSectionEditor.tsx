import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  AboutHowWeWorkData,
  DEFAULT_ABOUT_HOW_WE_WORK_DATA,
  normalizeAboutHowWeWorkData,
  serializeAboutHowWeWorkContent,
} from '../../lib/aboutUsPresets';
import type { AboutSectionEditorBaseProps } from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function AboutHowWeWorkSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeAboutHowWeWorkData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: AboutHowWeWorkData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeAboutHowWeWorkContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutHowWeWorkData>) {
    commit({ ...data, ...patch });
  }

  const safeIdx = data.steps.length > 0 ? Math.min(selectedIdx, data.steps.length - 1) : -1;

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · 5-Step Trip Planning &amp; Support Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#how-we-work</code> on <code>about-us.html</code> — 5-column horizontal numbered workflow cards with deep-navy badges and an emerald accent on the final trail-support step.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_HOW_WE_WORK_DATA,
                steps: DEFAULT_ABOUT_HOW_WE_WORK_DATA.steps.map((s) => ({ ...s })),
              })
            }
          >
            <RotateCcw size={13} /> Load About Us Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Timeline
            </button>
          )}
        </div>
      </div>

      {/* Live 5-Step Grid Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>
        <div className="about-studio-5col">
          {data.steps.map((step, idx) => (
            <button
              key={idx}
              type="button"
              className={`about-studio-step-card${safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span
                className={`about-studio-step-num${step.highlighted ? ' is-emerald' : ''}`}
              >
                {step.marker}
              </span>
              <h4>{step.title}</h4>
              <p>{step.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Section Subheading</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>

        <div className="about-studio-repeat-grid">
          {data.steps.map((step, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${safeIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Step #{step.marker || idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() => update({ steps: data.steps.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Number / Marker</label>
                  <input
                    value={step.marker}
                    onChange={(e) =>
                      update({
                        steps: data.steps.map((s, i) =>
                          i === idx ? { ...s, marker: e.target.value } : s
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Step Title</label>
                  <input
                    value={step.title}
                    onChange={(e) =>
                      update({
                        steps: data.steps.map((s, i) =>
                          i === idx ? { ...s, title: e.target.value } : s
                        ),
                      })
                    }
                  />
                </div>
              </div>
              <div className="form-field">
                <label>Description</label>
                <RichTextarea
                  rows={2}
                  value={step.description}
                  onChange={(e) =>
                    update({
                      steps: data.steps.map((s, i) =>
                        i === idx ? { ...s, description: e.target.value } : s
                      ),
                    })
                  }
                />
              </div>
              <label className="about-studio-check">
                <input
                  type="checkbox"
                  checked={Boolean(step.highlighted)}
                  onChange={(e) =>
                    update({
                      steps: data.steps.map((s, i) =>
                        i === idx ? { ...s, highlighted: e.target.checked } : s
                      ),
                    })
                  }
                />
                <span>Use emerald accent circle (final trail step)</span>
              </label>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() =>
            update({
              steps: [
                ...data.steps,
                {
                  marker: String(data.steps.length + 1),
                  title: 'New Step',
                  description: '',
                  highlighted: false,
                },
              ],
            })
          }
        >
          <Plus size={14} /> Add Workflow Step
        </button>
      </div>
    </div>
  );
}
