import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Compass,
  Gauge,
  Mountain,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_PEAK_CLIMBING_COMPARE_DATA,
  normalizePeakClimbingCompareData,
  PEAK_CHALLENGE_COLORS,
  PeakClimbingCompareData,
  PeakCompareIconKey,
  PeakCompareRow,
  serializePeakClimbingCompareContent,
} from '../../lib/peakClimbingPresets';
import {
  PEAK_COMPARE_ICON_OPTIONS,
  PeakCompareIcon,
  type PeakClimbingSectionEditorBaseProps,
} from './PeakClimbingSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type CompareTab = 'header' | 'rows';

function LevelBars({ level }: { level: 1 | 2 | 3 | 4 }) {
  const activeColor = PEAK_CHALLENGE_COLORS[level] || '#EA580C';
  return (
    <span className="pc-level-bars" aria-label={`Difficulty ${level} of 4`}>
      {[5, 8, 11, 14].map((h, i) => (
        <span
          key={h}
          className="pc-level-bar"
          style={{ height: h, background: i < level ? activeColor : '#CBD5E1' }}
        />
      ))}
    </span>
  );
}

export function PeakClimbingCompareSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PeakClimbingSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<CompareTab>('rows');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizePeakClimbingCompareData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.rows.length - 1));
  const selectedRow = data.rows[safeIdx] || null;

  function commit(next: PeakClimbingCompareData) {
    onChange({
      heading: next.heading,
      subheading: next.subtitle || null,
      contentJson: serializePeakClimbingCompareContent(contentJson, next),
    });
  }

  function updateRow(index: number, patch: Partial<PeakCompareRow>) {
    commit({
      ...data,
      rows: data.rows.map((r, i) => (i === index ? { ...r, ...patch } : r)),
    });
  }

  function moveRow(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= data.rows.length) return;
    const copy = [...data.rows];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, rows: copy });
    setSelectedIdx(target);
  }

  function addRow() {
    const nextRow: PeakCompareRow = {
      id: `cmp-${Date.now()}`,
      trekName: 'Naya Kanga Peak (5,844m)',
      trekUrl: '',
      icon: 'mountain',
      experience: 'Langtang Alpine Climb (14–16 Days)',
      challengeLevel: 3,
      challengeLabel: 'PD / Moderate Alpine',
      highlights: 'Ganja La approach, snow & ice ridge, Langtang Lirung and Tibetan plateau views',
    };
    const nextRows = [...data.rows, nextRow];
    commit({ ...data, rows: nextRows });
    setSelectedIdx(nextRows.length - 1);
    setActiveTab('rows');
  }

  function removeRow(index: number) {
    commit({ ...data, rows: data.rows.filter((_, i) => i !== index) });
    setSelectedIdx(Math.max(0, index - 1));
  }

  return (
    <div className="home-hero-studio pc-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Compare Nepal Peak Climbing Routes Table</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#compare-peak-climbing-treks</code> (<code>.compare-table</code>)
            on <code>peak-climbing-nepal.html</code> — deep navy icon header bar, emerald trek icon
            badges, color-coded 4-bar Alpine challenge gauges, and standout summit highlights. Click
            any row to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_PEAK_CLIMBING_COMPARE_DATA,
                columns: { ...DEFAULT_PEAK_CLIMBING_COMPARE_DATA.columns },
                rows: DEFAULT_PEAK_CLIMBING_COMPARE_DATA.rows.map((r) => ({ ...r })),
              });
              setSelectedIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load Live Defaults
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
      <div className="pc-studio-canvas">
        <div
          role="button"
          tabIndex={0}
          className={`pc-studio-section-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="pc-studio-section-title">{data.heading}</h3>
          <p className="pc-studio-section-subtitle">{data.subtitle}</p>
        </div>

        <div className="pc-compare-table-wrap">
          <table className="pc-compare-table">
            <thead>
              <tr>
                <th>
                  <span className="pc-compare-th-inner">
                    <span className="pc-compare-th-icon">
                      <Mountain size={14} />
                    </span>
                    <span>{data.columns.trek}</span>
                  </span>
                </th>
                <th>
                  <span className="pc-compare-th-inner">
                    <span className="pc-compare-th-icon">
                      <Compass size={14} />
                    </span>
                    <span>{data.columns.experience}</span>
                  </span>
                </th>
                <th>
                  <span className="pc-compare-th-inner">
                    <span className="pc-compare-th-icon">
                      <Gauge size={14} />
                    </span>
                    <span>{data.columns.challenge}</span>
                  </span>
                </th>
                <th>
                  <span className="pc-compare-th-inner">
                    <span className="pc-compare-th-icon">
                      <Sparkles size={14} />
                    </span>
                    <span>{data.columns.highlights}</span>
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  className={activeTab === 'rows' && safeIdx === idx ? 'is-selected' : ''}
                  onClick={() => {
                    setSelectedIdx(idx);
                    setActiveTab('rows');
                  }}
                >
                  <td>
                    <div className="pc-compare-trek-cell">
                      <span className="pc-compare-trek-icon">
                        <PeakCompareIcon icon={row.icon} size={14} />
                      </span>
                      <strong>{row.trekName}</strong>
                    </div>
                  </td>
                  <td>{row.experience}</td>
                  <td>
                    <span className="pc-compare-challenge-cell">
                      <LevelBars level={row.challengeLevel} />
                      <span>{row.challengeLabel}</span>
                    </span>
                  </td>
                  <td>{row.highlights}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Header &amp; Columns
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'rows' ? ' active' : ''}`}
          onClick={() => setActiveTab('rows')}
        >
          Peak Routes ({data.rows.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => commit({ ...data, heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Section Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subtitle}
              onChange={(e) => commit({ ...data, subtitle: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Column 1 Header</label>
              <input
                value={data.columns.trek}
                onChange={(e) =>
                  commit({ ...data, columns: { ...data.columns, trek: e.target.value } })
                }
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Column 2 Header</label>
              <input
                value={data.columns.experience}
                onChange={(e) =>
                  commit({ ...data, columns: { ...data.columns, experience: e.target.value } })
                }
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Column 3 Header</label>
              <input
                value={data.columns.challenge}
                onChange={(e) =>
                  commit({ ...data, columns: { ...data.columns, challenge: e.target.value } })
                }
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Column 4 Header</label>
              <input
                value={data.columns.highlights}
                onChange={(e) =>
                  commit({ ...data, columns: { ...data.columns, highlights: e.target.value } })
                }
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rows' && (
        <div className="about-studio-panel">
          <div className="pc-item-pills">
            {data.rows.map((row, idx) => (
              <button
                key={row.id || idx}
                type="button"
                className={`pc-item-pill${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                {idx + 1}. {row.trekName || `Row ${idx + 1}`}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>
              <Plus size={13} /> Add Peak Route
            </button>
          </div>

          {selectedRow ? (
            <>
              <div className="pc-item-toolbar">
                <strong style={{ fontSize: '0.86rem', color: '#0c2b4e' }}>
                  Editing Row {safeIdx + 1}: {selectedRow.trekName}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === 0}
                    onClick={() => moveRow(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === data.rows.length - 1}
                    onClick={() => moveRow(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeRow(safeIdx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Peak / Route Name &amp; Elevation</label>
                  <input
                    value={selectedRow.trekName}
                    onChange={(e) => updateRow(safeIdx, { trekName: e.target.value })}
                    placeholder="Island Peak (6,189m)"
                  />
                </div>
                <div className="form-field">
                  <label>Experience &amp; Duration</label>
                  <input
                    value={selectedRow.experience}
                    onChange={(e) => updateRow(safeIdx, { experience: e.target.value })}
                    placeholder="EBC + Classic Climb (18–20 Days)"
                  />
                </div>
                <div className="form-field">
                  <label>Badge Icon</label>
                  <select
                    value={selectedRow.icon}
                    onChange={(e) =>
                      updateRow(safeIdx, { icon: e.target.value as PeakCompareIconKey })
                    }
                  >
                    {PEAK_COMPARE_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Difficulty Gauge Bars (1–4)</label>
                  <select
                    value={selectedRow.challengeLevel}
                    onChange={(e) =>
                      updateRow(safeIdx, {
                        challengeLevel: Number(e.target.value) as 1 | 2 | 3 | 4,
                      })
                    }
                  >
                    <option value={1}>1 / 4 — Emerald (Introductory)</option>
                    <option value={2}>2 / 4 — Amber (F / Beginner Friendly)</option>
                    <option value={3}>3 / 4 — Orange (F / PD Moderate Snow)</option>
                    <option value={4}>4 / 4 — Red (PD+ / Semi-Technical)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Alpine Grade / Challenge Label</label>
                  <input
                    value={selectedRow.challengeLabel}
                    onChange={(e) => updateRow(safeIdx, { challengeLabel: e.target.value })}
                    placeholder="PD+ / Semi-Technical"
                  />
                </div>
                <div className="form-field">
                  <label>Optional Route Link URL</label>
                  <input
                    value={selectedRow.trekUrl}
                    onChange={(e) => updateRow(safeIdx, { trekUrl: e.target.value })}
                    placeholder="treks/mera-peak-climbing"
                  />
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Main Highlights</label>
                <RichTextarea
                  rows={2}
                  value={selectedRow.highlights}
                  onChange={(e) => updateRow(safeIdx, { highlights: e.target.value })}
                />
              </div>
            </>
          ) : (
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
              No comparison rows yet. Click &ldquo;Add Peak Route&rdquo; above.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
