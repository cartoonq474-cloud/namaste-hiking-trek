import { useMemo, useState } from 'react';
import { ImagePlus, RotateCcw, Sparkles } from 'lucide-react';
import {
  DEFAULT_REGIONS_HUB_HERO_DATA,
  normalizeRegionsHubHeroData,
  RegionsHubHeroData,
  resolveRegionsHubPreviewUrl,
  serializeRegionsHubHeroContent,
} from '../../lib/trekkingRegionsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { RegionsHubSectionEditorBaseProps } from './RegionsHubSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'ctas' | 'backdrop';

export function RegionsHubHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: RegionsHubSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeRegionsHubHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: RegionsHubHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description,
      contentJson: serializeRegionsHubHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<RegionsHubHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgPreviewUrl = resolveRegionsHubPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio rhub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Fullscreen Himalayan Regions Hero Banner</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.regions-hero-section.regions-hero-fullscreen</code> on{' '}
            <code>/trekking-regions-nepal</code> — deep navy gradient over Himalayan panorama,
            display H1, dual descriptive paragraphs, and primary/ghost CTA pair. Click any preview
            zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_REGIONS_HUB_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Hero Defaults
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
        className="rhub-hero-canvas"
        style={{
          backgroundImage: bgPreviewUrl
            ? `linear-gradient(135deg, rgba(7, 29, 54, 0.88) 0%, rgba(12, 43, 78, 0.82) 100%), url('${bgPreviewUrl}')`
            : 'linear-gradient(135deg, #071d36 0%, #0c2b4e 100%)',
        }}
      >
        <div
          role="button"
          tabIndex={0}
          className={`rhub-hero-copy-zone rhub-zone${activeTab === 'copy' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('copy')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
        >
          {data.showEyebrowPill && data.eyebrowPill.trim() && (
            <span className="rhub-hero-pill">{data.eyebrowPill}</span>
          )}
          <h3 className="rhub-hero-title">{data.title}</h3>
          <p className="rhub-hero-desc">{data.description}</p>
          {data.subDescription.trim() && (
            <p className="rhub-hero-subdesc">{data.subDescription}</p>
          )}
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`rhub-hero-cta-row rhub-zone${activeTab === 'ctas' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('ctas')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('ctas')}
        >
          {data.primaryCtaLabel.trim() && (
            <span className="rhub-btn-primary-preview">{data.primaryCtaLabel}</span>
          )}
          {data.secondaryCtaLabel.trim() && (
            <span className="rhub-btn-ghost-preview">
              {data.secondaryCtaLabel}
              <small className="rhub-btn-mode-tag">
                {data.secondaryCtaAction === 'inquiry' ? 'Modal' : 'Link'}
              </small>
            </span>
          )}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'copy' ? ' active' : ''}`}
          onClick={() => setActiveTab('copy')}
        >
          Headline &amp; Lead Copy
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'ctas' ? ' active' : ''}`}
          onClick={() => setActiveTab('ctas')}
        >
          Action Buttons
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'backdrop' ? ' active' : ''}`}
          onClick={() => setActiveTab('backdrop')}
        >
          Backdrop Photo
        </button>
      </div>

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Hero H1 Title</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Trekking Regions in Nepal"
            />
          </div>
          <div className="form-field">
            <label>Primary Lead Description</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Secondary Supporting Line</label>
            <RichTextarea
              rows={2}
              value={data.subDescription}
              onChange={(e) => update({ subDescription: e.target.value })}
            />
          </div>
          <div className="cms-form-grid" style={{ alignItems: 'center' }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showEyebrowPill}
                onChange={(e) => update({ showEyebrowPill: e.target.checked })}
              />
              <span>Show optional emerald eyebrow pill above H1</span>
            </label>
            {data.showEyebrowPill && (
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Eyebrow Pill Text</label>
                <input
                  value={data.eyebrowPill}
                  onChange={(e) => update({ eyebrowPill: e.target.value })}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'ctas' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald Button Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Explore Trekking Regions ↓"
              />
            </div>
            <div className="form-field">
              <label>Primary Button Anchor / URL</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="#explore-regions"
              />
            </div>
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Secondary Ghost Button Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="Talk to a Trekking Expert ↗"
              />
            </div>
            <div className="form-field">
              <label>Secondary Button Behavior</label>
              <select
                value={data.secondaryCtaAction}
                onChange={(e) =>
                  update({ secondaryCtaAction: e.target.value as 'inquiry' | 'link' })
                }
              >
                <option value="inquiry">Open Trek Inquiry Modal (.open-inquiry-btn)</option>
                <option value="link">Navigate to URL</option>
              </select>
            </div>
          </div>
          {data.secondaryCtaAction === 'link' && (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Button URL</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="/custom-plan"
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Background Panorama Image</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/hero-himalayas.jpg"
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
          title="Select Regions Hub Hero Photo"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
