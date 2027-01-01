import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Newspaper, RotateCcw, Sparkles, Star } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import {
  DEFAULT_NEWS_FEATURED_STORY_DATA,
  NewsFeaturedStoryData,
  normalizeNewsFeaturedStoryData,
  resolveNewsPreviewUrl,
  serializeNewsFeaturedStoryContent,
} from '../../lib/newsPagePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { NewsSectionEditorBaseProps } from './NewsHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

interface CmsNewsOption {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  category?: { name: string } | null;
  author?: { fullName?: string | null } | null;
  featuredImage?: { secureUrl?: string | null; altText?: string | null } | null;
  contentJson?: Record<string, unknown> | null;
}

type FeaturedTab = 'content' | 'image' | 'byline';

function formatPublishedLabel(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `Published ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

export function NewsFeaturedStorySectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NewsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FeaturedTab>('content');
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [cmsNews, setCmsNews] = useState<CmsNewsOption[]>([]);
  const [selectedCmsId, setSelectedCmsId] = useState('');

  const data = useMemo(
    () => normalizeNewsFeaturedStoryData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  useEffect(() => {
    let active = true;
    apiRequest<CmsNewsOption[]>('/api/v1/admin/blogs?postType=news&page=1&limit=50')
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

  function commit(next: NewsFeaturedStoryData) {
    onChange({
      heading: next.title,
      subheading: next.excerpt || null,
      contentJson: serializeNewsFeaturedStoryContent(contentJson, next),
    });
  }

  function update(patch: Partial<NewsFeaturedStoryData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({
      imageUrl: item.secureUrl,
      imageAlt: item.altText || item.title || data.imageAlt,
    });
    setShowMediaPicker(false);
  }

  function handleFillFromCmsNews(newsId: string) {
    setSelectedCmsId(newsId);
    const chosen = cmsNews.find((n) => n.id === newsId);
    if (!chosen) return;
    const json = (chosen.contentJson && typeof chosen.contentJson === 'object'
      ? chosen.contentJson
      : {}) as Record<string, any>;
    const coverImg =
      chosen.featuredImage?.secureUrl ||
      (typeof json.coverImageUrl === 'string' && json.coverImageUrl) ||
      (typeof json.coverImage === 'string' && json.coverImage) ||
      data.imageUrl;
    const authorName =
      (typeof json.author?.name === 'string' && json.author.name) ||
      chosen.author?.fullName ||
      data.authorName;

    update({
      categoryBadge: chosen.category?.name || data.categoryBadge,
      title: chosen.title,
      excerpt: chosen.excerpt || data.excerpt,
      authorName,
      publishedLabel: formatPublishedLabel(chosen.publishedAt || chosen.updatedAt) || data.publishedLabel,
      imageUrl: coverImg,
      imageAlt: chosen.featuredImage?.altText || chosen.title,
      ctaUrl: `news/${chosen.slug}`,
      linkedNewsSlug: chosen.slug,
    });
  }

  const coverPreview = resolveNewsPreviewUrl(data.imageUrl);
  const bylineText = [
    data.authorName.trim() ? `By ${data.authorName.trim()}` : '',
    data.publishedLabel.trim(),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Featured News Story Split Card</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#featured-news</code> on <code>news.html</code> — cover photo on the left, emerald category pill, headline, summary, byline, and primary button on the right.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEWS_FEATURED_STORY_DATA })}
          >
            <RotateCcw size={13} /> Load /news Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Quick Fill from CMS News Dispatches */}
      {cmsNews.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            marginBottom: 14,
            flexWrap: 'wrap',
          }}
        >
          <Newspaper size={15} style={{ color: '#047857' }} />
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#065f46' }}>
            Auto-fill from CMS News Dispatch:
          </span>
          <select
            value={selectedCmsId}
            onChange={(e) => handleFillFromCmsNews(e.target.value)}
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              border: '1px solid #6ee7b7',
              fontSize: '0.82rem',
              flex: 1,
              minWidth: 220,
              background: '#fff',
            }}
          >
            <option value="">Choose a news dispatch…</option>
            {cmsNews.map((n) => (
              <option key={n.id} value={n.id}>
                {n.title} (/news/{n.slug})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Preview */}
      <div className="about-studio-surface">
        <div className="blogs-studio-featured-card">
          <div
            role="button"
            tabIndex={0}
            className={`blogs-studio-featured-media about-studio-zone${activeTab === 'image' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('image')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('image')}
          >
            {coverPreview ? (
              <img
                src={coverPreview}
                alt={data.imageAlt}
                style={{ objectPosition: data.imageObjectPosition || 'center' }}
              />
            ) : (
              <div className="about-studio-img-empty">Choose Featured News Photo</div>
            )}
            <span className="blogs-studio-featured-tag">
              <Star size={11} fill="currentColor" /> {data.categoryBadge || 'Featured Story'}
            </span>
          </div>

          <div className="blogs-studio-featured-body">
            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone${activeTab === 'content' ? ' is-active' : ''}`}
              style={{ padding: 6 }}
              onClick={() => setActiveTab('content')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('content')}
            >
              <h3 className="blogs-studio-featured-title">{data.title}</h3>
              <p className="blogs-studio-featured-excerpt">{data.excerpt}</p>
            </div>
            {bylineText && (
              <div
                role="button"
                tabIndex={0}
                className={`about-studio-zone${activeTab === 'byline' ? ' is-active' : ''}`}
                style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600, margin: '8px 6px 14px', padding: 4 }}
                onClick={() => setActiveTab('byline')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('byline')}
              >
                {bylineText}
              </div>
            )}
            <div style={{ paddingLeft: 6 }}>
              <span className="btn btn-primary btn-sm">{data.ctaLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['content', 'Headline, Badge & CTA'],
            ['image', 'Cover Photo'],
            ['byline', 'Author & Date'],
          ] as Array<[FeaturedTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`about-studio-tab${activeTab === key ? ' active' : ''}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'content' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Category Badge</label>
              <input
                type="text"
                value={data.categoryBadge}
                onChange={(e) => update({ categoryBadge: e.target.value })}
                placeholder="Trail & Permits"
              />
            </div>
            <div className="form-field">
              <label>CTA Button Label</label>
              <input
                type="text"
                value={data.ctaLabel}
                onChange={(e) => update({ ctaLabel: e.target.value })}
                placeholder="Read Full Story →"
              />
            </div>
          </div>
          <div className="form-field">
            <label>Featured Headline</label>
            <input
              type="text"
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Summary Excerpt</label>
            <RichTextarea
              value={data.excerpt}
              onChange={(e) => update({ excerpt: e.target.value })}
              rows={3}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Target Story URL</label>
            <input
              type="text"
              value={data.ctaUrl}
              onChange={(e) => update({ ctaUrl: e.target.value })}
              placeholder="news/your-dispatch-slug"
            />
          </div>
        </div>
      )}

      {activeTab === 'image' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Cover Image URL</label>
            <div className="nht-img-field-row">
              {coverPreview && <img src={coverPreview} alt="" className="nht-img-preview" />}
              <input
                type="text"
                value={data.imageUrl}
                onChange={(e) => update({ imageUrl: e.target.value })}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowMediaPicker(true)}
              >
                <ImagePlus size={14} /> Media Library
              </button>
            </div>
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Image Alt Text</label>
              <input
                type="text"
                value={data.imageAlt}
                onChange={(e) => update({ imageAlt: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Crop Position (CSS object-position)</label>
              <input
                type="text"
                value={data.imageObjectPosition}
                onChange={(e) => update({ imageObjectPosition: e.target.value })}
                placeholder="center"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'byline' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Reporter / Author Name</label>
              <input
                type="text"
                value={data.authorName}
                onChange={(e) => update({ authorName: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Published Label</label>
              <input
                type="text"
                value={data.publishedLabel}
                onChange={(e) => update({ publishedLabel: e.target.value })}
                placeholder="Published Jan 1, 2027"
              />
            </div>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Select Featured News Photo"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
