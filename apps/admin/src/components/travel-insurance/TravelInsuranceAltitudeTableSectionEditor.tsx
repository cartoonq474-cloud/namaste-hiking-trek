import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA,
  InsuranceAltitudeRow,
  normalizeTravelInsuranceAltitudeData,
  serializeTravelInsuranceAltitudeContent,
  TravelInsuranceAltitudeTableData,
  TravelInsuranceIconKey,
} from '../../lib/travelInsurancePresets';
import {
  renderTravelInsuranceIcon,
  TRAVEL_INSURANCE_ICON_OPTIONS,
  TravelInsuranceSectionEditorBaseProps,
} from './TravelInsuranceSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type TableTab = 'rows' | 'header';

export function TravelInsuranceAltitudeTableSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelInsuranceSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<TableTab>('rows');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTravelInsuranceAltitudeData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelInsuranceAltitudeTableData) {
    onChange({
      heading: next.heading,
      subheading: next.lead || null,
      contentJson: serializeTravelInsuranceAltitudeContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelInsuranceAltitudeTableData>) {
    commit({ ...data, ...patch });
  }

  function updateRow(idx: number, patch: Partial<InsuranceAltitudeRow>) {
    const rows = data.rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    update({ rows });
  }

  function updateColHeader(colIdx: 0 | 1 | 2, val: string) {
    const next: [string, string, string] = [...data.columnHeaders] as [
      string,
      string,
      string,
    ];
    next[colIdx] = val;
    update({ columnHeaders: next });
  }

  function addRow() {
    const rows: InsuranceAltitudeRow[] = [
      ...data.rows,
      {
        category: 'New Altitude Tier',
        routes: 'Example routes and elevations',
        requiredCover: 'Up to 6,000m',
        icon: 'mountain',
      },
    ];
    update({ rows });
    setSelectedIdx(rows.length - 1);
    setActiveTab('rows');
  }

  function removeRow(idx: number) {
    if (data.rows.length <= 1) return;
    const rows = data.rows.filter((_, i) => i !== idx);
    update({ rows });
    setSelectedIdx(Math.max(0, Math.min(selectedIdx, rows.length - 1)));
  }

  function moveRow(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.rows.length) return;
    const rows = [...data.rows];
    const [moved] = rows.splice(idx, 1);
    rows.splice(target, 0, moved);
    update({ rows });
    setSelectedIdx(target);
  }

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.rows.length - 1));
  const activeRow = data.rows[safeIdx];

  return (
    <div className="home-hero-studio ins-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Altitude Cover Reference Table (#{data.anchorId})</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#altitude-guide</code> on <code>/travel-insurance</code> — 3-column tier table mapping trek categories &amp; example routes to emerald shield-verified altitude cover requirements. Click any row to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TRAVEL_INSURANCE_ALTITUDE_DATA })}
          >
            <RotateCcw size={13} /> Reset Table Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Table Block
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

        <div className="ins-studio-table-wrap">
          <table className="ins-studio-table">
            <thead>
              <tr>
                <th>{data.columnHeaders[0]}</th>
                <th>{data.columnHeaders[1]}</th>
                <th>{data.columnHeaders[2]}</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, idx) => (
                <tr
                  key={`${row.category}-${idx}`}
                  className={activeTab === 'rows' && safeIdx === idx ? 'is-selected' : ''}
                  onClick={() => {
                    setActiveTab('rows');
                    setSelectedIdx(idx);
                  }}
                >
                  <td>
                    <div className="ins-studio-tier-cell">
                      <span className="ins-studio-tier-icon">
                        {renderTravelInsuranceIcon(row.icon, 15)}
                      </span>
                      <strong>{row.category}</strong>
                    </div>
                  </td>
                  <td>{row.routes}</td>
                  <td>
                    <span className="ins-studio-altitude-badge">
                      <ShieldCheck size={14} />
                      <span>{row.requiredCover}</span>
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
          className={`about-studio-tab${activeTab === 'rows' ? ' active' : ''}`}
          onClick={() => setActiveTab('rows')}
        >
          Altitude Tiers ({data.rows.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Heading &amp; Column Headers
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
          <div className="form-field">
            <label>Lead Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.lead}
              onChange={(e) => update({ lead: e.target.value })}
            />
          </div>
          <div className="cms-form-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Column 1 Header</label>
              <input
                value={data.columnHeaders[0]}
                onChange={(e) => updateColHeader(0, e.target.value)}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Column 2 Header</label>
              <input
                value={data.columnHeaders[1]}
                onChange={(e) => updateColHeader(1, e.target.value)}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Column 3 Header</label>
              <input
                value={data.columnHeaders[2]}
                onChange={(e) => updateColHeader(2, e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rows' && (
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
                  Tier Rows ({data.rows.length})
                </strong>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={addRow}
                >
                  <Plus size={13} /> Add Tier
                </button>
              </div>
              <div className="eq-studio-items-rail">
                {data.rows.map((row, idx) => (
                  <button
                    key={`${row.category}-${idx}`}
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
                        {row.category || 'Untitled tier'}
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#059669', fontWeight: 600 }}>
                        {row.requiredCover}
                      </div>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {activeRow && (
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
                    Editing Tier #{safeIdx + 1}
                  </strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeIdx === 0}
                      onClick={() => moveRow(safeIdx, -1)}
                      title="Move up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={safeIdx === data.rows.length - 1}
                      onClick={() => moveRow(safeIdx, 1)}
                      title="Move down"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.rows.length <= 1}
                      onClick={() => removeRow(safeIdx)}
                      title="Remove tier"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="cms-form-grid">
                  <div className="form-field">
                    <label>Trek Category</label>
                    <input
                      value={activeRow.category}
                      onChange={(e) =>
                        updateRow(safeIdx, { category: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Category Icon</label>
                    <select
                      value={activeRow.icon}
                      onChange={(e) =>
                        updateRow(safeIdx, {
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
                  <label>Example Routes</label>
                  <input
                    value={activeRow.routes}
                    onChange={(e) =>
                      updateRow(safeIdx, { routes: e.target.value })
                    }
                  />
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Required Altitude Cover Badge</label>
                  <input
                    value={activeRow.requiredCover}
                    onChange={(e) =>
                      updateRow(safeIdx, { requiredCover: e.target.value })
                    }
                    placeholder="Up to 6,000m"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
