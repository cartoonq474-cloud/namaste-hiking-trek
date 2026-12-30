import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA,
  normalizeRegionsHubRangeExplorerData,
  RegionsHubRangeExplorerData,
  serializeRegionsHubRangeExplorerContent,
} from '../../lib/trekkingRegionsPresets';
import type { RegionsHubSectionEditorBaseProps } from './RegionsHubSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ExplorerTab = 'header' | 'zones' | 'axis';

export function RegionsHubRangeExplorerSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RegionsHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ExplorerTab>('zones');
  const [selectedZoneIdx, setSelectedZoneIdx] = useState(0);

  const data = useMemo(
    () => normalizeRegionsHubRangeExplorerData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeZoneIdx = Math.min(selectedZoneIdx, Math.max(0, data.zones.length - 1));
  const activeZone = data.zones[safeZoneIdx];

  function commit(next: RegionsHubRangeExplorerData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeRegionsHubRangeExplorerContent(contentJson, next),
    });
  }

  function update(patch: Partial<RegionsHubRangeExplorerData>) {
    commit({ ...data, ...patch });
  }

  function updateZone(idx: number, patch: Partial<RegionsHubRangeExplorerData['zones'][number]>) {
    update({
      zones: data.zones.map((z, i) => (i === idx ? { ...z, ...patch } : z)),
    });
  }

  function movePin(zoneIdx: number, pinIdx: number, dir: -1 | 1) {
    const zone = data.zones[zoneIdx];
    const target = pinIdx + dir;
    if (!zone || target < 0 || target >= zone.pins.length) return;
    const pins = [...zone.pins];
    const [moved] = pins.splice(pinIdx, 1);
    pins.splice(target, 0, moved);
    updateZone(zoneIdx, { pins });
  }

  const totalPins = data.zones.reduce((sum, z) => sum + z.pins.length, 0);

  return (
    <div className="home-hero-studio rhub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Nepal Trekking Regions Map &amp; Range Explorer</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.regions-map-section</code> &amp; <code>.range-explorer-card</code> on{' '}
            <code>/trekking-regions-nepal</code> — 3 West-to-East Himalayan corridor columns with
            mountain silhouette backdrop and clickable region jump pins.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA,
                zones: DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.zones.map((z) => ({
                  ...z,
                  pins: z.pins.map((p) => ({ ...p })),
                })),
                axisLabels: [...DEFAULT_REGIONS_HUB_RANGE_EXPLORER_DATA.axisLabels] as [
                  string,
                  string,
                  string,
                ],
              })
            }
          >
            <RotateCcw size={13} /> Load Explorer Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="rhub-snow-canvas">
        <div
          role="button"
          tabIndex={0}
          className={`rhub-section-head-preview rhub-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h4>{data.heading}</h4>
          <p>{data.subheading}</p>
        </div>

        <div className="rhub-range-card">
          <div className="rhub-range-visual">
            <svg
              className="rhub-range-silhouette"
              viewBox="0 0 1200 180"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0,180 L0,120 L90,72 L165,105 L260,42 L345,95 L430,55 L520,100 L620,24 L715,88 L810,36 L905,90 L1000,28 L1100,82 L1200,52 L1200,180 Z"
                fill="#FFFFFF"
              />
            </svg>

            <div className="rhub-range-zones-grid">
              {data.zones.map((zone, idx) => (
                <div
                  key={idx}
                  role="button"
                  tabIndex={0}
                  className={`rhub-range-zone-col${activeTab === 'zones' && safeZoneIdx === idx ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedZoneIdx(idx);
                    setActiveTab('zones');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setSelectedZoneIdx(idx);
                      setActiveTab('zones');
                    }
                  }}
                >
                  <div className="rhub-range-zone-title">{zone.title || `Zone ${idx + 1}`}</div>
                  <div className="rhub-range-zone-pins">
                    {zone.pins.map((pin, pIdx) => (
                      <span key={pIdx} className="rhub-range-pin">
                        <span className="rhub-range-pin-dot" />
                        <span>{pin.label || 'Region Pin'}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`rhub-range-axis rhub-zone${activeTab === 'axis' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('axis')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('axis')}
            >
              <span>{data.axisLabels[0]}</span>
              <span>{data.axisLabels[1]}</span>
              <span>{data.axisLabels[2]}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'zones' ? ' active' : ''}`}
          onClick={() => setActiveTab('zones')}
        >
          Geographic Zones ({data.zones.length} · {totalPins} Pins)
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'axis' ? ' active' : ''}`}
          onClick={() => setActiveTab('axis')}
        >
          West-to-East Axis Bar
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'zones' && (
        <div className="about-studio-panel">
          <div className="rhub-pill-selector-row">
            {data.zones.map((z, idx) => (
              <button
                key={idx}
                type="button"
                className={`rhub-selector-pill${safeZoneIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedZoneIdx(idx)}
              >
                {z.title || `Zone ${idx + 1}`} ({z.pins.length})
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next = [...data.zones, { title: 'New Himalayan Zone', pins: [] }];
                update({ zones: next });
                setSelectedZoneIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Zone
            </button>
          </div>

          {activeZone && (
            <div className="nht-repeat-item" style={{ marginTop: 12 }}>
              <div className="nht-repeat-item-head">
                <span>Zone #{safeZoneIdx + 1} Settings</span>
                {data.zones.length > 1 && (
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Delete zone"
                    onClick={() => {
                      update({ zones: data.zones.filter((_, i) => i !== safeZoneIdx) });
                      setSelectedZoneIdx(Math.max(0, safeZoneIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="form-field">
                <label>Zone Title (Uppercase Emerald Label)</label>
                <input
                  value={activeZone.title}
                  onChange={(e) => updateZone(safeZoneIdx, { title: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {activeZone.pins.map((pin, pIdx) => (
                  <div key={pIdx} className="rhub-inline-edit-row">
                    <input
                      value={pin.label}
                      placeholder="Region Label (e.g. Everest (Khumbu))"
                      onChange={(e) =>
                        updateZone(safeZoneIdx, {
                          pins: activeZone.pins.map((p, i) =>
                            i === pIdx ? { ...p, label: e.target.value } : p
                          ),
                        })
                      }
                    />
                    <input
                      value={pin.href}
                      placeholder="#everest"
                      onChange={(e) =>
                        updateZone(safeZoneIdx, {
                          pins: activeZone.pins.map((p, i) =>
                            i === pIdx ? { ...p, href: e.target.value } : p
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={pIdx === 0}
                      onClick={() => movePin(safeZoneIdx, pIdx, -1)}
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={pIdx === activeZone.pins.length - 1}
                      onClick={() => movePin(safeZoneIdx, pIdx, 1)}
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() =>
                        updateZone(safeZoneIdx, {
                          pins: activeZone.pins.filter((_, i) => i !== pIdx),
                        })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 10 }}
                onClick={() =>
                  updateZone(safeZoneIdx, {
                    pins: [...activeZone.pins, { label: 'New Region', href: '#explore-regions' }],
                  })
                }
              >
                <Plus size={13} /> Add Region Pin
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'axis' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {(['West Axis Label', 'Center Axis Label', 'East Axis Label'] as const).map(
              (lbl, idx) => (
                <div key={idx} className="form-field" style={{ marginBottom: 0 }}>
                  <label>{lbl}</label>
                  <input
                    value={data.axisLabels[idx]}
                    onChange={(e) => {
                      const next = [...data.axisLabels] as [string, string, string];
                      next[idx] = e.target.value;
                      update({ axisLabels: next });
                    }}
                  />
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
