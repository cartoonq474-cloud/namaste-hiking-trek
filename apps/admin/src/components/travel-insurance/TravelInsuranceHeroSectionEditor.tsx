import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckSquare,
  ImagePlus,
  MessageSquare,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TRAVEL_INSURANCE_HERO_DATA,
  InsuranceHeroSpecItem,
  normalizeTravelInsuranceHeroData,
  resolveTravelInsurancePreviewUrl,
  serializeTravelInsuranceHeroContent,
  TravelInsuranceHeroData,
  TravelInsuranceIconKey,
} from '../../lib/travelInsurancePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  renderTravelInsuranceIcon,
  TRAVEL_INSURANCE_ICON_OPTIONS,
  TravelInsuranceSectionEditorBaseProps,
} from './TravelInsuranceSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'actions' | 'specs' | 'alert' | 'backdrop';

export function TravelInsuranceHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelInsuranceSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [selectedSpecIdx, setSelectedSpecIdx] = useState(0);
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeTravelInsuranceHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelInsuranceHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description,
      contentJson: serializeTravelInsuranceHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelInsuranceHeroData>) {
    commit({ ...data, ...patch });
  }

  function updateSpec(idx: number, patch: Partial<InsuranceHeroSpecItem>) {
    const specs = data.specs.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    update({ specs });
  }

  function addSpec() {
    const next: InsuranceHeroSpecItem = {
      label: 'New Policy Requirement',
      value: 'Confirmed',
      icon: 'shield_check',
    };
    const specs = [...data.specs, next];
    update({ specs });
    setSelectedSpecIdx(specs.length - 1);
    setActiveTab('specs');
  }

  function removeSpec(idx: number) {
    if (data.specs.length <= 1) return;
    const specs = data.specs.filter((_, i) => i !== idx);
    update({ specs });
    setSelectedSpecIdx(Math.max(0, Math.min(selectedSpecIdx, specs.length - 1)));
  }

  function moveSpec(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.specs.length) return;
    const specs = [...data.specs];
    const [moved] = specs.splice(idx, 1);
    specs.splice(target, 0, moved);
    update({ specs });
    setSelectedSpecIdx(target);
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowPicker(false);
  }

  const bgUrl = resolveTravelInsurancePreviewUrl(data.backgroundImageUrl);
  const safeSpecIdx = Math.min(selectedSpecIdx, Math.max(0, data.specs.length - 1));
  const activeSpec = data.specs[safeSpecIdx];

  return (
    <div className="home-hero-studio ins-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Full-Screen Split Hero &amp; Policy Standard Card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.ins-hero-fullscreen</code> on <code>/travel-insurance</code> — dark Himalayan backdrop, 2-column split layout with left headline/CTAs and right crisp white Mandatory Insurance Standard card (4 specs + altitude cap alert). Click any zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TRAVEL_INSURANCE_HERO_DATA })}
          >
            <RotateCcw size={13} /> Reset Hero Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className="ins-studio-hero-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(105deg, rgba(8, 20, 38, 0.90) 0%, rgba(12, 31, 56, 0.74) 52%, rgba(8, 20, 38, 0.86) 100%), linear-gradient(180deg, rgba(7, 19, 36, 0.55) 0%, rgba(7, 19, 36, 0.15) 45%, rgba(7, 19, 36, 0.82) 100%), url("${bgUrl}")`
            : 'linear-gradient(105deg, #071526 0%, #0c2b4e 100%)',
        }}
      >
        <div className="ins-studio-hero-grid">
          {/* Left Column */}
          <div>
            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('copy')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
            >
              <h3 className="ins-studio-hero-title">{data.title}</h3>
              <p className="ins-studio-hero-desc">{data.description}</p>
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`ins-studio-hero-actions about-studio-zone about-studio-zone--dark${activeTab === 'actions' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('actions')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('actions')}
            >
              <span className="ins-studio-btn-primary">
                <CheckSquare size={15} />
                <span>{data.primaryCtaLabel || 'Check Policy Requirements'}</span>
              </span>
              {data.secondaryCtaLabel.trim() && (
                <span className="ins-studio-btn-glass">
                  <MessageSquare size={15} />
                  <span>{data.secondaryCtaLabel}</span>
                </span>
              )}
            </div>
          </div>

          {/* Right Column: At-a-Glance Policy Standard Card */}
          <div className="ins-studio-hero-card">
            <h4
              className="ins-studio-hero-card-title"
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveTab('specs')}
            >
              <ShieldCheck size={18} />
              <span>{data.cardTitle}</span>
            </h4>

            <div className="ins-studio-hero-specs">
              {data.specs.map((spec, idx) => (
                <div
                  key={`${spec.label}-${idx}`}
                  role="button"
                  tabIndex={0}
                  className={`ins-studio-spec-item${spec.fullSpan ? ' full-span' : ''}${activeTab === 'specs' && safeSpecIdx === idx ? ' is-selected' : ''}`}
                  onClick={() => {
                    setActiveTab('specs');
                    setSelectedSpecIdx(idx);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setActiveTab('specs');
                      setSelectedSpecIdx(idx);
                    }
                  }}
                >
                  <div className="ins-studio-spec-label">
                    {renderTravelInsuranceIcon(spec.icon, 13)}
                    <span>{spec.label}</span>
                  </div>
                  <div className="ins-studio-spec-value">{spec.value}</div>
                </div>
              ))}
            </div>

            {(data.alertStrong.trim() || data.alertBody.trim()) && (
              <div
                role="button"
                tabIndex={0}
                className="ins-studio-hero-alert"
                style={
                  activeTab === 'alert'
                    ? { boxShadow: '0 0 0 2px rgba(220, 38, 38, 0.3)' }
                    : undefined
                }
                onClick={() => setActiveTab('alert')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('alert')}
              >
                <AlertTriangle
                  size={16}
                  style={{ color: '#dc2626', flexShrink: 0, marginTop: 2 }}
                />
                <div>
                  {data.alertStrong.trim() && (
                    <strong>{data.alertStrong} </strong>
                  )}
                  {data.alertBody}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Summary'],
            ['actions', 'Action Buttons (2)'],
            ['specs', `Standard Card & Specs (${data.specs.length})`],
            ['alert', 'Altitude Cap Warning'],
            ['backdrop', 'Hero Backdrop'],
          ] as Array<[HeroTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`about-studio-tab${activeTab === key ? ' active' : ''}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Hero H1 Headline</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Nepal Trekking Travel & Helicopter Insurance"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Description Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald Button Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Check Policy Requirements"
              />
            </div>
            <div className="form-field">
              <label>Primary Button Anchor / URL</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="#coverage"
              />
            </div>
            <div className="form-field">
              <label>Secondary Frosted-Glass Button Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="Verify My Policy With Our Team"
              />
            </div>
            <div className="form-field">
              <label>Secondary Button Behavior</label>
              <select
                value={data.secondaryCtaAction}
                onChange={(e) =>
                  update({
                    secondaryCtaAction: e.target.value === 'link' ? 'link' : 'inquiry',
                  })
                }
              >
                <option value="inquiry">Open Inquiry Modal (.open-inquiry-btn)</option>
                <option value="link">Navigate to Custom URL</option>
              </select>
            </div>
          </div>
          {data.secondaryCtaAction === 'link' && (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Button URL</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="/contact"
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'specs' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Right Card Title</label>
            <input
              value={data.cardTitle}
              onChange={(e) => update({ cardTitle: e.target.value })}
              placeholder="Mandatory Trekking Insurance Standard"
            />
          </div>

          <div className="eq-studio-items-editor-split">
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <strong style={{ fontSize: '0.82rem', color: '#334155' }}>
                  Spec Tiles ({data.specs.length})
                </strong>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={addSpec}
                >
                  <Plus size={13} /> Add Spec
                </button>
              </div>
              <div className="eq-studio-items-rail">
                {data.specs.map((spec, idx) => (
                  <button
                    key={`${spec.label}-${idx}`}
                    type="button"
                    className={`eq-studio-rail-btn${safeSpecIdx === idx ? ' active' : ''}`}
                    onClick={() => setSelectedSpecIdx(idx)}
                  >
                    <span className="eq-studio-rail-num">{idx + 1}</span>
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#0f172a',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {spec.label || 'Untitled spec'}
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#64748b' }}>
                        {spec.value}
                      </div>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {activeSpec && (
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <strong style={{ fontSize: '0.86rem', color: '#0f172a' }}>
                    Editing Spec #{safeSpecIdx + 1}
                  </strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeSpecIdx === 0}
                      onClick={() => moveSpec(safeSpecIdx, -1)}
                      title="Move up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeSpecIdx === data.specs.length - 1}
                      onClick={() => moveSpec(safeSpecIdx, 1)}
                      title="Move down"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.specs.length <= 1}
                      onClick={() => removeSpec(safeSpecIdx)}
                      title="Remove spec"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Spec Label</label>
                    <input
                      value={activeSpec.label}
                      onChange={(e) =>
                        updateSpec(safeSpecIdx, { label: e.target.value })
                      }
                      placeholder="Minimum Altitude Cover"
                    />
                  </div>
                  <div className="form-field">
                    <label>Spec Value</label>
                    <input
                      value={activeSpec.value}
                      onChange={(e) =>
                        updateSpec(safeSpecIdx, { value: e.target.value })
                      }
                      placeholder="Up to 6,000m"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Icon</label>
                    <select
                      value={activeSpec.icon}
                      onChange={(e) =>
                        updateSpec(safeSpecIdx, {
                          icon: e.target.value as TravelInsuranceIconKey,
                        })
                      }
                    >
                      {TRAVEL_INSURANCE_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Grid Width</label>
                    <select
                      value={activeSpec.fullSpan ? 'full' : 'half'}
                      onChange={(e) =>
                        updateSpec(safeSpecIdx, {
                          fullSpan: e.target.value === 'full',
                        })
                      }
                    >
                      <option value="half">Half Width (2-column grid)</option>
                      <option value="full">Full Width (spans 2 columns)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'alert' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Bold Alert Prefix</label>
            <input
              value={data.alertStrong}
              onChange={(e) => update({ alertStrong: e.target.value })}
              placeholder="Watch for altitude caps:"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Warning Body Text</label>
            <RichTextarea
              rows={3}
              value={data.alertBody}
              onChange={(e) => update({ alertBody: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Himalayan Backdrop Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && (
                <img
                  src={bgUrl}
                  alt="Hero backdrop preview"
                  className="nht-img-preview"
                />
              )}
              <input
                style={{ flex: 1 }}
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/himalayan-bg.jpg"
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

      {showPicker && (
        <MediaPickerModal
          onClose={() => setShowPicker(false)}
          onSelect={handleMediaPick}
        />
      )}
    </div>
  );
}
