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
  DEFAULT_REGIONS_HUB_FAQ_CTA_DATA,
  normalizeRegionsHubFaqCtaData,
  RegionsHubFaqCtaData,
  serializeRegionsHubFaqCtaContent,
} from '../../lib/trekkingRegionsPresets';
import type { RegionsHubSectionEditorBaseProps } from './RegionsHubSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FaqCtaTab = 'faqs' | 'cta';

export function RegionsHubFaqCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RegionsHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FaqCtaTab>('faqs');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const data = useMemo(
    () => normalizeRegionsHubFaqCtaData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeFaqIdx = Math.min(openFaqIdx, Math.max(0, data.faqs.length - 1));
  const activeFaq = data.faqs[safeFaqIdx];

  function commit(next: RegionsHubFaqCtaData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeRegionsHubFaqCtaContent(contentJson, next),
    });
  }

  function update(patch: Partial<RegionsHubFaqCtaData>) {
    commit({ ...data, ...patch });
  }

  function moveFaq(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.faqs.length) return;
    const copy = [...data.faqs];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ faqs: copy });
    setOpenFaqIdx(target);
  }

  return (
    <div className="home-hero-studio rhub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 9 · Regions FAQ Accordion &amp; Specialist CTA Card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.faq-frame-container</code> and <code>.hub-cta-card</code> on{' '}
            <code>/trekking-regions-nepal</code> — 5 expandable region FAQs (auto-emitting FAQPage
            schema) followed by the Kathmandu specialist consultation card.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REGIONS_HUB_FAQ_CTA_DATA,
                faqs: DEFAULT_REGIONS_HUB_FAQ_CTA_DATA.faqs.map((f) => ({ ...f })),
              })
            }
          >
            <RotateCcw size={13} /> Load FAQ &amp; CTA Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard FAQ Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="rhub-white-canvas">
        <div className="rhub-section-head-preview">
          <h4>{data.heading}</h4>
        </div>

        <div className="rhub-faq-frame">
          {data.faqs.map((faq, idx) => {
            const isOpen = safeFaqIdx === idx;
            return (
              <div
                key={idx}
                className={`rhub-faq-item${isOpen ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="rhub-faq-header"
                  onClick={() => {
                    setOpenFaqIdx(idx);
                    setActiveTab('faqs');
                  }}
                >
                  <span className="rhub-faq-left">
                    <span className="rhub-faq-bubble">
                      <MessageSquare size={13} />
                    </span>
                    <span className="rhub-faq-q">{faq.question || 'FAQ Question'}</span>
                  </span>
                  <ChevronDown
                    size={15}
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.16s ease',
                      color: '#64748b',
                    }}
                  />
                </button>
                {isOpen && <div className="rhub-faq-body">{faq.answer}</div>}
              </div>
            );
          })}
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`rhub-cta-card-preview rhub-zone${activeTab === 'cta' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('cta')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('cta')}
        >
          <div className="rhub-cta-copy-preview">
            <h5>{data.ctaHeading}</h5>
            <p>{data.ctaDescription}</p>
          </div>
          <div className="rhub-cta-actions-preview">
            <span className="rhub-btn-primary-preview rhub-btn-primary-preview--sm">
              {data.ctaPrimaryLabel}
            </span>
            <span className="rhub-btn-secondary-preview">{data.ctaSecondaryLabel}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'faqs' ? ' active' : ''}`}
          onClick={() => setActiveTab('faqs')}
        >
          FAQ Accordion ({data.faqs.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cta' ? ' active' : ''}`}
          onClick={() => setActiveTab('cta')}
        >
          Specialist CTA Banner
        </button>
      </div>

      {activeTab === 'faqs' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>FAQ Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>

          {activeFaq && (
            <div className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>
                  Editing FAQ #{safeFaqIdx + 1} of {data.faqs.length}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeFaqIdx === 0}
                    onClick={() => moveFaq(safeFaqIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeFaqIdx === data.faqs.length - 1}
                    onClick={() => moveFaq(safeFaqIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  {data.faqs.length > 1 && (
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() => {
                        update({ faqs: data.faqs.filter((_, i) => i !== safeFaqIdx) });
                        setOpenFaqIdx(Math.max(0, safeFaqIdx - 1));
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label>Question</label>
                <input
                  value={activeFaq.question}
                  onChange={(e) =>
                    update({
                      faqs: data.faqs.map((f, i) =>
                        i === safeFaqIdx ? { ...f, question: e.target.value } : f
                      ),
                    })
                  }
                />
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Answer</label>
                <RichTextarea
                  rows={3}
                  value={activeFaq.answer}
                  onChange={(e) =>
                    update({
                      faqs: data.faqs.map((f, i) =>
                        i === safeFaqIdx ? { ...f, answer: e.target.value } : f
                      ),
                    })
                  }
                />
              </div>
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() => {
              const next = [
                ...data.faqs,
                { question: 'New Region FAQ Question?', answer: 'Provide a clear, practical answer.' },
              ];
              update({ faqs: next });
              setOpenFaqIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add FAQ Item
          </button>
        </div>
      )}

      {activeTab === 'cta' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>CTA Card Heading</label>
            <input
              value={data.ctaHeading}
              onChange={(e) => update({ ctaHeading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>CTA Supporting Copy</label>
            <RichTextarea
              rows={2}
              value={data.ctaDescription}
              onChange={(e) => update({ ctaDescription: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Button Label</label>
              <input
                value={data.ctaPrimaryLabel}
                onChange={(e) => update({ ctaPrimaryLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Primary Button Action</label>
              <select
                value={data.ctaPrimaryAction}
                onChange={(e) =>
                  update({ ctaPrimaryAction: e.target.value as 'inquiry' | 'link' })
                }
              >
                <option value="inquiry">Open Inquiry Modal (.open-inquiry-btn)</option>
                <option value="link">Navigate to URL</option>
              </select>
            </div>
            {data.ctaPrimaryAction === 'link' && (
              <div className="form-field">
                <label>Primary Button URL</label>
                <input
                  value={data.ctaPrimaryUrl}
                  onChange={(e) => update({ ctaPrimaryUrl: e.target.value })}
                />
              </div>
            )}
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Button Label</label>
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
