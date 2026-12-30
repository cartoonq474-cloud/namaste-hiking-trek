import { ReactNode, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Compass,
  Copy,
  CreditCard,
  Eye,
  FileText,
  HelpCircle,
  Home,
  Layers,
  Pencil,
  Plus,
  Search,
  ShieldPlus,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  buildStandardTrekFaqs,
  getFaqCategoryLabel,
  TREK_FAQ_CATEGORIES,
  TrekFaqCategoryKey,
  TrekFaqItem,
} from '../lib/faqPresets';
import { RichTextarea } from './ui/RichTextEditor';

interface FaqSectionEditorProps {
  trekTitle: string;
  durationDays: number;
  faqsHeading: string;
  onFaqsHeadingChange: (val: string) => void;
  faqsIntro: string;
  onFaqsIntroChange: (val: string) => void;
  faqs: TrekFaqItem[];
  onFaqsChange: (next: TrekFaqItem[]) => void;
}

function renderCategoryIcon(key: string): ReactNode {
  const props = { size: 17, strokeWidth: 2 };
  switch (key as TrekFaqCategoryKey) {
    case 'general':
      return <Calendar {...props} />;
    case 'permits':
      return <FileText {...props} />;
    case 'accommodation':
      return <Home {...props} />;
    case 'health':
      return <ShieldPlus {...props} />;
    case 'payments':
      return <CreditCard {...props} />;
    case 'cultural':
      return <Compass {...props} />;
    default:
      return <HelpCircle {...props} />;
  }
}

export function FaqSectionEditor({
  trekTitle,
  durationDays,
  faqsHeading,
  onFaqsHeadingChange,
  faqsIntro,
  onFaqsIntroChange,
  faqs,
  onFaqsChange,
}: FaqSectionEditorProps) {
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [activeCategory, setActiveCategory] = useState<string>('general');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({ 0: true });
  const [previewExpanded, setPreviewExpanded] = useState<Record<number, boolean>>({});

  const cleanTitle = trekTitle.trim() || 'This Trek';
  const defaultHeading = `Frequently Asked Questions for ${cleanTitle}`;

  // Collect standard categories plus any custom categories present on existing FAQs
  const categoryList = useMemo(() => {
    const standardKeys = new Set<string>(TREK_FAQ_CATEGORIES.map((c) => c.key));
    const extras: Array<{ key: string; label: string; description: string }> = [];
    faqs.forEach((f) => {
      const cat = (f.category || 'general').trim() || 'general';
      if (!standardKeys.has(cat)) {
        standardKeys.add(cat);
        extras.push({
          key: cat,
          label: getFaqCategoryLabel(cat),
          description: 'Custom FAQ category imported or added for this trek.',
        });
      }
    });
    return [...TREK_FAQ_CATEGORIES, ...extras];
  }, [faqs]);

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    faqs.forEach((f) => {
      const cat = (f.category || 'general').trim() || 'general';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [faqs]);

  const publishedCount = useMemo(
    () => faqs.filter((f) => (f.status || 'PUBLISHED') === 'PUBLISHED').length,
    [faqs]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Map visible FAQs with their original array index so edits stay exact
  const visibleEntries = useMemo(() => {
    return faqs
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => {
        const itemCat = (item.category || 'general').trim() || 'general';
        if (normalizedQuery) {
          const hay = `${item.question} ${item.answer} ${getFaqCategoryLabel(itemCat)}`.toLowerCase();
          return hay.includes(normalizedQuery);
        }
        if (activeCategory === 'all') return true;
        return itemCat === activeCategory;
      });
  }, [faqs, activeCategory, normalizedQuery]);

  const previewCategory = activeCategory === 'all' ? 'general' : activeCategory;
  const previewEntries = useMemo(() => {
    return faqs
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => {
        const itemCat = (item.category || 'general').trim() || 'general';
        const isPublished = (item.status || 'PUBLISHED') === 'PUBLISHED';
        return isPublished && itemCat === previewCategory && item.question.trim() && item.answer.trim();
      });
  }, [faqs, previewCategory]);

  const activeCategoryMeta = categoryList.find((c) => c.key === activeCategory);

  function addFaq(targetCat?: string) {
    const resolvedCategory =
      targetCat || (activeCategory === 'all' ? 'general' : activeCategory);
    const nextIndex = faqs.length;
    onFaqsChange([
      ...faqs,
      {
        question: '',
        answer: '',
        category: resolvedCategory,
        isFeatured: false,
        status: 'PUBLISHED',
      },
    ]);
    setActiveCategory(resolvedCategory);
    setSearchQuery('');
    setViewMode('edit');
    setExpandedItems((prev) => ({ ...prev, [nextIndex]: true }));
  }

  function updateFaq(idx: number, patch: Partial<TrekFaqItem>) {
    onFaqsChange(faqs.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  }

  function removeFaq(idx: number) {
    onFaqsChange(faqs.filter((_, i) => i !== idx));
    setExpandedItems((prev) => {
      const next: Record<number, boolean> = {};
      Object.entries(prev).forEach(([k, v]) => {
        const n = Number(k);
        if (n < idx) next[n] = v;
        else if (n > idx) next[n - 1] = v;
      });
      return next;
    });
  }

  function duplicateFaq(idx: number) {
    const source = faqs[idx];
    if (!source) return;
    const copy: TrekFaqItem = {
      question: source.question ? `${source.question} (Copy)` : '',
      answer: source.answer,
      category: source.category || 'general',
      isFeatured: Boolean(source.isFeatured),
      status: source.status || 'PUBLISHED',
    };
    const next = [...faqs];
    next.splice(idx + 1, 0, copy);
    onFaqsChange(next);
    setExpandedItems((prev) => ({ ...prev, [idx + 1]: true }));
  }

  function moveVisibleFaq(visiblePos: number, direction: -1 | 1) {
    const targetVisiblePos = visiblePos + direction;
    if (targetVisiblePos < 0 || targetVisiblePos >= visibleEntries.length) return;
    const fromIdx = visibleEntries[visiblePos].index;
    const toIdx = visibleEntries[targetVisiblePos].index;
    const next = [...faqs];
    const tmp = next[fromIdx];
    next[fromIdx] = next[toIdx];
    next[toIdx] = tmp;
    onFaqsChange(next);
    setExpandedItems((prev) => ({
      ...prev,
      [fromIdx]: Boolean(prev[toIdx]),
      [toIdx]: Boolean(prev[fromIdx]),
    }));
  }

  function handleLoadPreset() {
    const preset = buildStandardTrekFaqs(trekTitle, durationDays);
    if (faqs.length === 0) {
      onFaqsChange(preset);
      setExpandedItems({ 0: true });
      return;
    }
    const existingQuestions = new Set(faqs.map((f) => f.question.trim().toLowerCase()));
    const missing = preset.filter((p) => !existingQuestions.has(p.question.trim().toLowerCase()));
    if (missing.length > 0) {
      onFaqsChange([...faqs, ...missing]);
    }
  }

  function toggleAllEditVisible() {
    if (visibleEntries.length === 0) return;
    const allOpen = visibleEntries.every(({ index }) => Boolean(expandedItems[index]));
    const next = { ...expandedItems };
    visibleEntries.forEach(({ index }) => {
      next[index] = !allOpen;
    });
    setExpandedItems(next);
  }

  function toggleAllPreviewVisible() {
    if (previewEntries.length === 0) return;
    const allOpen = previewEntries.every(({ index }) => Boolean(previewExpanded[index]));
    const next = { ...previewExpanded };
    previewEntries.forEach(({ index }) => {
      next[index] = !allOpen;
    });
    setPreviewExpanded(next);
  }

  const allEditExpanded =
    visibleEntries.length > 0 && visibleEntries.every(({ index }) => Boolean(expandedItems[index]));
  const allPreviewExpanded =
    previewEntries.length > 0 && previewEntries.every(({ index }) => Boolean(previewExpanded[index]));

  return (
    <section className="trek-studio-section">
      <div className="trek-studio-section-head">
        <div>
          <h2 className="trek-studio-section-title">12. Frequently Asked Questions (FAQs)</h2>
          <div className="trek-studio-accent-bar" />
          <p className="trek-studio-section-sub">
            Mirrors <code>#section-faqs</code> on <code>/treks/{trekTitle ? '…' : 'langtang-valley-trek'}/</code> — 6-category sidebar navigation, expandable accordions, and Schema.org <code>FAQPage</code> sync.
          </p>
        </div>
        <div className="cms-actions-row">
          <div className="trek-faq-mode-switch" role="tablist" aria-label="FAQ section mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'edit'}
              className={`trek-faq-mode-btn ${viewMode === 'edit' ? 'active' : ''}`}
              onClick={() => setViewMode('edit')}
            >
              <Pencil size={13} />
              Edit FAQs
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'preview'}
              className={`trek-faq-mode-btn ${viewMode === 'preview' ? 'active' : ''}`}
              onClick={() => setViewMode('preview')}
            >
              <Eye size={13} />
              Live Preview
            </button>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleLoadPreset}
          >
            <Sparkles size={14} style={{ marginRight: 5 }} />
            {faqs.length === 0 ? 'Load Standard 6-Category FAQs' : 'Append Missing Standard FAQs'}
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => addFaq()}
          >
            <Plus size={14} style={{ marginRight: 4 }} />
            Add FAQ
          </button>
        </div>
      </div>

      {/* Header Canvas: Section Title + Intro + Stats */}
      <div className="trek-details-header-canvas">
        <div className="trek-details-header-top">
          <div className="trek-details-title-col">
            <div className="trek-details-heading-meta">
              <span className="trek-studio-ribbon">SECTION HEADING</span>
              <span style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', fontWeight: 600 }}>
                Saved to <code>sectionsData.faqs.heading</code> &amp; synced to <code>faqs</code> table
              </span>
            </div>
            <input
              id="st-faq-heading"
              aria-label="FAQ section heading"
              className="trek-details-heading-input"
              maxLength={220}
              value={faqsHeading}
              onChange={(e) => onFaqsHeadingChange(e.target.value)}
              placeholder={defaultHeading}
            />
          </div>

          <div className="trek-faq-summary-pills">
            <span className="trek-faq-stat-pill is-total">
              <strong>{faqs.length}</strong> Total FAQs
            </span>
            <span className="trek-faq-stat-pill is-live">
              <strong>{publishedCount}</strong> Published
            </span>
          </div>
        </div>

        <div className="form-field" style={{ marginTop: 10, marginBottom: 0 }}>
          <label htmlFor="st-faq-intro">Optional Intro Note (shown above FAQ layout if provided)</label>
          <RichTextarea
            id="st-faq-intro"
            rows={2}
            maxLength={1200}
            value={faqsIntro}
            onChange={(e) => onFaqsIntroChange(e.target.value)}
            placeholder="Quick answers covering permits, altitude acclimatization, teahouses, packing, and booking policies."
          />
        </div>
      </div>

      {viewMode === 'preview' ? (
        /* LIVE FRONTEND PREVIEW MIRRORING #section-faqs */
        <div className="trek-faq-preview-shell">
          <div className="trek-faq-preview-title-row">
            <span className="trek-faq-preview-accent-bar" />
            <h3 className="trek-faq-preview-title">
              {faqsHeading.trim() || defaultHeading}
            </h3>
          </div>
          {faqsIntro.trim() && (
            <p className="trek-faq-preview-intro">{faqsIntro.trim()}</p>
          )}

          <div className="trek-faq-layout-container">
            <aside className="trek-faq-sidebar-card" aria-label="FAQ categories preview">
              <div className="trek-faq-category-nav">
                {categoryList.map((cat) => {
                  const catPublishedCount = faqs.filter(
                    (f) =>
                      ((f.category || 'general').trim() || 'general') === cat.key &&
                      (f.status || 'PUBLISHED') === 'PUBLISHED' &&
                      f.question.trim() &&
                      f.answer.trim()
                  ).length;
                  const isActive = previewCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      className={`trek-faq-category-btn ${isActive ? 'active' : ''}`}
                      onClick={() => setActiveCategory(cat.key)}
                    >
                      <span className="trek-faq-cat-icon">{renderCategoryIcon(cat.key)}</span>
                      <span className="trek-faq-cat-label">{cat.label}</span>
                      <span className="trek-faq-cat-count">{catPublishedCount}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="trek-faq-main-panel">
              <div className="trek-faq-panel-header">
                <div className="trek-faq-active-category-title">
                  {getFaqCategoryLabel(previewCategory)}
                </div>
                {previewEntries.length > 0 && (
                  <button
                    type="button"
                    className="trek-faq-expand-all-btn"
                    onClick={toggleAllPreviewVisible}
                  >
                    {allPreviewExpanded ? 'Collapse All' : 'Expand All'}
                  </button>
                )}
              </div>

              {previewEntries.length === 0 ? (
                <div className="trek-faq-empty-panel">
                  <HelpCircle size={26} />
                  <p>
                    No published FAQs in <strong>{getFaqCategoryLabel(previewCategory)}</strong> yet.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => addFaq(previewCategory)}
                  >
                    + Add FAQ to {getFaqCategoryLabel(previewCategory)}
                  </button>
                </div>
              ) : (
                <div className="trek-faq-accordion-list">
                  {previewEntries.map(({ item, index }) => {
                    const isOpen = Boolean(previewExpanded[index]);
                    return (
                      <div key={index} className={`trek-faq-preview-item ${isOpen ? 'active' : ''}`}>
                        <button
                          type="button"
                          className="trek-faq-preview-question"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setPreviewExpanded((prev) => ({ ...prev, [index]: !isOpen }))
                          }
                        >
                          <span className="trek-faq-preview-q-text">{item.question}</span>
                          <span className="trek-faq-toggle-circle" aria-hidden="true">
                            <ChevronDown size={15} strokeWidth={2.5} />
                          </span>
                        </button>
                        {isOpen && (
                          <div className="trek-faq-preview-answer">{item.answer}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* EDIT WORKSPACE */
        <div>
          <div className="trek-faq-toolbar">
            <div className="trek-faq-search-box">
              <Search size={15} className="trek-faq-search-icon" />
              <input
                type="search"
                aria-label="Search FAQs"
                placeholder="Search questions or answers across all categories…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="trek-faq-search-clear"
                  aria-label="Clear FAQ search"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="cms-actions-row">
              {visibleEntries.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={toggleAllEditVisible}
                >
                  {allEditExpanded ? 'Collapse Visible' : 'Expand Visible'}
                </button>
              )}
            </div>
          </div>

          <div className="trek-faq-layout-container">
            {/* Left Category Sidebar */}
            <aside className="trek-faq-sidebar-card" aria-label="FAQ categories">
              <div className="trek-faq-category-nav">
                <button
                  type="button"
                  className={`trek-faq-category-btn ${activeCategory === 'all' && !normalizedQuery ? 'active' : ''}`}
                  onClick={() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                  }}
                >
                  <span className="trek-faq-cat-icon">
                    <Layers size={17} strokeWidth={2} />
                  </span>
                  <span className="trek-faq-cat-label">All Categories</span>
                  <span className="trek-faq-cat-count">{faqs.length}</span>
                </button>

                {categoryList.map((cat) => {
                  const count = countsByCategory[cat.key] || 0;
                  const isActive = activeCategory === cat.key && !normalizedQuery;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      className={`trek-faq-category-btn ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setActiveCategory(cat.key);
                        setSearchQuery('');
                      }}
                    >
                      <span className="trek-faq-cat-icon">{renderCategoryIcon(cat.key)}</span>
                      <span className="trek-faq-cat-label">{cat.label}</span>
                      <span className="trek-faq-cat-count">{count}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Edit Panel */}
            <div className="trek-faq-main-panel">
              <div className="trek-faq-panel-header">
                <div>
                  <div className="trek-faq-active-category-title">
                    {normalizedQuery
                      ? `Search Results (${visibleEntries.length})`
                      : activeCategory === 'all'
                        ? `All FAQ Categories (${visibleEntries.length})`
                        : activeCategoryMeta?.label || getFaqCategoryLabel(activeCategory)}
                  </div>
                  {!normalizedQuery && activeCategoryMeta && (
                    <div className="trek-faq-active-category-sub">
                      {activeCategoryMeta.description}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => addFaq()}
                >
                  + Add to {activeCategory === 'all' ? 'General' : getFaqCategoryLabel(activeCategory)}
                </button>
              </div>

              {visibleEntries.length === 0 ? (
                <div className="trek-faq-empty-panel">
                  <HelpCircle size={28} />
                  {faqs.length === 0 ? (
                    <>
                      <p>
                        No FAQs configured for <strong>{cleanTitle}</strong> yet. Load the 6-category Himalayan template or add your first question.
                      </p>
                      <div className="cms-actions-row">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={handleLoadPreset}
                        >
                          <Sparkles size={14} style={{ marginRight: 5 }} />
                          Load Standard 6-Category FAQs
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => addFaq()}
                        >
                          + Add Custom FAQ
                        </button>
                      </div>
                    </>
                  ) : normalizedQuery ? (
                    <>
                      <p>No FAQs matched “{searchQuery}”.</p>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSearchQuery('')}
                      >
                        Clear Search
                      </button>
                    </>
                  ) : (
                    <>
                      <p>
                        No questions in <strong>{getFaqCategoryLabel(activeCategory)}</strong> yet.
                      </p>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => addFaq(activeCategory)}
                      >
                        + Add FAQ to {getFaqCategoryLabel(activeCategory)}
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="trek-faq-edit-list">
                  {visibleEntries.map(({ item, index }, visiblePos) => {
                    const isOpen = Boolean(expandedItems[index]);
                    const itemCat = (item.category || 'general').trim() || 'general';
                    const itemStatus = item.status || 'PUBLISHED';
                    const qLen = item.question.trim().length;
                    const aLen = item.answer.trim().length;
                    const hasLengthWarn = (qLen > 0 && qLen < 5) || (aLen > 0 && aLen < 5);

                    return (
                      <div
                        key={index}
                        className={`trek-faq-edit-card ${isOpen ? 'is-open' : ''} ${hasLengthWarn ? 'has-warn' : ''}`}
                      >
                        <div className="trek-faq-edit-head">
                          <button
                            type="button"
                            className="trek-faq-edit-summary"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setExpandedItems((prev) => ({ ...prev, [index]: !isOpen }))
                            }
                          >
                            <span className="trek-faq-q-badge">Q{index + 1}</span>
                            <span className="trek-faq-edit-title-preview">
                              {item.question.trim() || 'Untitled FAQ Question (click to edit)'}
                            </span>
                          </button>

                          <div className="trek-faq-edit-actions">
                            {item.isFeatured && (
                              <span className="trek-faq-mini-tag is-featured" title="Featured FAQ">
                                <Star size={11} fill="currentColor" /> Featured
                              </span>
                            )}
                            <span
                              className={`trek-faq-mini-tag ${itemStatus === 'PUBLISHED' ? 'is-pub' : 'is-draft'}`}
                            >
                              {itemStatus}
                            </span>
                            {(activeCategory === 'all' || normalizedQuery) && (
                              <span className="trek-faq-mini-tag is-cat">
                                {getFaqCategoryLabel(itemCat)}
                              </span>
                            )}
                            <button
                              type="button"
                              className="trek-pack-mini-btn"
                              disabled={visiblePos === 0}
                              title="Move up"
                              aria-label={`Move FAQ #${index + 1} up`}
                              onClick={() => moveVisibleFaq(visiblePos, -1)}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              className="trek-pack-mini-btn"
                              disabled={visiblePos === visibleEntries.length - 1}
                              title="Move down"
                              aria-label={`Move FAQ #${index + 1} down`}
                              onClick={() => moveVisibleFaq(visiblePos, 1)}
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              className="trek-pack-mini-btn"
                              title="Duplicate FAQ"
                              aria-label={`Duplicate FAQ #${index + 1}`}
                              onClick={() => duplicateFaq(index)}
                            >
                              <Copy size={12} />
                            </button>
                            <button
                              type="button"
                              className="trek-pack-mini-btn danger"
                              title="Delete FAQ"
                              aria-label={`Delete FAQ #${index + 1}`}
                              onClick={() => removeFaq(index)}
                            >
                              ✕
                            </button>
                            <button
                              type="button"
                              className="trek-details-chevron"
                              aria-expanded={isOpen}
                              aria-label={isOpen ? 'Collapse FAQ' : 'Expand FAQ'}
                              onClick={() =>
                                setExpandedItems((prev) => ({ ...prev, [index]: !isOpen }))
                              }
                            >
                              <ChevronDown size={14} strokeWidth={2.5} />
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="trek-faq-edit-body">
                            <div className="form-field" style={{ marginBottom: 10 }}>
                              <div className="trek-seo-label-row">
                                <label htmlFor={`faq-q-${index}`}>Question *</label>
                                <span className="trek-faq-char-count">{item.question.length}/500</span>
                              </div>
                              <input
                                id={`faq-q-${index}`}
                                maxLength={500}
                                value={item.question}
                                placeholder="e.g. When is the best time to trek the Langtang Valley?"
                                onChange={(e) => updateFaq(index, { question: e.target.value })}
                              />
                              {qLen > 0 && qLen < 5 && (
                                <div className="trek-seo-field-error">
                                  Question must be at least 5 characters.
                                </div>
                              )}
                            </div>

                            <div className="form-field" style={{ marginBottom: 12 }}>
                              <div className="trek-seo-label-row">
                                <label htmlFor={`faq-a-${index}`}>Answer *</label>
                                <span className="trek-faq-char-count">{item.answer.length}/5000</span>
                              </div>
                              <RichTextarea
                                id={`faq-a-${index}`}
                                rows={4}
                                maxLength={5000}
                                value={item.answer}
                                placeholder="Clear, accurate answer for trekkers planning this route..."
                                onChange={(e) => updateFaq(index, { answer: e.target.value })}
                              />
                              {aLen > 0 && aLen < 5 && (
                                <div className="trek-seo-field-error">
                                  Answer must be at least 5 characters.
                                </div>
                              )}
                            </div>

                            <div className="trek-faq-meta-row">
                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label htmlFor={`faq-cat-${index}`}>Category</label>
                                <select
                                  id={`faq-cat-${index}`}
                                  value={itemCat}
                                  onChange={(e) => updateFaq(index, { category: e.target.value })}
                                >
                                  {categoryList.map((cat) => (
                                    <option key={cat.key} value={cat.key}>
                                      {cat.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="form-field" style={{ marginBottom: 0 }}>
                                <label htmlFor={`faq-status-${index}`}>Status</label>
                                <select
                                  id={`faq-status-${index}`}
                                  value={itemStatus}
                                  onChange={(e) =>
                                    updateFaq(index, {
                                      status: e.target.value as TrekFaqItem['status'],
                                    })
                                  }
                                >
                                  <option value="PUBLISHED">PUBLISHED</option>
                                  <option value="DRAFT">DRAFT</option>
                                  <option value="ARCHIVED">ARCHIVED</option>
                                </select>
                              </div>

                              <label className="trek-faq-featured-check">
                                <input
                                  type="checkbox"
                                  checked={Boolean(item.isFeatured)}
                                  onChange={(e) =>
                                    updateFaq(index, { isFeatured: e.target.checked })
                                  }
                                />
                                <span>Featured FAQ</span>
                              </label>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
