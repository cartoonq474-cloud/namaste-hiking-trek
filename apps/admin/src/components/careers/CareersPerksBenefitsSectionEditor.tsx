import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  CareersIconKey,
  CareersPerksBenefitsData,
  DEFAULT_CAREERS_PERKS_DATA,
  normalizeCareersPerksData,
  serializeCareersPerksContent,
} from '../../lib/careersPresets';
import {
  CAREERS_ICON_OPTIONS,
  CareersIcon,
  CareersSectionEditorBaseProps,
} from './CareersSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function CareersPerksBenefitsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CareersSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeCareersPerksData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CareersPerksBenefitsData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeCareersPerksContent(contentJson, next),
    });
  }

  function update(patch: Partial<CareersPerksBenefitsData>) {
    commit({ ...data, ...patch });
  }

  function moveBenefit(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.benefits.length) return;
    const copy = [...data.benefits];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ benefits: copy });
    setSelectedIdx(target);
  }

  const safeIdx = data.benefits.length > 0 ? Math.min(selectedIdx, data.benefits.length - 1) : -1;

  return (
    <div className="home-hero-studio careers-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Perks &amp; Compensation Grid</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.benefits-grid</code> on <code>careers.html</code> — white section with 6 horizontal benefit cards featuring circular emerald icon badges (<code>44px</code>, <code>#ECFDF5</code> / <code>#10B981</code>). Click any perk card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CAREERS_PERKS_DATA,
                benefits: DEFAULT_CAREERS_PERKS_DATA.benefits.map((b) => ({ ...b })),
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

      {/* Live Preview matching .benefits-grid */}
      <div className="about-studio-surface">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          {data.subheading && <p className="about-studio-muted-p">{data.subheading}</p>}
        </div>

        <div className="careers-studio-benefits-grid">
          {data.benefits.map((benefit, idx) => (
            <button
              key={idx}
              type="button"
              className={`careers-studio-benefit-card${safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span className="careers-studio-benefit-icon">
                <CareersIcon name={benefit.icon} size={18} />
              </span>
              <span className="careers-studio-benefit-copy">
                <strong>{benefit.title || 'Untitled perk…'}</strong>
                <span>{benefit.description || 'Add perk description…'}</span>
              </span>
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
              placeholder="Leave blank to match the clean heading-only layout"
            />
          </div>
        </div>

        <div className="about-studio-repeat-grid">
          {data.benefits.map((benefit, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${safeIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Perk #{idx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveBenefit(idx, -1);
                    }}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.benefits.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveBenefit(idx, 1);
                    }}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      update({ benefits: data.benefits.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Circle Icon</label>
                  <select
                    value={benefit.icon}
                    onChange={(e) =>
                      update({
                        benefits: data.benefits.map((b, i) =>
                          i === idx ? { ...b, icon: e.target.value as CareersIconKey } : b
                        ),
                      })
                    }
                  >
                    {CAREERS_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Benefit Title</label>
                  <input
                    value={benefit.title}
                    onChange={(e) =>
                      update({
                        benefits: data.benefits.map((b, i) =>
                          i === idx ? { ...b, title: e.target.value } : b
                        ),
                      })
                    }
                  />
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Description</label>
                <RichTextarea
                  rows={2}
                  value={benefit.description}
                  onChange={(e) =>
                    update({
                      benefits: data.benefits.map((b, i) =>
                        i === idx ? { ...b, description: e.target.value } : b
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
              ...data.benefits,
              { icon: 'sparkles' as CareersIconKey, title: 'New Benefit', description: '' },
            ];
            update({ benefits: next });
            setSelectedIdx(next.length - 1);
          }}
        >
          <Plus size={14} /> Add Benefit Card
        </button>
      </div>
    </div>
  );
}
