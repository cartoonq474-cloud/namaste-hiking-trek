import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  MessageSquare,
  Monitor,
  Phone,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_RESTRICTED_AREA_FAQ_DATA,
  normalizeRestrictedAreaFaqData,
  RestrictedAreaFaqData,
  RestrictedAreaFaqItem,
  serializeRestrictedAreaFaqContent,
} from '../../lib/restrictedAreaPresets';
import {
  moveArrayItem,
  type RestrictedAreaSectionEditorBaseProps,
} from './RestrictedAreaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FaqFocus = 'faq' | 'planner';

export function RestrictedAreaFaqSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RestrictedAreaSectionEditorBaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [focus, setFocus] = useState<FaqFocus>('faq');
  const [openIdx, setOpenIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeRestrictedAreaFaqData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(openIdx, Math.max(0, data.items.length - 1));
  const selectedFaq = data.items[safeIdx];

  function commit(next: RestrictedAreaFaqData) {
    onChange({
      heading: next.heading || null,
      subheading: next.subtitle || null,
      contentJson: serializeRestrictedAreaFaqContent(contentJson, next),
    });
  }

  function updateFaq(idx: number, patch: Partial<RestrictedAreaFaqItem>) {
    commit({
      ...data,
      items: data.items.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    });
  }

  function addFaq() {
    const nextItems = [...data.items, { question: 'New Restricted Area Question?', answer: '' }];
    commit({ ...data, items: nextItems });
    setOpenIdx(nextItems.length - 1);
    setFocus('faq');
  }

  function removeFaq(idx: number) {
    const nextItems = data.items.filter((_, i) => i !== idx);
    commit({ ...data, items: nextItems });
    setOpenIdx(Math.max(0, Math.min(safeIdx, nextItems.length - 1)));
  }

  return (
    <div className="home-hero-studio ra-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · FAQ Accordion ({data.items.length}) &amp; Sticky Planner Card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#restricted-area-faq</code> — 2-column <code>.region-faq-grid</code> pairing the expandable RAP FAQ accordion (outputs FAQPage JSON-LD schema) on the left with the sticky Trek Specialist consultation card on the right.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <div className="home-nl-viewport-toggle" role="group" aria-label="Preview viewport">
            <button
              type="button"
              className={`home-nl-viewport-btn${viewport === 'desktop' ? ' active' : ''}`}
              onClick={() => setViewport('desktop')}
            >
              <Monitor size={13} />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              className={`home-nl-viewport-btn${viewport === 'mobile' ? ' active' : ''}`}
              onClick={() => setViewport('mobile')}
            >
              <Smartphone size={13} />
              <span>Mobile</span>
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_RESTRICTED_AREA_FAQ_DATA,
                items: DEFAULT_RESTRICTED_AREA_FAQ_DATA.items.map((i) => ({ ...i })),
              })
            }
          >
            <RotateCcw size={13} /> Load 8 Live FAQs
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={addFaq}>
            <Plus size={13} /> Add FAQ
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard FAQ Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className={`ra-studio-surface-white${viewport === 'mobile' ? ' ra-studio-mobile-frame' : ''}`}>
        <div className="ra-studio-section-header ra-studio-section-header--left">
          <h3 className="ra-studio-section-title">{data.heading}</h3>
          {data.subtitle && <p className="ra-studio-section-subtitle">{data.subtitle}</p>}
        </div>

        <div className="ra-faq-preview-grid">
          <div className="ra-faq-frame">
            {data.items.map((item, idx) => {
              const isOpen = safeIdx === idx;
              return (
                <div key={idx} className={`ra-faq-item${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="ra-faq-item-head"
                    onClick={() => {
                      setOpenIdx(idx);
                      setFocus('faq');
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                      <span className="ra-faq-bubble">
                        <MessageSquare size={12} />
                      </span>
                      <span>{item.question || `Question #${idx + 1}`}</span>
                    </span>
                    <ChevronDown
                      size={15}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : undefined,
                        transition: 'transform 0.15s ease',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div className="ra-faq-answer">
                      {item.answer || 'Add a clear answer for trekkers.'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`ra-planner-preview${focus === 'planner' ? ' is-selected' : ''}`}
            onClick={() => setFocus('planner')}
            onKeyDown={(e) => e.key === 'Enter' && setFocus('planner')}
          >
            <div className="ra-planner-icon">
              <Phone size={20} />
            </div>
            <h4 className="ra-planner-title">{data.plannerTitle}</h4>
            <p className="ra-planner-desc">{data.plannerDescription}</p>
            <div className="ra-btn-primary-preview" style={{ width: '100%' }}>
              {data.plannerCtaLabel}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: FAQ Items vs Sticky Planner Card */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${focus === 'faq' ? ' active' : ''}`}
          onClick={() => setFocus('faq')}
        >
          FAQ Accordion ({data.items.length} Questions)
        </button>
        <button
          type="button"
          className={`about-studio-tab${focus === 'planner' ? ' active' : ''}`}
          onClick={() => setFocus('planner')}
        >
          Sticky Specialist Planner Card
        </button>
      </div>

      {focus === 'faq' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading</label>
              <input
                value={data.heading}
                onChange={(e) => commit({ ...data, heading: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Optional Subtitle</label>
              <input
                value={data.subtitle}
                onChange={(e) => commit({ ...data, subtitle: e.target.value })}
                placeholder="Optional intro beneath heading"
              />
            </div>
          </div>

          {selectedFaq && (
            <div className="trek-studio-repeater-card" style={{ marginBottom: 0 }}>
              <div className="trek-studio-repeater-head">
                <strong>Editing Question #{safeIdx + 1} of {data.items.length}</strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === 0}
                    onClick={() => {
                      commit({ ...data, items: moveArrayItem(data.items, safeIdx, safeIdx - 1) });
                      setOpenIdx(safeIdx - 1);
                    }}
                  >
                    <ArrowUp size={13} /> Up
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === data.items.length - 1}
                    onClick={() => {
                      commit({ ...data, items: moveArrayItem(data.items, safeIdx, safeIdx + 1) });
                      setOpenIdx(safeIdx + 1);
                    }}
                  >
                    <ArrowDown size={13} /> Down
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeFaq(safeIdx)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
              <div className="form-field">
                <label>Question</label>
                <input
                  value={selectedFaq.question}
                  onChange={(e) => updateFaq(safeIdx, { question: e.target.value })}
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Answer</label>
                <RichTextarea
                  rows={4}
                  value={selectedFaq.answer}
                  onChange={(e) => updateFaq(safeIdx, { answer: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {focus === 'planner' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Planner Card Title</label>
              <input
                value={data.plannerTitle}
                onChange={(e) => commit({ ...data, plannerTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Planner CTA Button Label</label>
              <input
                value={data.plannerCtaLabel}
                onChange={(e) => commit({ ...data, plannerCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Button Action Mode</label>
              <select
                value={data.plannerOpensModal ? 'modal' : 'link'}
                onChange={(e) =>
                  commit({ ...data, plannerOpensModal: e.target.value === 'modal' })
                }
              >
                <option value="modal">Open Inquiry Modal (.open-inquiry-btn)</option>
                <option value="link">Navigate to Custom Link</option>
              </select>
            </div>
            <div className="form-field">
              <label>{data.plannerOpensModal ? 'Inquiry Modal Subject' : 'Link URL'}</label>
              {data.plannerOpensModal ? (
                <input
                  value={data.plannerInquiryTitle}
                  onChange={(e) => commit({ ...data, plannerInquiryTitle: e.target.value })}
                />
              ) : (
                <input
                  value={data.plannerCtaHref}
                  onChange={(e) => commit({ ...data, plannerCtaHref: e.target.value })}
                  placeholder="/custom-plan"
                />
              )}
            </div>
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Planner Card Description</label>
            <RichTextarea
              rows={3}
              value={data.plannerDescription}
              onChange={(e) => commit({ ...data, plannerDescription: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
