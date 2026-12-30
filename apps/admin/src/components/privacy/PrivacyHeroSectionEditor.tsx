import { useMemo, useState } from 'react';
import {
  Calendar,
  ImagePlus,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_PRIVACY_HERO_DATA,
  normalizePrivacyHeroData,
  PrivacyHeroData,
  resolvePrivacyPreviewUrl,
  serializePrivacyHeroContent,
} from '../../lib/privacyPolicyPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { PrivacySectionEditorBaseProps } from './PrivacySectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'updated' | 'backdrop';

const OVERLAY_GRADIENTS: Record<PrivacyHeroData['overlayStrength'], string> = {
  deep: 'linear-gradient(rgba(15, 23, 42, 0.88), rgba(15, 23, 42, 0.94))',
  balanced: 'linear-gradient(rgba(15, 23, 42, 0.78), rgba(15, 23, 42, 0.88))',
  light: 'linear-gradient(rgba(15, 23, 42, 0.64), rgba(15, 23, 42, 0.78))',
};

export function PrivacyHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: PrivacySectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizePrivacyHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: PrivacyHeroData) {
    onChange({
      heading: next.title || 'Privacy Policy',
      subheading: next.subtitle || null,
      contentJson: serializePrivacyHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<PrivacyHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolvePrivacyPreviewUrl(data.backgroundImageUrl);
  const gradient = OVERLAY_GRADIENTS[data.overlayStrength] || OVERLAY_GRADIENTS.deep;

  return (
    <div className="home-hero-studio privacy-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Privacy Policy Hero Banner</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section.privacy-hero</code> on <code>/privacy-policy</code> — deep slate-navy Himalayan photo overlay, centered white display H1, light-slate policy lead, and emerald <code>Last Updated</code> date stamp. Click any preview zone to edit.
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
            onClick={() => commit({ ...DEFAULT_PRIVACY_HERO_DATA })}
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

      {/* Live Preview Canvas mirroring .privacy-hero */}
      <div
        className={`privacy-studio-hero-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}
        style={{
          backgroundImage: bgUrl ? `${gradient}, url("${bgUrl}")` : gradient,
        }}
      >
        <div className="privacy-studio-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`privacy-studio-zone privacy-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="privacy-studio-hero-title">{data.title || 'Privacy Policy'}</h3>
            <p className="privacy-studio-hero-subtitle">{data.subtitle}</p>
          </div>

          {data.showLastUpdated && (
            <div
              role="button"
              tabIndex={0}
              className={`privacy-studio-zone privacy-studio-zone--dark${activeTab === 'updated' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('updated')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('updated')}
            >
              <span className="privacy-studio-hero-updated">
                <Calendar size={13} />
                <span>
                  {data.lastUpdatedLabel} {data.lastUpdatedDate}
                </span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Title & Lead Subtitle'],
            ['updated', 'Last Updated Stamp'],
            ['backdrop', 'Backdrop & Overlay'],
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
              placeholder="Privacy Policy"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Lead Subtitle</label>
            <RichTextarea
              rows={3}
              value={data.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
              placeholder="Your privacy and data safety are fundamental..."
            />
          </div>
        </div>
      )}

      {activeTab === 'updated' && (
        <div className="about-studio-panel">
          <label className="about-studio-check" style={{ marginBottom: 14 }}>
            <input
              type="checkbox"
              checked={data.showLastUpdated}
              onChange={(e) => update({ showLastUpdated: e.target.checked })}
            />
            <span>Display emerald Last Updated date line in hero</span>
          </label>
          {data.showLastUpdated && (
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Date Prefix</label>
                <input
                  value={data.lastUpdatedLabel}
                  onChange={(e) => update({ lastUpdatedLabel: e.target.value })}
                  placeholder="Last Updated:"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Effective / Revision Date</label>
                <input
                  value={data.lastUpdatedDate}
                  onChange={(e) => update({ lastUpdatedDate: e.target.value })}
                  placeholder="August 2026"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Himalayan Backdrop Image URL</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/..."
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
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Slate-Navy Overlay Opacity</label>
            <select
              value={data.overlayStrength}
              onChange={(e) =>
                update({
                  overlayStrength: e.target.value as PrivacyHeroData['overlayStrength'],
                })
              }
            >
              <option value="deep">Deep Slate (88%–94% — Default on /privacy-policy)</option>
              <option value="balanced">Balanced Slate (78%–88%)</option>
              <option value="light">Light Slate (64%–78%)</option>
            </select>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Privacy Hero Backdrop"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
