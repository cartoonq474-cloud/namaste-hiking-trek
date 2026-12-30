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
  DEFAULT_TRAVEL_GUIDE_FAQS_DATA,
  normalizeTravelGuideFaqsData,
  serializeTravelGuideFaqsContent,
  TravelGuideFaqItem,
  TravelGuideFaqsData,
} from '../../lib/travelGuidePresets';
import type { TravelGuideSectionEditorBaseProps } from './TravelGuideSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FaqTab = 'header' | 'items';

export function TravelGuideFaqsSectionEditor({
  heading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FaqTab>('items');
  const [openPreviewIdx, setOpenPreviewIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeTravelGuideFaqsData(contentJson, heading),
    [contentJson, heading]
  );

  function commit(next: TravelGuideFaqsData) {
    onChange({
      heading: next.heading,
      subheading: null,
      contentJson: serializeTravelGuideFaqsContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuideFaqsData>) {
    commit({ ...data, ...patch });
  }

  function updateItem(idx: number, patch: Partial<TravelGuideFaqItem>) {
    update({
      items: data.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    });
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    const next = [...data.items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    update({ items: next });
    setOpenPreviewIdx(target);
  }

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · Frequently Asked Travel Guide Questions (#faqs)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#faqs</code> (<code>.faq-frame-container</code>) on <code>nepal-travel-guide.html</code> — framed accordion cards with emerald message-bubble icons, expandable answers, and optional inline guide links (plus automatic FAQPage JSON-LD schema on render).
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_TRAVEL_GUIDE_FAQS_DATA,
                items: DEFAULT_TRAVEL_GUIDE_FAQS_DATA.items.map((i) => ({ ...i })),
              })
            }
          >
            <RotateCcw size={13} /> Load FAQ Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard FAQ Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring .faq-frame-container */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-article-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="about-studio-left-h3" style={{ marginBottom: 0 }}>
            {data.heading}
          </h3>
        </div>

        <div className="tg-studio-faq-frame">
          {data.items.map((item, idx) => {
            const isOpen = openPreviewIdx === idx;
            return (
              <div key={idx} className={`tg-studio-faq-item${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="tg-studio-faq-header"
                  onClick={() => {
                    setActiveTab('items');
                    setOpenPreviewIdx(isOpen ? -1 : idx);
                  }}
                >
                  <span className="tg-studio-faq-left">
                    <span className="tg-studio-faq-bubble">
                      <MessageSquare size={13} />
                    </span>
                    <span className="tg-studio-faq-q">
                      {item.question || `Question ${idx + 1}`}
                    </span>
                  </span>
                  <ChevronDown
                    size={16}
                    className={`tg-studio-faq-chev${isOpen ? ' is-rotated' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="tg-studio-faq-body">
                    <p>{item.answer}</p>
                    {item.linkLabel && item.linkUrl && (
                      <span className="tg-studio-inline-link-pill">
                        {item.linkLabel} → ({item.linkUrl})
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Section Heading
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'items' ? ' active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          FAQ Items ({data.items.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>FAQ Section H2 Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'items' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
            {data.items.map((item, idx) => (
              <div
                key={idx}
                className={`nht-repeat-item${openPreviewIdx === idx ? ' is-selected-card' : ''}`}
                onClick={() => setOpenPreviewIdx(idx)}
              >
                <div className="nht-repeat-head">
                  <strong>FAQ {idx + 1}</strong>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveItem(idx, -1);
                      }}
                      title="Move up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={idx === data.items.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveItem(idx, 1);
                      }}
                      title="Move down"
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
                      title="Remove FAQ"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="form-field">
                  <label>Question</label>
                  <input
                    value={item.question}
                    onChange={(e) => updateItem(idx, { question: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Answer</label>
                  <RichTextarea
                    rows={3}
                    value={item.answer}
                    onChange={(e) => updateItem(idx, { answer: e.target.value })}
                  />
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Optional Highlighted Guide Link Label</label>
                    <input
                      value={item.linkLabel || ''}
                      onChange={(e) => updateItem(idx, { linkLabel: e.target.value })}
                      placeholder="e.g. Nepal Visa Guide"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Optional Guide URL</label>
                    <input
                      value={item.linkUrl || ''}
                      onChange={(e) => updateItem(idx, { linkUrl: e.target.value })}
                      placeholder="e.g. nepal-visa"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const next = [
                ...data.items,
                { question: 'New Travel Guide Question?', answer: '' },
              ];
              update({ items: next });
              setOpenPreviewIdx(next.length - 1);
            }}
          >
            <Plus size={14} /> Add FAQ Question
          </button>
        </div>
      )}
    </div>
  );
}
