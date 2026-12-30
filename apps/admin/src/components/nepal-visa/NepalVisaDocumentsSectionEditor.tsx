import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_NEPAL_VISA_DOCUMENTS_DATA,
  NepalVisaDocumentItem,
  NepalVisaDocumentsData,
  NepalVisaIconKey,
  normalizeNepalVisaDocumentsData,
  serializeNepalVisaDocumentsContent,
} from '../../lib/nepalVisaPresets';
import {
  NEPAL_VISA_ICON_OPTIONS,
  NepalVisaSectionEditorBaseProps,
  renderNepalVisaIcon,
} from './NepalVisaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type DocsTab = 'header' | 'items';

export function NepalVisaDocumentsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NepalVisaSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<DocsTab>('items');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeNepalVisaDocumentsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.items.length - 1));
  const selectedItem = data.items[safeIdx];

  function commit(next: NepalVisaDocumentsData) {
    onChange({
      heading: next.heading,
      subheading: next.intro,
      contentJson: serializeNepalVisaDocumentsContent(contentJson, next),
    });
  }

  function update(patch: Partial<NepalVisaDocumentsData>) {
    commit({ ...data, ...patch });
  }

  function updateItem(idx: number, patch: Partial<NepalVisaDocumentItem>) {
    const nextItems = data.items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    update({ items: nextItems });
  }

  function addItem() {
    const next: NepalVisaDocumentItem = {
      id: `doc-${Date.now()}`,
      icon: 'file_text',
      title: 'Passport-Sized Photos (Optional Backup)',
      description: 'Helpful backup if kiosk cameras are busy or for trekking permits in Kathmandu.',
    };
    const nextItems = [...data.items, next];
    update({ items: nextItems });
    setSelectedIdx(nextItems.length - 1);
    setActiveTab('items');
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    const copy = [...data.items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ items: copy });
    setSelectedIdx(target);
  }

  function removeItem(idx: number) {
    const nextItems = data.items.filter((_, i) => i !== idx);
    update({ items: nextItems });
    setSelectedIdx(Math.max(0, Math.min(idx, nextItems.length - 1)));
  }

  return (
    <div className="home-hero-studio nv-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Mandatory Entry Documents Checklist (#requirements)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#requirements</code> (<code>.visa-req-grid</code>) on <code>/nepal-visa</code> — 2-column grid of crisp white carry-on checklist cards with emerald icons and concise descriptions. Click any card to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEPAL_VISA_DOCUMENTS_DATA })}
          >
            <RotateCcw size={13} /> Load 4 Document Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Block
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

        <div className="nv-req-grid">
          {data.items.map((item, idx) => (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              className={`nv-req-card${activeTab === 'items' && safeIdx === idx ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(idx);
                setActiveTab('items');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setSelectedIdx(idx);
                  setActiveTab('items');
                }
              }}
            >
              <div className="nv-req-card-title">
                <span className="nv-icon-emerald">{renderNepalVisaIcon(item.icon, 17, '#10b981')}</span>
                <span>{item.title || 'Untitled Document'}</span>
              </div>
              <p className="nv-req-card-desc">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['items', `Document Cards (${data.items.length})`],
            ['header', 'Section Heading & Intro'],
          ] as Array<[DocsTab, string]>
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

      {activeTab === 'items' && (
        <div className="about-studio-panel">
          <div className="nv-chip-bar">
            {data.items.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                className={`nv-chip${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                {renderNepalVisaIcon(it.icon, 13, '#10b981')}
                <span>{it.title || `Item ${idx + 1}`}</span>
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
              <Plus size={13} /> Add Document Card
            </button>
          </div>

          {selectedItem && (
            <div className="nv-editor-box">
              <div className="nv-editor-box-head">
                <strong>Editing Card {safeIdx + 1}: {selectedItem.title}</strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move up"
                    disabled={safeIdx === 0}
                    onClick={() => moveItem(safeIdx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Move down"
                    disabled={safeIdx === data.items.length - 1}
                    onClick={() => moveItem(safeIdx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove card"
                    disabled={data.items.length <= 1}
                    onClick={() => removeItem(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Card Title</label>
                  <input
                    value={selectedItem.title}
                    onChange={(e) => updateItem(safeIdx, { title: e.target.value })}
                    placeholder="6-Month Valid Passport"
                  />
                </div>
                <div className="form-field">
                  <label>Card Icon</label>
                  <select
                    value={selectedItem.icon}
                    onChange={(e) =>
                      updateItem(safeIdx, { icon: e.target.value as NepalVisaIconKey })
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
                <label>Card Description</label>
                <RichTextarea
                  rows={2}
                  value={selectedItem.description}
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
