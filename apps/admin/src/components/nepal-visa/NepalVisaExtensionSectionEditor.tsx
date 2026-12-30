import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_NEPAL_VISA_EXTENSION_DATA,
  NepalVisaExtensionData,
  NepalVisaExtensionRow,
  NepalVisaIconKey,
  normalizeNepalVisaExtensionData,
  serializeNepalVisaExtensionContent,
} from '../../lib/nepalVisaPresets';
import {
  NEPAL_VISA_ICON_OPTIONS,
  NepalVisaSectionEditorBaseProps,
  renderNepalVisaIcon,
} from './NepalVisaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ExtTab = 'header' | 'rows';

export function NepalVisaExtensionSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NepalVisaSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ExtTab>('rows');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeNepalVisaExtensionData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.rows.length - 1));
  const selectedRow = data.rows[safeIdx];

  function commit(next: NepalVisaExtensionData) {
    onChange({
      heading: next.heading,
      subheading: next.intro,
      contentJson: serializeNepalVisaExtensionContent(contentJson, next),
    });
  }

  function update(patch: Partial<NepalVisaExtensionData>) {
    commit({ ...data, ...patch });
  }

  function updateRow(idx: number, patch: Partial<NepalVisaExtensionRow>) {
    const nextRows = data.rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    update({ rows: nextRows });
  }

  function addRow() {
    const next: NepalVisaExtensionRow = {
      id: `ext-${Date.now()}`,
      icon: 'calendar',
      label: 'Office Hours',
      description: 'Sunday to Thursday 10:00 AM – 3:00 PM; Friday 10:00 AM – 1:00 PM (Closed Saturdays & public holidays).',
    };
    const nextRows = [...data.rows, next];
    update({ rows: nextRows });
    setSelectedIdx(nextRows.length - 1);
    setActiveTab('rows');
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

  function removeRow(idx: number) {
    const nextRows = data.rows.filter((_, i) => i !== idx);
    update({ rows: nextRows });
    setSelectedIdx(Math.max(0, Math.min(idx, nextRows.length - 1)));
  }

  return (
    <div className="home-hero-studio nv-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Extending Your Visa in Nepal (#extension)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#extension</code> on <code>/nepal-visa</code> — unified rounded summary card with emerald icon rows (Where, Cost, Maximum Duration). Click any row to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEPAL_VISA_EXTENSION_DATA })}
          >
            <RotateCcw size={13} /> Load Extension Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="nv-preview-surface">
        <div
          role="button"
          tabIndex={0}
          className={`nv-zone nv-zone--light${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="nv-sec-h2">{data.heading}</h3>
          <p className="nv-sec-intro">{data.intro}</p>
        </div>

        <div className="nv-extension-card">
          {data.rows.map((row, idx) => (
            <div
              key={row.id}
              role="button"
              tabIndex={0}
              className={`nv-extension-row${activeTab === 'rows' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('rows');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setSelectedIdx(idx);
                  setActiveTab('rows');
                }
              }}
            >
              <span className="nv-extension-icon">
                {renderNepalVisaIcon(row.icon, 17, '#10b981')}
              </span>
              <span className="nv-extension-text">
                <strong>{row.label || 'Label'}:</strong> {row.description}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['rows', `Extension Details (${data.rows.length})`],
            ['header', 'Section Heading & Intro'],
          ] as Array<[ExtTab, string]>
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

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Intro Paragraph</label>
            <RichTextarea
              rows={2}
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'rows' && (
        <div className="about-studio-panel">
          <div className="nv-chip-bar">
            {data.rows.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                className={`nv-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                {renderNepalVisaIcon(r.icon, 13, '#10b981')}
                <span>{r.label || `Row ${idx + 1}`}</span>
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>
              <Plus size={13} /> Add Detail Row
            </button>
          </div>

          {selectedRow && (
            <div className="nv-editor-box">
              <div className="nv-editor-box-head">
                <strong>Editing Row {safeIdx + 1}: {selectedRow.label}</strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move up"
                    disabled={safeIdx === 0}
                    onClick={() => moveRow(safeIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move down"
                    disabled={safeIdx === data.rows.length - 1}
                    onClick={() => moveRow(safeIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove row"
                    disabled={data.rows.length <= 1}
                    onClick={() => removeRow(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Row Label</label>
                  <input
                    value={selectedRow.label}
                    onChange={(e) => updateRow(safeIdx, { label: e.target.value })}
                    placeholder="Where"
                  />
                </div>
                <div className="form-field">
                  <label>Row Icon</label>
                  <select
                    value={selectedRow.icon}
                    onChange={(e) =>
                      updateRow(safeIdx, { icon: e.target.value as NepalVisaIconKey })
                    }
                  >
                    {NEPAL_VISA_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Detail Text</label>
                <RichTextarea
                  rows={2}
                  value={selectedRow.description}
                  onChange={(e) => updateRow(safeIdx, { description: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
