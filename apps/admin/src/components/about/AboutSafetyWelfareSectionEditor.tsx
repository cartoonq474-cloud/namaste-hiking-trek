import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  AboutSafetyWelfareData,
  DEFAULT_ABOUT_SAFETY_WELFARE_DATA,
  normalizeAboutSafetyWelfareData,
  serializeAboutSafetyWelfareContent,
} from '../../lib/aboutUsPresets';
import type { AboutSectionEditorBaseProps } from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type SafetyTab = 'safety' | 'crew';

export function AboutSafetyWelfareSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<SafetyTab>('safety');

  const data = useMemo(
    () => normalizeAboutSafetyWelfareData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: AboutSafetyWelfareData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeAboutSafetyWelfareContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutSafetyWelfareData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · Mountain Safety &amp; Crew Welfare Split Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#safety-welfare</code> &amp; <code>#crew-welfare</code> on <code>about-us.html</code> — left operational safety narrative + emerald Insurance Requirement box, paired with the right Mountain Crew Welfare card.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_SAFETY_WELFARE_DATA,
                safetyParagraphs: [...DEFAULT_ABOUT_SAFETY_WELFARE_DATA.safetyParagraphs],
                crewStandards: DEFAULT_ABOUT_SAFETY_WELFARE_DATA.crewStandards.map((s) => ({
                  ...s,
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load About Us Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Split Preview */}
      <div className="about-studio-surface">
        <div className="about-studio-split">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone${activeTab === 'safety' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('safety')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('safety')}
          >
            <h3 className="about-studio-left-h3">{data.heading}</h3>
            {data.safetyParagraphs.map((p, idx) => (
              <p key={idx} className="about-studio-body-p">
                {p}
              </p>
            ))}
            <div className="about-studio-emerald-callout">
              <strong>{data.insuranceTitle}</strong> {data.insuranceText}
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`about-studio-crew-card about-studio-zone${activeTab === 'crew' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('crew')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('crew')}
          >
            <h4>{data.crewHeading}</h4>
            <p className="about-studio-body-p">{data.crewIntro}</p>
            <ul className="about-studio-crew-list">
              {data.crewStandards.map((st, idx) => (
                <li key={idx}>
                  <strong>{st.label}:</strong> {st.detail}
                </li>
              ))}
            </ul>
            <p className="about-studio-crew-note">{data.crewClosingNote}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'safety' ? ' active' : ''}`}
          onClick={() => setActiveTab('safety')}
        >
          Left · Mountain Safety &amp; Insurance
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'crew' ? ' active' : ''}`}
          onClick={() => setActiveTab('crew')}
        >
          Right · Crew Welfare Card ({data.crewStandards.length} standards)
        </button>
      </div>

      {activeTab === 'safety' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Mountain Safety Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Safety Paragraphs (separate paragraphs with a blank line)</label>
            <textarea
              rows={6}
              value={data.safetyParagraphs.join('\n\n')}
              onChange={(e) =>
                update({
                  safetyParagraphs: e.target.value
                    .split(/\n\n+/)
                    .map((p) => p.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Insurance Callout Bold Label</label>
              <input
                value={data.insuranceTitle}
                onChange={(e) => update({ insuranceTitle: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Insurance Callout Text</label>
              <RichTextarea
                rows={3}
                value={data.insuranceText}
                onChange={(e) => update({ insuranceText: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'crew' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Crew Welfare Card Heading</label>
              <input
                value={data.crewHeading}
                onChange={(e) => update({ crewHeading: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Intro Paragraph</label>
              <input
                value={data.crewIntro}
                onChange={(e) => update({ crewIntro: e.target.value })}
              />
            </div>
          </div>

          {data.crewStandards.map((st, idx) => (
            <div key={idx} className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>Welfare Standard #{idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    update({ crewStandards: data.crewStandards.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Bold Lead Label</label>
                  <input
                    value={st.label}
                    onChange={(e) =>
                      update({
                        crewStandards: data.crewStandards.map((s, i) =>
                          i === idx ? { ...s, label: e.target.value } : s
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Standard Detail</label>
                  <input
                    value={st.detail}
                    onChange={(e) =>
                      update({
                        crewStandards: data.crewStandards.map((s, i) =>
                          i === idx ? { ...s, detail: e.target.value } : s
                        ),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: 14 }}
            onClick={() =>
              update({
                crewStandards: [...data.crewStandards, { label: 'New Standard', detail: '' }],
              })
            }
          >
            <Plus size={14} /> Add Welfare Standard
          </button>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Closing Luggage / Staffing Note</label>
            <RichTextarea
              rows={2}
              value={data.crewClosingNote}
              onChange={(e) => update({ crewClosingNote: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
