import { useMemo, useState } from 'react';
import {
  ImagePlus,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_PEAK_CLIMBING_HERO_DATA,
  normalizePeakClimbingHeroData,
  PeakClimbingHeroData,
  resolvePeakClimbingPreviewUrl,
  serializePeakClimbingHeroContent,
} from '../../lib/peakClimbingPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { PeakClimbingSectionEditorBaseProps } from './PeakClimbingSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'actions' | 'backdrop';

export function PeakClimbingHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PeakClimbingSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizePeakClimbingHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: PeakClimbingHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description || null,
      contentJson: serializePeakClimbingHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<PeakClimbingHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolvePeakClimbingPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio pc-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Peak Climbing Hero Banner</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section#peak-climbing-hero.region-hero</code> on{' '}
            <code>peak-climbing-nepal.html</code> — full-viewport alpine snowfield backdrop with
            deep navy gradient overlay, centered display H1, summit overview copy, and primary
            emerald + glass ghost inquiry buttons. Click any preview zone to edit.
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
            onClick={() => commit({ ...DEFAULT_PEAK_CLIMBING_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Live Defaults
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
        className={`pc-hero-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(135deg, rgba(7, 29, 54, 0.82) 0%, rgba(12, 43, 78, 0.74) 100%), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071d36 0%, #0c2b4e 100%)',
        }}
      >
        <div className="pc-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="pc-hero-title">{data.title || 'Peak Climbing in Nepal'}</h3>
            <p className="pc-hero-desc">{data.description}</p>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`pc-hero-actions about-studio-zone about-studio-zone--dark${activeTab === 'actions' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('actions')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('actions')}
          >
            {data.primaryCtaLabel && (
              <span className="pc-btn-primary">{data.primaryCtaLabel}</span>
            )}
            {data.secondaryCtaLabel && (
              <span className="pc-btn-ghost">{data.secondaryCtaLabel}</span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Overview'],
            ['actions', 'Hero CTA Buttons (2)'],
            ['backdrop', 'Hero Photo Backdrop'],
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
            <label>Page H1 Title</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Peak Climbing in Nepal"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Overview Description</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="Step beyond trekking trails onto Nepal's iconic 5,500m to 6,476m Himalayan summits..."
            />
          </div>
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald Button Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Explore Peak Climbing Treks ↓"
              />
            </div>
            <div className="form-field">
              <label>Primary Button Anchor / URL</label>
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
                placeholder="Plan Your Peak Climbing Trek"
              />
            </div>
            <div className="form-field">
              <label>Secondary Button Action</label>
              <select
                value={data.secondaryCtaMode}
                onChange={(e) =>
                  update({
                    secondaryCtaMode: e.target.value === 'link' ? 'link' : 'inquiry',
                  })
                }
              >
                <option value="inquiry">Open Trip Inquiry Modal (.open-inquiry-btn)</option>
                <option value="link">Navigate to Page / Anchor URL</option>
              </select>
            </div>
          </div>
          {data.secondaryCtaMode === 'link' ? (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Button URL</label>
              <input
                value={data.secondaryCtaHref}
                onChange={(e) => update({ secondaryCtaHref: e.target.value })}
                placeholder="custom-plan"
              />
            </div>
          ) : (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Inquiry Modal Pre-Filled Topic (Optional)</label>
              <input
                value={data.secondaryCtaInquiryTitle}
                onChange={(e) => update({ secondaryCtaInquiryTitle: e.target.value })}
                placeholder="Peak Climbing in Nepal"
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Full-Bleed Alpine Hero Image (--region-hero-image)</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/treks/mera-peak/mera-peak-climbers-sunrise-snowfield-10.jpg"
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
          title="Choose Peak Climbing Hero Photo"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
