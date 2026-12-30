import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Calendar,
  Compass,
  Map,
  MapPin,
  Mountain,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TREKS_HUB_COMPARISON_DATA,
  DEFAULT_TREKS_HUB_COMPARISON_ROWS,
  normalizeTreksHubComparisonData,
  serializeTreksHubComparisonContent,
  TreksHubComparisonData,
  TreksHubComparisonRow,
  TreksHubIconKey,
  TreksHubToneKey,
} from '../../lib/treksHubPresets';
import {
  TREKS_HUB_ICON_OPTIONS,
  TREKS_HUB_TONE_OPTIONS,
  TREKS_HUB_TONE_STYLES,
  TreksHubIcon,
  type TreksHubSectionEditorBaseProps,
} from './TreksHubIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type CompTab = 'rows' | 'header';

const HEADER_ICONS = [MapPin, Calendar, Mountain, Star, Map, Compass];

export function TreksHubComparisonSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TreksHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<CompTab>('rows');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTreksHubComparisonData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TreksHubComparisonData) {
    onChange({
      heading: next.heading,
      subheading: next.intro || null,
      contentJson: serializeTreksHubComparisonContent(contentJson, next),
    });
  }

  function update(patch: Partial<TreksHubComparisonData>) {
    commit({ ...data, ...patch });
  }

  function updateRow(idx: number, patch: Partial<TreksHubComparisonRow>) {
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
    setSelectedIdx(target);
  }

  function addRow() {
    const nextRow: TreksHubComparisonRow = {
      id: `cmp-${Date.now()}`,
      regionName: 'New Trekking Region',
      icon: 'mountain',
      tone: 'emerald',
      durationRange: '10 – 16 Days',
      maxAltitude: '4,800 m',
      keyHighlights: 'Scenic trails, local villages, and dramatic mountain panoramas',
      trailAccess: 'Domestic flight or scenic overland jeep; teahouse lodges',
      guideLabel: 'Explore Region',
      guideUrl: 'trekking-regions-nepal',
    };
    const next = [...data.rows, nextRow];
    update({ rows: next });
    setSelectedIdx(next.length - 1);
    setActiveTab('rows');
  }

  function removeRow(idx: number) {
    const next = data.rows.filter((_, i) => i !== idx);
    update({ rows: next });
    setSelectedIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  }

  const safeIdx = data.rows.length > 0 ? Math.min(selectedIdx, data.rows.length - 1) : -1;
  const activeRow = safeIdx >= 0 ? data.rows[safeIdx] : null;

  return (
    <div className="home-hero-studio thub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Regional Comparison Table Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors Section A (<code>.hub-compare-table</code>) on <code>nepal-trekking-packages.html</code> — navy header row with mint-teal icons, 6 regional corridors with color-coded badges, duration, max altitude, highlights, access, and underlined emerald hub links. Click any row to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_TREKS_HUB_COMPARISON_DATA,
                columns: [...DEFAULT_TREKS_HUB_COMPARISON_DATA.columns],
                rows: DEFAULT_TREKS_HUB_COMPARISON_ROWS.map((r) => ({ ...r })),
              });
              setSelectedIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load Page Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Comparison Table
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-lead-p">{data.intro}</p>
        </div>

        <div className="thub-compare-wrap">
          <table className="thub-compare-table">
            <thead>
              <tr>
                {data.columns.map((col, idx) => {
                  const IconComp = HEADER_ICONS[idx] || Compass;
                  return (
                    <th key={idx}>
                      <span className="thub-th-inner">
                        <IconComp size={13} className="thub-th-icon" />
                        <span>{col}</span>
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, idx) => {
                const tone = TREKS_HUB_TONE_STYLES[row.tone] || TREKS_HUB_TONE_STYLES.emerald;
                return (
                  <tr
                    key={row.id || idx}
                    className={safeIdx === idx && activeTab === 'rows' ? 'is-selected' : ''}
                    onClick={() => {
                      setSelectedIdx(idx);
                      setActiveTab('rows');
                    }}
                  >
                    <td>
                      <div className="thub-region-cell">
                        <span
                          className="thub-region-icon"
                          style={{ background: tone.bg, color: tone.color }}
                        >
                          <TreksHubIcon name={row.icon} size={14} />
                        </span>
                        <strong>{row.regionName}</strong>
                      </div>
                    </td>
                    <td>{row.durationRange}</td>
                    <td>{row.maxAltitude}</td>
                    <td>{row.keyHighlights}</td>
                    <td>{row.trailAccess}</td>
                    <td>
                      <span className="thub-guide-link">
                        <span>{row.guideLabel}</span>
                        <ArrowRight size={12} />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'rows' ? ' active' : ''}`}
          onClick={() => setActiveTab('rows')}
        >
          Region Rows ({data.rows.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Heading &amp; Columns
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              placeholder="How to Choose the Right Himalayan Trek in Nepal"
            />
          </div>
          <div className="form-field">
            <label>Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            {data.columns.map((col, idx) => (
              <div key={idx} className="form-field">
                <label>Column #{idx + 1} Header</label>
                <input
                  value={col}
                  onChange={(e) => {
                    const nextCols = [...data.columns] as [
                      string,
                      string,
                      string,
                      string,
                      string,
                      string,
                    ];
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {data.rows.map((r, idx) => (
                <button
                  key={r.id || idx}
                  type="button"
                  className={`btn btn-sm ${safeIdx === idx ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedIdx(idx)}
                >
                  {r.regionName || `Row #${idx + 1}`}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>
              <Plus size={14} /> Add Region Row
            </button>
          </div>

          {activeRow && safeIdx >= 0 && (
            <div className="thub-selected-editor">
              <div className="thub-selected-editor-head">
                <strong>
                  Row #{safeIdx + 1}: {activeRow.regionName || 'Untitled Region'}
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
                    disabled={data.rows.length <= 1}
                    onClick={() => removeRow(safeIdx)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Region Name</label>
                  <input
                    value={activeRow.regionName}
                    onChange={(e) => updateRow(safeIdx, { regionName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Icon Badge</label>
                  <select
                    value={activeRow.icon}
                    onChange={(e) =>
                      updateRow(safeIdx, { icon: e.target.value as TreksHubIconKey })
                    }
                  >
                    {TREKS_HUB_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Badge Color Tone</label>
                  <select
                    value={activeRow.tone}
                    onChange={(e) =>
                      updateRow(safeIdx, { tone: e.target.value as TreksHubToneKey })
                    }
                  >
                    {TREKS_HUB_TONE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Duration Range</label>
                  <input
                    value={activeRow.durationRange}
                    onChange={(e) => updateRow(safeIdx, { durationRange: e.target.value })}
                    placeholder="7 – 22 Days"
                  />
                </div>
                <div className="form-field">
                  <label>Max Altitude</label>
                  <input
                    value={activeRow.maxAltitude}
                    onChange={(e) => updateRow(safeIdx, { maxAltitude: e.target.value })}
                    placeholder="5,545 m – 6,476 m"
                  />
                </div>
                <div className="form-field">
                  <label>Region Guide Link Label</label>
                  <input
                    value={activeRow.guideLabel}
                    onChange={(e) => updateRow(safeIdx, { guideLabel: e.target.value })}
                    placeholder="Explore Everest"
                  />
                </div>
                <div className="form-field">
                  <label>Region Guide URL</label>
                  <input
                    value={activeRow.guideUrl}
                    onChange={(e) => updateRow(safeIdx, { guideUrl: e.target.value })}
                    placeholder="everest-region-treks"
                  />
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Key Highlights</label>
                  <RichTextarea
                    rows={2}
                    value={activeRow.keyHighlights}
                    onChange={(e) => updateRow(safeIdx, { keyHighlights: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Trail &amp; Access</label>
                  <RichTextarea
                    rows={2}
                    value={activeRow.trailAccess}
                    onChange={(e) => updateRow(safeIdx, { trailAccess: e.target.value })}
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
