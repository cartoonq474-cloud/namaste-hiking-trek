import { useMemo, useState } from 'react';
import {
  CalendarClock,
  ImagePlus,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_TERMS_HERO_DATA,
  normalizeTermsHeroData,
  resolveTermsPreviewUrl,
  serializeTermsHeroContent,
  TermsHeroData,
} from '../../lib/termsConditionsPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { TermsSectionEditorBaseProps } from './TermsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'stamp' | 'backdrop';

const OVERLAY_GRADIENTS: Record<TermsHeroData['overlayStrength'], string> = {
  deep: 'linear-gradient(rgba(15, 23, 42, 0.88), rgba(15, 23, 42, 0.94))',
  balanced: 'linear-gradient(rgba(15, 23, 42, 0.72), rgba(15, 23, 42, 0.84))',
  light: 'linear-gradient(rgba(15, 23, 42, 0.56), rgba(15, 23, 42, 0.72))',
};

export function TermsHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TermsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeTermsHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TermsHeroData) {
    onChange({
      heading: next.title,
      subheading: next.subtitle,
      contentJson: serializeTermsHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<TermsHeroData>) {
    commit({ ...data, ...patch });
  }

  const bgUrl = resolveTermsPreviewUrl(data.backgroundImageUrl);
  const bgStyle = {
    backgroundImage: bgUrl
      ? `${OVERLAY_GRADIENTS[data.overlayStrength]}, url("${bgUrl}")`
      : OVERLAY_GRADIENTS[data.overlayStrength],
  };

  return (
    <div className="home-hero-studio terms-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Terms &amp; Conditions Hero Banner</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>section.terms-hero</code> on <code>/terms-and-conditions</code> — dark slate gradient over Himalayan peaks, centered display H1, booking/safety lead, and emerald <code>Last Updated</code> stamp. Click any zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <div className="terms-studio-viewport-bar" role="group" aria-label="Preview viewport">
            <button
              type="button"
              className={`terms-studio-viewport-btn${viewport === 'desktop' ? ' active' : ''}`}
              onClick={() => setViewport('desktop')}
            >
              <Monitor size={13} /> Desktop
            </button>
            <button
              type="button"
              className={`terms-studio-viewport-btn${viewport === 'mobile' ? ' active' : ''}`}
              onClick={() => setViewport('mobile')}
            >
              <Smartphone size={13} /> Mobile
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_TERMS_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load Terms Defaults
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
        className={`terms-studio-hero-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}
        style={bgStyle}
      >
        <div className="terms-studio-hero-inner">
          <div
            role="button"
            tabIndex={0}
            className={`terms-studio-zone terms-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="terms-studio-hero-title">{data.title || 'Terms & Conditions'}</h3>
            <p className="terms-studio-hero-subtitle">{data.subtitle}</p>
          </div>

          {data.showLastUpdated && (
            <button
              type="button"
              className={`terms-studio-hero-updated terms-studio-zone${activeTab === 'stamp' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('stamp')}
            >
              <CalendarClock size={14} />
              <span>
                {data.lastUpdatedLabel} {data.lastUpdatedDate}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Studio Tabs */}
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
          className={`about-studio-tab${activeTab === 'stamp' ? ' active' : ''}`}
          onClick={() => setActiveTab('stamp')}
        >
          Last Updated Stamp
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'backdrop' ? ' active' : ''}`}
          onClick={() => setActiveTab('backdrop')}
        >
          Background Photo &amp; Overlay
        </button>
      </div>

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Hero H1 Title</label>
            <input
              value={data.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Terms & Conditions"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Lead Subtitle</label>
            <RichTextarea
              rows={3}
              value={data.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
              placeholder="Clear booking agreements, safety responsibilities, and operational policies for your Himalayan trekking expedition."
            />
          </div>
        </div>
      )}

      {activeTab === 'stamp' && (
        <div className="about-studio-panel">
          <label className="about-studio-check" style={{ marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={data.showLastUpdated}
              onChange={(e) => update({ showLastUpdated: e.target.checked })}
            />
            <span>Show emerald Last Updated date stamp below subtitle</span>
          </label>

          {data.showLastUpdated && (
            <div className="cms-form-grid">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Stamp Prefix Label</label>
                <input
                  value={data.lastUpdatedLabel}
                  onChange={(e) => update({ lastUpdatedLabel: e.target.value })}
                  placeholder="Last Updated:"
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Revision Date</label>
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
            <label>Background Himalayan Photo URL</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                style={{ flex: 1 }}
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=80"
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowMediaPicker(true)}
              >
                <ImagePlus size={14} /> Media
              </button>
            </div>
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Dark Slate Overlay Density</label>
            <select
              value={data.overlayStrength}
              onChange={(e) =>
                update({ overlayStrength: e.target.value as TermsHeroData['overlayStrength'] })
              }
            >
              <option value="deep">Deep Slate (88% → 94% — Exact Live Default)</option>
              <option value="balanced">Balanced Slate (72% → 84%)</option>
              <option value="light">Light Slate (56% → 72%)</option>
            </select>
          </div>
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Select Terms Hero Background Photo"
          onClose={() => setShowMediaPicker(false)}
          onSelect={(item: PickableMedia) => {
            update({ backgroundImageUrl: item.secureUrl });
            setShowMediaPicker(false);
          }}
        />
      )}
    </div>
  );
}
