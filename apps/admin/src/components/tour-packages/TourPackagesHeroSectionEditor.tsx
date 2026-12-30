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
  DEFAULT_TOUR_PACKAGES_HERO_DATA,
  normalizeTourPackagesHeroData,
  resolveTourPackagesPreviewUrl,
  serializeTourPackagesHeroContent,
  TourPackagesHeroData,
} from '../../lib/nepalTourPackagesPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { RichTextarea } from '../ui/RichTextEditor';

export interface TourPackagesSectionEditorBaseProps {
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

type HeroTab = 'copy' | 'breadcrumb' | 'backdrop';

export function TourPackagesHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TourPackagesSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeTourPackagesHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TourPackagesHeroData) {
    onChange({
      heading: next.title || DEFAULT_TOUR_PACKAGES_HERO_DATA.title,
      subheading: next.description || null,
      contentJson: serializeTourPackagesHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<TourPackagesHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveTourPackagesPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio tour-pkg-studio-wrap">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Nepal Tour Packages Hero Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section.reviews-hero-section</code> on <code>nepal-tour-packages.html</code> — compact dark Himalayan navy gradient banner with centered emerald breadcrumb trail (<code>Home › Nepal Tour Packages</code>), bold white display H1, and slate-300 lead intro. Click any preview zone to edit.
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
            onClick={() => commit({ ...DEFAULT_TOUR_PACKAGES_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load /nepal-tour-packages Defaults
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

      {/* Live Preview Canvas mirroring section.reviews-hero-section */}
      <div
        className={`tour-pkg-hero-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}${data.compactPadding ? ' is-compact' : ''}`}
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(135deg, rgba(7, 29, 54, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071d36 0%, #0f172a 100%)',
        }}
      >
        <div className="tour-pkg-hero-inner">
          {data.showBreadcrumb && (
            <div
              role="button"
              tabIndex={0}
              className={`tour-pkg-breadcrumb about-studio-zone about-studio-zone--dark${activeTab === 'breadcrumb' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('breadcrumb')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('breadcrumb')}
              title="Click to edit breadcrumb"
            >
              <span className="tour-pkg-breadcrumb-link">
                {data.breadcrumbHomeLabel || 'Home'}
              </span>
              <ChevronRight size={13} className="tour-pkg-breadcrumb-sep" />
              <span className="tour-pkg-breadcrumb-current">
                {data.breadcrumbCurrentLabel || 'Nepal Tour Packages'}
              </span>
            </div>
          )}

          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
            title="Click to edit hero headline & intro"
          >
            <h3 className="tour-pkg-hero-title">
              {data.title || 'Nepal Tour Packages & Sightseeing'}
            </h3>
            {data.description && (
              <p className="tour-pkg-hero-desc">{data.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Intro'],
            ['breadcrumb', 'Breadcrumb Trail'],
            ['backdrop', 'Backdrop & Spacing'],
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
            <label>Hero Headline (H1)</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Nepal Tour Packages & Sightseeing"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Lead Description</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="Discover ancient UNESCO World Heritage temples in Kathmandu, tranquil lakes in Pokhara..."
            />
          </div>
        </div>
      )}

      {activeTab === 'breadcrumb' && (
        <div className="about-studio-panel">
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: 14,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={data.showBreadcrumb}
              onChange={(e) => update({ showBreadcrumb: e.target.checked })}
            />
            <span>Show dark-mode breadcrumb trail above hero headline</span>
          </label>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Home Link Label</label>
              <input
                value={data.breadcrumbHomeLabel}
                onChange={(e) => update({ breadcrumbHomeLabel: e.target.value })}
                placeholder="Home"
                disabled={!data.showBreadcrumb}
              />
            </div>
            <div className="form-field">
              <label>Home Link URL</label>
              <input
                value={data.breadcrumbHomeUrl}
                onChange={(e) => update({ breadcrumbHomeUrl: e.target.value })}
                placeholder="https://www.namastehikingtrek.com/"
                disabled={!data.showBreadcrumb}
              />
            </div>
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Current Page Breadcrumb Label</label>
            <input
              value={data.breadcrumbCurrentLabel}
              onChange={(e) => update({ breadcrumbCurrentLabel: e.target.value })}
              placeholder="Nepal Tour Packages"
              disabled={!data.showBreadcrumb}
            />
          </div>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Himalayan Background Photo</label>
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
                placeholder="images/himalayan-bg.jpg"
                style={{ flex: 1, minWidth: 180 }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowMediaPicker(true)}
              >
                <ImagePlus size={14} /> Choose Photo
              </button>
            </div>
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={data.compactPadding}
              onChange={(e) => update({ compactPadding: e.target.checked })}
            />
            <span>Use compact directory hero padding (44px top / 40px bottom — matches live page)</span>
          </label>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Select Nepal Tours Hero Backdrop"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
