import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  cloneDefaultTreksHubFaqData,
  normalizeTreksHubFaqData,
  serializeTreksHubFaqContent,
  TreksHubFaqCategory,
  TreksHubFaqData,
  TreksHubFaqItem,
} from '../../lib/treksHubPresets';
import type { TreksHubSectionEditorBaseProps } from './TreksHubIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type FaqTab = 'inspector' | 'categories' | 'header';

export function TreksHubFaqSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TreksHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FaqTab>('inspector');
  const [selectedCatIdx, setSelectedCatIdx] = useState(0);
  const [selectedItemIdx, setSelectedItemIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const data = useMemo(
    () => normalizeTreksHubFaqData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeCatIdx =
    data.categories.length > 0
      ? Math.min(selectedCatIdx, data.categories.length - 1)
      : -1;
  const activeCategory: TreksHubFaqCategory | null =
    safeCatIdx >= 0 ? data.categories[safeCatIdx] : null;
  const activeItems = activeCategory?.items ?? [];
  const safeItemIdx =
    activeItems.length > 0 ? Math.min(selectedItemIdx, activeItems.length - 1) : -1;
  const activeItem: TreksHubFaqItem | null =
    safeItemIdx >= 0 ? activeItems[safeItemIdx] : null;

  const totalQuestions = useMemo(
    () => data.categories.reduce((sum, cat) => sum + cat.items.length, 0),
    [data.categories]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: Array<{ catIdx: number; itemIdx: number; catLabel: string; question: string }> = [];
    data.categories.forEach((cat, catIdx) => {
      cat.items.forEach((item, itemIdx) => {
        if (
          `${cat.label} ${item.question} ${item.answer}`.toLowerCase().includes(q)
        ) {
          hits.push({
            catIdx,
            itemIdx,
            catLabel: cat.label,
            question: item.question,
          });
        }
      });
    });
    return hits;
  }, [data.categories, searchQuery]);

  function commit(next: TreksHubFaqData) {
    const fullHeading = [next.headingLead.trim(), next.headingHighlight.trim()]
      .filter(Boolean)
      .join(' ');
    onChange({
      heading: fullHeading || 'Frequently Asked Questions About Trekking in Nepal',
      subheading: next.subtitle || null,
      contentJson: serializeTreksHubFaqContent(contentJson, next),
    });
  }

  function update(patch: Partial<TreksHubFaqData>) {
    commit({ ...data, ...patch });
  }

  function updateCategory(catIdx: number, patch: Partial<TreksHubFaqCategory>) {
    update({
      categories: data.categories.map((cat, idx) =>
        idx === catIdx ? { ...cat, ...patch } : cat
      ),
    });
  }

  function updateItem(
    catIdx: number,
    itemIdx: number,
    patch: Partial<TreksHubFaqItem>
  ) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const nextItems = cat.items.map((it, idx) => {
      if (idx === itemIdx) return { ...it, ...patch };
      if (patch.defaultOpen && data.singleOpenPerCategory) {
        return { ...it, defaultOpen: false };
      }
      return it;
    });
    updateCategory(catIdx, { items: nextItems });
  }

  function addQuestion(catIdx: number) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const created: TreksHubFaqItem = {
      id: `${cat.key}-${Date.now()}`,
      question: 'New Nepal trekking question?',
      answer: 'Provide a clear, field-tested answer for trekkers.',
      defaultOpen: cat.items.length === 0,
    };
    const nextItems = [...cat.items, created];
    updateCategory(catIdx, { items: nextItems });
    setSelectedItemIdx(nextItems.length - 1);
    setActiveTab('inspector');
  }

  function moveQuestion(catIdx: number, itemIdx: number, dir: -1 | 1) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const target = itemIdx + dir;
    if (target < 0 || target >= cat.items.length) return;
    const copy = [...cat.items];
    const [moved] = copy.splice(itemIdx, 1);
    copy.splice(target, 0, moved);
    updateCategory(catIdx, { items: copy });
    setSelectedItemIdx(target);
  }

  function removeQuestion(catIdx: number, itemIdx: number) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const nextItems = cat.items.filter((_, i) => i !== itemIdx);
    updateCategory(catIdx, { items: nextItems });
    setSelectedItemIdx((prev) => Math.max(0, Math.min(prev, nextItems.length - 1)));
  }

  function addCategory() {
    const key = `cat-${Date.now().toString(36)}`;
    const nextCats: TreksHubFaqCategory[] = [
      ...data.categories,
      {
        key,
        label: 'New Category',
        items: [
          {
            id: `${key}-1`,
            question: 'Sample question for this category?',
            answer: 'Add a detailed answer here.',
            defaultOpen: true,
          },
        ],
      },
    ];
    update({ categories: nextCats });
    setSelectedCatIdx(nextCats.length - 1);
    setSelectedItemIdx(0);
  }

  function removeCategory(catIdx: number) {
    const nextCats = data.categories.filter((_, i) => i !== catIdx);
    update({ categories: nextCats });
    setSelectedCatIdx((prev) => Math.max(0, Math.min(prev, nextCats.length - 1)));
    setSelectedItemIdx(0);
  }

  return (
    <div className="home-hero-studio thub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 8 · Categorized Nepal Trekking FAQs Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors Section E (<code>section#section-faqs</code>) on <code>nepal-trekking-packages.html</code> — 6 category pill tabs (Choosing a Trek, Permits, Teahouses, Altitude &amp; Safety, Booking &amp; Pricing, Packing &amp; Porters) and framed accordion panels with automatic FAQPage SEO flattening ({totalQuestions} Q&amp;As).
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit(cloneDefaultTreksHubFaqData());
              setSelectedCatIdx(0);
              setSelectedItemIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load Page Defaults (18 Q&amp;As)
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard FAQ List
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #section-faqs */}
      <div className="about-studio-surface">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head about-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3 className="thub-faq-title">
            {data.headingLead}{' '}
            {data.headingHighlight && <span>{data.headingHighlight}</span>}
          </h3>
          <p className="about-studio-lead-p">{data.subtitle}</p>
        </div>

        {/* Category Pill Navigation */}
        <div className="thub-faq-pills">
          {data.categories.map((cat, idx) => (
            <button
              key={cat.key || idx}
              type="button"
              className={`thub-faq-pill${safeCatIdx === idx ? ' active' : ''}`}
              onClick={() => {
                setSelectedCatIdx(idx);
                setSelectedItemIdx(0);
              }}
            >
              <span>{cat.label}</span>
              <span className="thub-faq-pill-count">{cat.items.length}</span>
            </button>
          ))}
        </div>

        {/* Framed Accordion */}
        <div className="thub-faq-frame">
          {activeItems.map((item, idx) => {
            const isSelected = safeItemIdx === idx;
            return (
              <div
                key={item.id || idx}
                className={`thub-faq-item${isSelected ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="thub-faq-item-head"
                  onClick={() => {
                    setSelectedItemIdx(idx);
                    setActiveTab('inspector');
                  }}
                >
                  <span className="thub-faq-item-left">
                    <span className="thub-faq-bubble">
                      <MessageSquare size={13} />
                    </span>
                    <span className="thub-faq-q">{item.question || 'Untitled question'}</span>
                  </span>
                  <ChevronDown
                    size={15}
                    className={`thub-faq-chev${isSelected ? ' is-open' : ''}`}
                  />
                </button>
                {isSelected && (
                  <div className="thub-faq-item-body">
                    <p>{item.answer || 'Add an answer in the inspector below…'}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Search across all categories */}
      <div className="thub-faq-search-row">
        <div className="thub-listing-search-wrap" style={{ flex: 1 }}>
          <Search size={13} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search across all ${totalQuestions} questions in ${data.categories.length} categories...`}
          />
        </div>
        {safeCatIdx >= 0 && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => addQuestion(safeCatIdx)}
          >
            <Plus size={14} /> Add Question to {activeCategory?.label}
          </button>
        )}
      </div>

      {searchResults.length > 0 && (
        <div className="thub-faq-search-hits">
          {searchResults.map((hit, idx) => (
            <button
              key={idx}
              type="button"
              className="thub-faq-hit-btn"
              onClick={() => {
                setSelectedCatIdx(hit.catIdx);
                setSelectedItemIdx(hit.itemIdx);
                setActiveTab('inspector');
                setSearchQuery('');
              }}
            >
              <span className="cms-role-pill">{hit.catLabel}</span>
              <span>{hit.question}</span>
            </button>
          ))}
        </div>
      )}

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          Question Inspector
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'categories' ? ' active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          Categories ({data.categories.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Heading &amp; Accordion Behavior
        </button>
      </div>

      {activeTab === 'inspector' && activeItem && safeCatIdx >= 0 && safeItemIdx >= 0 && (
        <div className="about-studio-panel">
          <div className="thub-selected-editor-head" style={{ marginBottom: 12 }}>
            <strong>
              {activeCategory?.label} · Q#{safeItemIdx + 1}
            </strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeItemIdx === 0}
                onClick={() => moveQuestion(safeCatIdx, safeItemIdx, -1)}
              >
                <ArrowUp size={13} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safeItemIdx === activeItems.length - 1}
                onClick={() => moveQuestion(safeCatIdx, safeItemIdx, 1)}
              >
                <ArrowDown size={13} />
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removeQuestion(safeCatIdx, safeItemIdx)}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          <div className="form-field">
            <label>Question</label>
            <input
              value={activeItem.question}
              onChange={(e) =>
                updateItem(safeCatIdx, safeItemIdx, { question: e.target.value })
              }
            />
          </div>
          <div className="form-field">
            <label>Answer</label>
            <RichTextarea
              rows={4}
              value={activeItem.answer}
              onChange={(e) =>
                updateItem(safeCatIdx, safeItemIdx, { answer: e.target.value })
              }
            />
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={Boolean(activeItem.defaultOpen)}
              onChange={(e) =>
                updateItem(safeCatIdx, safeItemIdx, { defaultOpen: e.target.checked })
              }
            />
            <span>Open by default when this category tab is shown</span>
          </label>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.categories.map((cat, idx) => (
              <div key={cat.key || idx} className="thub-option-row">
                <input
                  value={cat.key}
                  onChange={(e) =>
                    updateCategory(idx, {
                      key: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''),
                    })
                  }
                  placeholder="general"
                  style={{ maxWidth: 160, fontFamily: 'monospace' }}
                />
                <input
                  value={cat.label}
                  onChange={(e) => updateCategory(idx, { label: e.target.value })}
                  placeholder="Category tab label"
                  style={{ flex: 1 }}
                />
                <span className="cms-role-pill">{cat.items.length} Q&amp;As</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.categories.length <= 1}
                  onClick={() => removeCategory(idx)}
                  title="Remove category"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={addCategory}
          >
            <Plus size={14} /> Add FAQ Category Tab
          </button>
        </div>
      )}

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Heading Lead Text (Navy)</label>
              <input
                value={data.headingLead}
                onChange={(e) => update({ headingLead: e.target.value })}
                placeholder="Frequently Asked Questions About"
              />
            </div>
            <div className="form-field">
              <label>Highlighted Span (Emerald)</label>
              <input
                value={data.headingHighlight}
                onChange={(e) => update({ headingHighlight: e.target.value })}
                placeholder="Trekking in Nepal"
              />
            </div>
          </div>
          <div className="form-field">
            <label>Subtitle</label>
            <input
              value={data.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
            />
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.singleOpenPerCategory}
              onChange={(e) => update({ singleOpenPerCategory: e.target.checked })}
            />
            <span>Auto-collapse sibling questions when opening a new question</span>
          </label>
        </div>
      )}
    </div>
  );
}
