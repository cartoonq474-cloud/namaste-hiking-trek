import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  CareersTeamTestimonialsData,
  DEFAULT_CAREERS_TESTIMONIALS_DATA,
  deriveInitials,
  normalizeCareersTestimonialsData,
  serializeCareersTestimonialsContent,
} from '../../lib/careersPresets';
import type { CareersSectionEditorBaseProps } from './CareersSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function CareersTeamTestimonialsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CareersSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeCareersTestimonialsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CareersTeamTestimonialsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeCareersTestimonialsContent(contentJson, next),
    });
  }

  function update(patch: Partial<CareersTeamTestimonialsData>) {
    commit({ ...data, ...patch });
  }

  function moveQuote(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.testimonials.length) return;
    const copy = [...data.testimonials];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ testimonials: copy });
    setSelectedIdx(target);
  }

  const safeIdx =
    data.testimonials.length > 0 ? Math.min(selectedIdx, data.testimonials.length - 1) : -1;

  return (
    <div className="home-hero-studio careers-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Life at Namaste Hiking Trek (Staff Quotes)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the team testimonials band on <code>careers.html</code> — soft slate background with 2-column white quote cards, solid emerald initials avatar (<code>#10B981</code>), staff role &amp; tenure, and italic quote. Click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CAREERS_TESTIMONIALS_DATA,
                testimonials: DEFAULT_CAREERS_TESTIMONIALS_DATA.testimonials.map((t) => ({ ...t })),
              })
            }
          >
            <RotateCcw size={13} /> Load Careers Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          {data.subheading && <p className="about-studio-muted-p">{data.subheading}</p>}
        </div>

        <div className="careers-studio-quotes-grid">
          {data.testimonials.map((item, idx) => (
            <button
              key={idx}
              type="button"
              className={`careers-studio-quote-card${safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="careers-studio-quote-head">
                <span className="careers-studio-avatar-circle">
                  {(item.initials || deriveInitials(item.name)).slice(0, 3)}
                </span>
                <span className="careers-studio-quote-author">
                  <strong>{item.name || 'Team Member'}</strong>
                  <span>{item.roleTenure || 'Role & Tenure'}</span>
                </span>
              </div>
              <p className="careers-studio-quote-text">
                &ldquo;{item.quote || 'Add staff testimonial quote…'}&rdquo;
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Editor Panel */}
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
            <label>Optional Subheading</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
              placeholder="Leave blank to match live careers.html"
            />
          </div>
        </div>

        <div className="about-studio-repeat-grid">
          {data.testimonials.map((item, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${safeIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Team Story #{idx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveQuote(idx, -1);
                    }}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.testimonials.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveQuote(idx, 1);
                    }}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      update({
                        testimonials: data.testimonials.filter((_, i) => i !== idx),
                      });
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Staff Name</label>
                  <input
                    value={item.name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      const prevAuto = deriveInitials(item.name);
                      const shouldSyncInitials = !item.initials || item.initials === prevAuto;
                      update({
                        testimonials: data.testimonials.map((t, i) =>
                          i === idx
                            ? {
                                ...t,
                                name: nextName,
                                initials: shouldSyncInitials
                                  ? deriveInitials(nextName)
                                  : t.initials,
                              }
                            : t
                        ),
                      });
                    }}
                    placeholder="e.g. Pemba Sherpa"
                  />
                </div>
                <div className="form-field">
                  <label>Avatar Initials (2–3 chars)</label>
                  <input
                    maxLength={3}
                    value={item.initials}
                    onChange={(e) =>
                      update({
                        testimonials: data.testimonials.map((t, i) =>
                          i === idx ? { ...t, initials: e.target.value.toUpperCase() } : t
                        ),
                      })
                    }
                    placeholder="PS"
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Role &amp; Tenure</label>
                <input
                  value={item.roleTenure}
                  onChange={(e) =>
                    update({
                      testimonials: data.testimonials.map((t, i) =>
                        i === idx ? { ...t, roleTenure: e.target.value } : t
                      ),
                    })
                  }
                  placeholder="Senior Lead Guide (8 Years with Namaste)"
                />
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Quote</label>
                <RichTextarea
                  rows={3}
                  value={item.quote}
                  onChange={(e) =>
                    update({
                      testimonials: data.testimonials.map((t, i) =>
                        i === idx ? { ...t, quote: e.target.value } : t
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
          onClick={() => {
            const next = [
              ...data.testimonials,
              {
                name: 'New Team Member',
                initials: 'NT',
                roleTenure: 'Mountain Guide (3 Years with Namaste)',
                quote: '',
              },
            ];
            update({ testimonials: next });
            setSelectedIdx(next.length - 1);
          }}
        >
          <Plus size={14} /> Add Team Testimonial
        </button>
      </div>
    </div>
  );
}
