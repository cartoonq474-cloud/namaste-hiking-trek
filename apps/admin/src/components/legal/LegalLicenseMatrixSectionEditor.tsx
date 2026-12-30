import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_LEGAL_MATRIX_DATA,
  LegalIconKey,
  LegalLicenseMatrixData,
  LegalMatrixRow,
  LegalTone,
  normalizeLegalMatrixData,
  serializeLegalMatrixContent,
} from '../../lib/legalDocumentsPresets';
import {
  LEGAL_ICON_OPTIONS,
  LEGAL_TONE_STYLES,
  LegalIcon,
  LegalSectionEditorBaseProps,
} from './LegalSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type MatrixTab = 'rows' | 'header';

export function LegalLicenseMatrixSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: LegalSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<MatrixTab>('rows');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeLegalMatrixData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: LegalLicenseMatrixData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeLegalMatrixContent(contentJson, next),
    });
  }

  function update(patch: Partial<LegalLicenseMatrixData>) {
    commit({ ...data, ...patch });
  }

  function updateRow(idx: number, patch: Partial<LegalMatrixRow>) {
    commit({
      ...data,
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
    setSelectedIdx(target);
  }

  const safeIdx = data.rows.length > 0 ? Math.min(selectedIdx, data.rows.length - 1) : -1;
  const activeRow = safeIdx >= 0 ? data.rows[safeIdx] : null;

  return (
    <div className="home-hero-studio legal-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Corporate Registration &amp; License Matrix Table</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#license-matrix</code> (<code>.matrix-table-wrap</code>) on <code>/legal-documents</code> — 5-column statutory compliance table with icon badges, green document titles, ministry authorities, operating scopes, and right-aligned status pills. Click any row to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_LEGAL_MATRIX_DATA,
                columns: [...DEFAULT_LEGAL_MATRIX_DATA.columns],
                rows: DEFAULT_LEGAL_MATRIX_DATA.rows.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load 9 Default Records
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Table Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Table */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="legal-studio-matrix-wrap">
          <div style={{ overflowX: 'auto' }}>
            <table className="legal-studio-matrix-table">
              <thead>
                <tr>
                  <th>{data.columns[0]}</th>
                  <th>{data.columns[1]}</th>
                  <th>{data.columns[2]}</th>
                  <th>{data.columns[3]}</th>
                  <th style={{ textAlign: 'right' }}>{data.columns[4]}</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row, idx) => {
                  const iconTone = LEGAL_TONE_STYLES[row.tone] || LEGAL_TONE_STYLES.emerald;
                  const statusTone = LEGAL_TONE_STYLES[row.statusTone] || LEGAL_TONE_STYLES.emerald;
                  const isSelected = activeTab === 'rows' && safeIdx === idx;
                  return (
                    <tr
                      key={idx}
                      className={isSelected ? 'is-selected' : ''}
                      onClick={() => {
                        setSelectedIdx(idx);
                        setActiveTab('rows');
                      }}
                    >
                      <td>
                        <div className="legal-studio-matrix-auth">
                          <span
                            className="legal-studio-matrix-icon"
                            style={{
                              background: iconTone.bg,
                              color: iconTone.color,
                              borderColor: iconTone.border,
                            }}
                          >
                            <LegalIcon name={row.icon} size={15} />
                          </span>
                          <div>
                            <div className="legal-studio-matrix-auth-title">
                              {row.authorityTitle || 'Governing Body'}
                            </div>
                            {row.authoritySubtitle && (
                              <div className="legal-studio-matrix-sub">{row.authoritySubtitle}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="legal-studio-matrix-doc">{row.documentName || 'Document'}</div>
                        {row.documentSubtitle && (
                          <div className="legal-studio-matrix-sub">{row.documentSubtitle}</div>
                        )}
                      </td>
                      <td className="legal-studio-matrix-ministry">{row.issuingMinistry}</td>
                      <td className="legal-studio-matrix-scope">{row.statutoryScope}</td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <span
                          className="legal-studio-status-pill"
                          style={{
                            background: statusTone.bg,
                            color: statusTone.color,
                            borderColor: statusTone.border,
                          }}
                        >
                          <LegalIcon name={row.statusIcon} size={11} />
                          <span>{row.statusLabel || 'Active'}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'rows' ? ' active' : ''}`}
          onClick={() => setActiveTab('rows')}
        >
          License Records ({data.rows.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Header &amp; Column Labels
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Section Intro</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            {data.columns.map((col, cIdx) => (
              <div key={cIdx} className="form-field" style={{ marginBottom: 0 }}>
                <label>Column #{cIdx + 1} Header</label>
                <input
                  value={col}
                  onChange={(e) => {
                    const nextCols = [...data.columns] as [string, string, string, string, string];
                    nextCols[cIdx] = e.target.value;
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0C2B4E' }}>
              {activeRow
                ? `Editing Row #${safeIdx + 1}: ${activeRow.authorityTitle || 'Untitled Authority'}`
                : 'Select or add a license record'}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {activeRow && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === 0}
                    onClick={() => moveRow(safeIdx, -1)}
                  >
                    <ArrowUp size={13} /> Move Up
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === data.rows.length - 1}
                    onClick={() => moveRow(safeIdx, 1)}
                  >
                    <ArrowDown size={13} /> Move Down
                  </button>
                </>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  const next: LegalMatrixRow[] = [
                    ...data.rows,
                    {
                      icon: 'shield_check',
                      tone: 'emerald',
                      authorityTitle: 'New Governing Body',
                      authoritySubtitle: 'Government of Nepal',
                      documentName: 'Official Registration Certificate',
                      documentSubtitle: 'Statutory License',
                      issuingMinistry: 'Ministry / Department',
                      statutoryScope: 'Describe statutory authorization scope and license numbers.',
                      statusIcon: 'check_circle',
                      statusLabel: 'Verified Active',
                      statusTone: 'emerald',
                    },
                  ];
                  commit({ ...data, rows: next });
                  setSelectedIdx(next.length - 1);
                }}
              >
                <Plus size={14} /> Add License Row
              </button>
            </div>
          </div>

          {activeRow && (
            <div className="nht-repeat-item is-selected-card">
              <div className="nht-repeat-item-head">
                <span>
                  Row #{safeIdx + 1} · {activeRow.documentName || activeRow.authorityTitle}
                </span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Remove row"
                  onClick={() => {
                    const next = data.rows.filter((_, i) => i !== safeIdx);
                    commit({ ...data, rows: next });
                    setSelectedIdx(Math.max(0, safeIdx - 1));
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Governing Body / Institution</label>
                  <input
                    value={activeRow.authorityTitle}
                    onChange={(e) => updateRow(safeIdx, { authorityTitle: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Institution Subtitle</label>
                  <input
                    value={activeRow.authoritySubtitle}
                    placeholder="e.g. Tourism Industry Division"
                    onChange={(e) => updateRow(safeIdx, { authoritySubtitle: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Official Document Name (Emerald)</label>
                  <input
                    value={activeRow.documentName}
                    onChange={(e) => updateRow(safeIdx, { documentName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Document Type Subtitle</label>
                  <input
                    value={activeRow.documentSubtitle}
                    placeholder="e.g. Tourism License Certificate"
                    onChange={(e) => updateRow(safeIdx, { documentSubtitle: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Issuing Authority &amp; Ministry</label>
                  <input
                    value={activeRow.issuingMinistry}
                    onChange={(e) => updateRow(safeIdx, { issuingMinistry: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Status Pill Label</label>
                  <input
                    value={activeRow.statusLabel}
                    placeholder="e.g. DoT Licensed #3556"
                    onChange={(e) => updateRow(safeIdx, { statusLabel: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Row Icon</label>
                  <select
                    value={activeRow.icon}
                    onChange={(e) => updateRow(safeIdx, { icon: e.target.value as LegalIconKey })}
                  >
                    {LEGAL_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Row Icon &amp; Status Color Tone</label>
                  <select
                    value={activeRow.tone}
                    onChange={(e) => {
                      const t = e.target.value as LegalTone;
                      updateRow(safeIdx, { tone: t, statusTone: t });
                    }}
                  >
                    <option value="emerald">Emerald (Standard Govt. / Association)</option>
                    <option value="indigo">Indigo (Central Bank / Foreign Exchange)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Status Badge Icon</label>
                  <select
                    value={activeRow.statusIcon}
                    onChange={(e) =>
                      updateRow(safeIdx, { statusIcon: e.target.value as LegalIconKey })
                    }
                  >
                    <option value="check_circle">Check Circle (Verified)</option>
                    <option value="shield_check">Shield Check (Licensed / Climbing)</option>
                    <option value="globe">Globe (Foreign Exchange)</option>
                    <option value="award">Award (NTB Certified)</option>
                  </select>
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Registered Statutory Scope</label>
                <RichTextarea
                  rows={2}
                  value={activeRow.statutoryScope}
                  onChange={(e) => updateRow(safeIdx, { statutoryScope: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
