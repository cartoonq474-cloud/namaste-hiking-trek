import { useMemo, useState } from 'react';
import { ImagePlus, RotateCcw, Sparkles } from 'lucide-react';
import {
  CustomPlanHeroData,
  DEFAULT_CUSTOM_PLAN_HERO_DATA,
  normalizeCustomPlanHeroData,
  resolveCustomPlanPreviewUrl,
  serializeCustomPlanHeroContent,
} from '../../lib/customPlanPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import { RichTextarea } from '../ui/RichTextEditor';

export interface CustomPlanSectionEditorBaseProps {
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

type HeroTab = 'copy' | 'divider' | 'backdrop';
type MediaTarget = 'backdrop' | 'dividerLogo' | null;

export function CustomPlanHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CustomPlanSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [mediaTarget, setMediaTarget] = useState<MediaTarget>(null);

  const data = useMemo(
    () => normalizeCustomPlanHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CustomPlanHeroData) {
    onChange({
      heading: next.title,
      subheading: next.subtitle,
      contentJson: serializeCustomPlanHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<CustomPlanHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    if (mediaTarget === 'backdrop') {
      update({ backgroundImageUrl: item.secureUrl });
    } else if (mediaTarget === 'dividerLogo') {
      update({
        dividerLogoUrl: item.secureUrl,
        dividerLogoAlt: item.altText || item.title || data.dividerLogoAlt,
      });
    }
    setMediaTarget(null);
  }

  const bgUrl = resolveCustomPlanPreviewUrl(data.backgroundImageUrl);
  const logoUrl = resolveCustomPlanPreviewUrl(data.dividerLogoUrl);

  return (
    <div className="home-hero-studio cp-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Custom Plan Hero Header &amp; Misty Peaks Backdrop</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.inquiry-hero-stage</code> and <code>.inquiry-heading-wrap</code> on{' '}
            <code>custom-plan.html</code> — misty snowy Himalayan backdrop, centered Outfit H1
            headline, supporting subtitle, and dual teal emblem divider. Click any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_CUSTOM_PLAN_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Custom Plan Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className="cp-hero-preview"
        style={{ backgroundColor: data.stageBackgroundColor || '#F4F8FC' }}
      >
        <div
          className="cp-hero-backdrop"
          style={bgUrl ? { backgroundImage: `url("${bgUrl}")` } : undefined}
        />
        {data.showMistOverlay && <div className="cp-hero-mist" />}

        <div
          role="button"
          tabIndex={0}
          className={`cp-hero-heading-wrap cp-studio-zone${activeTab === 'copy' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('copy')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
        >
          <h3 className="cp-hero-title">{data.title}</h3>
          <p className="cp-hero-subtitle">{data.subtitle}</p>
        </div>

        {data.showBrandDivider && (
          <div
            role="button"
            tabIndex={0}
            className={`cp-hero-divider cp-studio-zone${activeTab === 'divider' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('divider')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('divider')}
          >
            <span className="cp-hero-divider-line" />
            {logoUrl ? (
              <img src={logoUrl} alt={data.dividerLogoAlt} className="cp-hero-divider-logo" />
            ) : (
              <span className="cp-hero-divider-logo" />
            )}
            <span className="cp-hero-divider-line is-right" />
          </div>
        )}
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Subtitle'],
            ['divider', 'Brand Emblem Divider'],
            ['backdrop', 'Misty Mountain Backdrop'],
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
            <label>Page H1 Headline</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Plan Your Himalayan Adventure"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Supporting Subtitle</label>
            <RichTextarea
              rows={2}
              value={data.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
              placeholder="Tell us a little about your trip. Our team will help you plan the right journey."
            />
          </div>
        </div>
      )}

      {activeTab === 'divider' && (
        <div className="about-studio-panel">
          <div style={{ marginBottom: 12 }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showBrandDivider}
                onChange={(e) => update({ showBrandDivider: e.target.checked })}
              />
              <span>Show dual teal gradient line &amp; circular brand emblem under subtitle</span>
            </label>
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Center Emblem Image</label>
              <div className="nht-img-field-row">
                {logoUrl && <img src={logoUrl} alt="" className="nht-img-preview" />}
                <input
                  value={data.dividerLogoUrl}
                  onChange={(e) => update({ dividerLogoUrl: e.target.value })}
                  placeholder="images/favicon-96x96.png"
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMediaTarget('dividerLogo')}
                >
                  <ImagePlus size={14} /> Media
                </button>
              </div>
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Emblem Alt Text</label>
              <input
                value={data.dividerLogoAlt}
                onChange={(e) => update({ dividerLogoAlt: e.target.value })}
                placeholder="Namaste Hiking Trek emblem"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Himalayan Peaks Backdrop Photo</label>
              <div className="nht-img-field-row">
                {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
                <input
                  value={data.backgroundImageUrl}
                  onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                  placeholder="images/hero-himalayas.jpg"
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMediaTarget('backdrop')}
                >
                  <ImagePlus size={14} /> Media
                </button>
              </div>
            </div>
            <div className="form-field">
              <label>Page Ice-Surface Background Hex</label>
              <input
                value={data.stageBackgroundColor}
                onChange={(e) => update({ stageBackgroundColor: e.target.value })}
                placeholder="#F4F8FC"
              />
            </div>
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.showMistOverlay}
              onChange={(e) => update({ showMistOverlay: e.target.checked })}
            />
            <span>Apply soft misty alpine radial frost overlay (<code>.inquiry-backdrop-mist</code>)</span>
          </label>
        </div>
      )}

      {mediaTarget && (
        <MediaPickerModal
          title={mediaTarget === 'backdrop' ? 'Choose Misty Mountain Backdrop' : 'Choose Divider Emblem'}
          onSelect={handleMediaPick}
          onClose={() => setMediaTarget(null)}
        />
      )}
    </div>
  );
}
