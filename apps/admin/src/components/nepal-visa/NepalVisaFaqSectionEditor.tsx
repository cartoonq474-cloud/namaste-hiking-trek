import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  MessageSquare,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_NEPAL_VISA_FAQS_DATA,
  NepalVisaFaqItem,
  NepalVisaFaqsData,
  normalizeNepalVisaFaqsData,
  serializeNepalVisaFaqsContent,
} from '../../lib/nepalVisaPresets';
import type { NepalVisaSectionEditorBaseProps } from './NepalVisaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FaqTab = 'header' | 'items';

export function NepalVisaFaqSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NepalVisaSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FaqTab>('items');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeNepalVisaFaqsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.items.length - 1));
  const selectedItem = data.items[safeIdx];

  function commit(next: NepalVisaFaqsData) {
    onChange({
      heading: next.heading,
      subheading: next.intro.trim() || null,
      contentJson: serializeNepalVisaFaqsContent(contentJson, next),
    });
  }

  function update(patch: Partial<NepalVisaFaqsData>) {
    commit({ ...data, ...patch });
  }

  function updateItem(idx: number, patch: Partial<NepalVisaFaqItem>) {
    const nextItems = data.items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    update({ items: nextItems });
  }

  function addItem() {
    const next: NepalVisaFaqItem = {
      id: `visa-faq-${Date.now()}`,
      question: 'Do I need passport photos for a Nepal Visa on Arrival?',
      answer:
        'Kiosks at Kathmandu Airport capture your digital photo automatically, though carrying 2 spare passport photos is still handy for trekking permits.',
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
            <span>Section 7 · Frequently Asked Visa Questions (#faqs)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#faqs</code> (<code>.faq-frame-container</code>) on <code>/nepal-visa</code> — framed accordion cards with emerald chat-bubble badges and expandable answers (automatically emits FAQPage JSON-LD schema). Click any question to inspect and edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEPAL_VISA_FAQS_DATA })}
          >
            <RotateCcw size={13} /> Load Visa FAQ Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard FAQ Block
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
          {data.intro && <p className="nv-sec-intro">{data.intro}</p>}
        </div>

        <div className="nv-faq-frame">
          {data.items.map((item, idx) => {
            const isOpen = safeIdx === idx;
            return (
              <div
                key={item.id}
                className={`nv-faq-item${isOpen ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="nv-faq-trigger"
                  onClick={() => {
                    setSelectedIdx(idx);
                    setActiveTab('items');
                  }}
                >
                  <span className="nv-faq-trigger-left">
                    <span className="nv-faq-bubble">
                      <MessageSquare size={14} />
                    </span>
                    <span className="nv-faq-q">{item.question || `Question ${idx + 1}`}</span>
                  </span>
                  <ChevronDown
                    size={16}
                    className={`nv-faq-chevron${isOpen ? ' rotated' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="nv-faq-answer">
                    <p>{item.answer || 'Enter the answer below...'}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['items', `FAQ Items (${data.items.length})`],
            ['header', 'Section Heading'],
          ] as Array<[FaqTab, string]>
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
              placeholder="Frequently Asked Visa Questions"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Optional Intro Line</label>
            <input
              value={data.intro}
              onChange={(e) => update({ intro: e.target.value })}
              placeholder="Leave blank to match the clean heading-only layout on /nepal-visa"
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
                <span className="nv-chip-num">Q{idx + 1}</span>
                <span className="nv-chip-truncate">{it.question || `Question ${idx + 1}`}</span>
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
              <Plus size={13} /> Add Visa FAQ
            </button>
          </div>

          {selectedItem && (
            <div className="nv-editor-box">
              <div className="nv-editor-box-head">
                <strong>Editing Question {safeIdx + 1}</strong>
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
                    title="Remove FAQ"
                    disabled={data.items.length <= 1}
                    onClick={() => removeItem(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label>Question</label>
                <input
                  value={selectedItem.question}
                  onChange={(e) => updateItem(safeIdx, { question: e.target.value })}
                />
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Answer</label>
                <RichTextarea
                  rows={3}
                  value={selectedItem.answer}
                  onChange={(e) => updateItem(safeIdx, { answer: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
