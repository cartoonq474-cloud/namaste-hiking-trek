import { useMemo, useState } from 'react';
import { ArrowDown, ChevronDown, ImagePlus, Plane, RotateCcw, Sparkles } from 'lucide-react';
import {
  DEFAULT_NEPAL_VISA_HERO_DATA,
  NepalVisaHeroData,
  normalizeNepalVisaHeroData,
  resolveNepalVisaPreviewUrl,
  serializeNepalVisaHeroContent,
} from '../../lib/nepalVisaPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { NepalVisaSectionEditorBaseProps } from './NepalVisaSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'actions' | 'cue' | 'backdrop';

export function NepalVisaHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NepalVisaSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeNepalVisaHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: NepalVisaHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description,
      contentJson: serializeNepalVisaHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<NepalVisaHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowPicker(false);
  }

  const bgUrl = resolveNepalVisaPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio nv-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Full-Screen Visa Hero Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.guide-hero-section.visa-fullscreen-hero</code> on <code>/nepal-visa</code> — full-viewport Himalayan backdrop with deep navy gradient, Outfit display title, dual pill CTAs, and floating bottom scroll cue. Click any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEPAL_VISA_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Visa Hero Defaults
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
        className="nv-hero-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(160deg, rgba(7, 29, 54, 0.74) 0%, rgba(12, 34, 62, 0.82) 48%, rgba(15, 23, 42, 0.92) 100%), url("${bgUrl}")`
            : 'linear-gradient(160deg, #071d36 0%, #0c223e 48%, #0f172a 100%)',
        }}
      >
        <div className="nv-hero-body">
          <div
            role="button"
            tabIndex={0}
            className={`nv-zone nv-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            {data.badge.trim() && <span className="nv-hero-badge">{data.badge}</span>}
            <h3 className="nv-hero-title">{data.title}</h3>
            <p className="nv-hero-desc">{data.description}</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`nv-hero-actions nv-zone nv-zone--dark${activeTab === 'actions' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('actions')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('actions')}
          >
            {data.primaryCtaLabel.trim() && (
              <span className="nv-hero-pill-primary">
                <span>{data.primaryCtaLabel}</span>
                <ArrowDown size={15} />
              </span>
            )}
            {data.secondaryCtaLabel.trim() && (
              <span className="nv-hero-pill-secondary">
                <Plane size={15} />
                <span>{data.secondaryCtaLabel}</span>
              </span>
            )}
          </div>
        </div>

        {data.showScrollCue && (
          <div className="nv-hero-footer-cue">
            <div
              role="button"
              tabIndex={0}
              className={`nv-scroll-cue nv-zone nv-zone--dark${activeTab === 'cue' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('cue')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('cue')}
            >
              <span>{data.scrollCueLabel || 'Scroll to Visa Fees & Steps'}</span>
              <ChevronDown size={16} />
            </div>
          </div>
        )}
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Intro'],
            ['actions', 'Hero Pill Buttons'],
            ['cue', 'Bottom Scroll Cue'],
            ['backdrop', 'Hero Backdrop'],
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
              <label>Hero H1 Headline</label>
              <input
                value={data.title}
                onChange={(e) => update({ title: e.target.value })}
                placeholder="Nepal Tourist Visa Guide (2026)"
              />
            </div>
            <div className="form-field">
              <label>Optional Eyebrow Badge</label>
              <input
                value={data.badge}
                onChange={(e) => update({ badge: e.target.value })}
                placeholder="Leave blank to match clean live hero (e.g. Official 2026 Guide)"
              />
            </div>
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

      {activeTab === 'actions' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald Pill Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="View 2026 Visa Fees"
              />
            </div>
            <div className="form-field">
              <label>Primary Pill Target / URL</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="#fees"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Glass Pill Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="KTM Airport Arrival Steps"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Pill Target / URL</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="#airport-procedure"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cue' && (
        <div className="about-studio-panel">
          <label className="about-studio-check" style={{ marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={data.showScrollCue}
              onChange={(e) => update({ showScrollCue: e.target.checked })}
            />
            <span>Show floating bottom scroll cue (<code>.visa-scroll-cue</code>)</span>
          </label>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Scroll Cue Label</label>
              <input
                value={data.scrollCueLabel}
                onChange={(e) => update({ scrollCueLabel: e.target.value })}
                placeholder="Scroll to Visa Fees & Steps"
                disabled={!data.showScrollCue}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Scroll Target Anchor</label>
              <input
                value={data.scrollCueUrl}
                onChange={(e) => update({ scrollCueUrl: e.target.value })}
                placeholder="#fees"
                disabled={!data.showScrollCue}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Background Image URL</label>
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
                onClick={() => setShowPicker(true)}
              >
                <ImagePlus size={14} /> Media Library
              </button>
            </div>
          </div>
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          title="Choose Nepal Visa Hero Backdrop"
          onSelect={handleMediaPick}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
