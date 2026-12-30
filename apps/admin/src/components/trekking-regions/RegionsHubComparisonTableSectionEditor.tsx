import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA,
  normalizeRegionsHubComparisonTableData,
  RegionAccessType,
  RegionCrowdLevel,
  RegionDifficultyLevel,
  RegionHubIconKey,
  RegionsHubComparisonTableData,
  serializeRegionsHubComparisonTableContent,
} from '../../lib/trekkingRegionsPresets';
import {
  AccessTypeIcon,
  CrowdLevelIcon,
  DifficultyBarsSvg,
  REGION_HUB_ICON_OPTIONS,
  RegionsHubIcon,
  RegionsHubSectionEditorBaseProps,
} from './RegionsHubSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type CompTab = 'header' | 'rows';

export function RegionsHubComparisonTableSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RegionsHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<CompTab>('rows');
  const [selectedRowIdx, setSelectedRowIdx] = useState(0);

  const data = useMemo(
    () => normalizeRegionsHubComparisonTableData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeRowIdx = Math.min(selectedRowIdx, Math.max(0, data.rows.length - 1));
  const activeRow = data.rows[safeRowIdx];

  function commit(next: RegionsHubComparisonTableData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeRegionsHubComparisonTableContent(contentJson, next),
    });
  }

  function update(patch: Partial<RegionsHubComparisonTableData>) {
    commit({ ...data, ...patch });
  }

  function updateRow(
    idx: number,
    patch: Partial<RegionsHubComparisonTableData['rows'][number]>
  ) {
    update({
      rows: data.rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  function moveRow(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.rows.length) return;
    const copy = [...data.rows];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ rows: copy });
    setSelectedRowIdx(target);
  }

  return (
    <div className="home-hero-studio rhub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Compare Nepal&apos;s Trekking Regions Table</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.region-comp-table</code> on <code>/trekking-regions-nepal</code> —
            deep-navy 6-column comparison matrix with region icons, 3-bar SVG difficulty meters,
            flight/road access icons, and color-coded crowd pills. Click any row to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA,
                columns: [...DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.columns] as [
                  string,
                  string,
                  string,
                  string,
                  string,
                  string,
                ],
                rows: DEFAULT_REGIONS_HUB_COMPARISON_TABLE_DATA.rows.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load 10 Default Regions
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Table
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Table */}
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

        <div className="rhub-comp-table-wrap">
          <table className="rhub-comp-table">
            <thead>
              <tr>
                {data.columns.map((col, idx) => (
                  <th key={idx}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, idx) => (
                <tr
                  key={idx}
                  className={activeTab === 'rows' && safeRowIdx === idx ? 'is-selected' : ''}
                  onClick={() => {
                    setSelectedRowIdx(idx);
                    setActiveTab('rows');
                  }}
                >
                  <td>
                    <span className="rhub-table-cell-flex">
                      <span className="rhub-table-region-icon">
                        <RegionsHubIcon icon={row.regionIcon} size={15} />
                      </span>
                      <strong>{row.regionName || 'Region'}</strong>
                    </span>
                  </td>
                  <td>{row.famousTreks}</td>
                  <td>
                    <span className="rhub-table-cell-flex">
                      <DifficultyBarsSvg level={row.difficultyLevel} />
                      <span>{row.difficultyLabel}</span>
                    </span>
                  </td>
                  <td>{row.bestFor}</td>
                  <td>
                    <span className="rhub-table-cell-flex">
                      <span className="rhub-table-access-icon">
                        <AccessTypeIcon type={row.accessIcon} />
                      </span>
                      <span>{row.accessLabel}</span>
                    </span>
                  </td>
                  <td>
                    <span className={`rhub-crowd-badge rhub-crowd-badge--${row.crowdLevel}`}>
                      <CrowdLevelIcon level={row.crowdLevel} />
                      <span>{row.crowdLabel}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Header &amp; Column Labels
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'rows' ? ' active' : ''}`}
          onClick={() => setActiveTab('rows')}
        >
          Region Rows ({data.rows.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Section Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
          <div className="cms-form-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {data.columns.map((col, idx) => (
              <div key={idx} className="form-field" style={{ marginBottom: 0 }}>
                <label>Column #{idx + 1}</label>
                <input
                  value={col}
                  onChange={(e) => {
                    const cols = [...data.columns] as [
                      string,
                      string,
                      string,
                      string,
                      string,
                      string,
                    ];
                    cols[idx] = e.target.value;
                    update({ columns: cols });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'rows' && (
        <div className="about-studio-panel">
          {activeRow && (
            <div className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>
                  Editing Row #{safeRowIdx + 1}: <strong>{activeRow.regionName}</strong>
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeRowIdx === 0}
                    onClick={() => moveRow(safeRowIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeRowIdx === data.rows.length - 1}
                    onClick={() => moveRow(safeRowIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => {
                      update({ rows: data.rows.filter((_, i) => i !== safeRowIdx) });
                      setSelectedRowIdx(Math.max(0, safeRowIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Region Name</label>
                  <input
                    value={activeRow.regionName}
                    onChange={(e) => updateRow(safeRowIdx, { regionName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Region Icon</label>
                  <select
                    value={activeRow.regionIcon}
                    onChange={(e) =>
                      updateRow(safeRowIdx, { regionIcon: e.target.value as RegionHubIconKey })
                    }
                  >
                    {REGION_HUB_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Famous Treks</label>
                  <input
                    value={activeRow.famousTreks}
                    onChange={(e) => updateRow(safeRowIdx, { famousTreks: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Best For</label>
                  <input
                    value={activeRow.bestFor}
                    onChange={(e) => updateRow(safeRowIdx, { bestFor: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Difficulty Label</label>
                  <input
                    value={activeRow.difficultyLabel}
                    onChange={(e) => updateRow(safeRowIdx, { difficultyLabel: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Difficulty Bar Meter</label>
                  <select
                    value={activeRow.difficultyLevel}
                    onChange={(e) =>
                      updateRow(safeRowIdx, {
                        difficultyLevel: e.target.value as RegionDifficultyLevel,
                      })
                    }
                  >
                    <option value="easy_challenging">Easy – Challenging (Green/Amber/Light Red)</option>
                    <option value="moderate">Moderate (2 Amber Bars)</option>
                    <option value="moderate_challenging">Moderate – Challenging (2 Amber + 1 Soft Red)</option>
                    <option value="challenging">Challenging (3 Red Bars)</option>
                    <option value="technical">Challenging / Technical (3 Deep Red Bars)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Access Method</label>
                  <input
                    value={activeRow.accessLabel}
                    onChange={(e) => updateRow(safeRowIdx, { accessLabel: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Access Icon</label>
                  <select
                    value={activeRow.accessIcon}
                    onChange={(e) =>
                      updateRow(safeRowIdx, { accessIcon: e.target.value as RegionAccessType })
                    }
                  >
                    <option value="flight">Mountain Flight (Plane)</option>
                    <option value="road">Overland Road / Jeep (Car)</option>
                  </select>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Crowd Badge Label</label>
                  <input
                    value={activeRow.crowdLabel}
                    onChange={(e) => updateRow(safeRowIdx, { crowdLabel: e.target.value })}
                    placeholder="High / Moderate / Low / Very Low"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Crowd Badge Tone</label>
                  <select
                    value={activeRow.crowdLevel}
                    onChange={(e) =>
                      updateRow(safeRowIdx, { crowdLevel: e.target.value as RegionCrowdLevel })
                    }
                  >
                    <option value="high">High Crowds (Coral / Red Pill)</option>
                    <option value="moderate">Moderate Crowds (Amber Pill)</option>
                    <option value="low">Low / Very Low Crowds (Emerald Pill)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              const next = [
                ...data.rows,
                {
                  regionName: 'New Region',
                  regionIcon: 'mountain' as RegionHubIconKey,
                  famousTreks: 'Classic Route',
                  difficultyLabel: 'Moderate',
                  difficultyLevel: 'moderate' as RegionDifficultyLevel,
                  bestFor: 'Scenic Himalayan trails',
                  accessLabel: 'Overland Road Drive',
                  accessIcon: 'road' as RegionAccessType,
                  crowdLabel: 'Low',
                  crowdLevel: 'low' as RegionCrowdLevel,
                },
              ];
              update({ rows: next });
              setSelectedRowIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add Comparison Row
          </button>
        </div>
      )}
    </div>
  );
}
