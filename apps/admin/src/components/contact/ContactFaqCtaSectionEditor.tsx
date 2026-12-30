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
  ContactFaqCtaData,
  DEFAULT_CONTACT_FAQ_CTA_DATA,
  normalizeContactFaqCtaData,
  serializeContactFaqCtaContent,
} from '../../lib/contactPresets';
import type { ContactSectionEditorBaseProps } from './ContactHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

type FaqTab = 'questions' | 'cta_card';

export function ContactFaqCtaSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ContactSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FaqTab>('questions');
  const [openIdx, setOpenIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeContactFaqCtaData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: ContactFaqCtaData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeContactFaqCtaContent(contentJson, next),
    });
  }

  function update(patch: Partial<ContactFaqCtaData>) {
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
    <div className="home-hero-studio about-studio-wrap contact-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 5 · Contact FAQ Accordion &amp; Specialist CTA Card Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#contact-faq</code> on <code>contact.html</code> — framed FAQ accordion with emerald chat-bubble icons (auto-generates <code>FAQPage</code> JSON-LD) paired with the bottom Specialist CTA card (<code>.hub-cta-card</code>).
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
                ...DEFAULT_CONTACT_FAQ_CTA_DATA,
                items: DEFAULT_CONTACT_FAQ_CTA_DATA.items.map((i) => ({ ...i })),
              })
            }
          >
            <RotateCcw size={13} /> Load Contact Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard FAQ List
            </button>
          )}
        </div>
      </div>

      {/* Live Preview: Framed Accordion + Specialist Hub CTA Card */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'questions' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('questions')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('questions')}
        >
          <h3>{data.heading}</h3>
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
                  onClick={() => {
                    setActiveTab('questions');
                    setOpenIdx(isOpen ? -1 : idx);
                  }}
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
                    {item.answer || 'Add an answer below…'}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {data.showCtaCard && (
          <div
            role="button"
            tabIndex={0}
            className={`contact-studio-hub-cta about-studio-zone${activeTab === 'cta_card' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('cta_card')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('cta_card')}
          >
            <div className="contact-studio-hub-cta-copy">
              <h4>{data.ctaHeading}</h4>
              <p>{data.ctaBody}</p>
            </div>
            <div className="contact-studio-hub-cta-actions">
              {data.ctaPrimaryLabel && (
                <span className="about-studio-btn-emerald">{data.ctaPrimaryLabel}</span>
              )}
              {data.ctaSecondaryLabel && (
                <span className="contact-studio-hub-cta-secondary">{data.ctaSecondaryLabel}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'questions' ? ' active' : ''}`}
          onClick={() => setActiveTab('questions')}
        >
          FAQ Accordion Items ({data.items.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cta_card' ? ' active' : ''}`}
          onClick={() => setActiveTab('cta_card')}
        >
          Bottom Specialist CTA Card ({data.showCtaCard ? 'Visible' : 'Hidden'})
        </button>
      </div>

      {activeTab === 'questions' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>FAQ Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>

          {data.items.map((item, idx) => (
            <div
              key={idx}
              className={`nht-repeat-item${openIdx === idx ? ' is-selected-card' : ''}`}
              onClick={() => setOpenIdx(idx)}
            >
              <div className="nht-repeat-item-head">
                <span>Question #{idx + 1}</span>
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
            <Plus size={14} /> Add Question
          </button>
        </div>
      )}

      {activeTab === 'cta_card' && (
        <div className="about-studio-panel">
          <div style={{ marginBottom: 14 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showCtaCard}
                onChange={(e) => update({ showCtaCard: e.target.checked })}
              />
              <span>Show Specialist CTA Card below the FAQ accordion</span>
            </label>
          </div>
          <div className="form-field">
            <label>CTA Heading</label>
            <input
              value={data.ctaHeading}
              onChange={(e) => update({ ctaHeading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>CTA Supporting Copy</label>
            <RichTextarea
              rows={2}
              value={data.ctaBody}
              onChange={(e) => update({ ctaBody: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald Button Label</label>
              <input
                value={data.ctaPrimaryLabel}
                onChange={(e) => update({ ctaPrimaryLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Primary Button URL</label>
              <input
                value={data.ctaPrimaryUrl}
                onChange={(e) => update({ ctaPrimaryUrl: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Outline Button Label</label>
              <input
                value={data.ctaSecondaryLabel}
                onChange={(e) => update({ ctaSecondaryLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Button URL</label>
              <input
                value={data.ctaSecondaryUrl}
                onChange={(e) => update({ ctaSecondaryUrl: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
