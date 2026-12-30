import { useMemo, useState } from 'react';
import { HelpCircle, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  AboutAccentTone,
  AboutIconKey,
  AboutPricingBreakdownData,
  DEFAULT_ABOUT_PRICING_DATA,
  normalizeAboutPricingData,
  serializeAboutPricingContent,
} from '../../lib/aboutUsPresets';
import {
  ABOUT_ICON_OPTIONS,
  ABOUT_TONE_STYLES,
  AboutIcon,
  AboutSectionEditorBaseProps,
} from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function AboutPricingBreakdownSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeAboutPricingData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: AboutPricingBreakdownData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeAboutPricingContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutPricingBreakdownData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 10 · What Your Trekking Price Supports Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#pricing-breakdown</code> on <code>about-us.html</code> — centered pricing transparency narrative, 6 icon-coded cost support cards, and the quotation comparison note box.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_PRICING_DATA,
                inclusions: DEFAULT_ABOUT_PRICING_DATA.inclusions.map((i) => ({ ...i })),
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

      {/* Live Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          <p className="about-studio-lead-p">{data.introParagraph1}</p>
          <p className="about-studio-muted-p">{data.introParagraph2}</p>
        </div>

        <div className="about-studio-3col">
          {data.inclusions.map((item, idx) => {
            const tone = ABOUT_TONE_STYLES[item.tone] || ABOUT_TONE_STYLES.emerald;
            return (
              <button
                key={idx}
                type="button"
                className={`about-studio-price-chip${selectedIdx === idx ? ' is-active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <span
                  className="about-studio-region-icon"
                  style={{ background: tone.bg, color: tone.color }}
                >
                  <AboutIcon name={item.icon} size={16} />
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="about-studio-note-box">
          <HelpCircle size={17} color="#059669" />
          <span>
            <strong>{data.noteStrong}</strong> {data.noteBody}
          </span>
        </div>
      </div>

      {/* Editor */}
      <div className="about-studio-panel">
        <div className="form-field">
          <label>Section Heading</label>
          <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
        </div>
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Intro Paragraph 1</label>
            <RichTextarea
              rows={3}
              value={data.introParagraph1}
              onChange={(e) => update({ introParagraph1: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Intro Paragraph 2</label>
            <RichTextarea
              rows={3}
              value={data.introParagraph2}
              onChange={(e) => update({ introParagraph2: e.target.value })}
            />
          </div>
        </div>

        <div className="about-studio-repeat-grid">
          {data.inclusions.map((item, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${selectedIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Cost Support Item #{idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    update({ inclusions: data.inclusions.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Icon &amp; Tone</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <select
                      value={item.icon}
                      onChange={(e) =>
                        update({
                          inclusions: data.inclusions.map((it, i) =>
                            i === idx ? { ...it, icon: e.target.value as AboutIconKey } : it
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
                    <select
                      value={item.tone}
                      onChange={(e) =>
                        update({
                          inclusions: data.inclusions.map((it, i) =>
                            i === idx ? { ...it, tone: e.target.value as AboutAccentTone } : it
                          ),
                        })
                      }
                    >
                      <option value="emerald">Emerald</option>
                      <option value="alpine">Alpine</option>
                      <option value="amber">Amber</option>
                      <option value="navy">Navy</option>
                    </select>
                  </div>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Inclusion Label</label>
                  <input
                    value={item.label}
                    onChange={(e) =>
                      update({
                        inclusions: data.inclusions.map((it, i) =>
                          i === idx ? { ...it, label: e.target.value } : it
                        ),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ marginBottom: 14 }}
          onClick={() =>
            update({
              inclusions: [
                ...data.inclusions,
                { icon: 'shield', tone: 'emerald', label: 'New Included Service' },
              ],
            })
          }
        >
          <Plus size={14} /> Add Pricing Support Item
        </button>

        <div className="cms-form-grid">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Bottom Note Bold Lead</label>
            <input
              value={data.noteStrong}
              onChange={(e) => update({ noteStrong: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Bottom Note Text</label>
            <input value={data.noteBody} onChange={(e) => update({ noteBody: e.target.value })} />
          </div>
        </div>
      </div>
    </div>
  );
}
