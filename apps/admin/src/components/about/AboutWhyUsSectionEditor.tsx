import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  AboutAccentTone,
  AboutIconKey,
  AboutWhyUsData,
  DEFAULT_ABOUT_WHY_US_DATA,
  normalizeAboutWhyUsData,
  serializeAboutWhyUsContent,
} from '../../lib/aboutUsPresets';
import {
  ABOUT_ICON_OPTIONS,
  ABOUT_TONE_STYLES,
  AboutIcon,
  AboutSectionEditorBaseProps,
} from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function AboutWhyUsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeAboutWhyUsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: AboutWhyUsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeAboutWhyUsContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutWhyUsData>) {
    commit({ ...data, ...patch });
  }

  const safeIdx = data.pillars.length > 0 ? Math.min(selectedIdx, data.pillars.length - 1) : -1;

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Why Travel With Our Team Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#why-us</code> on <code>about-us.html</code> — 4 responsive value pillar cards with alternating emerald and alpine-blue icon badges. Click any pillar card in the preview to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_WHY_US_DATA,
                pillars: DEFAULT_ABOUT_WHY_US_DATA.pillars.map((p) => ({ ...p })),
              })
            }
          >
            <RotateCcw size={13} /> Load About Us Defaults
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
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>
        <div className="about-studio-4col">
          {data.pillars.map((pillar, idx) => {
            const tone = ABOUT_TONE_STYLES[pillar.tone] || ABOUT_TONE_STYLES.emerald;
            return (
              <button
                key={idx}
                type="button"
                className={`about-studio-pillar-card${safeIdx === idx ? ' is-active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <span
                  className="about-studio-pillar-icon"
                  style={{ background: tone.bg, color: tone.color }}
                >
                  <AboutIcon name={pillar.icon} size={20} />
                </span>
                <h4>{pillar.title}</h4>
                <p>{pillar.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Fields */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Section Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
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
          {data.pillars.map((pillar, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${safeIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Pillar #{idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() => update({ pillars: data.pillars.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Icon</label>
                  <select
                    value={pillar.icon}
                    onChange={(e) =>
                      update({
                        pillars: data.pillars.map((p, i) =>
                          i === idx ? { ...p, icon: e.target.value as AboutIconKey } : p
                        ),
                      })
                    }
                  >
                    {ABOUT_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Badge Color Tone</label>
                  <select
                    value={pillar.tone}
                    onChange={(e) =>
                      update({
                        pillars: data.pillars.map((p, i) =>
                          i === idx ? { ...p, tone: e.target.value as AboutAccentTone } : p
                        ),
                      })
                    }
                  >
                    <option value="emerald">Emerald Green</option>
                    <option value="alpine">Alpine Blue</option>
                    <option value="amber">Warm Amber</option>
                    <option value="navy">Brand Navy</option>
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label>Pillar Title</label>
                <input
                  value={pillar.title}
                  onChange={(e) =>
                    update({
                      pillars: data.pillars.map((p, i) =>
                        i === idx ? { ...p, title: e.target.value } : p
                      ),
                    })
                  }
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Description</label>
                <RichTextarea
                  rows={3}
                  value={pillar.description}
                  onChange={(e) =>
                    update({
                      pillars: data.pillars.map((p, i) =>
                        i === idx ? { ...p, description: e.target.value } : p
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
          onClick={() =>
            update({
              pillars: [
                ...data.pillars,
                { icon: 'shield', tone: 'emerald', title: 'New Pillar', description: '' },
              ],
            })
          }
        >
          <Plus size={14} /> Add Pillar Card
        </button>
      </div>
    </div>
  );
}
