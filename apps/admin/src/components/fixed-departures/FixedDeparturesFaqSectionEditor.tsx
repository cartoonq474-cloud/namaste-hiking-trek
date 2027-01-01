import { useMemo } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  DEFAULT_FIXED_DEPARTURES_FAQ_DATA,
  FixedDeparturesFaqData,
  FixedDeparturesFaqItem,
  normalizeFixedDeparturesFaqData,
  serializeFixedDeparturesFaqContent,
} from '../../lib/fixedDeparturesPresets';
import type { FixedDeparturesSectionEditorBaseProps } from './FixedDeparturesHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

export function FixedDeparturesFaqSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: FixedDeparturesSectionEditorBaseProps) {
  const data = useMemo(
    () => normalizeFixedDeparturesFaqData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: FixedDeparturesFaqData) {
    onChange({
      heading: next.heading,
      subheading: next.subtitle || null,
      contentJson: serializeFixedDeparturesFaqContent(contentJson, next),
    });
  }

  function update(patch: Partial<FixedDeparturesFaqData>) {
    commit({ ...data, ...patch });
  }

  function updateItem(idx: number, patch: Partial<FixedDeparturesFaqItem>) {
    update({
      items: data.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    });
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.items.length) return;
    const copy = [...data.items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ items: copy });
  }

  function addItem() {
    update({
      items: [...data.items, { question: 'New Fixed Departure Question?', answer: '' }],
    });
  }

  function removeItem(idx: number) {
    update({
      items: data.items.filter((_, i) => i !== idx),
    });
  }

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Fixed Departure FAQs ({data.items.length} Questions)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#faq.fd-faq-section</code> — accordion questions &amp; answers that also auto-generate <code>FAQPage</code> structured data for Google.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_FIXED_DEPARTURES_FAQ_DATA,
                items: DEFAULT_FIXED_DEPARTURES_FAQ_DATA.items.map((it) => ({ ...it })),
              })
            }
          >
            <RotateCcw size={13} /> Load Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard FAQ Block
            </button>
          )}
        </div>
      </div>

      <div className="nht-sec-fields">
        <div className="nht-sec-grid-2">
          <div className="form-group">
            <label>FAQ Section Heading</label>
            <input
              type="text"
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>FAQ Section Subtitle</label>
            <input
              type="text"
              value={data.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {data.items.map((item, idx) => (
            <div key={idx} className="cms-card" style={{ padding: 14, marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: '0.84rem', color: '#0c2b4e' }}>Question #{idx + 1}</strong>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    title="Move up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    title="Move down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => removeItem(idx)}
                    title="Remove FAQ"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>Question</label>
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) => updateItem(idx, { question: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Answer</label>
                <RichTextarea
                  value={item.answer}
                  onChange={(e) => updateItem(idx, { answer: e.target.value })}
                  rows={2}
                />
              </div>
            </div>
          ))}
        </div>

        <div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
            <Plus size={14} /> Add FAQ Question
          </button>
        </div>
      </div>
    </div>
  );
}
