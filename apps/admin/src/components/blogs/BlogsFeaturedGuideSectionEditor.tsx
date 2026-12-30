import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import {
  BlogsFeaturedGuideData,
  DEFAULT_BLOGS_FEATURED_GUIDE_DATA,
  normalizeBlogsFeaturedGuideData,
  resolveBlogsPreviewUrl,
  serializeBlogsFeaturedGuideContent,
} from '../../lib/blogsPagePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { BlogsSectionEditorBaseProps } from './BlogsHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

interface CmsBlogOption {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  isFeatured?: boolean;
  publishedAt?: string | null;
  updatedAt?: string | null;
  author?: { fullName?: string | null } | null;
  featuredImage?: { secureUrl?: string | null; altText?: string | null } | null;
  contentJson?: Record<string, unknown> | null;
}

type FeaturedTab = 'content' | 'image' | 'byline';

function formatShortDate(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `Updated ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

export function BlogsFeaturedGuideSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: BlogsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<FeaturedTab>('content');
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [cmsBlogs, setCmsBlogs] = useState<CmsBlogOption[]>([]);
  const [selectedCmsId, setSelectedCmsId] = useState('');

  const data = useMemo(
    () => normalizeBlogsFeaturedGuideData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  useEffect(() => {
    let active = true;
    apiRequest<CmsBlogOption[]>('/api/v1/admin/blogs?page=1&limit=50')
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

  function commit(next: BlogsFeaturedGuideData) {
    onChange({
      heading: next.title,
      subheading: next.excerpt || null,
      contentJson: serializeBlogsFeaturedGuideContent(contentJson, next),
    });
  }

  function update(patch: Partial<BlogsFeaturedGuideData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({
      imageUrl: item.secureUrl,
      imageAlt: item.altText || item.title || data.imageAlt,
    });
    setShowMediaPicker(false);
  }

  function handleFillFromCmsBlog(blogId: string) {
    setSelectedCmsId(blogId);
    const chosen = cmsBlogs.find((b) => b.id === blogId);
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
    const updatedLabel =
      formatShortDate(chosen.updatedAt || chosen.publishedAt) || data.updatedLabel;

    update({
      title: chosen.title,
      excerpt: chosen.excerpt || data.excerpt,
      authorName,
      updatedLabel,
      imageUrl: coverImg,
      imageAlt: chosen.featuredImage?.altText || chosen.title,
      ctaUrl: `blog/${chosen.slug}`,
      linkedBlogSlug: chosen.slug,
    });
  }

  const coverPreview = resolveBlogsPreviewUrl(data.imageUrl);
  const bylineText = [
    data.authorName.trim() ? `By ${data.authorName.trim()}` : '',
    data.updatedLabel.trim(),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 2 · Featured Guide Split Card Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#featured-guide</code> on <code>blogs.html</code> — 1.2fr : 1fr editorial split card with full-bleed cover photo on the left, navy headline, summary excerpt, author &amp; update byline, and emerald primary CTA button on the right.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_BLOGS_FEATURED_GUIDE_DATA })}
          >
            <RotateCcw size={13} /> Load /blogs Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Text Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #featured-guide */}
      <div className="about-studio-surface">
        <div className="blogs-studio-featured-card">
          <div
            role="button"
            tabIndex={0}
            className={`blogs-studio-featured-media about-studio-zone${activeTab === 'image' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('image')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('image')}
            title="Click to edit cover photo"
          >
            {coverPreview ? (
              <img
                src={coverPreview}
                alt={data.imageAlt}
                style={{ objectPosition: data.imageObjectPosition || 'center' }}
              />
            ) : (
              <div className="about-studio-img-empty">Choose Featured Guide Cover Photo</div>
            )}
            <span className="blogs-studio-featured-tag">
              <Star size={11} fill="currentColor" /> Featured Guide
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

            <div
              role="button"
              tabIndex={0}
              className={`about-studio-zone${activeTab === 'byline' ? ' is-active' : ''}`}
              style={{ padding: 6, marginTop: 4 }}
              onClick={() => setActiveTab('byline')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('byline')}
            >
              {bylineText && <p className="blogs-studio-featured-byline">{bylineText}</p>}
              <div>
                <span className="blogs-studio-featured-cta">
                  {data.ctaLabel || 'Read Full Guide →'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Quick-Fill from CMS Blog Library */}
      {cmsBlogs.length > 0 && (
        <div className="blogs-studio-cms-bar">
          <div className="blogs-studio-cms-bar-left">
            <BookOpen size={15} />
            <span>
              <strong>Autofill from CMS Blog:</strong> Pull title, excerpt, cover photo, author &amp; link from an existing guide.
            </span>
          </div>
          <select
            aria-label="Autofill featured guide from CMS blog"
            value={selectedCmsId}
            onChange={(e) => handleFillFromCmsBlog(e.target.value)}
            style={{ width: 'auto', minWidth: 240 }}
          >
            <option value="">Choose a CMS blog guide…</option>
            {cmsBlogs.map((b) => (
              <option key={b.id} value={b.id}>
                {b.isFeatured ? '★ ' : ''}
                {b.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['content', 'Headline & Summary'],
            ['byline', 'Author, Date & CTA'],
            ['image', 'Cover Photo'],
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
          <div className="form-field">
            <label>Featured Guide Headline</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Everest Base Camp vs. Annapurna Circuit: Which Trek Should You Choose?"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Featured Summary Excerpt</label>
            <RichTextarea
              rows={3}
              value={data.excerpt}
              onChange={(e) => update({ excerpt: e.target.value })}
              placeholder="A side-by-side guide comparing routes, day-by-day itineraries..."
            />
          </div>
        </div>
      )}

      {activeTab === 'byline' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Author Name</label>
              <input
                value={data.authorName}
                onChange={(e) => update({ authorName: e.target.value })}
                placeholder="Lal Gurung"
              />
            </div>
            <div className="form-field">
              <label>Updated / Date Label</label>
              <input
                value={data.updatedLabel}
                onChange={(e) => update({ updatedLabel: e.target.value })}
                placeholder="Updated Dec 24, 2026"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Primary CTA Button Label</label>
              <input
                value={data.ctaLabel}
                onChange={(e) => update({ ctaLabel: e.target.value })}
                placeholder="Read Full Guide →"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Target Guide URL</label>
              <input
                value={data.ctaUrl}
                onChange={(e) => update({ ctaUrl: e.target.value })}
                placeholder="blog/everest-base-camp-vs-annapurna-circuit"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'image' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Cover Photo URL</label>
            <div className="nht-img-field-row">
              {coverPreview && <img src={coverPreview} alt="" className="nht-img-preview" />}
              <input
                value={data.imageUrl}
                onChange={(e) => update({ imageUrl: e.target.value })}
                placeholder="images/treks/everest-base-camp/..."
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
              <label>Image Alt Text (SEO)</label>
              <input
                value={data.imageAlt}
                onChange={(e) => update({ imageAlt: e.target.value })}
                placeholder="Everest Base Camp vs. Annapurna Circuit"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Focal Point (object-position)</label>
              <input
                value={data.imageObjectPosition}
                onChange={(e) => update({ imageObjectPosition: e.target.value })}
                placeholder="center"
              />
            </div>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Featured Guide Cover Photo"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
