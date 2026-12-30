import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  MessageSquare,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_WHY_US_FAQ_DATA,
  normalizeWhyUsFaqData,
  serializeWhyUsFaqContent,
  WhyUsFaqData,
} from '../../lib/whyUsPresets';
import type { WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function WhyUsFaqSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [openIdx, setOpenIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeWhyUsFaqData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsFaqData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeWhyUsFaqContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsFaqData>) {
    commit({ ...data, ...patch });
  }

  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    const copy = [...data.items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ items: copy });
    setOpenIdx(target);
  }

  const validCount = data.items.filter((i) => i.question.trim() && i.answer.trim()).length;

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 11 · 8 Critical Trekker FAQs (#faq)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#faq</code> (<code>.faq-frame-container</code>) on <code>/why-us</code> — framed 900px accordion covering AMS protocols, Lukla flight contingencies, porter welfare, deposits, free gear, diets, and direct booking, with automatic <code>FAQPage</code> JSON-LD output.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <span className="about-studio-schema-pill">
            <CheckCircle2 size={13} /> {validCount}/{data.items.length} FAQPage Schema Ready
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_FAQ_DATA,
                items: DEFAULT_WHY_US_FAQ_DATA.items.map((i) => ({ ...i })),
              })
            }
          >
            <RotateCcw size={13} /> Load 8 Why Us FAQs
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard FAQ List
            </button>
          )}
        </div>
      </div>

      {/* Live Framed Accordion Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>
        <div className="about-studio-faq-frame">
          {data.items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className={`about-studio-faq-item${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="about-studio-faq-head"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                >
                  <span className="about-studio-faq-left">
                    <span className="about-studio-faq-bubble">
                      <MessageSquare size={13} />
                    </span>
                    <span className="about-studio-faq-q">
                      {item.question || 'Untitled question…'}
                    </span>
                  </span>
                  <ChevronDown
                    size={16}
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.2s ease',
                      flexShrink: 0,
                    }}
                  />
                </button>
                {isOpen && (
                  <div className="about-studio-faq-body">
                    {item.answer || 'Add a detailed answer below…'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Section Subheading</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        </div>

        {data.items.map((item, idx) => (
          <div key={idx} className="nht-repeat-item" style={{ marginBottom: 10 }}>
            <div className="nht-repeat-item-head">
              <span>Question #{idx + 1}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={idx === data.items.length - 1}
                  onClick={() => move(idx, 1)}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.items.length <= 1}
                  onClick={() => update({ items: data.items.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="form-field">
              <label>Question</label>
              <input
                value={item.question}
                onChange={(e) =>
                  update({
                    items: data.items.map((x, i) =>
                      i === idx ? { ...x, question: e.target.value } : x
                    ),
                  })
                }
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Answer</label>
              <RichTextarea
                rows={3}
                value={item.answer}
                onChange={(e) =>
                  update({
                    items: data.items.map((x, i) =>
                      i === idx ? { ...x, answer: e.target.value } : x
                    ),
                  })
                }
              />
            </div>
          </div>
        ))}

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            const next = [...data.items, { question: '', answer: '' }];
            update({ items: next });
            setOpenIdx(next.length - 1);
          }}
        >
          <Plus size={14} /> Add FAQ Question
        </button>
      </div>
    </div>
  );
}
