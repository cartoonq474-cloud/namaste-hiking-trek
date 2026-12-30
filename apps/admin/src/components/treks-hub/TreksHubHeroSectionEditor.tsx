import { useMemo, useState } from 'react';
import {
  ChevronRight,
  ImagePlus,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_TREKS_HUB_HERO_DATA,
  normalizeTreksHubHeroData,
  resolveTreksHubPreviewUrl,
  serializeTreksHubHeroContent,
  TreksHubHeroData,
} from '../../lib/treksHubPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { TreksHubSectionEditorBaseProps } from './TreksHubIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'breadcrumb' | 'backdrop';

export function TreksHubHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TreksHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeTreksHubHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TreksHubHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description || null,
      contentJson: serializeTreksHubHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<TreksHubHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveTreksHubPreviewUrl(data.backgroundImageUrl);
  const topAlpha = Math.max(0.4, Math.min(0.95, (data.overlayOpacity - 5) / 100));
  const botAlpha = Math.max(0.45, Math.min(0.98, (data.overlayOpacity + 5) / 100));

  return (
    <div className="home-hero-studio thub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Page Header Banner Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the top Page Header Banner on <code>nepal-trekking-packages.html</code> — dark Himalayan navy photo gradient, dark breadcrumb trail (<code>Home › Nepal Trekking Packages</code>), centered display H1, and intro copy. Click any preview zone to edit.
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
            onClick={() => commit({ ...DEFAULT_TREKS_HUB_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Page Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className={`thub-hero-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(rgba(7, 29, 54, ${topAlpha}), rgba(7, 29, 54, ${botAlpha})), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071D36 0%, #0C2B4E 100%)',
        }}
      >
        <div className="thub-hero-inner">
          {data.showBreadcrumb && (
            <div
              role="button"
              tabIndex={0}
              className={`thub-hero-breadcrumb about-studio-zone about-studio-zone--dark${activeTab === 'breadcrumb' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('breadcrumb')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('breadcrumb')}
            >
              <span>{data.breadcrumbHomeLabel || 'Home'}</span>
              <ChevronRight size={13} />
              <span className="thub-hero-breadcrumb-current">
                {data.breadcrumbCurrentLabel || 'Nepal Trekking Packages'}
              </span>
            </div>
          )}

          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="thub-hero-title">
              {data.title || 'Explore All Nepal Trekking Packages'}
            </h3>
            <p className="thub-hero-desc">{data.description}</p>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Subtitle'],
            ['breadcrumb', 'Breadcrumb Trail'],
            ['backdrop', 'Backdrop Photo & Scrim'],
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
            <label>Banner H1 Title</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Explore All Nepal Trekking Packages"
            />
          </div>
          <div className="form-field">
            <label>Lead Subtitle Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="Handcrafted itineraries, licensed Sherpa guide leadership..."
            />
          </div>
        </div>
      )}

      {activeTab === 'breadcrumb' && (
        <div className="about-studio-panel">
          <label className="about-studio-check" style={{ marginBottom: 14 }}>
            <input
              type="checkbox"
              checked={data.showBreadcrumb}
              onChange={(e) => update({ showBreadcrumb: e.target.checked })}
            />
            <span>Show dark breadcrumb trail above H1</span>
          </label>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Home Link Label</label>
              <input
                value={data.breadcrumbHomeLabel}
                onChange={(e) => update({ breadcrumbHomeLabel: e.target.value })}
                placeholder="Home"
              />
            </div>
            <div className="form-field">
              <label>Home Link URL</label>
              <input
                value={data.breadcrumbHomeUrl}
                onChange={(e) => update({ breadcrumbHomeUrl: e.target.value })}
                placeholder="https://www.namastehikingtrek.com/"
              />
            </div>
            <div className="form-field">
              <label>Current Page Label</label>
              <input
                value={data.breadcrumbCurrentLabel}
                onChange={(e) => update({ breadcrumbCurrentLabel: e.target.value })}
                placeholder="Nepal Trekking Packages"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Background Photo Path / URL</label>
              <div className="nht-img-field-row">
                {bgUrl && (
                  <img
                    src={bgUrl}
                    alt="Hero backdrop preview"
                    className="nht-img-preview"
                  />
                )}
                <input
                  value={data.backgroundImageUrl}
                  onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                  placeholder="images/hero-himalayas.jpg"
                  style={{ flex: 1 }}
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
            <div className="form-field">
              <label>Dark Navy Overlay Strength ({data.overlayOpacity}%)</label>
              <input
                type="range"
                min={45}
                max={95}
                value={data.overlayOpacity}
                onChange={(e) => update({ overlayOpacity: Number(e.target.value) })}
              />
            </div>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Hero Backdrop Photo"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
