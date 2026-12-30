import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Info,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_NEPAL_VISA_FEES_DATA,
  NepalVisaCalloutTone,
  NepalVisaFeesData,
  NepalVisaFeeTier,
  normalizeNepalVisaFeesData,
  serializeNepalVisaFeesContent,
} from '../../lib/nepalVisaPresets';
import type { NepalVisaSectionEditorBaseProps } from './NepalVisaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FeesTab = 'header' | 'tiers' | 'callout';

export function NepalVisaFeesSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NepalVisaSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FeesTab>('tiers');
  const [selectedTierIdx, setSelectedTierIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeNepalVisaFeesData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedTierIdx, Math.max(0, data.tiers.length - 1));
  const selectedTier = data.tiers[safeIdx];

  function commit(next: NepalVisaFeesData) {
    onChange({
      heading: next.heading,
      subheading: next.intro,
      contentJson: serializeNepalVisaFeesContent(contentJson, next),
    });
  }

  function update(patch: Partial<NepalVisaFeesData>) {
    commit({ ...data, ...patch });
  }

  function updateColumn(colIdx: number, val: string) {
    const nextCols = [...data.columns] as [string, string, string, string];
    nextCols[colIdx] = val;
    update({ columns: nextCols });
  }

  function updateTier(idx: number, patch: Partial<NepalVisaFeeTier>) {
    const nextTiers = data.tiers.map((t, i) => (i === idx ? { ...t, ...patch } : t));
    update({ tiers: nextTiers });
  }

  function addTier() {
    const next: NepalVisaFeeTier = {
      id: `tier-${Date.now()}`,
      duration: '15 Days Visa',
      fee: 'USD $30',
      bestSuitedFor: 'Short treks & cultural visits',
      privilege: 'Multiple Entry',
    };
    const nextTiers = [...data.tiers, next];
    update({ tiers: nextTiers });
    setSelectedTierIdx(nextTiers.length - 1);
    setActiveTab('tiers');
  }

  function moveTier(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.tiers.length) return;
    const copy = [...data.tiers];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ tiers: copy });
    setSelectedTierIdx(target);
  }

  function removeTier(idx: number) {
    const nextTiers = data.tiers.filter((_, i) => i !== idx);
    update({ tiers: nextTiers });
    setSelectedTierIdx(Math.max(0, Math.min(idx, nextTiers.length - 1)));
  }

  function renderCalloutIcon(tone: NepalVisaCalloutTone) {
    if (tone === 'warning' || tone === 'emergency') return <AlertTriangle size={20} />;
    if (tone === 'success') return <CheckCircle2 size={20} />;
    return <Info size={20} />;
  }

  return (
    <div className="home-hero-studio nv-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Official Visa Fees Table &amp; Payment Advice (#fees)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#fees</code> on <code>/nepal-visa</code> — 4-column fee table (<code>.guide-data-table</code>) with bold emerald USD rates and the soft-blue <strong>Currency Payment Advice</strong> callout box. Click any row or zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEPAL_VISA_FEES_DATA })}
          >
            <RotateCcw size={13} /> Load 2026 Fee Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Table Block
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

        <div className="nv-table-wrap">
          <table className="nv-fee-table">
            <thead>
              <tr>
                {data.columns.map((col, idx) => (
                  <th key={idx}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.tiers.map((tier, idx) => (
                <tr
                  key={tier.id}
                  className={activeTab === 'tiers' && safeIdx === idx ? 'is-selected' : ''}
                  onClick={() => {
                    setSelectedTierIdx(idx);
                    setActiveTab('tiers');
                  }}
                >
                  <td>
                    <strong>{tier.duration || 'Untitled Duration'}</strong>
                  </td>
                  <td>
                    <span className="nv-fee-amount">{tier.fee || 'USD $0'}</span>
                  </td>
                  <td>{tier.bestSuitedFor}</td>
                  <td>{tier.privilege}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data.showCallout && (
          <div
            role="button"
            tabIndex={0}
            className={`nv-callout nv-callout--${data.calloutTone} nv-zone${activeTab === 'callout' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('callout')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('callout')}
          >
            <div className="nv-callout-icon">{renderCalloutIcon(data.calloutTone)}</div>
            <div>
              <h4 className="nv-callout-title">{data.calloutTitle || 'Currency Payment Advice'}</h4>
              <p className="nv-callout-body">{data.calloutBody}</p>
            </div>
          </div>
        )}
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['tiers', `Visa Fee Tiers (${data.tiers.length})`],
            ['callout', 'Currency Payment Advice'],
            ['header', 'Heading & Column Labels'],
          ] as Array<[FeesTab, string]>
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
              <div key={idx} className="form-field" style={{ marginBottom: 0 }}>
                <label>Column {idx + 1} Header</label>
                <input
                  value={col}
                  onChange={(e) => updateColumn(idx, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'tiers' && (
        <div className="about-studio-panel">
          <div className="nv-chip-bar">
            {data.tiers.map((tier, idx) => (
              <button
                key={tier.id}
                type="button"
                className={`nv-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedTierIdx(idx)}
              >
                <span>{tier.duration || `Tier ${idx + 1}`}</span>
                <span className="nv-chip-meta">{tier.fee}</span>
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addTier}>
              <Plus size={13} /> Add Fee Tier
            </button>
          </div>

          {selectedTier && (
            <div className="nv-editor-box">
              <div className="nv-editor-box-head">
                <strong>Editing Row {safeIdx + 1}: {selectedTier.duration || 'New Tier'}</strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move up"
                    disabled={safeIdx === 0}
                    onClick={() => moveTier(safeIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move down"
                    disabled={safeIdx === data.tiers.length - 1}
                    onClick={() => moveTier(safeIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove row"
                    disabled={data.tiers.length <= 1}
                    onClick={() => removeTier(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>{data.columns[0]}</label>
                  <input
                    value={selectedTier.duration}
                    onChange={(e) => updateTier(safeIdx, { duration: e.target.value })}
                    placeholder="15 Days Visa"
                  />
                </div>
                <div className="form-field">
                  <label>{data.columns[1]} (Highlighted in Emerald)</label>
                  <input
                    value={selectedTier.fee}
                    onChange={(e) => updateTier(safeIdx, { fee: e.target.value })}
                    placeholder="USD $30"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>{data.columns[2]}</label>
                  <input
                    value={selectedTier.bestSuitedFor}
                    onChange={(e) => updateTier(safeIdx, { bestSuitedFor: e.target.value })}
                    placeholder="Classic treks (Everest Base Camp, Annapurna Circuit, Manaslu)"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>{data.columns[3]}</label>
                  <input
                    value={selectedTier.privilege}
                    onChange={(e) => updateTier(safeIdx, { privilege: e.target.value })}
                    placeholder="Multiple Entry"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'callout' && (
        <div className="about-studio-panel">
          <label className="about-studio-check" style={{ marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={data.showCallout}
              onChange={(e) => update({ showCallout: e.target.checked })}
            />
            <span>Show payment advice callout box below the fee table</span>
          </label>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Callout Title</label>
              <input
                value={data.calloutTitle}
                onChange={(e) => update({ calloutTitle: e.target.value })}
                disabled={!data.showCallout}
                placeholder="Currency Payment Advice"
              />
            </div>
            <div className="form-field">
              <label>Callout Tone</label>
              <select
                value={data.calloutTone}
                onChange={(e) =>
                  update({ calloutTone: e.target.value as NepalVisaCalloutTone })
                }
                disabled={!data.showCallout}
              >
                <option value="info">Info Blue (Default on /nepal-visa)</option>
                <option value="success">Emerald Tip</option>
                <option value="warning">Amber Caution</option>
                <option value="emergency">Red Alert</option>
              </select>
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Advice Copy</label>
            <RichTextarea
              rows={3}
              value={data.calloutBody}
              onChange={(e) => update({ calloutBody: e.target.value })}
              disabled={!data.showCallout}
            />
          </div>
        </div>
      )}
    </div>
  );
}
