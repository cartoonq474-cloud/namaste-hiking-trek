import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  AboutIconKey,
  AboutResponsibleTravelData,
  DEFAULT_ABOUT_RESPONSIBLE_DATA,
  normalizeAboutResponsibleData,
  serializeAboutResponsibleContent,
} from '../../lib/aboutUsPresets';
import {
  ABOUT_ICON_OPTIONS,
  AboutIcon,
  AboutSectionEditorBaseProps,
} from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function AboutResponsibleTravelSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeAboutResponsibleData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: AboutResponsibleTravelData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeAboutResponsibleContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutResponsibleTravelData>) {
    commit({ ...data, ...patch });
  }

  const safeIdx = data.pillars.length > 0 ? Math.min(selectedIdx, data.pillars.length - 1) : -1;

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 9 · Responsible Travel in Daily Practice Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#responsible-travel</code> on <code>about-us.html</code> — 3-column sustainability &amp; community pillar cards with emerald icon boxes.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_RESPONSIBLE_DATA,
                pillars: DEFAULT_ABOUT_RESPONSIBLE_DATA.pillars.map((p) => ({ ...p })),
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
        <div className="about-studio-3col">
          {data.pillars.map((pillar, idx) => (
            <button
              key={idx}
              type="button"
              className={`about-studio-pillar-card${safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span
                className="about-studio-pillar-icon"
                style={{ background: '#ecfdf5', color: '#059669' }}
              >
                <AboutIcon name={pillar.icon} size={20} />
              </span>
              <h4>{pillar.title}</h4>
              <p>{pillar.description}</p>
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
          {data.pillars.map((pillar, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${safeIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Eco Pillar #{idx + 1}</span>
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
                  <label>Title</label>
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
              pillars: [...data.pillars, { icon: 'leaf', title: 'New Initiative', description: '' }],
            })
          }
        >
          <Plus size={14} /> Add Pillar
        </button>
      </div>
    </div>
  );
}
