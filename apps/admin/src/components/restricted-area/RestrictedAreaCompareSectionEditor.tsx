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
  DEFAULT_RESTRICTED_AREA_COMPARE_DATA,
  normalizeRestrictedAreaCompareData,
  RESTRICTED_COMPARE_ICON_OPTIONS,
  RestrictedAreaCompareData,
  RestrictedAreaCompareRow,
  RestrictedCompareIconKey,
  serializeRestrictedAreaCompareContent,
} from '../../lib/restrictedAreaPresets';
import {
  moveArrayItem,
  renderRestrictedCompareIcon,
  RestrictedChallengeLevelBars,
  type RestrictedAreaSectionEditorBaseProps,
} from './RestrictedAreaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function RestrictedAreaCompareSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RestrictedAreaSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeRestrictedAreaCompareData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.rows.length - 1));
  const selectedRow = data.rows[safeIdx];

  function commit(next: RestrictedAreaCompareData) {
    onChange({
      heading: next.heading || null,
      subheading: next.subtitle || null,
      contentJson: serializeRestrictedAreaCompareContent(contentJson, next),
    });
  }

  function updateRow(idx: number, patch: Partial<RestrictedAreaCompareRow>) {
    commit({
      ...data,
      rows: data.rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  function addRow() {
    const nextRows: RestrictedAreaCompareRow[] = [
      ...data.rows,
      {
        trekName: 'New Restricted Route',
        trekUrl: '',
        icon: 'mountain',
        experience: 'Remote Corridor (14 Days | RAP)',
        challengeLevel: 3,
        challengeLabel: 'Challenging (5,000m)',
        highlights: 'Permit highlights, pass elevation, lodging style',
      },
    ];
    commit({ ...data, rows: nextRows });
    setSelectedIdx(nextRows.length - 1);
  }

  function removeRow(idx: number) {
    const nextRows = data.rows.filter((_, i) => i !== idx);
    commit({ ...data, rows: nextRows });
    setSelectedIdx(Math.max(0, Math.min(safeIdx, nextRows.length - 1)));
  }

  return (
    <div className="home-hero-studio ra-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Compare Restricted Area Treks Table ({data.rows.length} Routes)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#compare-restricted-area-treks</code> — 4-column comparison matrix with icon-prefixed headers, emerald route badges, RAP fee tiers, and color-coded 4-bar challenge severity meters. Click any table row to edit it below.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_RESTRICTED_AREA_COMPARE_DATA,
                columns: { ...DEFAULT_RESTRICTED_AREA_COMPARE_DATA.columns },
                rows: DEFAULT_RESTRICTED_AREA_COMPARE_DATA.rows.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load 8 Live Rows
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={addRow}>
            <Plus size={13} /> Add Route Row
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Table Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #compare-restricted-area-treks */}
      <div className="ra-studio-surface-white">
        <div className="ra-studio-section-header">
          <h3 className="ra-studio-section-title">{data.heading}</h3>
          <p className="ra-studio-section-subtitle">{data.subtitle}</p>
        </div>

        <div className="ra-compare-table-wrap">
          <table className="ra-compare-table">
            <thead>
              <tr>
                <th>
                  <span className="ra-compare-th-inner">
                    <span className="ra-compare-th-icon"><Mountain size={14} /></span>
                    <span>{data.columns.trek}</span>
                  </span>
                </th>
                <th>
                  <span className="ra-compare-th-inner">
                    <span className="ra-compare-th-icon"><Compass size={14} /></span>
                    <span>{data.columns.experience}</span>
                  </span>
                </th>
                <th>
                  <span className="ra-compare-th-inner">
                    <span className="ra-compare-th-icon"><Gauge size={14} /></span>
                    <span>{data.columns.challenge}</span>
                  </span>
                </th>
                <th>
                  <span className="ra-compare-th-inner">
                    <span className="ra-compare-th-icon"><Sparkles size={14} /></span>
                    <span>{data.columns.highlights}</span>
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, idx) => (
                <tr
                  key={`${row.trekName}-${idx}`}
                  className={safeIdx === idx ? 'is-selected' : undefined}
                  onClick={() => setSelectedIdx(idx)}
                >
                  <td>
                    <div className="ra-compare-trek-cell">
                      <span className="ra-compare-trek-icon">
                        {renderRestrictedCompareIcon(row.icon)}
                      </span>
                      <span>{row.trekName || `Route #${idx + 1}`}</span>
                    </div>
                  </td>
                  <td>{row.experience}</td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <RestrictedChallengeLevelBars level={row.challengeLevel} />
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

      {/* Heading & Column Headers */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Section Heading</label>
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
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Column 1 Header</label>
            <input
              value={data.columns.trek}
              onChange={(e) => commit({ ...data, columns: { ...data.columns, trek: e.target.value } })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Column 2 Header</label>
            <input
              value={data.columns.experience}
              onChange={(e) => commit({ ...data, columns: { ...data.columns, experience: e.target.value } })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Column 3 Header</label>
            <input
              value={data.columns.challenge}
              onChange={(e) => commit({ ...data, columns: { ...data.columns, challenge: e.target.value } })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Column 4 Header</label>
            <input
              value={data.columns.highlights}
              onChange={(e) => commit({ ...data, columns: { ...data.columns, highlights: e.target.value } })}
            />
          </div>
        </div>
      </div>

      {/* Selected Row Editor */}
      {selectedRow && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="cms-role-pill">Editing Row #{safeIdx + 1}</span>
              <strong style={{ color: '#0c2b4e' }}>{selectedRow.trekName}</strong>
              <RestrictedChallengeLevelBars level={selectedRow.challengeLevel} />
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeIdx === 0}
                onClick={() => {
                  commit({ ...data, rows: moveArrayItem(data.rows, safeIdx, safeIdx - 1) });
                  setSelectedIdx(safeIdx - 1);
                }}
              >
                <ArrowUp size={13} /> Up
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeIdx === data.rows.length - 1}
                onClick={() => {
                  commit({ ...data, rows: moveArrayItem(data.rows, safeIdx, safeIdx + 1) });
                  setSelectedIdx(safeIdx + 1);
                }}
              >
                <ArrowDown size={13} /> Down
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removeRow(safeIdx)}
              >
                <Trash2 size={13} /> Remove Row
              </button>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Trek Name</label>
              <input
                value={selectedRow.trekName}
                onChange={(e) => updateRow(safeIdx, { trekName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Route Icon Badge</label>
              <select
                value={selectedRow.icon}
                onChange={(e) =>
                  updateRow(safeIdx, { icon: e.target.value as RestrictedCompareIconKey })
                }
              >
                {RESTRICTED_COMPARE_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Experience &amp; RAP Tier</label>
              <input
                value={selectedRow.experience}
                onChange={(e) => updateRow(safeIdx, { experience: e.target.value })}
                placeholder="Walled Kingdom (14 Days | RAP $500/10d)"
              />
            </div>
            <div className="form-field">
              <label>Challenge Bar Severity (1–4)</label>
              <select
                value={String(selectedRow.challengeLevel)}
                onChange={(e) =>
                  updateRow(safeIdx, {
                    challengeLevel: Number(e.target.value) as 1 | 2 | 3 | 4,
                  })
                }
              >
                <option value="1">1 Bar — Easy / Moderate (Emerald)</option>
                <option value="2">2 Bars — Moderate / Moderate–Challenging (Amber)</option>
                <option value="3">3 Bars — Challenging (Orange)</option>
                <option value="4">4 Bars — Strenuous / High Pass (Red)</option>
              </select>
            </div>
            <div className="form-field">
              <label>Terrain / Challenge Label</label>
              <input
                value={selectedRow.challengeLabel}
                onChange={(e) => updateRow(safeIdx, { challengeLabel: e.target.value })}
                placeholder="Challenging (5,106m)"
              />
            </div>
            <div className="form-field">
              <label>Optional Trek Link URL</label>
              <input
                value={selectedRow.trekUrl}
                onChange={(e) => updateRow(safeIdx, { trekUrl: e.target.value })}
                placeholder="treks/manaslu-circuit-trek"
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
        </div>
      )}
    </div>
  );
}
