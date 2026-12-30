import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ImagePlus,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  BlogsHeroData,
  DEFAULT_BLOGS_HERO_DATA,
  normalizeBlogsHeroData,
  resolveBlogsPreviewUrl,
  serializeBlogsHeroContent,
} from '../../lib/blogsPagePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { RichTextarea } from '../ui/RichTextEditor';

export interface BlogsSectionEditorBaseProps {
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

type HeroTab = 'copy' | 'actions' | 'backdrop';

export function BlogsHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: BlogsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeBlogsHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: BlogsHeroData) {
    const fullHeading = [next.titlePrefix.trim(), next.titleHighlight.trim()]
      .filter(Boolean)
      .join(' ');
    onChange({
      heading: fullHeading || next.titlePrefix,
      subheading: next.description || null,
      contentJson: serializeBlogsHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<BlogsHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveBlogsPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Blogs Editorial Hero Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section.blogs-hero</code> on <code>blogs.html</code> — centered Himalayan navy gradient backdrop with subtle emerald glow, two-tone display H1 (white + emerald highlight), lead copy, and emerald + glass pill CTAs. Click any preview zone to edit.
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
            onClick={() => commit({ ...DEFAULT_BLOGS_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load /blogs Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring .blogs-hero */}
      <div
        className={`blogs-studio-hero-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}${data.showEmeraldGlow ? ' has-glow' : ''}`}
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(125deg, rgba(7, 29, 54, 0.90) 0%, rgba(12, 43, 78, 0.84) 55%, rgba(7, 29, 54, 0.94) 100%), url("${bgUrl}")`
            : 'linear-gradient(125deg, #071d36 0%, #0c2b4e 55%, #071d36 100%)',
        }}
      >
        <div className="blogs-studio-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="blogs-studio-hero-title">
              {data.titlePrefix}{' '}
              {data.titleHighlight && <span>{data.titleHighlight}</span>}
            </h3>
            <p className="blogs-studio-hero-desc">{data.description}</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`blogs-studio-hero-actions about-studio-zone about-studio-zone--dark${activeTab === 'actions' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('actions')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('actions')}
          >
            {data.primaryCtaLabel && (
              <span className="blogs-studio-btn-primary">
                <span>{data.primaryCtaLabel}</span>
                <ArrowRight size={14} />
              </span>
            )}
            {data.secondaryCtaLabel && (
              <span className="blogs-studio-btn-glass">
                <span>{data.secondaryCtaLabel}</span>
                <ArrowDown size={14} />
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Intro'],
            ['actions', 'CTA Buttons (2)'],
            ['backdrop', 'Backdrop & Accent'],
          ] as Array<[HeroTab, string]>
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

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Headline Lead Text (White)</label>
              <input
                value={data.titlePrefix}
                onChange={(e) => update({ titlePrefix: e.target.value })}
                placeholder="Himalayan Trekking Blog &"
              />
            </div>
            <div className="form-field">
              <label>Highlighted Span (Emerald #6EE7B7)</label>
              <input
                value={data.titleHighlight}
                onChange={(e) => update({ titleHighlight: e.target.value })}
                placeholder="Trail Guides"
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Lead Description</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="Field-tested route comparisons, gear checklists, altitude safety advice..."
            />
          </div>
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald Pill Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Read Everest vs. Annapurna"
              />
            </div>
            <div className="form-field">
              <label>Primary Pill Link</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="blog/everest-base-camp-vs-annapurna-circuit"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Glass Pill Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="Browse All Guides"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Pill Link / Anchor</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="#latest-articles"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Himalayan Backdrop Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/himalayan-bg.jpg"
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
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.showEmeraldGlow}
              onChange={(e) => update({ showEmeraldGlow: e.target.checked })}
            />
            <span>Show radial emerald top glow &amp; bottom hairline divider</span>
          </label>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Blogs Hero Backdrop"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
