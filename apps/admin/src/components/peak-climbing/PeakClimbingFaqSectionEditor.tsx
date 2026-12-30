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
  DEFAULT_PEAK_CLIMBING_FAQ_DATA,
  normalizePeakClimbingFaqData,
  PeakClimbingFaqData,
  PeakFaqItem,
  serializePeakClimbingFaqContent,
} from '../../lib/peakClimbingPresets';
import type { PeakClimbingSectionEditorBaseProps } from './PeakClimbingSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FaqTab = 'faqs' | 'planner';

export function PeakClimbingFaqSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PeakClimbingSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FaqTab>('faqs');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const data = useMemo(
    () => normalizePeakClimbingFaqData(contentJson, heading),
    [contentJson, heading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.items.length - 1));
  const selectedFaq = data.items[safeIdx] || null;

  function commit(next: PeakClimbingFaqData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializePeakClimbingFaqContent(contentJson, next),
    });
  }

  function updateFaq(index: number, patch: Partial<PeakFaqItem>) {
    commit({
      ...data,
      items: data.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  }

  function moveFaq(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= data.items.length) return;
    const copy = [...data.items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, items: copy });
    setSelectedIdx(target);
  }

  function addFaq() {
    const nextItem: PeakFaqItem = {
      id: `faq-${Date.now()}`,
      question: 'Can I rent crampons, mountaineering boots, and down gear in Kathmandu?',
      answer:
        'Yes—our climbing Sherpa accompanies you in Thamel before departure to verify proper B2/B3 boot fit, crampon adjustment, harness sizing, and cold-weather layering.',
    };
    const nextItems = [...data.items, nextItem];
    commit({ ...data, items: nextItems });
    setSelectedIdx(nextItems.length - 1);
    setActiveTab('faqs');
  }

  function removeFaq(index: number) {
    commit({ ...data, items: data.items.filter((_, i) => i !== index) });
    setSelectedIdx(Math.max(0, index - 1));
  }

  return (
    <div className="home-hero-studio pc-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · Peak Climbing FAQ &amp; Sticky Specialist Planner</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#peak-climbing-faq</code> (<code>.region-faq-grid</code>) on{' '}
            <code>peak-climbing-nepal.html</code> — expandable FAQ accordion on the left (with
            automatic FAQPage JSON-LD schema) paired with the sticky Trek Specialist planner card on
            the right. Click any question or the planner card to edit.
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
            onClick={() => {
              commit({
                ...DEFAULT_PEAK_CLIMBING_FAQ_DATA,
                items: DEFAULT_PEAK_CLIMBING_FAQ_DATA.items.map((f) => ({ ...f })),
              });
              setSelectedIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load Live Defaults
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
      <div className={`pc-studio-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}>
        <h3 className="pc-studio-section-title" style={{ marginBottom: 16 }}>
          {data.heading}
        </h3>

        <div className="pc-faq-grid">
          <div className="pc-faq-frame">
            {data.items.map((item, idx) => {
              const isOpen = safeIdx === idx;
              return (
                <div
                  key={item.id || idx}
                  className={`pc-faq-item${activeTab === 'faqs' && isOpen ? ' is-selected' : ''}`}
                >
                  <button
                    type="button"
                    className="pc-faq-trigger"
                    onClick={() => {
                      setSelectedIdx(idx);
                      setActiveTab('faqs');
                    }}
                  >
                    <span className="pc-faq-trigger-left">
                      <span className="pc-faq-bubble">
                        <MessageSquare size={13} />
                      </span>
                      <span className="pc-faq-q">{item.question}</span>
                    </span>
                    <ChevronDown
                      size={15}
                      style={{
                        color: '#047857',
                        transform: isOpen ? 'rotate(180deg)' : 'none',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  {isOpen && <div className="pc-faq-a">{item.answer}</div>}
                </div>
              );
            })}
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`pc-planner-card${activeTab === 'planner' ? ' is-selected' : ''}`}
            onClick={() => setActiveTab('planner')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('planner')}
          >
            <div className="pc-planner-icon">
              <Phone size={20} />
            </div>
            <h4 className="pc-planner-title">{data.plannerTitle}</h4>
            <p className="pc-planner-desc">{data.plannerDescription}</p>
            <span className="pc-planner-btn">{data.plannerCtaLabel}</span>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'faqs' ? ' active' : ''}`}
          onClick={() => setActiveTab('faqs')}
        >
          FAQ Questions ({data.items.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'planner' ? ' active' : ''}`}
          onClick={() => setActiveTab('planner')}
        >
          Sticky Specialist Planner Card
        </button>
      </div>

      {activeTab === 'faqs' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => commit({ ...data, heading: e.target.value })}
            />
          </div>

          <div className="pc-item-pills">
            {data.items.map((item, idx) => (
              <button
                key={item.id || idx}
                type="button"
                className={`pc-item-pill${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                Q{idx + 1}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addFaq}>
              <Plus size={13} /> Add Question
            </button>
          </div>

          {selectedFaq ? (
            <>
              <div className="pc-item-toolbar">
                <strong style={{ fontSize: '0.86rem', color: '#0c2b4e' }}>
                  Editing Question {safeIdx + 1}
                </strong>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === 0}
                    onClick={() => moveFaq(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeIdx === data.items.length - 1}
                    onClick={() => moveFaq(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeFaq(safeIdx)}
                  >
                    <Trash2 size={13} /> Remove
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
            </>
          ) : (
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
              No FAQ questions yet. Click &ldquo;Add Question&rdquo; above.
            </p>
          )}
        </div>
      )}

      {activeTab === 'planner' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Planner Card Title</label>
            <input
              value={data.plannerTitle}
              onChange={(e) => commit({ ...data, plannerTitle: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Planner Card Description</label>
            <RichTextarea
              rows={3}
              value={data.plannerDescription}
              onChange={(e) => commit({ ...data, plannerDescription: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Planner CTA Button Label</label>
              <input
                value={data.plannerCtaLabel}
                onChange={(e) => commit({ ...data, plannerCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Planner Button Action</label>
              <select
                value={data.plannerCtaMode}
                onChange={(e) =>
                  commit({
                    ...data,
                    plannerCtaMode: e.target.value === 'link' ? 'link' : 'inquiry',
                  })
                }
              >
                <option value="inquiry">Open Inquiry Modal (.open-inquiry-btn)</option>
                <option value="link">Navigate to Custom URL</option>
              </select>
            </div>
          </div>
          {data.plannerCtaMode === 'link' && (
            <div className="form-field" style={{ marginTop: 12, marginBottom: 0 }}>
              <label>Planner Destination URL</label>
              <input
                value={data.plannerCtaHref}
                onChange={(e) => commit({ ...data, plannerCtaHref: e.target.value })}
                placeholder="custom-plan"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
