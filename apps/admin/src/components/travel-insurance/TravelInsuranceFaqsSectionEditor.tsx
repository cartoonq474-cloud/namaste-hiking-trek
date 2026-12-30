import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_TRAVEL_INSURANCE_FAQS_DATA,
  InsuranceFaqItem,
  normalizeTravelInsuranceFaqsData,
  serializeTravelInsuranceFaqsContent,
  TravelInsuranceFaqsData,
} from '../../lib/travelInsurancePresets';
import type { TravelInsuranceSectionEditorBaseProps } from './TravelInsuranceSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function TravelInsuranceFaqsSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelInsuranceSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeTravelInsuranceFaqsData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: TravelInsuranceFaqsData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeTravelInsuranceFaqsContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelInsuranceFaqsData>) {
    commit({ ...data, ...patch });
  }

  function updateItem(idx: number, patch: Partial<InsuranceFaqItem>) {
    const items = data.items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    update({ items });
  }

  function addItem() {
    const items: InsuranceFaqItem[] = [
      ...data.items,
      {
        question: 'New Insurance Question?',
        answer: 'Clear, field-verified answer from our Kathmandu operations team.',
      },
    ];
    update({ items });
    setSelectedIdx(items.length - 1);
  }

  function removeItem(idx: number) {
    if (data.items.length <= 1) return;
    const items = data.items.filter((_, i) => i !== idx);
    update({ items });
    setSelectedIdx(Math.max(0, Math.min(selectedIdx, items.length - 1)));
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    const items = [...data.items];
    const [moved] = items.splice(idx, 1);
    items.splice(target, 0, moved);
    update({ items });
    setSelectedIdx(target);
  }

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.items.length - 1));
  const activeItem = data.items[safeIdx];

  return (
    <div className="home-hero-studio ins-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 7 · Insurance FAQ Accordion (#{data.anchorId})</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#faqs</code> on <code>/travel-insurance</code> — interactive <code>.faq-frame-container</code> accordion with speech-bubble icon badges and automatic FAQPage JSON-LD schema output. Click any question to expand and edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TRAVEL_INSURANCE_FAQS_DATA })}
          >
            <RotateCcw size={13} /> Reset FAQ Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard FAQ Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="ins-studio-canvas-surface">
        <div className="ins-studio-section-head">
          <h3 className="ins-studio-section-title">{data.heading}</h3>
        </div>

        <div className="ins-studio-faq-frame">
          {data.items.map((item, idx) => {
            const isOpen = safeIdx === idx;
            return (
              <div
                key={`faq-${idx}`}
                className={`ins-studio-faq-item${isOpen ? ' is-selected' : ''}`}
              >
                <button
                  type="button"
                  className="ins-studio-faq-header"
                  onClick={() => setSelectedIdx(idx)}
                >
                  <span className="ins-studio-faq-left">
                    <span className="ins-studio-faq-bubble">
                      <MessageSquare size={14} />
                    </span>
                    <span className="ins-studio-faq-q">
                      {item.question || 'Untitled question'}
                    </span>
                  </span>
                  {isOpen ? (
                    <ChevronDown size={15} style={{ color: '#059669' }} />
                  ) : (
                    <ChevronRight size={15} style={{ color: '#64748b' }} />
                  )}
                </button>
                {isOpen && (
                  <div className="ins-studio-faq-body">{item.answer}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Panel */}
      <div className="about-studio-panel">
        <div className="cms-form-grid" style={{ marginBottom: 14 }}>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>FAQ Section Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              placeholder="Insurance FAQs"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>HTML Anchor ID</label>
            <input
              value={data.anchorId}
              onChange={(e) =>
                update({ anchorId: e.target.value.replace(/^#/, '') })
              }
              placeholder="faqs"
            />
          </div>
        </div>

        <div className="eq-studio-items-editor-split">
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <strong style={{ fontSize: '0.82rem', color: '#334155' }}>
                Questions ({data.items.length})
              </strong>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={addItem}
              >
                <Plus size={13} /> Add FAQ
              </button>
            </div>
            <div className="eq-studio-items-rail">
              {data.items.map((item, idx) => (
                <button
                  key={`rail-faq-${idx}`}
                  type="button"
                  className={`eq-studio-rail-btn${safeIdx === idx ? ' active' : ''}`}
                  onClick={() => setSelectedIdx(idx)}
                >
                  <span className="eq-studio-rail-num">{idx + 1}</span>
                  <span
                    style={{
                      minWidth: 0,
                      flex: 1,
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: '#0f172a',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.question || 'Untitled question'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {activeItem && (
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <strong style={{ fontSize: '0.86rem', color: '#0f172a' }}>
                  Editing FAQ #{safeIdx + 1}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === 0}
                    onClick={() => moveItem(safeIdx, -1)}
                    title="Move up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === data.items.length - 1}
                    onClick={() => moveItem(safeIdx, 1)}
                    title="Move down"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.items.length <= 1}
                    onClick={() => removeItem(safeIdx)}
                    title="Remove FAQ"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label>Question</label>
                <input
                  value={activeItem.question}
                  onChange={(e) =>
                    updateItem(safeIdx, { question: e.target.value })
                  }
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Answer</label>
                <RichTextarea
                  rows={4}
                  value={activeItem.answer}
                  onChange={(e) =>
                    updateItem(safeIdx, { answer: e.target.value })
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
