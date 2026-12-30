import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ImagePlus,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import {
  BlogsArticleCardItem,
  BlogsArticlesGridData,
  DEFAULT_BLOGS_ARTICLES_GRID_DATA,
  normalizeBlogsArticlesGridData,
  resolveBlogsPreviewUrl,
  serializeBlogsArticlesGridContent,
} from '../../lib/blogsPagePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { BlogsSectionEditorBaseProps } from './BlogsHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

interface CmsBlogRow {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  category?: { name: string } | null;
  featuredImage?: { secureUrl?: string | null; altText?: string | null } | null;
  contentJson?: Record<string, unknown> | null;
}

export function BlogsArticlesGridSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: BlogsSectionEditorBaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [mediaIdx, setMediaIdx] = useState<number | null>(null);
  const [cmsBlogs, setCmsBlogs] = useState<CmsBlogRow[]>([]);

  const data = useMemo(
    () => normalizeBlogsArticlesGridData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  useEffect(() => {
    let active = true;
    apiRequest<CmsBlogRow[]>('/api/v1/admin/blogs?page=1&limit=50')
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCmsBlogs(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function commit(next: BlogsArticlesGridData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeBlogsArticlesGridContent(contentJson, next),
    });
  }

  function update(patch: Partial<BlogsArticlesGridData>) {
    commit({ ...data, ...patch });
  }

  function updateArticle(idx: number, patch: Partial<BlogsArticleCardItem>) {
    update({
      articles: data.articles.map((a, i) => (i === idx ? { ...a, ...patch } : a)),
    });
  }

  function moveArticle(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.articles.length) return;
    const copy = [...data.articles];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ articles: copy });
    setSelectedIdx(target);
  }

  function removeArticle(idx: number) {
    const next = data.articles.filter((_, i) => i !== idx);
    update({ articles: next });
    setSelectedIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)));
  }

  function addBlankArticle() {
    const nextItem: BlogsArticleCardItem = {
      id: `article-${Date.now()}`,
      category: 'Travel Planning',
      title: 'New Himalayan Trail Guide',
      excerpt: 'Short summary highlighting what trekkers will learn from this guide.',
      imageUrl: 'images/hero-himalayas.jpg',
      imageAlt: 'New Himalayan Trail Guide',
      linkLabel: 'Read Guide →',
      linkUrl: 'blogs',
    };
    const next = [...data.articles, nextItem];
    update({ articles: next });
    setSelectedIdx(next.length - 1);
  }

  function addCardFromCmsBlog(blogId: string) {
    const chosen = cmsBlogs.find((b) => b.id === blogId);
    if (!chosen) return;
    const json = (chosen.contentJson && typeof chosen.contentJson === 'object'
      ? chosen.contentJson
      : {}) as Record<string, any>;
    const img =
      chosen.featuredImage?.secureUrl ||
      (typeof json.coverImageUrl === 'string' && json.coverImageUrl) ||
      (typeof json.coverImage === 'string' && json.coverImage) ||
      'images/hero-himalayas.jpg';
    const nextItem: BlogsArticleCardItem = {
      id: `cms-${chosen.slug}`,
      category: chosen.category?.name || 'Travel Guide',
      title: chosen.title,
      excerpt: chosen.excerpt || '',
      imageUrl: img,
      imageAlt: chosen.featuredImage?.altText || chosen.title,
      linkLabel: 'Read Guide →',
      linkUrl: `blog/${chosen.slug}`,
    };
    const next = [...data.articles, nextItem];
    update({ articles: next });
    setSelectedIdx(next.length - 1);
  }

  function handleMediaPick(item: PickableMedia) {
    if (mediaIdx === null) return;
    updateArticle(mediaIdx, {
      imageUrl: item.secureUrl,
      imageAlt: item.altText || item.title || data.articles[mediaIdx]?.imageAlt || '',
    });
    setMediaIdx(null);
  }

  const safeIdx = data.articles.length > 0 ? Math.min(selectedIdx, data.articles.length - 1) : -1;
  const activeCard = safeIdx >= 0 ? data.articles[safeIdx] : null;

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Latest Travel Articles Grid Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#latest-articles</code> &amp; <code>#blogs-container</code> on <code>blogs.html</code> — 3-column article grid with 180px cover photos, copper-orange category labels, card titles, excerpts, and <code>Read Guide →</code> links. Click any card in the preview to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              commit({
                ...DEFAULT_BLOGS_ARTICLES_GRID_DATA,
                articles: DEFAULT_BLOGS_ARTICLES_GRID_DATA.articles.map((a) => ({ ...a })),
              });
              setSelectedIdx(0);
            }}
          >
            <RotateCcw size={13} /> Load /blogs Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Card Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #latest-articles */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="blogs-studio-articles-head">
          <div>
            <h3>{data.heading}</h3>
            {data.subheading && <p>{data.subheading}</p>}
          </div>
          {data.enableCmsLiveSync && (
            <span
              className="blogs-studio-sync-pill"
              title="js/cms-sync.js appends newly published CMS blog posts to #blogs-container automatically"
            >
              <RefreshCw size={11} /> Auto-syncs published CMS blogs
            </span>
          )}
        </div>

        <div
          className={`blogs-studio-articles-grid${data.columns === 2 ? ' is-2col' : ''}`}
        >
          {data.articles.map((article, idx) => {
            const thumb = resolveBlogsPreviewUrl(article.imageUrl);
            return (
              <button
                key={article.id || idx}
                type="button"
                className={`blogs-studio-article-card${safeIdx === idx ? ' is-active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <div className="blogs-studio-article-thumb">
                  {thumb ? (
                    <img src={thumb} alt={article.imageAlt || article.title} />
                  ) : (
                    <div className="about-studio-img-empty" style={{ height: '100%' }}>
                      No photo
                    </div>
                  )}
                </div>
                <div className="blogs-studio-article-body">
                  <span className="blogs-studio-article-cat">
                    {article.category || 'Travel Guide'}
                  </span>
                  <h4>{article.title || 'Untitled Article'}</h4>
                  <p>{article.excerpt || 'Add a concise article summary…'}</p>
                  <span className="blogs-studio-article-link">
                    {article.linkLabel || 'Read Guide →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Settings */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Section Heading</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              placeholder="Latest Travel Articles"
            />
          </div>
          <div className="form-field">
            <label>Grid Columns</label>
            <select
              value={String(data.columns)}
              onChange={(e) => update({ columns: e.target.value === '2' ? 2 : 3 })}
            >
              <option value="3">3 Columns (Default blogs.html)</option>
              <option value="2">2 Columns</option>
            </select>
          </div>
        </div>
        <div className="form-field">
          <label>Optional Intro Subheading</label>
          <input
            value={data.subheading}
            onChange={(e) => update({ subheading: e.target.value })}
            placeholder="Leave blank to match the clean blogs.html heading"
          />
        </div>
        <label className="about-studio-check">
          <input
            type="checkbox"
            checked={data.enableCmsLiveSync}
            onChange={(e) => update({ enableCmsLiveSync: e.target.checked })}
          />
          <span>
            Preserve <code>id=&quot;blogs-container&quot;</code> so newly published CMS blogs auto-append via <code>cms-sync.js</code>
          </span>
        </label>
      </div>

      {/* Selected Card Editor + Quick Actions */}
      <div className="about-studio-panel">
        <div className="blogs-studio-card-toolbar">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {data.articles.map((a, idx) => (
              <button
                key={a.id || idx}
                type="button"
                className={`btn btn-sm ${safeIdx === idx ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setSelectedIdx(idx)}
              >
                Card #{idx + 1}
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addBlankArticle}>
              <Plus size={14} /> Add Card
            </button>
          </div>

          {cmsBlogs.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={14} style={{ color: '#059669' }} />
              <select
                aria-label="Append card from CMS blog"
                value=""
                onChange={(e) => {
                  if (e.target.value) addCardFromCmsBlog(e.target.value);
                }}
                style={{ width: 'auto', minWidth: 205 }}
              >
                <option value="">+ Add from CMS Blog…</option>
                {cmsBlogs.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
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
                Editing Article Card #{safeIdx + 1} of {data.articles.length}
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Move left / up"
                  disabled={safeIdx === 0}
                  onClick={() => moveArticle(safeIdx, -1)}
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Move right / down"
                  disabled={safeIdx === data.articles.length - 1}
                  onClick={() => moveArticle(safeIdx, 1)}
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  className="nht-icon-btn"
                  title="Remove card"
                  onClick={() => removeArticle(safeIdx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Category Kicker (Copper Orange)</label>
                <input
                  value={activeCard.category}
                  onChange={(e) => updateArticle(safeIdx, { category: e.target.value })}
                  placeholder="Gear & Packing"
                />
              </div>
              <div className="form-field">
                <label>Article Title</label>
                <input
                  value={activeCard.title}
                  onChange={(e) => updateArticle(safeIdx, { title: e.target.value })}
                  placeholder="Ultimate Everest Packing Checklist for 2026"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Card Excerpt</label>
              <RichTextarea
                rows={2}
                value={activeCard.excerpt}
                onChange={(e) => updateArticle(safeIdx, { excerpt: e.target.value })}
                placeholder="Short summary for the card body..."
              />
            </div>

            <div className="cms-form-grid">
              <div className="form-field">
                <label>Link Label</label>
                <input
                  value={activeCard.linkLabel}
                  onChange={(e) => updateArticle(safeIdx, { linkLabel: e.target.value })}
                  placeholder="Read Guide →"
                />
              </div>
              <div className="form-field">
                <label>Target URL / Slug</label>
                <input
                  value={activeCard.linkUrl}
                  onChange={(e) => updateArticle(safeIdx, { linkUrl: e.target.value })}
                  placeholder="equipment-checklist or blog/my-guide"
                />
              </div>
            </div>

            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Cover Image</label>
              <div className="nht-img-field-row">
                {resolveBlogsPreviewUrl(activeCard.imageUrl) && (
                  <img
                    src={resolveBlogsPreviewUrl(activeCard.imageUrl)}
                    alt=""
                    className="nht-img-preview"
                  />
                )}
                <input
                  value={activeCard.imageUrl}
                  onChange={(e) => updateArticle(safeIdx, { imageUrl: e.target.value })}
                  placeholder="images/treks/..."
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
            No curated cards yet. Click <strong>Add Card</strong> above or rely on live CMS blog sync.
          </div>
        )}
      </div>

      {mediaIdx !== null && (
        <MediaPickerModal
          title={`Choose Cover Photo for Card #${mediaIdx + 1}`}
          onSelect={handleMediaPick}
          onClose={() => setMediaIdx(null)}
        />
      )}
    </div>
  );
}
