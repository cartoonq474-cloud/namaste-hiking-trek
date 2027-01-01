import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Newspaper,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import {
  DEFAULT_NEWS_DISPATCHES_GRID_DATA,
  NewsCategoryFilterOption,
  NewsDispatchCardItem,
  NewsDispatchesGridData,
  normalizeNewsDispatchesGridData,
  resolveNewsPreviewUrl,
  serializeNewsDispatchesGridContent,
  slugifyNewsCategoryKey,
} from '../../lib/newsPagePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { NewsSectionEditorBaseProps } from './NewsHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

interface CmsNewsRow {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  publishedAt?: string | null;
  category?: { name: string } | null;
  featuredImage?: { secureUrl?: string | null; altText?: string | null } | null;
  contentJson?: Record<string, unknown> | null;
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function NewsDispatchesGridSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NewsSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [mediaIdx, setMediaIdx] = useState<number | null>(null);
  const [cmsNews, setCmsNews] = useState<CmsNewsRow[]>([]);

  const data = useMemo(
    () => normalizeNewsDispatchesGridData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  useEffect(() => {
    let active = true;
    apiRequest<CmsNewsRow[]>('/api/v1/admin/blogs?postType=news&page=1&limit=50')
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCmsNews(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function commit(next: NewsDispatchesGridData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeNewsDispatchesGridContent(contentJson, next),
    });
  }

  function update(patch: Partial<NewsDispatchesGridData>) {
    commit({ ...data, ...patch });
  }

  function updateDispatch(idx: number, patch: Partial<NewsDispatchCardItem>) {
    update({
      dispatches: data.dispatches.map((d, i) => (i === idx ? { ...d, ...patch } : d)),
    });
  }

  function moveDispatch(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.dispatches.length) return;
    const copy = [...data.dispatches];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ dispatches: copy });
    setSelectedIdx(target);
  }

  function removeDispatch(idx: number) {
    const next = data.dispatches.filter((_, i) => i !== idx);
    update({ dispatches: next });
    setSelectedIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  }

  function addBlankDispatch() {
    const nextItem: NewsDispatchCardItem = {
      id: `dispatch-${Date.now()}`,
      category: 'Trail & Permits',
      categoryKey: 'trail-permits',
      publishedDate: formatShortDate(new Date().toISOString()),
      title: 'New Trail Advisory or Announcement',
      excerpt: 'Short summary for the news listing grid card.',
      imageUrl: 'images/hero-himalayas.jpg',
      imageAlt: 'New Himalayan News Dispatch',
      linkLabel: 'Read Story →',
      linkUrl: 'news',
    };
    const next = [...data.dispatches, nextItem];
    update({ dispatches: next });
    setSelectedIdx(next.length - 1);
  }

  function addFromCmsNews(newsId: string) {
    const chosen = cmsNews.find((n) => n.id === newsId);
    if (!chosen) return;
    const json = (chosen.contentJson && typeof chosen.contentJson === 'object'
      ? chosen.contentJson
      : {}) as Record<string, any>;
    const img =
      chosen.featuredImage?.secureUrl ||
      (typeof json.coverImageUrl === 'string' && json.coverImageUrl) ||
      (typeof json.coverImage === 'string' && json.coverImage) ||
      'images/hero-himalayas.jpg';
    const catName = chosen.category?.name || 'Trail & Permits';
    const nextItem: NewsDispatchCardItem = {
      id: `cms-${chosen.slug}`,
      category: catName,
      categoryKey: slugifyNewsCategoryKey(catName),
      publishedDate: formatShortDate(chosen.publishedAt) || '',
      title: chosen.title,
      excerpt: chosen.excerpt || '',
      imageUrl: img,
      imageAlt: chosen.featuredImage?.altText || chosen.title,
      linkLabel: 'Read Story →',
      linkUrl: `news/${chosen.slug}`,
    };
    const next = [...data.dispatches, nextItem];
    update({ dispatches: next });
    setSelectedIdx(next.length - 1);
  }

  function updateFilter(idx: number, patch: Partial<NewsCategoryFilterOption>) {
    update({
      filters: data.filters.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    });
  }

  function addFilter() {
    update({
      filters: [...data.filters, { key: `category-${data.filters.length + 1}`, label: 'New Filter' }],
    });
  }

  function removeFilter(idx: number) {
    update({
      filters: data.filters.filter((_, i) => i !== idx),
    });
  }

  function handleMediaPick(item: PickableMedia) {
    if (mediaIdx === null) return;
    updateDispatch(mediaIdx, {
      imageUrl: item.secureUrl,
      imageAlt: item.altText || item.title || data.dispatches[mediaIdx]?.imageAlt || '',
    });
    setMediaIdx(null);
  }

  const safeIdx = data.dispatches.length > 0 ? Math.min(selectedIdx, data.dispatches.length - 1) : -1;
  const activeCard = safeIdx >= 0 ? data.dispatches[safeIdx] : null;

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Latest News &amp; Dispatches Grid</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#latest-news</code> &amp; <code>#news-container</code> on <code>news.html</code> — filterable category pills and news dispatch cards. Click any card below to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_NEWS_DISPATCHES_GRID_DATA,
                filters: DEFAULT_NEWS_DISPATCHES_GRID_DATA.filters.map((f) => ({ ...f })),
                dispatches: DEFAULT_NEWS_DISPATCHES_GRID_DATA.dispatches.map((d) => ({ ...d })),
              });
              setSelectedIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load /news Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Card Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0c2b4e' }}>{data.heading}</h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {data.filters.map((f, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 999,
                  background: idx === 0 ? '#047857' : '#fff',
                  color: idx === 0 ? '#fff' : '#0c2b4e',
                  border: '1px solid #cbd5e1',
                }}
              >
                {f.label}
              </span>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${data.columns}, minmax(0, 1fr))`,
            gap: 12,
          }}
        >
          {data.dispatches.map((card, idx) => {
            const thumb = resolveNewsPreviewUrl(card.imageUrl);
            const active = idx === safeIdx;
            return (
              <div
                key={card.id || idx}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedIdx(idx)}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedIdx(idx)}
                style={{
                  background: '#fff',
                  borderRadius: 12,
                  overflow: 'hidden',
                  border: active ? '2px solid #059669' : '1px solid #e2e8f0',
                  cursor: 'pointer',
                }}
              >
                <div style={{ height: 100, background: '#e2e8f0', overflow: 'hidden' }}>
                  {thumb && (
                    <img
                      src={thumb}
                      alt={card.imageAlt}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  )}
                </div>
                <div style={{ padding: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: 4 }}>
                    <span style={{ color: '#059669', fontWeight: 700, textTransform: 'uppercase' }}>{card.category}</span>
                    <span style={{ color: '#64748b' }}>{card.publishedDate}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#0c2b4e', lineHeight: 1.3 }}>
                    {card.title}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section Header Settings */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Section Heading</label>
            <input
              type="text"
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Grid Columns</label>
            <select
              value={String(data.columns)}
              onChange={(e) => update({ columns: e.target.value === '2' ? 2 : 3 })}
            >
              <option value="3">3 Columns (Default news.html)</option>
              <option value="2">2 Columns</option>
            </select>
          </div>
        </div>
      </div>

      {/* Card Selector & Editor */}
      <div className="about-studio-panel">
        <div className="blogs-studio-card-toolbar">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {data.dispatches.map((d, idx) => (
              <button
                key={d.id || idx}
                type="button"
                className={`btn btn-sm ${safeIdx === idx ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setSelectedIdx(idx)}
              >
                Dispatch #{idx + 1}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addBlankDispatch}>
              <Plus size={14} /> Add Card
            </button>
          </div>

          {cmsNews.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Newspaper size={14} style={{ color: '#059669' }} />
              <select
                aria-label="Append card from CMS news"
                value=""
                onChange={(e) => {
                  if (e.target.value) addFromCmsNews(e.target.value);
                }}
                style={{ width: 'auto', minWidth: 205 }}
              >
                <option value="">+ Add from CMS News…</option>
                {cmsNews.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {activeCard && safeIdx >= 0 ? (
          <div className="nht-repeat-item is-selected-card" style={{ marginTop: 12 }}>
            <div className="nht-repeat-item-head">
              <span>
                Editing Dispatch Card #{safeIdx + 1} of {data.dispatches.length}
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === 0}
                  onClick={() => moveDispatch(safeIdx, -1)}
                  title="Move earlier"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={safeIdx === data.dispatches.length - 1}
                  onClick={() => moveDispatch(safeIdx, 1)}
                  title="Move later"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() => removeDispatch(safeIdx)}
                  title="Remove card"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Category Label</label>
                <input
                  type="text"
                  value={activeCard.category}
                  onChange={(e) =>
                    updateDispatch(safeIdx, {
                      category: e.target.value,
                      categoryKey: slugifyNewsCategoryKey(e.target.value),
                    })
                  }
                />
              </div>
              <div className="form-field">
                <label>Filter Key (matches category pill)</label>
                <input
                  type="text"
                  value={activeCard.categoryKey}
                  onChange={(e) => updateDispatch(safeIdx, { categoryKey: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Card Title</label>
                <input
                  type="text"
                  value={activeCard.title}
                  onChange={(e) => updateDispatch(safeIdx, { title: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Published Date</label>
                <input
                  type="text"
                  value={activeCard.publishedDate}
                  onChange={(e) => updateDispatch(safeIdx, { publishedDate: e.target.value })}
                  placeholder="Jan 1, 2027"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Excerpt</label>
              <RichTextarea
                value={activeCard.excerpt}
                onChange={(e) => updateDispatch(safeIdx, { excerpt: e.target.value })}
                rows={2}
              />
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Link Label</label>
                <input
                  type="text"
                  value={activeCard.linkLabel}
                  onChange={(e) => updateDispatch(safeIdx, { linkLabel: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Target Story URL</label>
                <input
                  type="text"
                  value={activeCard.linkUrl}
                  onChange={(e) => updateDispatch(safeIdx, { linkUrl: e.target.value })}
                />
              </div>
            </div>

            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Cover Image</label>
              <div className="nht-img-field-row">
                {resolveNewsPreviewUrl(activeCard.imageUrl) && (
                  <img
                    src={resolveNewsPreviewUrl(activeCard.imageUrl)}
                    alt=""
                    className="nht-img-preview"
                  />
                )}
                <input
                  type="text"
                  value={activeCard.imageUrl}
                  onChange={(e) => updateDispatch(safeIdx, { imageUrl: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMediaIdx(safeIdx)}
                >
                  <ImagePlus size={14} /> Media Library
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="nht-empty-state" style={{ marginTop: 12 }}>
            No dispatch cards yet. Click <strong>Add Card</strong> above.
          </div>
        )}
      </div>

      {/* Category Filter Pills Editor */}
      <div className="about-studio-panel">
        <details>
          <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.86rem', color: '#0c2b4e' }}>
            Category Filter Pills ({data.filters.length})
          </summary>
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            {data.filters.map((f, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Filter Pill #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={f.key === 'all'}
                    onClick={() => removeFilter(idx)}
                    title="Remove filter"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Filter Key</label>
                    <input
                      type="text"
                      value={f.key}
                      onChange={(e) => updateFilter(idx, { key: e.target.value })}
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Pill Label</label>
                    <input
                      type="text"
                      value={f.label}
                      onChange={(e) => updateFilter(idx, { label: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            ))}
            <div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addFilter}>
                <Plus size={14} /> Add Category Pill
              </button>
            </div>
          </div>
        </details>
      </div>

      {mediaIdx !== null && (
        <MediaPickerModal
          title="Select News Dispatch Cover Image"
          onSelect={handleMediaPick}
          onClose={() => setMediaIdx(null)}
        />
      )}
    </div>
  );
}
