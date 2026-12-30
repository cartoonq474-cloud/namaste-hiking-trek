import { useMemo, useState } from 'react';
import {
  ImagePlus,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_RESTRICTED_AREA_HERO_DATA,
  normalizeRestrictedAreaHeroData,
  resolveRestrictedAreaPreviewUrl,
  RestrictedAreaHeroData,
  serializeRestrictedAreaHeroContent,
} from '../../lib/restrictedAreaPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { RestrictedAreaSectionEditorBaseProps } from './RestrictedAreaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'actions' | 'backdrop';

export function RestrictedAreaHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RestrictedAreaSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeRestrictedAreaHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: RestrictedAreaHeroData) {
    onChange({
      heading: next.title || null,
      subheading: next.description || null,
      contentJson: serializeRestrictedAreaHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<RestrictedAreaHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveRestrictedAreaPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio ra-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Restricted Area Hero Banner</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#restricted-area-hero.region-hero</code> — full-viewport Himalayan backdrop with deep navy gradient, display H1, RAP borderlands intro, primary anchor CTA, and ghost inquiry modal button. Click any preview zone to edit.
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
            onClick={() => commit({ ...DEFAULT_RESTRICTED_AREA_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Live Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring #restricted-area-hero */}
      <div
        className={`ra-hero-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(135deg, rgba(7, 29, 54, 0.82) 0%, rgba(12, 43, 78, 0.74) 100%), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071d36 0%, #0c2b4e 100%)',
        }}
      >
        <div className="ra-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="ra-hero-title">{data.title || 'Restricted Area Treks in Nepal'}</h3>
            <p className="ra-hero-desc">{data.description}</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`ra-hero-actions about-studio-zone about-studio-zone--dark${activeTab === 'actions' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('actions')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('actions')}
          >
            {data.primaryCtaLabel && (
              <span className="ra-btn-primary-preview">{data.primaryCtaLabel}</span>
            )}
            {data.secondaryCtaLabel && (
              <span className="ra-btn-ghost-preview">{data.secondaryCtaLabel}</span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Title & Lead Copy'],
            ['actions', 'Hero CTA Buttons (2)'],
            ['backdrop', 'Hero Background Photo'],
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
          <div className="form-field">
            <label>Hero H1 Title</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Restricted Area Treks in Nepal"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Description</label>
            <RichTextarea
              rows={4}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="Discover Nepal's most fiercely protected, crowd-free Himalayan borderlands..."
            />
          </div>
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary CTA Button Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Explore Restricted Area Treks ↓"
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Anchor / Link</label>
              <input
                value={data.primaryCtaHref}
                onChange={(e) => update({ primaryCtaHref: e.target.value })}
                placeholder="#best-treks"
              />
            </div>
            <div className="form-field">
              <label>Secondary Ghost Button Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="Plan Your Restricted Area Trek"
              />
            </div>
            <div className="form-field">
              <label>Secondary Action Mode</label>
              <select
                value={data.secondaryCtaOpensModal ? 'modal' : 'link'}
                onChange={(e) =>
                  update({ secondaryCtaOpensModal: e.target.value === 'modal' })
                }
              >
                <option value="modal">Open Inquiry Modal (.open-inquiry-btn)</option>
                <option value="link">Navigate to Custom URL</option>
              </select>
            </div>
          </div>
          {data.secondaryCtaOpensModal ? (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Inquiry Modal Context Subject (Optional)</label>
              <input
                value={data.secondaryCtaInquiryTitle}
                onChange={(e) => update({ secondaryCtaInquiryTitle: e.target.value })}
                placeholder="Restricted Area Trek Inquiry"
              />
            </div>
          ) : (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary CTA Link URL</label>
              <input
                value={data.secondaryCtaHref}
                onChange={(e) => update({ secondaryCtaHref: e.target.value })}
                placeholder="/custom-plan"
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Cover Image URL / Asset Path</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/treks/upper-mustang/upper-mustang-lo-manthang-walled-city-01.jpg"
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
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Restricted Area Hero Photo"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
