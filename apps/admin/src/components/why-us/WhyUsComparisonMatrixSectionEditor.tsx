import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Globe,
  List,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ComparisonStatus,
  DEFAULT_WHY_US_COMPARISON_DATA,
  normalizeWhyUsComparisonData,
  serializeWhyUsComparisonContent,
  WhyUsComparisonData,
  WhyUsIconKey,
} from '../../lib/whyUsPresets';
import { WHY_US_ICON_OPTIONS, WhyUsIcon, WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';

type CompTab = 'header' | 'rows';

function StatusDot({ status }: { status: ComparisonStatus }) {
  if (status === 'yes') {
    return (
      <span className="whyus-comp-status whyus-comp-status--yes">
        <Check size={11} strokeWidth={3} />
      </span>
    );
  }
  if (status === 'warn') {
    return (
      <span className="whyus-comp-status whyus-comp-status--warn">
        <AlertTriangle size={10} strokeWidth={2.5} />
      </span>
    );
  }
  return (
    <span className="whyus-comp-status whyus-comp-status--no">
      <X size={11} strokeWidth={2.5} />
    </span>
  );
}

export function WhyUsComparisonMatrixSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<CompTab>('rows');
  const [selectedRowIdx, setSelectedRowIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeWhyUsComparisonData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsComparisonData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeWhyUsComparisonContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsComparisonData>) {
    commit({ ...data, ...patch });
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

  const activeRow = data.rows[selectedRowIdx] || data.rows[0];

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Head-to-Head Comparison Matrix (#comparison)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#comparison</code> (<code>.comp-table</code>) on <code>/why-us</code> — 4-column comparison table with alpine factor icons, status indicators, and emerald-highlighted Namaste Hiking Trek column. Click any row to edit it directly.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_COMPARISON_DATA,
                columns: [...DEFAULT_WHY_US_COMPARISON_DATA.columns] as [string, string, string, string],
                rows: DEFAULT_WHY_US_COMPARISON_DATA.rows.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load 10 Comparison Rows
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Table Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head whyus-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="whyus-comp-wrap">
          <table className="whyus-comp-table">
            <thead>
              <tr>
                <th style={{ width: '21%' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <List size={14} /> {data.columns[0]}
                  </span>
                </th>
                <th style={{ width: '26%' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Globe size={14} /> {data.columns[1]}
                  </span>
                </th>
                <th style={{ width: '25%' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle size={14} /> {data.columns[2]}
                  </span>
                </th>
                <th className="is-brand-head" style={{ width: '28%' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={15} color="#10B981" /> {data.columns[3]}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, idx) => (
                <tr
                  key={idx}
                  className={activeTab === 'rows' && selectedRowIdx === idx ? 'is-selected' : ''}
                  onClick={() => {
                    setSelectedRowIdx(idx);
                    setActiveTab('rows');
                  }}
                >
                  <td>
                    <div className="whyus-comp-factor">
                      <span className="whyus-comp-factor-icon">
                        <WhyUsIcon name={row.icon} size={13} />
                      </span>
                      <span>{row.factor}</span>
                    </div>
                  </td>
                  <td>
                    <div className="whyus-comp-cell-inner">
                      <StatusDot status={row.overseasStatus} />
                      <span>{row.overseasText}</span>
                    </div>
                  </td>
                  <td>
                    <div className="whyus-comp-cell-inner">
                      <StatusDot status={row.budgetStatus} />
                      <span>{row.budgetText}</span>
                    </div>
                  </td>
                  <td className="is-brand-cell">
                    <div className="whyus-comp-cell-inner">
                      <StatusDot status={row.brandStatus} />
                      <span>{row.brandText}</span>
                    </div>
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
          Section Header &amp; Column Labels
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'rows' ? ' active' : ''}`}
          onClick={() => setActiveTab('rows')}
        >
          Comparison Rows ({data.rows.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading</label>
              <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Section Subheading</label>
              <input
                value={data.subheading}
                onChange={(e) => update({ subheading: e.target.value })}
              />
            </div>
          </div>
          <div className="cms-form-grid">
            {data.columns.map((col, idx) => (
              <div key={idx} className="form-field" style={{ marginBottom: 0 }}>
                <label>Column #{idx + 1} Header</label>
                <input
                  value={col}
                  onChange={(e) => {
                    const nextCols = [...data.columns] as [string, string, string, string];
                    nextCols[idx] = e.target.value;
                    update({ columns: nextCols });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'rows' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {data.rows.map((r, idx) => (
              <button
                key={idx}
                type="button"
                className={`whyus-route-pill${selectedRowIdx === idx ? ' is-active' : ''}`}
                onClick={() => setSelectedRowIdx(idx)}
              >
                {idx + 1}. {r.factor || 'Row'}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next = [
                  ...data.rows,
                  {
                    icon: 'shield_check' as WhyUsIconKey,
                    factor: 'New Decision Factor',
                    overseasStatus: 'no' as ComparisonStatus,
                    overseasText: '',
                    budgetStatus: 'no' as ComparisonStatus,
                    budgetText: '',
                    brandStatus: 'yes' as ComparisonStatus,
                    brandText: '',
                  },
                ];
                update({ rows: next });
                setSelectedRowIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Row
            </button>
          </div>

          {activeRow && (
            <div className="nht-repeat-item is-selected-card">
              <div className="nht-repeat-item-head">
                <span>
                  Editing Row #{selectedRowIdx + 1}: {activeRow.factor}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={selectedRowIdx === 0}
                    onClick={() => moveRow(selectedRowIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={selectedRowIdx === data.rows.length - 1}
                    onClick={() => moveRow(selectedRowIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.rows.length <= 1}
                    onClick={() => {
                      const next = data.rows.filter((_, i) => i !== selectedRowIdx);
                      update({ rows: next });
                      setSelectedRowIdx(Math.max(0, selectedRowIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Decision Factor Name</label>
                  <input
                    value={activeRow.factor}
                    onChange={(e) =>
                      update({
                        rows: data.rows.map((r, i) =>
                          i === selectedRowIdx ? { ...r, factor: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Factor Icon</label>
                  <select
                    value={activeRow.icon}
                    onChange={(e) =>
                      update({
                        rows: data.rows.map((r, i) =>
                          i === selectedRowIdx ? { ...r, icon: e.target.value as WhyUsIconKey } : r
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

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>{data.columns[1]} — Status</label>
                  <select
                    value={activeRow.overseasStatus}
                    onChange={(e) =>
                      update({
                        rows: data.rows.map((r, i) =>
                          i === selectedRowIdx
                            ? { ...r, overseasStatus: e.target.value as ComparisonStatus }
                            : r
                        ),
                      })
                    }
                  >
                    <option value="no">Cross (No / Disadvantage)</option>
                    <option value="warn">Caution (Partial / Unmonitored)</option>
                    <option value="yes">Check (Yes)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>{data.columns[1]} — Copy</label>
                  <input
                    value={activeRow.overseasText}
                    onChange={(e) =>
                      update({
                        rows: data.rows.map((r, i) =>
                          i === selectedRowIdx ? { ...r, overseasText: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>{data.columns[2]} — Status</label>
                  <select
                    value={activeRow.budgetStatus}
                    onChange={(e) =>
                      update({
                        rows: data.rows.map((r, i) =>
                          i === selectedRowIdx
                            ? { ...r, budgetStatus: e.target.value as ComparisonStatus }
                            : r
                        ),
                      })
                    }
                  >
                    <option value="no">Cross (No / Disadvantage)</option>
                    <option value="warn">Caution (Partial / Unmonitored)</option>
                    <option value="yes">Check (Yes)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>{data.columns[2]} — Copy</label>
                  <input
                    value={activeRow.budgetText}
                    onChange={(e) =>
                      update({
                        rows: data.rows.map((r, i) =>
                          i === selectedRowIdx ? { ...r, budgetText: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>{data.columns[3]} — Status</label>
                  <select
                    value={activeRow.brandStatus}
                    onChange={(e) =>
                      update({
                        rows: data.rows.map((r, i) =>
                          i === selectedRowIdx
                            ? { ...r, brandStatus: e.target.value as ComparisonStatus }
                            : r
                        ),
                      })
                    }
                  >
                    <option value="yes">Emerald Check (Standard)</option>
                    <option value="warn">Caution</option>
                    <option value="no">Cross</option>
                  </select>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>{data.columns[3]} — Highlighted Copy</label>
                  <input
                    value={activeRow.brandText}
                    onChange={(e) =>
                      update({
                        rows: data.rows.map((r, i) =>
                          i === selectedRowIdx ? { ...r, brandText: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
