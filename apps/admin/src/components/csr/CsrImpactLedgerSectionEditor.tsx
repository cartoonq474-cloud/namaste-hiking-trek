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
  CsrIconKey,
  CsrImpactLedgerData,
  CsrLedgerMetricItem,
  DEFAULT_CSR_IMPACT_LEDGER_DATA,
  normalizeCsrImpactLedgerData,
  serializeCsrImpactLedgerContent,
} from '../../lib/csrPresets';
import {
  CSR_ICON_OPTIONS,
  CsrIcon,
  CsrSectionEditorBaseProps,
} from './CsrSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type LedgerTab = 'metrics' | 'header';

export function CsrImpactLedgerSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CsrSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<LedgerTab>('metrics');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeCsrImpactLedgerData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: CsrImpactLedgerData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeCsrImpactLedgerContent(contentJson, next),
    });
  }

  function updateItem(idx: number, patch: Partial<CsrLedgerMetricItem>) {
    commit({
      ...data,
      items: data.items.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    });
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    const copy = [...data.items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, items: copy });
    setSelectedIdx(target);
  }

  const safeIdx = data.items.length > 0 ? Math.min(selectedIdx, data.items.length - 1) : -1;
  const activeItem = safeIdx >= 0 ? data.items[safeIdx] : null;

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · The Himalayan Impact Ledger Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#impact-ledger</code> (<code>.csr-ledger-section</code>) on <code>csr.html</code> — centered heading above the 4-column snow-tinted horizontal divider ledger strip with emerald icon boxes and bold impact figures.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CSR_IMPACT_LEDGER_DATA,
                items: DEFAULT_CSR_IMPACT_LEDGER_DATA.items.map((i) => ({ ...i })),
              })
            }
          >
            <RotateCcw size={13} /> Load CSR Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Stats Bar
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
        </div>

        <div className="csr-studio-ledger-strip">
          {data.items.map((item, idx) => (
            <button
              key={idx}
              type="button"
              className={`csr-studio-ledger-cell${activeTab === 'metrics' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('metrics');
              }}
            >
              <span className="csr-studio-ledger-icon">
                <CsrIcon name={item.icon} size={18} />
              </span>
              <span className="csr-studio-ledger-val">{item.value || '—'}</span>
              <span className="csr-studio-ledger-label">{item.label || 'Metric Label'}</span>
              <span className="csr-studio-ledger-desc">{item.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'metrics' ? ' active' : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          Ledger Metrics ({data.items.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Heading
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Ledger Section Title</label>
            <input
              value={data.heading}
              onChange={(e) => commit({ ...data, heading: e.target.value })}
              placeholder="The Namaste Hiking Trek Impact Ledger"
            />
          </div>
        </div>
      )}

      {activeTab === 'metrics' && (
        <div className="about-studio-panel">
          <div className="csr-studio-chip-row">
            {data.items.map((item, idx) => (
              <button
                key={idx}
                type="button"
                className={`csr-studio-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <span>#{idx + 1}</span>
                <strong>{item.value || 'New'}</strong>
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next = [
                  ...data.items,
                  { icon: 'heart' as CsrIconKey, value: '', label: '', description: '' },
                ];
                commit({ ...data, items: next });
                setSelectedIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Metric
            </button>
          </div>

          {activeItem && safeIdx >= 0 && (
            <div className="nht-repeat-item is-selected-card" style={{ marginBottom: 0 }}>
              <div className="nht-repeat-item-head">
                <span>Ledger Column #{safeIdx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === 0}
                    onClick={() => moveItem(safeIdx, -1)}
                    title="Move left"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === data.items.length - 1}
                    onClick={() => moveItem(safeIdx, 1)}
                    title="Move right"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.items.length <= 1}
                    onClick={() => {
                      commit({
                        ...data,
                        items: data.items.filter((_, i) => i !== safeIdx),
                      });
                      setSelectedIdx(Math.max(0, safeIdx - 1));
                    }}
                    title="Remove metric"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Headline Figure / Value</label>
                  <input
                    value={activeItem.value}
                    onChange={(e) => updateItem(safeIdx, { value: e.target.value })}
                    placeholder="e.g. 10%, NPR 11.5L+, 8 Schools"
                  />
                </div>
                <div className="form-field">
                  <label>Icon Badge</label>
                  <select
                    value={activeItem.icon}
                    onChange={(e) =>
                      updateItem(safeIdx, { icon: e.target.value as CsrIconKey })
                    }
                  >
                    {CSR_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label>Metric Label</label>
                <input
                  value={activeItem.label}
                  onChange={(e) => updateItem(safeIdx, { label: e.target.value })}
                  placeholder="Net Operating Profit"
                />
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Supporting Description</label>
                <RichTextarea
                  rows={2}
                  value={activeItem.description}
                  onChange={(e) => updateItem(safeIdx, { description: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
