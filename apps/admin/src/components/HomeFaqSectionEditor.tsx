import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FolderKanban,
  HelpCircle,
  Layers,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  cloneDefaultHomeFaqData,
  composeHomeFaqHeading,
  createBlankHomeFaqCategory,
  createBlankHomeFaqItem,
  DEFAULT_HOME_FAQ_HEADING,
  DEFAULT_HOME_FAQ_SUBHEADING,
  HomeFaqCategory,
  HomeFaqData,
  HomeFaqItem,
  normalizeHomeFaqData,
  serializeHomeFaqContent,
  slugifyFaqCategoryKey,
} from '../lib/homeFaqPresets';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'inspector' | 'questions' | 'categories' | 'header';

export interface HomeFaqSectionEditorProps {
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: {
    heading?: string | null;
    subheading?: string | null;
    contentJson?: Record<string, unknown>;
  }) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}

export function HomeFaqSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeFaqSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('inspector');
  const [selectedCatIdx, setSelectedCatIdx] = useState<number>(0);
  const [selectedItemIdx, setSelectedItemIdx] = useState<number>(0);
  const [expandAllPreview, setExpandAllPreview] = useState<boolean>(false);
  const [openOverrides, setOpenOverrides] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState<string>('');

  const data = useMemo(
    () => normalizeHomeFaqData(contentJson, heading),
    [contentJson, heading]
  );

  const sectionSubheading =
    subheading !== null && subheading !== undefined
      ? subheading
      : DEFAULT_HOME_FAQ_SUBHEADING;

  const safeCatIdx =
    data.categories.length > 0 ? Math.min(selectedCatIdx, data.categories.length - 1) : -1;
  const activeCategory: HomeFaqCategory | null =
    safeCatIdx >= 0 ? data.categories[safeCatIdx] : null;
  const activeItems = activeCategory?.items ?? [];
  const safeItemIdx =
    activeItems.length > 0 ? Math.min(selectedItemIdx, activeItems.length - 1) : -1;
  const selectedItem: HomeFaqItem | null =
    safeItemIdx >= 0 ? activeItems[safeItemIdx] : null;

  const totalQuestions = useMemo(
    () => data.categories.reduce((sum, cat) => sum + cat.items.length, 0),
    [data.categories]
  );

  const validSchemaCount = useMemo(
    () =>
      data.categories.reduce(
        (sum, cat) =>
          sum +
          cat.items.filter((it) => it.question.trim().length > 0 && it.answer.trim().length > 0)
            .length,
        0
      ),
    [data.categories]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    const results: Array<{
      catIdx: number;
      itemIdx: number;
      cat: HomeFaqCategory;
      item: HomeFaqItem;
    }> = [];
    data.categories.forEach((cat, catIdx) => {
      cat.items.forEach((item, itemIdx) => {
        const hay = `${cat.label} ${cat.key} ${item.question} ${item.answer}`.toLowerCase();
        if (hay.includes(normalizedQuery)) {
          results.push({ catIdx, itemIdx, cat, item });
        }
      });
    });
    return results;
  }, [data.categories, normalizedQuery]);

  function commit(nextData: HomeFaqData, subheadingOverride?: string) {
    const nextHeading =
      composeHomeFaqHeading(
        nextData.headingLead,
        nextData.headingHighlight,
        nextData.headingSuffix
      ) || DEFAULT_HOME_FAQ_HEADING;
    onChange({
      heading: nextHeading,
      ...(subheadingOverride !== undefined ? { subheading: subheadingOverride } : {}),
      contentJson: serializeHomeFaqContent(contentJson, nextData),
    });
  }

  function updateCategory(catIdx: number, patch: Partial<HomeFaqCategory>) {
    commit({
      ...data,
      categories: data.categories.map((cat, idx) =>
        idx === catIdx ? { ...cat, ...patch } : cat
      ),
    });
  }

  function setCategoryItems(catIdx: number, items: HomeFaqItem[]) {
    updateCategory(catIdx, { items });
  }

  function updateItem(
    catIdx: number,
    itemIdx: number,
    patch: Partial<HomeFaqItem>
  ) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const nextItems = cat.items.map((item, idx) => {
      if (idx === itemIdx) return { ...item, ...patch };
      if (patch.defaultOpen && data.singleOpenPerCategory) {
        return { ...item, defaultOpen: false };
      }
      return item;
    });
    setCategoryItems(catIdx, nextItems);
  }

  function isPreviewItemOpen(cat: HomeFaqCategory, item: HomeFaqItem): boolean {
    if (expandAllPreview) return true;
    const key = `${cat.key}::${item.id}`;
    if (Object.prototype.hasOwnProperty.call(openOverrides, key)) {
      return Boolean(openOverrides[key]);
    }
    return Boolean(item.defaultOpen);
  }

  function handleCanvasItemClick(cat: HomeFaqCategory, item: HomeFaqItem, itemIdx: number) {
    setSelectedItemIdx(itemIdx);
    setActiveTab('inspector');
    if (expandAllPreview) return;

    const key = `${cat.key}::${item.id}`;
    const currentlyOpen = isPreviewItemOpen(cat, item);
    setOpenOverrides((prev) => {
      const next = { ...prev };
      if (data.singleOpenPerCategory) {
        cat.items.forEach((sib) => {
          next[`${cat.key}::${sib.id}`] = false;
        });
      }
      next[key] = !currentlyOpen;
      return next;
    });
  }

  function selectCategory(catIdx: number) {
    setSelectedCatIdx(catIdx);
    const cat = data.categories[catIdx];
    const defaultIdx = cat ? cat.items.findIndex((i) => i.defaultOpen) : -1;
    setSelectedItemIdx(defaultIdx >= 0 ? defaultIdx : 0);
  }

  function addQuestionToCategory(catIdx: number) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const created = createBlankHomeFaqItem(cat.key, cat.items.length + 1);
    const nextItems = [...cat.items, created];
    setCategoryItems(catIdx, nextItems);
    setSelectedCatIdx(catIdx);
    setSelectedItemIdx(nextItems.length - 1);
    setOpenOverrides((prev) => ({ ...prev, [`${cat.key}::${created.id}`]: true }));
    setActiveTab('inspector');
  }

  function duplicateQuestion(catIdx: number, itemIdx: number) {
    const cat = data.categories[catIdx];
    const orig = cat?.items[itemIdx];
    if (!cat || !orig) return;
    const copy: HomeFaqItem = {
      ...orig,
      id: `${cat.key}-copy-${Date.now()}`,
      question: orig.question ? `${orig.question} (Copy)` : '',
      defaultOpen: false,
    };
    const nextItems = [
      ...cat.items.slice(0, itemIdx + 1),
      copy,
      ...cat.items.slice(itemIdx + 1),
    ];
    setCategoryItems(catIdx, nextItems);
    setSelectedItemIdx(itemIdx + 1);
  }

  function moveQuestionWithinCategory(catIdx: number, itemIdx: number, dir: -1 | 1) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const target = itemIdx + dir;
    if (target < 0 || target >= cat.items.length) return;
    const copy = cat.items.slice();
    const [moved] = copy.splice(itemIdx, 1);
    copy.splice(target, 0, moved);
    setCategoryItems(catIdx, copy);
    if (safeCatIdx === catIdx && safeItemIdx === itemIdx) {
      setSelectedItemIdx(target);
    }
  }

  function moveQuestionToCategory(
    fromCatIdx: number,
    itemIdx: number,
    toCatIdx: number
  ) {
    if (fromCatIdx === toCatIdx) return;
    const fromCat = data.categories[fromCatIdx];
    const toCat = data.categories[toCatIdx];
    if (!fromCat || !toCat) return;
    const moved = fromCat.items[itemIdx];
    if (!moved) return;

    const nextCategories = data.categories.map((cat, idx) => {
      if (idx === fromCatIdx) {
        return { ...cat, items: cat.items.filter((_, i) => i !== itemIdx) };
      }
      if (idx === toCatIdx) {
        return { ...cat, items: [...cat.items, { ...moved, defaultOpen: false }] };
      }
      return cat;
    });
    commit({ ...data, categories: nextCategories });
    setSelectedCatIdx(toCatIdx);
    setSelectedItemIdx(toCat.items.length);
  }

  function removeQuestion(catIdx: number, itemIdx: number) {
    const cat = data.categories[catIdx];
    if (!cat) return;
    const nextItems = cat.items.filter((_, i) => i !== itemIdx);
    setCategoryItems(catIdx, nextItems);
    if (safeCatIdx === catIdx) {
      setSelectedItemIdx(Math.max(0, Math.min(itemIdx, nextItems.length - 1)));
    }
  }

  function addCategory() {
    const created = createBlankHomeFaqCategory(data.categories.length + 1);
    const nextCats = [...data.categories, created];
    commit({ ...data, categories: nextCats });
    setSelectedCatIdx(nextCats.length - 1);
    setSelectedItemIdx(0);
    setActiveTab('categories');
  }

  function moveCategory(catIdx: number, dir: -1 | 1) {
    const target = catIdx + dir;
    if (target < 0 || target >= data.categories.length) return;
    const copy = data.categories.slice();
    const [moved] = copy.splice(catIdx, 1);
    copy.splice(target, 0, moved);
    commit({ ...data, categories: copy });
    if (safeCatIdx === catIdx) setSelectedCatIdx(target);
  }

  function removeCategory(catIdx: number) {
    if (data.categories.length <= 1) return;
    const nextCats = data.categories.filter((_, i) => i !== catIdx);
    commit({ ...data, categories: nextCats });
    setSelectedCatIdx(Math.max(0, Math.min(catIdx, nextCats.length - 1)));
    setSelectedItemIdx(0);
  }

  function handleApplyDefaults() {
    commit(cloneDefaultHomeFaqData(), DEFAULT_HOME_FAQ_SUBHEADING);
    setSelectedCatIdx(0);
    setSelectedItemIdx(2);
    setOpenOverrides({});
    setExpandAllPreview(false);
  }

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Categorized FAQ Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#faq.faq-section</code> on <code>index.html</code> — centered two-tone
            emerald heading, pill category switcher, framed white accordion cards with chat icon
            bubbles, and automatic <code>FAQPage</code> JSON-LD schema. Click any pill or question
            card below to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className={`btn btn-secondary btn-sm${expandAllPreview ? ' is-active-toggle' : ''}`}
            onClick={() => {
              setExpandAllPreview((v) => !v);
              setOpenOverrides({});
            }}
            title="Expand or collapse all FAQ answers in the live preview"
          >
            {expandAllPreview ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{expandAllPreview ? 'Interactive Accordion' : 'Expand All Answers'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact 4 categories & 8 FAQs from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Switch to Standard List
            </button>
          )}
        </div>
      </div>

      {/* Live Visual Canvas Mirroring #faq.faq-section */}
      <div className="home-faq-canvas">
        {/* Centered Header & Subtitle Preview */}
        <div
          role="button"
          tabIndex={0}
          className={`home-faq-header-preview${activeTab === 'header' ? ' is-selected' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('header');
            }
          }}
          title="Click to edit two-tone section heading and subtitle"
        >
          <h2 className="home-faq-preview-title">
            <span>{data.headingLead || DEFAULT_HOME_FAQ_HEADING}</span>
            {data.headingHighlight.trim() && (
              <>
                {' '}
                <span className="home-faq-title-emerald">{data.headingHighlight}</span>
              </>
            )}
            {data.headingSuffix.trim() && <> {data.headingSuffix}</>}
          </h2>
          <p className="home-faq-preview-sub">
            {sectionSubheading || DEFAULT_HOME_FAQ_SUBHEADING}
          </p>
        </div>

        {/* Categorized Navigation Pill Bar */}
        <div className="home-faq-categories-bar">
          <div className="home-faq-pill-nav" role="tablist" aria-label="FAQ categories">
            {data.categories.map((cat, cIdx) => {
              const isActive = cIdx === safeCatIdx;
              return (
                <button
                  key={`${cat.key}-${cIdx}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`home-faq-pill-btn${isActive ? ' active' : ''}`}
                  onClick={() => selectCategory(cIdx)}
                >
                  <span>{cat.label || `Category ${cIdx + 1}`}</span>
                  <span className="home-faq-pill-count">{cat.items.length}</span>
                </button>
              );
            })}
            <button
              type="button"
              className="home-faq-pill-add"
              onClick={addCategory}
              title="Add a new FAQ category pill"
            >
              <Plus size={13} />
              <span>Add Pill</span>
            </button>
          </div>
        </div>

        {/* FAQ Outer Card Frame */}
        <div className="home-faq-frame-container">
          <div className="home-faq-frame-bar">
            <div className="home-faq-frame-meta">
              <span className="home-faq-panel-id-pill">
                #faq-cat-{activeCategory?.key || 'safety'}
              </span>
              <span className="home-faq-frame-count">
                {activeItems.length}{' '}
                {activeItems.length === 1 ? 'question' : 'questions'} in{' '}
                <strong>{activeCategory?.label || 'Category'}</strong>
              </span>
            </div>
            {safeCatIdx >= 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => addQuestionToCategory(safeCatIdx)}
              >
                <Plus size={13} /> Add Question
              </button>
            )}
          </div>

          {activeItems.length === 0 ? (
            <div className="home-faq-empty-panel">
              <HelpCircle size={24} style={{ opacity: 0.55 }} />
              <span>
                No questions in <strong>{activeCategory?.label || 'this category'}</strong> yet.
              </span>
              {safeCatIdx >= 0 && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => addQuestionToCategory(safeCatIdx)}
                >
                  <Plus size={13} /> Add First Question
                </button>
              )}
            </div>
          ) : (
            <div className="home-faq-accordion-list">
              {activeItems.map((item, iIdx) => {
                const isSelected = iIdx === safeItemIdx;
                const isOpen = activeCategory ? isPreviewItemOpen(activeCategory, item) : false;
                return (
                  <div
                    key={`${item.id}-${iIdx}`}
                    className={`home-faq-accordion-item${isOpen ? ' active' : ''}${isSelected ? ' is-selected' : ''}`}
                  >
                    <button
                      type="button"
                      className="home-faq-accordion-header"
                      aria-expanded={isOpen}
                      onClick={() =>
                        activeCategory && handleCanvasItemClick(activeCategory, item, iIdx)
                      }
                    >
                      <span className="home-faq-header-left">
                        {data.showIconBubble && (
                          <span className="home-faq-icon-bubble" aria-hidden="true">
                            <MessageSquare size={15} strokeWidth={2.2} />
                          </span>
                        )}
                        <span className="home-faq-question-title">
                          {item.question.trim() || `Untitled Question #${iIdx + 1} (click to edit)`}
                        </span>
                      </span>

                      <span className="home-faq-header-right">
                        {item.defaultOpen && (
                          <span className="home-faq-default-tag" title="Expanded by default on homepage load">
                            Default Open
                          </span>
                        )}
                        {isSelected && <span className="home-faq-editing-tag">Editing</span>}
                        <span className="home-faq-chevron" aria-hidden="true">
                          ▼
                        </span>
                      </span>
                    </button>

                    {isOpen && (
                      <div className="home-faq-accordion-body">
                        <p>
                          {item.answer.trim() ||
                            'Write the traveler-friendly answer in the Selected FAQ inspector below…'}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Homepage FAQ editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inspector'}
          className={`home-hero-tab${activeTab === 'inspector' ? ' active' : ''}`}
          onClick={() => setActiveTab('inspector')}
        >
          <MessageSquare size={14} />
          <span>
            1. Selected FAQ
            {selectedItem?.question
              ? `: ${selectedItem.question.slice(0, 34)}${selectedItem.question.length > 34 ? '…' : ''}`
              : ''}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'questions'}
          className={`home-hero-tab${activeTab === 'questions' ? ' active' : ''}`}
          onClick={() => setActiveTab('questions')}
        >
          <Layers size={14} />
          <span>2. {activeCategory?.label || 'Category'} Questions</span>
          <span className="home-hero-tab-count">{activeItems.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'categories'}
          className={`home-hero-tab${activeTab === 'categories' ? ' active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <FolderKanban size={14} />
          <span>3. Category Pills</span>
          <span className="home-hero-tab-count">{data.categories.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'header'}
          className={`home-hero-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          <Type size={14} />
          <span>4. Header &amp; Frame</span>
          <span className="home-hero-tab-count">{totalQuestions}</span>
        </button>
      </div>

      {/* Tab 1: Selected FAQ Inspector */}
      {activeTab === 'inspector' && (
        <div className="home-hero-panel">
          {!selectedItem || safeCatIdx < 0 || safeItemIdx < 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 16px' }}>
              No question selected in <strong>{activeCategory?.label || 'this category'}</strong>.
              {safeCatIdx >= 0 && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginLeft: 10 }}
                  onClick={() => addQuestionToCategory(safeCatIdx)}
                >
                  <Plus size={13} /> Add Question
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="home-hero-panel-head">
                <div>
                  <h3 className="home-hero-panel-title">
                    Editing {activeCategory?.label} · Question #{safeItemIdx + 1}
                  </h3>
                  <p className="home-hero-panel-sub">
                    Updates the accordion card in <code>#faq-cat-{activeCategory?.key}</code> and
                    the page&rsquo;s Schema.org <code>FAQPage</code> markup in real time.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeItemIdx === 0}
                    onClick={() => moveQuestionWithinCategory(safeCatIdx, safeItemIdx, -1)}
                    title="Move question up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={safeItemIdx === activeItems.length - 1}
                    onClick={() => moveQuestionWithinCategory(safeCatIdx, safeItemIdx, 1)}
                    title="Move question down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => duplicateQuestion(safeCatIdx, safeItemIdx)}
                    title="Duplicate question"
                  >
                    <Copy size={13} /> Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeQuestion(safeCatIdx, safeItemIdx)}
                    title="Delete question"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>

              <div className="form-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="hfaq-question">Question *</label>
                  <span style={{ fontSize: '0.74rem', color: 'var(--nht-muted)' }}>
                    {selectedItem.question.length} / 300 chars
                  </span>
                </div>
                <input
                  id="hfaq-question"
                  maxLength={300}
                  value={selectedItem.question}
                  onChange={(e) =>
                    updateItem(safeCatIdx, safeItemIdx, { question: e.target.value })
                  }
                  placeholder="e.g. What are the Legal & Permit Considerations for Trekking in Nepal?"
                />
              </div>

              <div className="form-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="hfaq-answer">Answer *</label>
                  <span style={{ fontSize: '0.74rem', color: 'var(--nht-muted)' }}>
                    {selectedItem.answer.length} / 2000 chars
                  </span>
                </div>
                <RichTextarea
                  id="hfaq-answer"
                  rows={5}
                  maxLength={2000}
                  value={selectedItem.answer}
                  onChange={(e) =>
                    updateItem(safeCatIdx, safeItemIdx, { answer: e.target.value })
                  }
                  placeholder="Write a clear, authoritative answer for international trekkers..."
                />
              </div>

              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label htmlFor="hfaq-move-cat">Category Pill</label>
                  <select
                    id="hfaq-move-cat"
                    value={safeCatIdx}
                    onChange={(e) =>
                      moveQuestionToCategory(safeCatIdx, safeItemIdx, Number(e.target.value))
                    }
                  >
                    {data.categories.map((cat, cIdx) => (
                      <option key={`${cat.key}-${cIdx}`} value={cIdx}>
                        {cat.label} (#faq-cat-{cat.key})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field" style={{ marginBottom: 0, display: 'flex', alignItems: 'flex-end' }}>
                  <label className="home-faq-check-card">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedItem.defaultOpen)}
                      onChange={(e) =>
                        updateItem(safeCatIdx, safeItemIdx, { defaultOpen: e.target.checked })
                      }
                    />
                    <span>
                      <strong>Expanded by default on page load</strong>
                      <small>
                        Applies <code>.active</code> and <code>aria-expanded=&quot;true&quot;</code> on initial render
                      </small>
                    </span>
                  </label>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: Category Questions & Search Manager */}
      {activeTab === 'questions' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                {normalizedQuery
                  ? `Search Results Across All Categories (${searchResults.length})`
                  : `${activeCategory?.label || 'Category'} Questions (${activeItems.length})`}
              </h3>
              <p className="home-hero-panel-sub">
                Reorder, duplicate, or set which question opens by default inside{' '}
                <code>#faq-cat-{activeCategory?.key}</code>.
              </p>
            </div>
            {safeCatIdx >= 0 && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => addQuestionToCategory(safeCatIdx)}
              >
                <Plus size={13} /> Add Question
              </button>
            )}
          </div>

          <div className="home-faq-search-bar">
            <Search size={14} style={{ color: 'var(--nht-muted)', flexShrink: 0 }} />
            <input
              type="search"
              aria-label="Search all homepage FAQs"
              placeholder="Filter questions & answers across all categories…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="nht-icon-btn"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                <X size={13} />
              </button>
            )}
          </div>

          {normalizedQuery ? (
            searchResults.length === 0 ? (
              <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
                No questions matched &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="home-faq-manage-list">
                {searchResults.map(({ catIdx, itemIdx, cat, item }) => (
                  <div
                    key={`${cat.key}-${item.id}-${itemIdx}`}
                    className={`home-faq-manage-row${catIdx === safeCatIdx && itemIdx === safeItemIdx ? ' is-current' : ''}`}
                  >
                    <div className="home-faq-manage-info">
                      <div className="home-faq-manage-title">
                        <span className="home-faq-panel-id-pill">{cat.label}</span>
                        <span>{item.question.trim() || 'Untitled Question'}</span>
                      </div>
                      <div className="home-faq-manage-sub">{item.answer.trim() || 'No answer yet'}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setSelectedCatIdx(catIdx);
                        setSelectedItemIdx(itemIdx);
                        setSearchQuery('');
                        setActiveTab('inspector');
                      }}
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : activeItems.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '20px 14px' }}>
              No questions in this category yet. Click <strong>Add Question</strong> above.
            </div>
          ) : (
            <div className="home-faq-manage-list">
              {activeItems.map((item, iIdx) => {
                const isCurrent = iIdx === safeItemIdx;
                return (
                  <div
                    key={`${item.id}-${iIdx}`}
                    className={`home-faq-manage-row${isCurrent ? ' is-current' : ''}`}
                  >
                    <span className="home-faq-manage-num">Q{iIdx + 1}</span>
                    <div
                      role="button"
                      tabIndex={0}
                      className="home-faq-manage-info"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setSelectedItemIdx(iIdx);
                        setActiveTab('inspector');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedItemIdx(iIdx);
                          setActiveTab('inspector');
                        }
                      }}
                    >
                      <div className="home-faq-manage-title">
                        <span>{item.question.trim() || `Untitled Question #${iIdx + 1}`}</span>
                        {item.defaultOpen && (
                          <span className="home-faq-default-tag">Default Open</span>
                        )}
                      </div>
                      <div className="home-faq-manage-sub">
                        {item.answer.trim() || 'Click to write an answer…'}
                      </div>
                    </div>
                    <div className="home-faq-manage-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setSelectedItemIdx(iIdx);
                          setActiveTab('inspector');
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={iIdx === 0}
                        title="Move up"
                        onClick={() => moveQuestionWithinCategory(safeCatIdx, iIdx, -1)}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        disabled={iIdx === activeItems.length - 1}
                        title="Move down"
                        onClick={() => moveQuestionWithinCategory(safeCatIdx, iIdx, 1)}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Duplicate"
                        onClick={() => duplicateQuestion(safeCatIdx, iIdx)}
                      >
                        <Copy size={13} />
                      </button>
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Delete"
                        onClick={() => removeQuestion(safeCatIdx, iIdx)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Category Pills Manager */}
      {activeTab === 'categories' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Navigation Pill Tabs ({data.categories.length})
              </h3>
              <p className="home-hero-panel-sub">
                Each pill renders inside <code>.faq-pill-nav</code> and maps to{' '}
                <code>#faq-cat-&lt;key&gt;</code>. Keeping keys like <code>safety</code>,{' '}
                <code>choosing</code>, <code>altitude</code>, and <code>custom</code> preserves
                live global FAQ sync from <strong>Testimonials &amp; FAQs</strong>.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={addCategory}
            >
              <Plus size={13} /> Add Category Pill
            </button>
          </div>

          <div className="home-faq-manage-list">
            {data.categories.map((cat, cIdx) => {
              const isCurrent = cIdx === safeCatIdx;
              return (
                <div
                  key={`${cat.key}-${cIdx}`}
                  className={`home-faq-cat-editor-row${isCurrent ? ' is-current' : ''}`}
                >
                  <div className="home-faq-cat-editor-fields">
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>Pill Label</label>
                      <input
                        value={cat.label}
                        onChange={(e) => updateCategory(cIdx, { label: e.target.value })}
                        placeholder="e.g. Safety & Permits"
                      />
                    </div>
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>
                        Category Key (<code>data-faq-cat</code>)
                      </label>
                      <input
                        value={cat.key}
                        onChange={(e) =>
                          updateCategory(cIdx, {
                            key: slugifyFaqCategoryKey(e.target.value, `category-${cIdx + 1}`),
                          })
                        }
                        placeholder="safety"
                      />
                    </div>
                  </div>

                  <div className="home-faq-cat-editor-actions">
                    <span className="home-faq-panel-id-pill">
                      {cat.items.length} {cat.items.length === 1 ? 'FAQ' : 'FAQs'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        selectCategory(cIdx);
                        setActiveTab('questions');
                      }}
                    >
                      View FAQs
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={cIdx === 0}
                      title="Move pill left"
                      onClick={() => moveCategory(cIdx, -1)}
                    >
                      <ArrowLeft size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={cIdx === data.categories.length - 1}
                      title="Move pill right"
                      onClick={() => moveCategory(cIdx, 1)}
                    >
                      <ArrowRight size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      disabled={data.categories.length <= 1}
                      title={
                        data.categories.length <= 1
                          ? 'At least one category pill is required'
                          : 'Delete category pill'
                      }
                      onClick={() => removeCategory(cIdx)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Header, Subtitle & Frame Settings */}
      {activeTab === 'header' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Section Header, Frame &amp; SEO Schema</h3>
              <p className="home-hero-panel-sub">
                Controls the centered <code>.faq-title-main</code> two-tone heading, subtitle,
                and accordion frame behavior on <code>index.html</code>.
              </p>
            </div>
            <span className="home-faq-seo-pill">
              <CheckCircle2 size={13} />
              <span>
                {validSchemaCount} FAQPage schema {validSchemaCount === 1 ? 'entry' : 'entries'}
              </span>
            </span>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label htmlFor="hfaq-head-lead">Heading Lead (Dark Navy)</label>
              <input
                id="hfaq-head-lead"
                value={data.headingLead}
                onChange={(e) => commit({ ...data, headingLead: e.target.value })}
                placeholder="Frequently Asked Questions About"
              />
            </div>

            <div className="form-field">
              <label htmlFor="hfaq-head-emerald">Heading Highlight (Emerald Green)</label>
              <input
                id="hfaq-head-emerald"
                value={data.headingHighlight}
                onChange={(e) => commit({ ...data, headingHighlight: e.target.value })}
                placeholder="Trekking in Nepal"
              />
            </div>

            <div className="form-field">
              <label htmlFor="hfaq-head-suffix">Heading Suffix (Optional)</label>
              <input
                id="hfaq-head-suffix"
                value={data.headingSuffix}
                onChange={(e) => commit({ ...data, headingSuffix: e.target.value })}
                placeholder="Leave blank to end on the emerald highlight"
              />
            </div>

            <div className="form-field">
              <label htmlFor="hfaq-sub">Centered Subtitle</label>
              <input
                id="hfaq-sub"
                value={sectionSubheading}
                onChange={(e) => commit(data, e.target.value)}
                placeholder={DEFAULT_HOME_FAQ_SUBHEADING}
              />
            </div>
          </div>

          <div className="cms-form-grid" style={{ marginTop: 4 }}>
            <label className="home-faq-check-card">
              <input
                type="checkbox"
                checked={data.showIconBubble}
                onChange={(e) => commit({ ...data, showIconBubble: e.target.checked })}
              />
              <span>
                <strong>Show emerald chat icon bubble</strong>
                <small>
                  Displays the 32px circular <code>.faq-icon-bubble</code> next to each question
                </small>
              </span>
            </label>

            <label className="home-faq-check-card">
              <input
                type="checkbox"
                checked={data.singleOpenPerCategory}
                onChange={(e) =>
                  commit({ ...data, singleOpenPerCategory: e.target.checked })
                }
              />
              <span>
                <strong>Single-open accordion behavior</strong>
                <small>
                  Opening a question automatically collapses sibling questions in the same pill
                </small>
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
