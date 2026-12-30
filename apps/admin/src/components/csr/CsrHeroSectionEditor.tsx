import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ImagePlus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  CsrHeroData,
  DEFAULT_CSR_HERO_DATA,
  normalizeCsrHeroData,
  resolveCsrPreviewUrl,
  serializeCsrHeroContent,
} from '../../lib/csrPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { CsrSectionEditorBaseProps } from './CsrSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'actions' | 'backdrop';

export function CsrHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: CsrSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [showPicker, setShowPicker] = useState(false);

  const data = useMemo(
    () => normalizeCsrHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: CsrHeroData) {
    const combinedHeading = [next.headlinePrefix.trim(), next.headlineHighlight.trim()]
      .filter(Boolean)
      .join(' ');
    onChange({
      heading: combinedHeading || next.headlinePrefix,
      subheading: next.description,
      contentJson: serializeCsrHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<CsrHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowPicker(false);
  }

  const bgUrl = resolveCsrPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · CSR Hero Banner &amp; Manifesto Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#overview</code> (<code>.csr-hero</code>) on <code>csr.html</code> — centered Himalayan manifesto backdrop with navy gradient overlay, emerald-highlighted H1 headline, narrative charter statement, and dual action pills. Click any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_CSR_HERO_DATA })}
          >
            <RotateCcw size={13} /> Load CSR Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Hero Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div
        className="csr-studio-hero-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(135deg, rgba(7, 29, 54, 0.94) 0%, rgba(12, 43, 78, 0.88) 100%), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071D36 0%, #0C2B4E 100%)',
        }}
      >
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-zone about-studio-zone--dark csr-studio-hero-copy${activeTab === 'copy' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('copy')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
        >
          <h3 className="csr-studio-hero-title">
            {data.headlinePrefix}
            {data.headlineHighlight ? (
              <>
                <br />
                <span className="csr-studio-hero-highlight">{data.headlineHighlight}</span>
              </>
            ) : null}
          </h3>
          <p className="csr-studio-hero-desc">{data.description}</p>
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`about-studio-zone about-studio-zone--dark csr-studio-hero-actions${activeTab === 'actions' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('actions')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('actions')}
        >
          {data.primaryCtaLabel && (
            <span className="csr-studio-btn-primary">
              <span>{data.primaryCtaLabel}</span>
              <ArrowDown size={14} />
            </span>
          )}
          {data.secondaryCtaLabel && (
            <span className="csr-studio-btn-secondary">
              <span>{data.secondaryCtaLabel}</span>
              <ArrowRight size={14} />
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        {([
          ['copy', 'Headline & Manifesto'],
          ['actions', 'Action Buttons'],
          ['backdrop', 'Hero Backdrop Photo'],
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
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Headline Line 1 (White)</label>
              <input
                value={data.headlinePrefix}
                onChange={(e) => update({ headlinePrefix: e.target.value })}
                placeholder="10 Years of Grassroots Mountain Action:"
              />
            </div>
            <div className="form-field">
              <label>Headline Line 2 (Emerald Highlight)</label>
              <input
                value={data.headlineHighlight}
                onChange={(e) => update({ headlineHighlight: e.target.value })}
                placeholder="Where Tourism Revenue Directly Heals & Empowers"
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Manifesto Description</label>
            <RichTextarea
              rows={4}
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
              <label>Primary CTA Button Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Read 10-Year Field Journal"
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Link / Anchor</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="#timeline"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Glass CTA Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="Inspect Verified Field Records"
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Secondary Glass CTA Link / Anchor</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="#primary-records"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'backdrop' && (
        <div className="about-studio-panel">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Background Photo</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="CSR Hero backdrop" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/csr-community-gathering.jpg"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowPicker(true)}
              >
                <ImagePlus size={14} /> Choose Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {showPicker && (
        <MediaPickerModal
          title="Choose CSR Hero Backdrop Photo"
          onClose={() => setShowPicker(false)}
          onSelect={handleMediaPick}
        />
      )}
    </div>
  );
}
