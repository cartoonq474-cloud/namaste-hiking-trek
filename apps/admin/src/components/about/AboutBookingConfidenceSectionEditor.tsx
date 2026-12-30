import { useMemo, useState } from 'react';
import { CloudSun, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  AboutAccentTone,
  AboutBookingConfidenceData,
  AboutIconKey,
  DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA,
  normalizeAboutBookingConfidenceData,
  serializeAboutBookingConfidenceContent,
} from '../../lib/aboutUsPresets';
import {
  ABOUT_ICON_OPTIONS,
  ABOUT_TONE_STYLES,
  AboutIcon,
  AboutSectionEditorBaseProps,
} from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function AboutBookingConfidenceSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeAboutBookingConfidenceData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: AboutBookingConfidenceData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeAboutBookingConfidenceContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutBookingConfidenceData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 13 · Booking Essentials &amp; Weather Realities Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#booking-confidence</code> on <code>about-us.html</code> — 3 icon-coded booking &amp; deposit policy cards followed by the amber Mountain Weather &amp; Flight Realities callout box.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA,
                essentials: DEFAULT_ABOUT_BOOKING_CONFIDENCE_DATA.essentials.map((e) => ({
                  ...e,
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

      {/* Live Preview */}
      <div className="about-studio-surface">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
        </div>
        <div className="about-studio-stack">
          {data.essentials.map((card, idx) => {
            const tone = ABOUT_TONE_STYLES[card.tone] || ABOUT_TONE_STYLES.emerald;
            return (
              <button
                key={idx}
                type="button"
                className={`about-studio-essential-card${selectedIdx === idx ? ' is-active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <span
                  className="about-studio-region-icon"
                  style={{ background: tone.bg, color: tone.color }}
                >
                  <AboutIcon name={card.icon} size={18} />
                </span>
                <p>{card.text}</p>
              </button>
            );
          })}
          <div className="about-studio-weather-box">
            <span
              className="about-studio-region-icon"
              style={{ background: '#fef3c7', color: '#d97706' }}
            >
              <CloudSun size={18} />
            </span>
            <div>
              <strong>{data.weatherTitle}</strong> {data.weatherText}
            </div>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="about-studio-panel">
        <div className="form-field">
          <label>Section Heading</label>
          <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
        </div>

        {data.essentials.map((card, idx) => (
          <div
            key={idx}
            className={`nht-repeat-item${selectedIdx === idx ? ' is-selected-card' : ''}`}
            onClick={() => setSelectedIdx(idx)}
          >
            <div className="nht-repeat-item-head">
              <span>Booking Essential Card #{idx + 1}</span>
              <button
                type="button"
                className="nht-icon-btn"
                onClick={() => update({ essentials: data.essentials.filter((_, i) => i !== idx) })}
              >
                <Trash2 size={14} />
              </button>
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label>Icon</label>
                <select
                  value={card.icon}
                  onChange={(e) =>
                    update({
                      essentials: data.essentials.map((c, i) =>
                        i === idx ? { ...c, icon: e.target.value as AboutIconKey } : c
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
                <label>Icon Color Tone</label>
                <select
                  value={card.tone}
                  onChange={(e) =>
                    update({
                      essentials: data.essentials.map((c, i) =>
                        i === idx ? { ...c, tone: e.target.value as AboutAccentTone } : c
                      ),
                    })
                  }
                >
                  <option value="emerald">Emerald</option>
                  <option value="alpine">Alpine Blue</option>
                  <option value="amber">Amber</option>
                  <option value="navy">Navy</option>
                </select>
              </div>
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Policy Description</label>
              <RichTextarea
                rows={2}
                value={card.text}
                onChange={(e) =>
                  update({
                    essentials: data.essentials.map((c, i) =>
                      i === idx ? { ...c, text: e.target.value } : c
                    ),
                  })
                }
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ marginBottom: 14 }}
          onClick={() =>
            update({
              essentials: [...data.essentials, { icon: 'shield', tone: 'emerald', text: '' }],
            })
          }
        >
          <Plus size={14} /> Add Policy Card
        </button>

        <div className="cms-form-grid">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Weather Alert Bold Title</label>
            <input
              value={data.weatherTitle}
              onChange={(e) => update({ weatherTitle: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Weather Alert Details</label>
            <RichTextarea
              rows={3}
              value={data.weatherText}
              onChange={(e) => update({ weatherText: e.target.value })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
