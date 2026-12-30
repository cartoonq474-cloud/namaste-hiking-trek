import { useMemo, useState } from 'react';
import { ImagePlus, RotateCcw, Sparkles } from 'lucide-react';
import {
  CareersHeroData,
  DEFAULT_CAREERS_HERO_DATA,
  normalizeCareersHeroData,
  resolveCareersPreviewUrl,
  serializeCareersHeroContent,
} from '../../lib/careersPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { CareersSectionEditorBaseProps } from './CareersSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'ctas' | 'backdrop';

export function CareersHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CareersSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeCareersHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CareersHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description,
      contentJson: serializeCareersHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<CareersHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveCareersPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio careers-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Careers Full-Viewport Hero Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.careers-hero-section</code> on <code>careers.html</code> — dark navy-slate Himalayan backdrop, centered display headline, mission paragraph, primary jump button, and glass General Application modal trigger. Click any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_CAREERS_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Careers Defaults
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
        className="careers-studio-hero-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(135deg, rgba(7, 29, 54, 0.92) 0%, rgba(15, 23, 42, 0.96) 100%), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071D36 0%, #0F172A 100%)',
        }}
      >
        <div className="careers-studio-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`careers-studio-zone careers-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="careers-studio-hero-title">{data.title}</h3>
            <p className="careers-studio-hero-desc">{data.description}</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`careers-studio-hero-actions careers-studio-zone careers-studio-zone--dark${activeTab === 'ctas' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('ctas')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('ctas')}
          >
            <span className="careers-studio-btn-primary">{data.primaryCtaLabel}</span>
            {data.secondaryCtaLabel && (
              <span className="careers-studio-btn-glass">{data.secondaryCtaLabel}</span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {([
          ['copy', 'Headline & Intro'],
          ['ctas', 'Hero Action Buttons'],
          ['backdrop', 'Mountain Backdrop'],
        ] as Array<[HeroTab, string]>).map(([key, label]) => (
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
            <label>Hero H1 Headline</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Build Your Career in the Heart of the Himalayas"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Description Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'ctas' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald CTA Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="View Open Positions ↓"
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Anchor / URL</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="#open-positions"
              />
            </div>
            <div className="form-field">
              <label>Secondary Glass CTA Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="General Application ↗"
              />
            </div>
            <div className="form-field">
              <label>Pre-Selected Modal Position Value</label>
              <input
                value={data.secondaryCtaJobTitle}
                onChange={(e) => update({ secondaryCtaJobTitle: e.target.value })}
                placeholder="General Application"
              />
            </div>
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.secondaryCtaOpensModal}
              onChange={(e) => update({ secondaryCtaOpensModal: e.target.checked })}
            />
            <span>
              Secondary button opens the interactive Job Application Modal (<code>.apply-job-btn</code>)
            </span>
          </label>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Mountain Backdrop Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/photo-1519681393784-d120267933ba..."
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
          title="Choose Careers Hero Backdrop"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
