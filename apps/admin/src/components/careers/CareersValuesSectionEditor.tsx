import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  CareersIconKey,
  CareersValuesData,
  DEFAULT_CAREERS_VALUES_DATA,
  normalizeCareersValuesData,
  serializeCareersValuesContent,
} from '../../lib/careersPresets';
import {
  CAREERS_ICON_OPTIONS,
  CareersIcon,
  CareersSectionEditorBaseProps,
} from './CareersSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function CareersValuesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CareersSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeCareersValuesData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CareersValuesData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeCareersValuesContent(contentJson, next),
    });
  }

  function update(patch: Partial<CareersValuesData>) {
    commit({ ...data, ...patch });
  }

  function moveCard(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.values.length) return;
    const copy = [...data.values];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ values: copy });
    setSelectedIdx(target);
  }

  const safeIdx = data.values.length > 0 ? Math.min(selectedIdx, data.values.length - 1) : -1;

  return (
    <div className="home-hero-studio careers-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Why Work With Us Values Grid</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.careers-values-grid</code> on <code>careers.html</code> — white section with 4 rounded value cards and emerald square icon badges (<code>#ECFDF5</code> / <code>#10B981</code>). Click any card in the preview to focus its editor.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CAREERS_VALUES_DATA,
                values: DEFAULT_CAREERS_VALUES_DATA.values.map((v) => ({ ...v })),
              })
            }
          >
            <RotateCcw size={13} /> Load Careers Defaults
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
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          {data.subheading && <p className="about-studio-muted-p">{data.subheading}</p>}
        </div>

        <div className="careers-studio-values-grid">
          {data.values.map((val, idx) => (
            <button
              key={idx}
              type="button"
              className={`careers-studio-value-card${safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span className="careers-studio-value-icon">
                <CareersIcon name={val.icon} size={22} />
              </span>
              <h4>{val.title || 'Untitled value…'}</h4>
              <p>{val.description || 'Add value description…'}</p>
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
            <label>Section Subheading</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>

        <div className="about-studio-repeat-grid">
          {data.values.map((val, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${safeIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Value Card #{idx + 1}</span>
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
                    disabled={idx === data.values.length - 1}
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
                    onClick={(e) => {
                      e.stopPropagation();
                      update({ values: data.values.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Icon Badge</label>
                  <select
                    value={val.icon}
                    onChange={(e) =>
                      update({
                        values: data.values.map((v, i) =>
                          i === idx ? { ...v, icon: e.target.value as CareersIconKey } : v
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
                  <label>Value Title</label>
                  <input
                    value={val.title}
                    onChange={(e) =>
                      update({
                        values: data.values.map((v, i) =>
                          i === idx ? { ...v, title: e.target.value } : v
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
                  value={val.description}
                  onChange={(e) =>
                    update({
                      values: data.values.map((v, i) =>
                        i === idx ? { ...v, description: e.target.value } : v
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
              ...data.values,
              { icon: 'heart' as CareersIconKey, title: 'New Culture Pillar', description: '' },
            ];
            update({ values: next });
            setSelectedIdx(next.length - 1);
          }}
        >
          <Plus size={14} /> Add Value Card
        </button>
      </div>
    </div>
  );
}
