import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  ImagePlus,
  Laptop,
  Mail,
  Monitor,
  Palette,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  cloneDefaultHomeNewsletterCtaData,
  DEFAULT_HOME_NEWSLETTER_CTA_HEADING,
  DEFAULT_HOME_NEWSLETTER_CTA_SUBHEADING,
  getNewsletterCardThemeMeta,
  HomeNewsletterCtaData,
  NEWSLETTER_CARD_THEME_OPTIONS,
  NEWSLETTER_LAPTOP_PHOTO_SUGGESTIONS,
  normalizeHomeNewsletterCtaData,
  serializeHomeNewsletterCtaContent,
} from '../lib/homeNewsletterCtaPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'copy_form' | 'laptop' | 'backdrop';
type MediaTarget = 'laptopScreen' | 'brandLogo' | 'backdrop' | null;

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export interface HomeNewsletterCtaSectionEditorProps {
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

export function HomeNewsletterCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeNewsletterCtaSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('copy_form');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewEmail, setPreviewEmail] = useState('');
  const [previewSubscribed, setPreviewSubscribed] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);

  const data = useMemo(
    () => normalizeHomeNewsletterCtaData(contentJson, subheading),
    [contentJson, subheading]
  );

  const sectionHeading =
    heading !== null && heading !== undefined
      ? heading
      : DEFAULT_HOME_NEWSLETTER_CTA_HEADING;

  const themeMeta = getNewsletterCardThemeMeta(data.cardTheme);
  const laptopSrc = resolvePreviewUrl(data.laptopImageUrl);
  const logoSrc = resolvePreviewUrl(data.brandLogoUrl);
  const backdropSrc = resolvePreviewUrl(data.backgroundImageUrl);

  function commit(
    nextData: HomeNewsletterCtaData,
    headingOverride?: string,
    syncSubheading = true
  ) {
    onChange({
      ...(headingOverride !== undefined ? { heading: headingOverride } : {}),
      ...(syncSubheading ? { subheading: nextData.description || null } : {}),
      contentJson: serializeHomeNewsletterCtaContent(contentJson, nextData),
    });
  }

  function updateData(patch: Partial<HomeNewsletterCtaData>) {
    commit({ ...data, ...patch });
  }

  function handleApplyDefaults() {
    commit(
      cloneDefaultHomeNewsletterCtaData(),
      DEFAULT_HOME_NEWSLETTER_CTA_HEADING,
      true
    );
    setPreviewSubscribed(false);
    setPreviewEmail('');
  }

  function handlePreviewSubmit(e: FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    setPreviewSubscribed(true);
    setPreviewEmail('');
  }

  function handleMediaPick(item: PickableMedia) {
    if (mediaTarget === 'laptopScreen') {
      updateData({
        laptopImageUrl: item.secureUrl,
        laptopImageAlt: item.altText || item.title || data.laptopImageAlt,
      });
    } else if (mediaTarget === 'brandLogo') {
      updateData({
        brandLogoUrl: item.secureUrl,
        brandLogoAlt: item.altText || item.title || data.brandLogoAlt,
      });
    } else if (mediaTarget === 'backdrop') {
      updateData({
        backgroundImageUrl: item.secureUrl,
      });
    }
    setMediaTarget(null);
  }

  const canvasStyle =
    data.showMountainBackdrop && backdropSrc
      ? {
          backgroundImage: `linear-gradient(to bottom, rgba(241, 245, 249, 0.92) 0%, rgba(241, 245, 249, 0.88) 50%, rgba(241, 245, 249, 0.94) 100%), url("${backdropSrc}")`,
        }
      : { background: '#f1f5f9' };

  return (
    <div className="home-hero-studio">
      {/* Studio Header Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Newsletter CTA Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#newsletter-cta</code> on <code>index.html</code> — frosted Himalayan backdrop, deep forest-emerald banner card, pill email subscription form, 3D isometric laptop pop-out with frosted brand logo badge, and decorative emerald ring. Click any zone below to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <div className="home-nl-viewport-toggle" role="group" aria-label="Preview viewport">
            <button
              type="button"
              className={`home-nl-viewport-btn${previewViewport === 'desktop' ? ' active' : ''}`}
              onClick={() => setPreviewViewport('desktop')}
              title="Desktop banner preview"
            >
              <Monitor size={13} />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              className={`home-nl-viewport-btn${previewViewport === 'mobile' ? ' active' : ''}`}
              onClick={() => setPreviewViewport('mobile')}
              title="Mobile stacked preview"
            >
              <Smartphone size={13} />
              <span>Mobile</span>
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact Newsletter CTA copy, pill form, and laptop preview from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Switch to Standard CTA
            </button>
          )}
        </div>
      </div>

      {/* Live Homepage Preview Canvas (Mirrors .newsletter-cta-section) */}
      <div
        className={`home-nl-canvas${previewViewport === 'mobile' ? ' is-mobile-preview' : ''}`}
        style={canvasStyle}
      >
        <div className="home-nl-canvas-topbar">
          <button
            type="button"
            className={`home-nl-canvas-pill${activeTab === 'backdrop' ? ' active' : ''}`}
            onClick={() => setActiveTab('backdrop')}
            title="Click to edit mountain backdrop & card theme"
          >
            <Palette size={12} />
            <span>
              {themeMeta.label.split('(')[0].trim()} ·{' '}
              {data.showMountainBackdrop ? 'Frosted Mountain Backdrop' : 'Solid Light Backdrop'}
            </span>
          </button>
          <span className="home-nl-canvas-meta">
            Form <code>#{data.formId || 'newsletter-form'}</code> → <code>js/form-delivery.js</code>
          </span>
        </div>

        <div
          className={`home-nl-card${!data.showLaptopGraphic ? ' is-single-col' : ''}${
            previewViewport === 'mobile' ? ' is-mobile' : ''
          }`}
          style={{
            background: themeMeta.gradient,
            boxShadow: themeMeta.shadow,
          }}
        >
          {/* Left Text Content & Pill Subscription Form */}
          <div
            role="button"
            tabIndex={0}
            className={`home-nl-left${activeTab === 'copy_form' ? ' is-selected' : ''}`}
            onClick={() => setActiveTab('copy_form')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveTab('copy_form');
              }
            }}
            title="Click to edit headline, description, and email form pill"
          >
            {activeTab === 'copy_form' && (
              <span className="home-nl-editing-chip">Editing Copy &amp; Form</span>
            )}
            <h2 className="home-nl-title">
              {sectionHeading || DEFAULT_HOME_NEWSLETTER_CTA_HEADING}
            </h2>
            <p className="home-nl-desc">
              {data.description || DEFAULT_HOME_NEWSLETTER_CTA_SUBHEADING}
            </p>

            <form
              className="home-nl-form-pill"
              onSubmit={handlePreviewSubmit}
              onClick={(e) => {
                e.stopPropagation();
                setActiveTab('copy_form');
              }}
            >
              <input
                type="email"
                className="home-nl-input"
                value={previewEmail}
                onChange={(e) => {
                  setPreviewEmail(e.target.value);
                  if (previewSubscribed) setPreviewSubscribed(false);
                }}
                placeholder={data.emailPlaceholder || 'Enter e-mail address'}
                aria-label={data.emailAriaLabel || 'Email Address for Newsletter'}
              />
              <button type="submit" className="home-nl-btn">
                {data.buttonLabel || 'SUBSCRIBE'}
              </button>
            </form>

            {previewSubscribed && (
              <div className="home-nl-preview-feedback" role="status">
                <CheckCircle2 size={14} />
                <span>{data.successMessage || 'Subscribed! Thank you for joining Namaste Hiking Trek updates.'}</span>
                <button
                  type="button"
                  className="home-nl-feedback-dismiss"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewSubscribed(false);
                  }}
                >
                  Reset
                </button>
              </div>
            )}
          </div>

          {/* Right 3D Isometric Laptop Pop-out Graphic */}
          {data.showLaptopGraphic && (
            <div
              role="button"
              tabIndex={0}
              className={`home-nl-right${activeTab === 'laptop' ? ' is-selected' : ''}`}
              onClick={() => setActiveTab('laptop')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('laptop');
                }
              }}
              title="Click to edit laptop preview image, brand badge, and decorative ring"
            >
              {activeTab === 'laptop' && (
                <span className="home-nl-editing-chip home-nl-editing-chip--right">
                  Editing Laptop Graphic
                </span>
              )}

              <div
                className={`home-nl-laptop${
                  data.enableIsometricTilt && previewViewport === 'desktop'
                    ? ' is-tilted'
                    : ''
                }`}
              >
                <div className="home-nl-laptop-screen">
                  {laptopSrc ? (
                    <img
                      src={laptopSrc}
                      alt={data.laptopImageAlt || 'Newsletter Preview'}
                      className="home-nl-laptop-img"
                    />
                  ) : (
                    <div className="home-nl-laptop-empty">
                      <ImageIcon size={22} />
                      <span>Select preview photo</span>
                    </div>
                  )}

                  {data.showBrandBadge && (
                    <div className="home-nl-brand-badge">
                      {logoSrc ? (
                        <img
                          src={logoSrc}
                          alt={data.brandLogoAlt || 'Namaste Hiking Trek Logo'}
                        />
                      ) : (
                        <span className="home-nl-brand-fallback">NHT</span>
                      )}
                    </div>
                  )}
                </div>
                <div className="home-nl-laptop-keyboard" />
              </div>

              {data.showDecorRing && (
                <div
                  className="home-nl-decor-ring"
                  style={{ borderColor: themeMeta.ringColor }}
                  aria-hidden="true"
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Zone Editor Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Newsletter CTA editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'copy_form'}
          className={`home-hero-tab${activeTab === 'copy_form' ? ' active' : ''}`}
          onClick={() => setActiveTab('copy_form')}
        >
          <Mail size={14} />
          <span>1. Copy &amp; Email Form Pill</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'laptop'}
          className={`home-hero-tab${activeTab === 'laptop' ? ' active' : ''}`}
          onClick={() => setActiveTab('laptop')}
        >
          <Laptop size={14} />
          <span>2. Laptop Preview &amp; Brand Badge</span>
          <span className="home-hero-tab-count">
            {data.showLaptopGraphic ? 'On' : 'Off'}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'backdrop'}
          className={`home-hero-tab${activeTab === 'backdrop' ? ' active' : ''}`}
          onClick={() => setActiveTab('backdrop')}
        >
          <Palette size={14} />
          <span>3. Backdrop &amp; Card Theme</span>
        </button>
      </div>

      {/* TAB 1: Headline, Description & Email Form Pill */}
      {activeTab === 'copy_form' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Newsletter Headline, Supporting Copy &amp; Pill Signup Form
              </h3>
              <p className="home-hero-panel-sub">
                Controls the left column inside <code>.newsletter-card</code>. Submissions route automatically to <code>info@namastehikingtrek.com</code> and Customer Inquiries via <code>js/form-delivery.js</code>.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Banner Heading &amp; Description</strong>
            </div>
            <div className="form-field">
              <label>Section Heading (H2)</label>
              <input
                value={sectionHeading}
                onChange={(e) => commit(data, e.target.value, false)}
                placeholder={DEFAULT_HOME_NEWSLETTER_CTA_HEADING}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Supporting Description</label>
              <RichTextarea
                rows={3}
                value={data.description}
                onChange={(e) => updateData({ description: e.target.value })}
                placeholder={DEFAULT_HOME_NEWSLETTER_CTA_SUBHEADING}
              />
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Email Input Pill &amp; Subscribe Button</strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                Click the button in the preview above to test the confirmation banner
              </span>
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label>Email Input Placeholder</label>
                <input
                  value={data.emailPlaceholder}
                  onChange={(e) => updateData({ emailPlaceholder: e.target.value })}
                  placeholder="Enter e-mail address"
                />
              </div>
              <div className="form-field">
                <label>Submit Button Label</label>
                <input
                  value={data.buttonLabel}
                  onChange={(e) => updateData({ buttonLabel: e.target.value })}
                  placeholder="SUBSCRIBE"
                />
              </div>
              <div className="form-field">
                <label>Screen-Reader Label (sr-only)</label>
                <input
                  value={data.emailLabel}
                  onChange={(e) => updateData({ emailLabel: e.target.value })}
                  placeholder="Email Address"
                />
              </div>
              <div className="form-field">
                <label>Input ARIA Label</label>
                <input
                  value={data.emailAriaLabel}
                  onChange={(e) => updateData({ emailAriaLabel: e.target.value })}
                  placeholder="Email Address for Newsletter"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>HTML Form ID (Bound by form-delivery.js)</label>
                <input
                  value={data.formId}
                  onChange={(e) =>
                    updateData({
                      formId: e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''),
                    })
                  }
                  placeholder="newsletter-form"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Success Confirmation Text (Preview &amp; Reference)</label>
                <input
                  value={data.successMessage}
                  onChange={(e) => updateData({ successMessage: e.target.value })}
                  placeholder="Subscribed! Thank you for joining Namaste Hiking Trek updates."
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Laptop Graphic & Brand Badge */}
      {activeTab === 'laptop' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                3D Isometric Laptop Pop-out &amp; Centered Brand Badge
              </h3>
              <p className="home-hero-panel-sub">
                Controls <code>.newsletter-right-graphic</code>, the tilted laptop screen photo, frosted center logo pill, and translucent emerald ring.
              </p>
            </div>
            <label className="home-hero-toggle-label">
              <input
                type="checkbox"
                checked={data.showLaptopGraphic}
                onChange={(e) => updateData({ showLaptopGraphic: e.target.checked })}
              />
              <span>Show right laptop mockup</span>
            </label>
          </div>

          {!data.showLaptopGraphic ? (
            <div className="nht-empty-state" style={{ padding: '22px 16px' }}>
              The right-side laptop graphic is currently hidden. Toggle &ldquo;Show right laptop mockup&rdquo; above to re-enable the 2-column homepage banner layout.
            </div>
          ) : (
            <>
              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Laptop Screen Preview Photo</strong>
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                    <label className="home-hero-toggle-label">
                      <input
                        type="checkbox"
                        checked={data.enableIsometricTilt}
                        onChange={(e) =>
                          updateData({ enableIsometricTilt: e.target.checked })
                        }
                      />
                      <span>3D isometric tilt</span>
                    </label>
                    <label className="home-hero-toggle-label">
                      <input
                        type="checkbox"
                        checked={data.showDecorRing}
                        onChange={(e) =>
                          updateData({ showDecorRing: e.target.checked })
                        }
                      />
                      <span>Decorative emerald ring</span>
                    </label>
                  </div>
                </div>

                <div className="form-field">
                  <label>Screen Image URL or Media Library Asset</label>
                  <div className="nht-img-field-row">
                    {laptopSrc && (
                      <img
                        src={laptopSrc}
                        alt={data.laptopImageAlt || 'Laptop preview'}
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      style={{ flex: '1 1 260px' }}
                      value={data.laptopImageUrl}
                      onChange={(e) => updateData({ laptopImageUrl: e.target.value })}
                      placeholder="images/treks/mardi-himal/mardi-himal-high-camp-sunrise-06.jpg"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMediaTarget('laptopScreen')}
                    >
                      <ImagePlus size={14} /> Choose Photo
                    </button>
                  </div>
                </div>

                <div className="home-nl-presets-row">
                  <span className="home-nl-presets-label">Quick Trail Presets:</span>
                  {NEWSLETTER_LAPTOP_PHOTO_SUGGESTIONS.map((preset) => {
                    const isCurrent = data.laptopImageUrl.trim() === preset.url;
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        className={`home-nl-preset-chip${isCurrent ? ' active' : ''}`}
                        onClick={() =>
                          updateData({
                            laptopImageUrl: preset.url,
                            laptopImageAlt: preset.alt,
                          })
                        }
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="form-field" style={{ marginBottom: 0, marginTop: 12 }}>
                  <label>Screen Image Alt Text (SEO &amp; Accessibility)</label>
                  <input
                    value={data.laptopImageAlt}
                    onChange={(e) => updateData({ laptopImageAlt: e.target.value })}
                    placeholder="Namaste Hiking Trek Newsletter Preview - High Camp Sunrise"
                  />
                </div>
              </div>

              <div className="home-hero-subcard">
                <div className="home-hero-subcard-head">
                  <strong>Centered Frosted Brand Badge (.laptop-brand-badge)</strong>
                  <label className="home-hero-toggle-label">
                    <input
                      type="checkbox"
                      checked={data.showBrandBadge}
                      onChange={(e) => updateData({ showBrandBadge: e.target.checked })}
                    />
                    <span>Show center logo badge</span>
                  </label>
                </div>

                {data.showBrandBadge && (
                  <div className="cms-form-grid">
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>Brand Logo URL</label>
                      <div className="nht-img-field-row">
                        {logoSrc && (
                          <img
                            src={logoSrc}
                            alt={data.brandLogoAlt || 'Logo preview'}
                            className="nht-img-preview"
                            style={{ width: 42, height: 42, objectFit: 'contain', background: '#0f172a', padding: 4 }}
                          />
                        )}
                        <input
                          style={{ flex: '1 1 180px' }}
                          value={data.brandLogoUrl}
                          onChange={(e) => updateData({ brandLogoUrl: e.target.value })}
                          placeholder="images/logo.png"
                        />
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setMediaTarget('brandLogo')}
                        >
                          <ImagePlus size={14} /> Pick
                        </button>
                      </div>
                    </div>
                    <div className="form-field" style={{ marginBottom: 0 }}>
                      <label>Brand Logo Alt Text</label>
                      <input
                        value={data.brandLogoAlt}
                        onChange={(e) => updateData({ brandLogoAlt: e.target.value })}
                        placeholder="Namaste Hiking Trek Logo"
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: Backdrop & Card Theme */}
      {activeTab === 'backdrop' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">
                Card Surface Theme &amp; Frosted Himalayan Section Backdrop
              </h3>
              <p className="home-hero-panel-sub">
                Controls the <code>.newsletter-card</code> gradient surface and the parallax frosted mountain background behind the banner.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Banner Card Surface Palette</strong>
            </div>
            <div className="home-nl-theme-grid">
              {NEWSLETTER_CARD_THEME_OPTIONS.map((opt) => {
                const active = data.cardTheme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`home-nl-theme-card${active ? ' active' : ''}`}
                    onClick={() => updateData({ cardTheme: opt.value })}
                  >
                    <span
                      className="home-nl-theme-swatch"
                      style={{ background: opt.gradient }}
                    >
                      <span
                        className="home-nl-theme-swatch-ring"
                        style={{ borderColor: opt.ringColor }}
                      />
                    </span>
                    <span className="home-nl-theme-copy">
                      <strong>{opt.label}</strong>
                      <span>{opt.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Section Frosted Mountain Backdrop</strong>
              <label className="home-hero-toggle-label">
                <input
                  type="checkbox"
                  checked={data.showMountainBackdrop}
                  onChange={(e) =>
                    updateData({ showMountainBackdrop: e.target.checked })
                  }
                />
                <span>Show mountain photo overlay</span>
              </label>
            </div>

            {data.showMountainBackdrop && (
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Backdrop Image URL</label>
                <div className="nht-img-field-row">
                  {backdropSrc && (
                    <img
                      src={backdropSrc}
                      alt="Backdrop preview"
                      className="nht-img-preview"
                    />
                  )}
                  <input
                    style={{ flex: '1 1 260px' }}
                    value={data.backgroundImageUrl}
                    onChange={(e) => updateData({ backgroundImageUrl: e.target.value })}
                    placeholder="images/himalayan-bg.jpg"
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setMediaTarget('backdrop')}
                  >
                    <ImagePlus size={14} /> Choose Backdrop
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {mediaTarget && (
        <MediaPickerModal
          title={
            mediaTarget === 'laptopScreen'
              ? 'Choose Laptop Preview Image'
              : mediaTarget === 'brandLogo'
                ? 'Choose Brand Logo'
                : 'Choose Section Backdrop Image'
          }
          onSelect={handleMediaPick}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </div>
  );
}
