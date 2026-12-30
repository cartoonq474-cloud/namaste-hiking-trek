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
  CareersHiringFaqData,
  DEFAULT_CAREERS_HIRING_FAQ_DATA,
  normalizeCareersHiringFaqData,
  serializeCareersHiringFaqContent,
} from '../../lib/careersPresets';
import type { CareersSectionEditorBaseProps } from './CareersSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

export function CareersHiringFaqSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CareersSectionEditorBaseProps) {
  const [openIdx, setOpenIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeCareersHiringFaqData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CareersHiringFaqData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeCareersHiringFaqContent(contentJson, next),
    });
  }

  function update(patch: Partial<CareersHiringFaqData>) {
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
    <div className="home-hero-studio careers-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 6 · Hiring FAQ Framed Accordion</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.faq-frame-container</code> on <code>careers.html</code> — white section with framed accordion rows, emerald message-bubble icons, and automatic <code>FAQPage</code> rich-snippet schema support.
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
                ...DEFAULT_CAREERS_HIRING_FAQ_DATA,
                items: DEFAULT_CAREERS_HIRING_FAQ_DATA.items.map((i) => ({ ...i })),
              })
            }
          >
            <RotateCcw size={13} /> Load Careers Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard FAQ List
            </button>
          )}
        </div>
      </div>

      {/* Live Framed Accordion Preview */}
      <div className="about-studio-surface">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          {data.subheading && <p className="about-studio-muted-p">{data.subheading}</p>}
        </div>

        <div className="about-studio-faq-frame">
          {data.items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`about-studio-faq-item${isOpen ? ' is-open' : ''}`}
              >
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
                      {item.question || 'Untitled hiring question…'}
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
                    {item.answer || 'Add an answer below…'}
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
            <label>Optional Subheading</label>
            <input
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
              placeholder="Leave blank to match live careers.html"
            />
          </div>
        </div>

        {data.items.map((item, idx) => (
          <div
            key={idx}
            className={`nht-repeat-item${openIdx === idx ? ' is-selected-card' : ''}`}
            onClick={() => setOpenIdx(idx)}
          >
            <div className="nht-repeat-item-head">
              <span>Hiring Question #{idx + 1}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={idx === 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    move(idx, -1);
                  }}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={idx === data.items.length - 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    move(idx, 1);
                  }}
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    update({ items: data.items.filter((_, i) => i !== idx) });
                  }}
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
                    items: data.items.map((it, i) =>
                      i === idx ? { ...it, question: e.target.value } : it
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
                    items: data.items.map((it, i) =>
                      i === idx ? { ...it, answer: e.target.value } : it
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
          <Plus size={14} /> Add Hiring Question
        </button>
      </div>
    </div>
  );
}
