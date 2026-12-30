import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Globe,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA,
  InsuranceProviderItem,
  normalizeTravelInsuranceProvidersData,
  serializeTravelInsuranceProvidersContent,
  TravelInsuranceIconKey,
  TravelInsuranceProvidersData,
} from '../../lib/travelInsurancePresets';
import {
  renderTravelInsuranceIcon,
  TRAVEL_INSURANCE_ICON_OPTIONS,
  TravelInsuranceSectionEditorBaseProps,
} from './TravelInsuranceSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ProvidersTab = 'providers' | 'header';

export function TravelInsuranceProvidersSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelInsuranceSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ProvidersTab>('providers');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTravelInsuranceProvidersData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelInsuranceProvidersData) {
    onChange({
      heading: next.heading,
      subheading: next.lead || null,
      contentJson: serializeTravelInsuranceProvidersContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelInsuranceProvidersData>) {
    commit({ ...data, ...patch });
  }

  function updateProvider(idx: number, patch: Partial<InsuranceProviderItem>) {
    const providers = data.providers.map((p, i) =>
      i === idx ? { ...p, ...patch } : p
    );
    update({ providers });
  }

  function addProvider() {
    const providers: InsuranceProviderItem[] = [
      ...data.providers,
      {
        name: 'New Adventure Insurer',
        description:
          'Describe altitude limits, evacuation policy tier, and underwriting notes.',
        availabilityLabel: 'Availability',
        availabilityValue: 'Worldwide',
        icon: 'shield_check',
      },
    ];
    update({ providers });
    setSelectedIdx(providers.length - 1);
    setActiveTab('providers');
  }

  function removeProvider(idx: number) {
    if (data.providers.length <= 1) return;
    const providers = data.providers.filter((_, i) => i !== idx);
    update({ providers });
    setSelectedIdx(Math.max(0, Math.min(selectedIdx, providers.length - 1)));
  }

  function moveProvider(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.providers.length) return;
    const providers = [...data.providers];
    const [moved] = providers.splice(idx, 1);
    providers.splice(target, 0, moved);
    update({ providers });
    setSelectedIdx(target);
  }

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.providers.length - 1));
  const activeProvider = data.providers[safeIdx];

  return (
    <div className="home-hero-studio ins-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Recommended High-Altitude Insurers (#{data.anchorId})</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#providers</code> on <code>/travel-insurance</code> — 2×2 grid of vetted adventure insurance provider cards with emerald icon badge, plan notes, and regional availability footer. Click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TRAVEL_INSURANCE_PROVIDERS_DATA })}
          >
            <RotateCcw size={13} /> Reset Insurers Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Grid Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="ins-studio-canvas-surface">
        <div
          className="ins-studio-section-head"
          style={{ cursor: 'pointer' }}
          onClick={() => setActiveTab('header')}
        >
          <h3 className="ins-studio-section-title">{data.heading}</h3>
          {data.lead && <p className="ins-studio-section-lead">{data.lead}</p>}
        </div>

        <div className="ins-studio-providers-grid">
          {data.providers.map((prov, idx) => (
            <div
              key={`${prov.name}-${idx}`}
              role="button"
              tabIndex={0}
              className={`ins-studio-provider-card${activeTab === 'providers' && safeIdx === idx ? ' is-selected' : ''}`}
              onClick={() => {
                setActiveTab('providers');
                setSelectedIdx(idx);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setActiveTab('providers');
                  setSelectedIdx(idx);
                }
              }}
            >
              <div className="ins-studio-provider-header">
                <span className="ins-studio-provider-icon">
                  {renderTravelInsuranceIcon(prov.icon, 17)}
                </span>
                <h4 className="ins-studio-provider-name">{prov.name}</h4>
              </div>
              <p className="ins-studio-provider-desc">{prov.description}</p>
              <div className="ins-studio-provider-meta">
                <span className="ins-studio-provider-meta-label">
                  <Globe size={13} />
                  <span>{prov.availabilityLabel || 'Availability'}</span>
                </span>
                <span>{prov.availabilityValue}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'providers' ? ' active' : ''}`}
          onClick={() => setActiveTab('providers')}
        >
          Insurance Providers ({data.providers.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Heading &amp; Anchor
        </button>
      </div>

      {activeTab === 'header' && (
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
              <label>HTML Anchor ID</label>
              <input
                value={data.anchorId}
                onChange={(e) =>
                  update({ anchorId: e.target.value.replace(/^#/, '') })
                }
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Lead Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.lead}
              onChange={(e) => update({ lead: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'providers' && (
        <div className="about-studio-panel">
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
                  Insurers ({data.providers.length})
                </strong>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={addProvider}
                >
                  <Plus size={13} /> Add Insurer
                </button>
              </div>
              <div className="eq-studio-items-rail">
                {data.providers.map((prov, idx) => (
                  <button
                    key={`${prov.name}-${idx}`}
                    type="button"
                    className={`eq-studio-rail-btn${safeIdx === idx ? ' active' : ''}`}
                    onClick={() => setSelectedIdx(idx)}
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
                        {prov.name || 'Untitled insurer'}
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#64748b' }}>
                        {prov.availabilityValue}
                      </div>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {activeProvider && (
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
                    Editing Insurer #{safeIdx + 1}
                  </strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeIdx === 0}
                      onClick={() => moveProvider(safeIdx, -1)}
                      title="Move up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeIdx === data.providers.length - 1}
                      onClick={() => moveProvider(safeIdx, 1)}
                      title="Move down"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.providers.length <= 1}
                      onClick={() => removeProvider(safeIdx)}
                      title="Remove insurer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Provider Name</label>
                    <input
                      value={activeProvider.name}
                      onChange={(e) =>
                        updateProvider(safeIdx, { name: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Header Icon</label>
                    <select
                      value={activeProvider.icon}
                      onChange={(e) =>
                        updateProvider(safeIdx, {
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
                </div>

                <div className="form-field">
                  <label>Policy &amp; Altitude Notes</label>
                  <RichTextarea
                    rows={3}
                    value={activeProvider.description}
                    onChange={(e) =>
                      updateProvider(safeIdx, { description: e.target.value })
                    }
                  />
                </div>

                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Footer Meta Label</label>
                    <input
                      value={activeProvider.availabilityLabel}
                      onChange={(e) =>
                        updateProvider(safeIdx, {
                          availabilityLabel: e.target.value,
                        })
                      }
                      placeholder="Availability"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Covered Regions / Nationalities</label>
                    <input
                      value={activeProvider.availabilityValue}
                      onChange={(e) =>
                        updateProvider(safeIdx, {
                          availabilityValue: e.target.value,
                        })
                      }
                      placeholder="Worldwide"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
