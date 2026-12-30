import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  MessageSquare,
  Plus,
  RotateCcw,
  ShieldPlus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_MEDKIT_FAQ_CTA_DATA,
  MedicalKitFaqCtaData,
  normalizeMedkitFaqCtaData,
  serializeMedkitFaqCtaContent,
} from '../../lib/medicalKitPresets';
import type { MedicalKitSectionEditorBaseProps } from './MedicalKitSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FaqTab = 'header' | 'faqs' | 'cta';

export function MedicalKitFaqCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: MedicalKitSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FaqTab>('faqs');
  const [openIdx, setOpenIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeMedkitFaqCtaData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: MedicalKitFaqCtaData) {
    onChange({
      heading: next.heading,
      subheading: next.lead,
      contentJson: serializeMedkitFaqCtaContent(contentJson, next),
    });
  }

  function update(patch: Partial<MedicalKitFaqCtaData>) {
    commit({ ...data, ...patch });
  }

  function updateCta(patch: Partial<MedicalKitFaqCtaData['cta']>) {
    commit({ ...data, cta: { ...data.cta, ...patch } });
  }

  function moveFaq(idx: number, dir: -1 | 1) {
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
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 (Band 6) · Health &amp; Medical FAQs + Support CTA Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#faqs</code> on <code>recommended-medical-kit.html</code> — framed FAQ accordion with emerald chat-bubble icons (auto-generates <code>FAQPage</code> JSON-LD) paired with the dark-slate Kathmandu medical support CTA banner (<code>.guide-cta-card</code>).
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <span className="about-studio-schema-pill">
            <CheckCircle2 size={13} /> {validCount}/{data.items.length} FAQPage Ready
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_MEDKIT_FAQ_CTA_DATA,
                items: DEFAULT_MEDKIT_FAQ_CTA_DATA.items.map((i) => ({ ...i })),
                cta: { ...DEFAULT_MEDKIT_FAQ_CTA_DATA.cta },
              })
            }
          >
            <RotateCcw size={13} /> Load Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard FAQ List
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="medkit-studio-band medkit-studio-band--white">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-zone medkit-studio-band-head${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="medkit-studio-band-title">{data.heading}</h3>
          <p className="medkit-studio-band-lead">{data.lead}</p>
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
                    setActiveTab('faqs');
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

        {data.cta.visible && (
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark medkit-studio-cta-card${activeTab === 'cta' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('cta')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('cta')}
          >
            <div className="medkit-studio-cta-left">
              <div className="medkit-studio-cta-icon">
                <ShieldPlus size={22} />
              </div>
              <div>
                <h4 className="medkit-studio-cta-title">{data.cta.title}</h4>
                <p className="medkit-studio-cta-desc">{data.cta.description}</p>
              </div>
            </div>
            <div className="medkit-studio-cta-buttons">
              {data.cta.whatsappLabel && (
                <span className="medkit-studio-btn-wa">{data.cta.whatsappLabel}</span>
              )}
              {data.cta.inquiryLabel && (
                <span className="medkit-studio-btn-inquiry">{data.cta.inquiryLabel}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['header', 'Section Header'],
          ['faqs', `FAQ Accordion (${data.items.length})`],
          ['cta', 'Bottom Support CTA Banner'],
        ] as Array<[FaqTab, string]>).map(([key, label]) => (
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
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Lead Subtitle</label>
            <RichTextarea rows={2} value={data.lead} onChange={(e) => update({ lead: e.target.value })} />
          </div>
        </div>
      )}

      {activeTab === 'faqs' && (
        <div className="about-studio-panel">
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
                      moveFaq(idx, -1);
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
                      moveFaq(idx, 1);
                    }}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.items.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      update({ items: data.items.filter((_, i) => i !== idx) });
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="form-field">
                <label>Question</label>
                <input
                  value={item.question}
                  onChange={(e) => {
                    const next = [...data.items];
                    next[idx] = { ...next[idx], question: e.target.value };
                    update({ items: next });
                  }}
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Answer</label>
                <RichTextarea
                  rows={3}
                  value={item.answer}
                  onChange={(e) => {
                    const next = [...data.items];
                    next[idx] = { ...next[idx], answer: e.target.value };
                    update({ items: next });
                  }}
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
            <Plus size={13} /> Add Medical FAQ
          </button>
        </div>
      )}

      {activeTab === 'cta' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={data.cta.visible}
                onChange={(e) => updateCta({ visible: e.target.checked })}
              />
              Show High-Altitude Preparation Support CTA Card below FAQs
            </label>
          </div>
          <div className="form-field">
            <label>CTA Title</label>
            <input
              value={data.cta.title}
              onChange={(e) => updateCta({ title: e.target.value })}
              placeholder="Questions about high-altitude preparation?"
            />
          </div>
          <div className="form-field">
            <label>CTA Description</label>
            <RichTextarea
              rows={2}
              value={data.cta.description}
              onChange={(e) => updateCta({ description: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>WhatsApp Button Label</label>
              <input
                value={data.cta.whatsappLabel}
                onChange={(e) => updateCta({ whatsappLabel: e.target.value })}
                placeholder="Chat on WhatsApp"
              />
            </div>
            <div className="form-field">
              <label>WhatsApp URL</label>
              <input
                value={data.cta.whatsappUrl}
                onChange={(e) => updateCta({ whatsappUrl: e.target.value })}
                placeholder="https://wa.me/9779849009919"
              />
            </div>
            <div className="form-field">
              <label>Secondary Button Label</label>
              <input
                value={data.cta.inquiryLabel}
                onChange={(e) => updateCta({ inquiryLabel: e.target.value })}
                placeholder="Send Inquiry"
              />
            </div>
            <div className="form-field">
              <label>Secondary Button Action</label>
              <select
                value={data.cta.inquiryActionType}
                onChange={(e) =>
                  updateCta({ inquiryActionType: e.target.value as 'modal' | 'link' })
                }
              >
                <option value="modal">Open Inquiry Modal (.open-inquiry-btn)</option>
                <option value="link">Navigate to Custom URL</option>
              </select>
            </div>
          </div>
          {data.cta.inquiryActionType === 'link' && (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Button URL</label>
              <input
                value={data.cta.inquiryUrl}
                onChange={(e) => updateCta({ inquiryUrl: e.target.value })}
                placeholder="/contact"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
