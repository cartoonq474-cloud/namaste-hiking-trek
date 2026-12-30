import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_WHY_US_HERO_DATA,
  normalizeWhyUsHeroData,
  resolveWhyUsPreviewUrl,
  serializeWhyUsHeroContent,
  WhyUsHeroData,
  WhyUsIconKey,
} from '../../lib/whyUsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { WHY_US_ICON_OPTIONS, WhyUsIcon, WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'metrics';

export function WhyUsHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeWhyUsHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsHeroData) {
    onChange({
      heading: `${next.titleLead} ${next.titleAccent}`.trim(),
      subheading: next.leadText,
      contentJson: serializeWhyUsHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsHeroData>) {
    commit({ ...data, ...patch });
  }

  function moveMetric(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.metrics.length) return;
    const copy = [...data.metrics];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ metrics: copy });
    setSelectedIdx(target);
  }

  const bgPreview = resolveWhyUsPreviewUrl(data.backgroundImage);

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Why Us Hero &amp; 5-Metric Proof Bar</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section.why-hero</code> on <code>/why-us</code> — deep Himalayan navy gradient overlay, two-tone display H1 with emerald accent line, lead summary, and 5 frosted proof metric cards. Click any zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_HERO_DATA,
                metrics: DEFAULT_WHY_US_HERO_DATA.metrics.map((m) => ({ ...m })),
              })
            }
          >
            <RotateCcw size={13} /> Load Why Us Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className="whyus-hero-canvas"
        style={{
          backgroundImage: bgPreview
            ? `linear-gradient(rgba(7, 29, 54, 0.88), rgba(12, 43, 78, 0.94)), url('${bgPreview}')`
            : 'linear-gradient(rgba(7, 29, 54, 0.92), rgba(12, 43, 78, 0.96))',
        }}
      >
        <div
          role="button"
          tabIndex={0}
          className={`whyus-hero-head whyus-studio-zone whyus-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('copy')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
        >
          <h3 className="whyus-hero-title">
            {data.titleLead}
            <br />
            <span className="whyus-hero-accent">{data.titleAccent}</span>
          </h3>
          <p className="whyus-hero-lead">{data.leadText}</p>
        </div>

        <div className="whyus-metrics-grid">
          {data.metrics.map((m, idx) => (
            <button
              key={idx}
              type="button"
              className={`whyus-metric-card${activeTab === 'metrics' && selectedIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('metrics');
              }}
            >
              <span
                className={`whyus-metric-icon${m.highlight ? ' whyus-metric-icon--highlight' : ''}`}
              >
                <WhyUsIcon name={m.icon} size={16} />
              </span>
              <span className={`whyus-metric-val${m.highlight ? ' whyus-metric-val--highlight' : ''}`}>
                {m.value || 'Metric'}
              </span>
              <span className="whyus-metric-label">{m.label || 'Label'}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'copy' ? ' active' : ''}`}
          onClick={() => setActiveTab('copy')}
        >
          Headline, Lead &amp; Backdrop
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'metrics' ? ' active' : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          5 Hero Proof Metrics ({data.metrics.length})
        </button>
      </div>

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>H1 Primary Line (White)</label>
              <input
                value={data.titleLead}
                onChange={(e) => update({ titleLead: e.target.value })}
                placeholder="Why Namaste Hiking Trek?"
              />
            </div>
            <div className="form-field">
              <label>H1 Accent Line (Emerald)</label>
              <input
                value={data.titleAccent}
                onChange={(e) => update({ titleAccent: e.target.value })}
                placeholder="Direct Local Expertise in the Himalayas"
              />
            </div>
          </div>
          <div className="form-field">
            <label>Hero Lead Description</label>
            <RichTextarea
              rows={3}
              value={data.leadText}
              onChange={(e) => update({ leadText: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Background Photo</label>
            <div className="nht-img-field-row">
              {bgPreview && <img src={bgPreview} alt="Hero backdrop" className="nht-img-preview" />}
              <input
                value={data.backgroundImage}
                onChange={(e) => update({ backgroundImage: e.target.value })}
                placeholder="images/hero-himalayas.jpg"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPicker(true)}
              >
                <ImagePlus size={14} /> Media Library
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'metrics' && (
        <div className="about-studio-panel">
          <div className="about-studio-repeat-grid">
            {data.metrics.map((m, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${selectedIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <div className="nht-repeat-item-head">
                  <span>Metric #{idx + 1}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveMetric(idx, -1);
                      }}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.metrics.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveMetric(idx, 1);
                      }}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        update({ metrics: data.metrics.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Value</label>
                    <input
                      value={m.value}
                      placeholder="e.g. 2024 & 2025"
                      onChange={(e) =>
                        update({
                          metrics: data.metrics.map((x, i) =>
                            i === idx ? { ...x, value: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Icon</label>
                    <select
                      value={m.icon}
                      onChange={(e) =>
                        update({
                          metrics: data.metrics.map((x, i) =>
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
                  </div>
                </div>
                <div className="form-field">
                  <label>Label</label>
                  <input
                    value={m.label}
                    placeholder="e.g. TripAdvisor Best of Best"
                    onChange={(e) =>
                      update({
                        metrics: data.metrics.map((x, i) =>
                          i === idx ? { ...x, label: e.target.value } : x
                        ),
                      })
                    }
                  />
                </div>
                <label className="about-studio-check">
                  <input
                    type="checkbox"
                    checked={m.highlight}
                    onChange={(e) =>
                      update({
                        metrics: data.metrics.map((x, i) =>
                          i === idx ? { ...x, highlight: e.target.checked } : x
                        ),
                      })
                    }
                  />
                  <span>Highlight value &amp; icon in emerald</span>
                </label>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              const next = [
                ...data.metrics,
                { icon: 'shield_check' as WhyUsIconKey, value: '5.0 ★', label: 'Verified Rating', highlight: true },
              ];
              update({ metrics: next });
              setSelectedIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Metric Card
          </button>
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          title="Select Hero Background Image"
          onSelect={(item: PickableMedia) => {
            update({ backgroundImage: item.secureUrl });
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
