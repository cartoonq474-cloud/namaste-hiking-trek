import { type ReactNode, useMemo, useState } from 'react';
import {
  ExternalLink,
  ImagePlus,
  Link2,
  MessageSquarePlus,
  Monitor,
  MousePointerClick,
  Palette,
  RotateCcw,
  Smartphone,
  Sparkles,
  Type,
} from 'lucide-react';
import {
  ADVENTURE_CTA_BACKDROP_PRESETS,
  ADVENTURE_CTA_FOCAL_OPTIONS,
  ADVENTURE_CTA_OVERLAY_OPTIONS,
  AdventureCtaActionType,
  AdventureCtaFocalPosition,
  AdventureCtaOverlayPreset,
  cloneDefaultHomeAdventureCtaData,
  DEFAULT_HOME_ADVENTURE_CTA_HEADING,
  DEFAULT_HOME_ADVENTURE_CTA_SUBHEADING,
  getAdventureCtaOverlayGradient,
  HomeAdventureCtaData,
  normalizeHomeAdventureCtaData,
  serializeHomeAdventureCtaContent,
} from '../lib/homeAdventureCtaPresets';
import { MediaPickerModal, PickableMedia } from './ui/MediaPickerModal';
import { RichTextarea } from './ui/RichTextEditor';

type EditorTab = 'copy' | 'cta' | 'style';
type PreviewViewport = 'desktop' | 'mobile';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

function resolvePreviewUrl(src: string): string {
  const s = src.trim();
  if (!s) return '';
  if (/^(https?:)?\/\//i.test(s) || s.startsWith('data:')) return s;
  return `${SITE_BASE_URL}/${s.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export interface HomeAdventureCtaSectionEditorProps {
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

export function HomeAdventureCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: HomeAdventureCtaSectionEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('copy');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeHomeAdventureCtaData(contentJson),
    [contentJson]
  );

  const fallbackBody =
    typeof contentJson?.body === 'string' && contentJson.body.trim()
      ? contentJson.body.trim()
      : '';

  const sectionHeading =
    heading !== null && heading !== undefined
      ? heading
      : DEFAULT_HOME_ADVENTURE_CTA_HEADING;

  const sectionDescription =
    subheading !== null && subheading !== undefined
      ? subheading || fallbackBody
      : fallbackBody || DEFAULT_HOME_ADVENTURE_CTA_SUBHEADING;

  function commit(
    nextData: HomeAdventureCtaData,
    patchMeta?: { heading?: string; subheading?: string }
  ) {
    onChange({
      ...(patchMeta?.heading !== undefined ? { heading: patchMeta.heading } : {}),
      ...(patchMeta?.subheading !== undefined ? { subheading: patchMeta.subheading } : {}),
      contentJson: serializeHomeAdventureCtaContent(contentJson, nextData),
    });
  }

  function updateData(patch: Partial<HomeAdventureCtaData>) {
    commit({ ...data, ...patch });
  }

  function handleApplyDefaults() {
    commit(cloneDefaultHomeAdventureCtaData(), {
      heading: DEFAULT_HOME_ADVENTURE_CTA_HEADING,
      subheading: DEFAULT_HOME_ADVENTURE_CTA_SUBHEADING,
    });
  }

  function handleMediaPick(item: PickableMedia) {
    updateData({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const backdropSrc = resolvePreviewUrl(data.backgroundImageUrl);
  const overlayGradient = getAdventureCtaOverlayGradient(data.overlayPreset);
  const scaledMinHeight =
    viewport === 'mobile'
      ? Math.max(260, Math.round(data.minHeightPx * 0.68))
      : Math.max(300, Math.round(data.minHeightPx * 0.78));
  const scaledRadius =
    viewport === 'mobile'
      ? Math.min(28, data.borderRadiusPx)
      : data.borderRadiusPx;

  const cardBackground = backdropSrc
    ? `${overlayGradient}, url("${backdropSrc}") ${data.backgroundPosition}/cover no-repeat`
    : overlayGradient;

  return (
    <div className="home-hero-studio">
      {/* Studio Intro Strip */}
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Homepage Adventure CTA Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.cta-banner-section</code> (<em>Are You Ready to Start Your Adventure?</em>) on <code>index.html</code> — full-width 40px rounded Himalayan photo card, midnight navy overlay, centered headline &amp; lead copy, and emerald pill CTA opening the custom trip inquiry modal. Click any zone below to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleApplyDefaults}
            title="Restore the exact Adventure CTA banner copy, Join a Moment button, and hero-himalayas.jpg backdrop from index.html"
          >
            <RotateCcw size={13} /> Load Homepage Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
              title="Switch to the compact standard CTA banner form"
            >
              Switch to Standard CTA
            </button>
          )}
        </div>
      </div>

      {/* Live Visual Preview Frame (mirrors .cta-banner-section on white canvas) */}
      <div className="home-cta-preview-shell">
        <div className="home-cta-preview-bar">
          <div className="home-cta-preview-bar-left">
            <span className="home-cta-preview-tag">Live Homepage CTA Banner Preview</span>
            <span className="home-cta-preview-meta">
              {data.borderRadiusPx}px radius · {data.minHeightPx}px min-height ·{' '}
              {data.ctaActionType === 'inquiry_modal' ? 'Opens Inquiry Modal' : `Links to ${data.ctaUrl || '/custom-plan'}`}
            </span>
          </div>
          <div className="home-cta-viewport-toggle" role="group" aria-label="Preview viewport">
            <button
              type="button"
              className={`home-cta-viewport-btn${viewport === 'desktop' ? ' active' : ''}`}
              onClick={() => setViewport('desktop')}
              title="Desktop banner preview"
            >
              <Monitor size={13} /> Desktop
            </button>
            <button
              type="button"
              className={`home-cta-viewport-btn${viewport === 'mobile' ? ' active' : ''}`}
              onClick={() => setViewport('mobile')}
              title="Mobile banner preview"
            >
              <Smartphone size={13} /> Mobile
            </button>
          </div>
        </div>

        <div className={`home-cta-stage${viewport === 'mobile' ? ' is-mobile' : ''}`}>
          <div
            className={`home-cta-banner-card${activeTab === 'style' ? ' is-backdrop-selected' : ''}`}
            style={{
              background: cardBackground,
              borderRadius: `${scaledRadius}px`,
              minHeight: `${scaledMinHeight}px`,
            }}
          >
            {/* Clickable Backdrop Chip */}
            <button
              type="button"
              className={`home-cta-backdrop-chip${activeTab === 'style' ? ' active' : ''}`}
              onClick={() => setActiveTab('style')}
              title="Click to edit background photo, overlay tint, corner radius & height"
            >
              <ImagePlus size={12} />
              <span>
                Backdrop &amp; Overlay
              </span>
            </button>

            <div className="home-cta-banner-content">
              {/* Clickable Copy Zone */}
              <div
                role="button"
                tabIndex={0}
                className={`home-cta-zone${activeTab === 'copy' ? ' is-selected' : ''}`}
                onClick={() => setActiveTab('copy')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveTab('copy');
                  }
                }}
                title="Click to edit headline & supporting description"
              >
                {data.eyebrow.trim() && (
                  <div className="home-cta-eyebrow">{data.eyebrow}</div>
                )}
                <h2 className="home-cta-title">
                  {sectionHeading || DEFAULT_HOME_ADVENTURE_CTA_HEADING}
                </h2>
                <p className="home-cta-desc">
                  {sectionDescription || DEFAULT_HOME_ADVENTURE_CTA_SUBHEADING}
                </p>
              </div>

              {/* Clickable CTA Action Zone */}
              <div
                role="button"
                tabIndex={0}
                className={`home-cta-zone home-cta-actions-zone${activeTab === 'cta' ? ' is-selected' : ''}`}
                onClick={() => setActiveTab('cta')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveTab('cta');
                  }
                }}
                title="Click to edit CTA pill button text, action mode & optional secondary button"
              >
                <span className="home-cta-pill-green">
                  <span>{data.ctaLabel.trim() || 'Join a Moment'}</span>
                </span>
                {data.secondaryCtaLabel.trim() && (
                  <span className="home-cta-pill-ghost">
                    <span>{data.secondaryCtaLabel.trim()}</span>
                  </span>
                )}
                <span className="home-cta-action-hint">
                  {data.ctaActionType === 'inquiry_modal' ? (
                    <>
                      <MessageSquarePlus size={11} /> Triggers <code>#inquiry-modal</code>
                    </>
                  ) : (
                    <>
                      <ExternalLink size={11} /> Navigates to <code>{data.ctaUrl || '/custom-plan'}</code>
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="home-hero-tabs" role="tablist" aria-label="Adventure CTA editor tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'copy'}
          className={`home-hero-tab${activeTab === 'copy' ? ' active' : ''}`}
          onClick={() => setActiveTab('copy')}
        >
          <Type size={14} />
          <span>1. Headline &amp; Copy</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'cta'}
          className={`home-hero-tab${activeTab === 'cta' ? ' active' : ''}`}
          onClick={() => setActiveTab('cta')}
        >
          <MousePointerClick size={14} />
          <span>2. CTA Button &amp; Action</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'style'}
          className={`home-hero-tab${activeTab === 'style' ? ' active' : ''}`}
          onClick={() => setActiveTab('style')}
        >
          <Palette size={14} />
          <span>3. Backdrop &amp; Card Style</span>
        </button>
      </div>

      {/* Tab 1: Headline & Copy */}
      {activeTab === 'copy' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Banner Headline &amp; Supporting Copy</h3>
              <p className="home-hero-panel-sub">
                Centered over the Himalayan backdrop (<code>.cta-banner-title</code> &amp; <code>.cta-banner-desc</code>, max-width 720px).
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="form-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="home-cta-heading">Main Banner Heading (H2)</label>
                <span style={{ fontSize: '0.74rem', color: sectionHeading.length > 60 ? '#b45309' : 'var(--nht-muted)' }}>
                  {sectionHeading.length} chars (35–55 ideal)
                </span>
              </div>
              <input
                id="home-cta-heading"
                value={sectionHeading}
                onChange={(e) => commit(data, { heading: e.target.value })}
                placeholder={DEFAULT_HOME_ADVENTURE_CTA_HEADING}
              />
            </div>

            <div className="form-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="home-cta-desc">Supporting Paragraph</label>
                <span style={{ fontSize: '0.74rem', color: sectionDescription.length > 190 ? '#b45309' : 'var(--nht-muted)' }}>
                  {sectionDescription.length} chars (110–170 ideal)
                </span>
              </div>
              <RichTextarea
                id="home-cta-desc"
                rows={3}
                value={sectionDescription}
                onChange={(e) => commit(data, { subheading: e.target.value })}
                placeholder={DEFAULT_HOME_ADVENTURE_CTA_SUBHEADING}
              />
            </div>

            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="home-cta-eyebrow">Optional Top Eyebrow Pill</label>
              <input
                id="home-cta-eyebrow"
                value={data.eyebrow}
                onChange={(e) => updateData({ eyebrow: e.target.value })}
                placeholder="Leave blank to match the clean live homepage layout"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: CTA Button & Action */}
      {activeTab === 'cta' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Primary Emerald Pill CTA &amp; Behavior</h3>
              <p className="home-hero-panel-sub">
                Controls <code>.btn-cta-pill-green</code> — on the live homepage, clicking &ldquo;Join a Moment&rdquo; opens the Custom Trip Planner &amp; Inquiry modal.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Primary Pill Button</strong>
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="home-cta-btn-label">Button Text</label>
                <input
                  id="home-cta-btn-label"
                  value={data.ctaLabel}
                  onChange={(e) => updateData({ ctaLabel: e.target.value })}
                  placeholder="Join a Moment"
                />
              </div>
              <div className="form-field">
                <label>Button Click Behavior</label>
                <div className="home-cta-action-cards">
                  {(
                    [
                      {
                        value: 'inquiry_modal',
                        title: 'Open Inquiry Modal',
                        desc: 'Live homepage default (#inquiry-modal)',
                        icon: <MessageSquarePlus size={15} />,
                      },
                      {
                        value: 'link',
                        title: 'Navigate to URL',
                        desc: 'Direct page or WhatsApp link',
                        icon: <Link2 size={15} />,
                      },
                    ] as Array<{
                      value: AdventureCtaActionType;
                      title: string;
                      desc: string;
                      icon: ReactNode;
                    }>
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`home-cta-action-card${data.ctaActionType === opt.value ? ' active' : ''}`}
                      onClick={() => updateData({ ctaActionType: opt.value })}
                    >
                      <span className="home-cta-action-card-icon">{opt.icon}</span>
                      <span className="home-cta-action-card-copy">
                        <strong>{opt.title}</strong>
                        <span>{opt.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {data.ctaActionType === 'inquiry_modal' ? (
              <div className="home-cta-modal-note">
                <div className="form-field" style={{ marginBottom: 8 }}>
                  <label htmlFor="home-cta-inquiry-ctx">Pre-filled Inquiry Context (Optional)</label>
                  <input
                    id="home-cta-inquiry-ctx"
                    value={data.inquiryContext}
                    onChange={(e) => updateData({ inquiryContext: e.target.value })}
                    placeholder="e.g. Custom Himalayan Adventure (leave blank for default modal title)"
                  />
                </div>
                <p style={{ margin: 0, fontSize: '0.78rem', color: '#065f46', lineHeight: 1.5 }}>
                  Clicking this button on the frontend adds <code>.active</code> to <code>#inquiry-modal</code> (Full Name, Email, WhatsApp/Phone, Number of Trekkers, Expected Travel Month, and Custom Requirements).
                </p>
              </div>
            ) : (
              <div className="cms-form-grid" style={{ marginTop: 10 }}>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label htmlFor="home-cta-url">Destination URL</label>
                  <input
                    id="home-cta-url"
                    value={data.ctaUrl}
                    onChange={(e) => updateData({ ctaUrl: e.target.value })}
                    placeholder="/custom-plan or https://wa.me/9779849009919"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0, display: 'flex', alignItems: 'flex-end' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 8 }}>
                    <input
                      type="checkbox"
                      checked={data.ctaOpenInNewTab}
                      onChange={(e) => updateData({ ctaOpenInNewTab: e.target.checked })}
                    />
                    <span>Open link in a new browser tab</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Optional Secondary Ghost Button</strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                Leave blank to match the single-CTA live homepage design
              </span>
            </div>
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="home-cta-sec-label">Secondary Button Label</label>
                <input
                  id="home-cta-sec-label"
                  value={data.secondaryCtaLabel}
                  onChange={(e) => updateData({ secondaryCtaLabel: e.target.value })}
                  placeholder="e.g. Browse All Treks"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="home-cta-sec-url">Secondary Button URL</label>
                <input
                  id="home-cta-sec-url"
                  value={data.secondaryCtaUrl}
                  onChange={(e) => updateData({ secondaryCtaUrl: e.target.value })}
                  placeholder="/nepal-trekking-packages"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Backdrop & Card Style */}
      {activeTab === 'style' && (
        <div className="home-hero-panel">
          <div className="home-hero-panel-head">
            <div>
              <h3 className="home-hero-panel-title">Background Image, Overlay &amp; Card Geometry</h3>
              <p className="home-hero-panel-sub">
                Mirrors <code>.cta-banner-card</code> — Himalayan backdrop photo, midnight gradient veil, 40px rounded corners, and 480px minimum height.
              </p>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Himalayan Backdrop Photo</strong>
            </div>

            <div className="nht-img-field-row" style={{ marginBottom: 12 }}>
              {backdropSrc && (
                <img
                  src={backdropSrc}
                  alt="CTA banner backdrop preview"
                  className="nht-img-preview"
                  style={{ width: 96, height: 60, borderRadius: 10, objectFit: 'cover' }}
                />
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowMediaPicker(true)}
              >
                <ImagePlus size={14} /> {data.backgroundImageUrl ? 'Choose from Media Library' : 'Pick Backdrop Photo'}
              </button>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {ADVENTURE_CTA_BACKDROP_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    className={`btn btn-sm ${data.backgroundImageUrl === preset.url ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => updateData({ backgroundImageUrl: preset.url })}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="home-cta-bg-url">Image Path or URL</label>
                <input
                  id="home-cta-bg-url"
                  value={data.backgroundImageUrl}
                  onChange={(e) => updateData({ backgroundImageUrl: e.target.value })}
                  placeholder="images/hero-himalayas.jpg"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor="home-cta-focal">Photo Focal Position</label>
                <select
                  id="home-cta-focal"
                  value={data.backgroundPosition}
                  onChange={(e) =>
                    updateData({ backgroundPosition: e.target.value as AdventureCtaFocalPosition })
                  }
                >
                  {ADVENTURE_CTA_FOCAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Gradient Contrast Overlay</strong>
            </div>
            <div className="home-cta-overlay-grid">
              {ADVENTURE_CTA_OVERLAY_OPTIONS.map((opt) => {
                const isSelected = data.overlayPreset === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`home-cta-overlay-opt${isSelected ? ' active' : ''}`}
                    onClick={() =>
                      updateData({ overlayPreset: opt.value as AdventureCtaOverlayPreset })
                    }
                  >
                    <span
                      className="home-cta-overlay-swatch"
                      style={{
                        background: backdropSrc
                          ? `${opt.gradientCss}, url("${backdropSrc}") center/cover no-repeat`
                          : opt.gradientCss,
                      }}
                    />
                    <span className="home-cta-overlay-copy">
                      <strong>{opt.label}</strong>
                      <span>{opt.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="home-hero-subcard">
            <div className="home-hero-subcard-head">
              <strong>Card Geometry</strong>
            </div>
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label htmlFor="home-cta-radius">Corner Radius</label>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#047857' }}>
                    {data.borderRadiusPx}px
                  </span>
                </div>
                <input
                  id="home-cta-radius"
                  type="range"
                  min={16}
                  max={56}
                  step={4}
                  value={data.borderRadiusPx}
                  onChange={(e) => updateData({ borderRadiusPx: Number(e.target.value) })}
                />
                <div style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', marginTop: 2 }}>
                  Live homepage uses <code>40px</code> rounded corners.
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label htmlFor="home-cta-height">Minimum Banner Height</label>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#047857' }}>
                    {data.minHeightPx}px
                  </span>
                </div>
                <input
                  id="home-cta-height"
                  type="range"
                  min={320}
                  max={580}
                  step={20}
                  value={data.minHeightPx}
                  onChange={(e) => updateData({ minHeightPx: Number(e.target.value) })}
                />
                <div style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', marginTop: 2 }}>
                  Live homepage uses <code>480px</code> vertical presence.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose CTA Banner Backdrop Image"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
