import { useMemo, useState } from 'react';
import { Monitor, RotateCcw, Smartphone, Sparkles } from 'lucide-react';
import {
  DEFAULT_TRAVEL_GUIDE_CTA_DATA,
  normalizeTravelGuideCtaData,
  serializeTravelGuideCtaContent,
  TravelGuideCtaData,
} from '../../lib/travelGuidePresets';
import type { TravelGuideSectionEditorBaseProps } from './TravelGuideSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type CtaTab = 'copy' | 'buttons';

export function TravelGuideCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TravelGuideSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<CtaTab>('copy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const data = useMemo(
    () => normalizeTravelGuideCtaData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TravelGuideCtaData) {
    onChange({
      heading: next.heading,
      subheading: next.description || null,
      contentJson: serializeTravelGuideCtaContent(contentJson, next),
    });
  }

  function update(patch: Partial<TravelGuideCtaData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio tg-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 10 · Custom Plan Adventure CTA Banner (#cta)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the bottom dark-navy gradient conversion banner on <code>nepal-travel-guide.html</code> — centered H2, slate-300 supporting copy, primary emerald inquiry CTA, and secondary glass "Explore All Treks" link.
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
            onClick={() => commit({ ...DEFAULT_TRAVEL_GUIDE_CTA_DATA })}
          >
            <RotateCcw size={13} /> Load CTA Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard CTA Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className={`tg-studio-cta-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}>
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-zone about-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('copy')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
        >
          <h3 className="tg-studio-cta-title">{data.heading}</h3>
          <p className="tg-studio-cta-desc">{data.description}</p>
        </div>

        <div
          role="button"
          tabIndex={0}
          className={`tg-studio-cta-actions about-studio-zone about-studio-zone--dark${activeTab === 'buttons' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('buttons')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('buttons')}
        >
          {data.primaryCtaLabel && (
            <span className="tg-studio-cta-btn-primary">{data.primaryCtaLabel}</span>
          )}
          {data.secondaryCtaLabel && (
            <span className="tg-studio-cta-btn-glass">{data.secondaryCtaLabel}</span>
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
          Headline &amp; Subtext
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'buttons' ? ' active' : ''}`}
          onClick={() => setActiveTab('buttons')}
        >
          CTA Buttons (2)
        </button>
      </div>

      {activeTab === 'copy' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Banner H2 Headline</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Supporting Description</label>
            <RichTextarea
              rows={2}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'buttons' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald CTA Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Fallback URL</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="custom-plan"
              />
            </div>
            <div className="form-field">
              <label>Secondary Glass Button Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Secondary Button URL</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="nepal-trekking-packages"
              />
            </div>
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.primaryCtaOpensInquiry}
              onChange={(e) => update({ primaryCtaOpensInquiry: e.target.checked })}
            />
            <span>
              Primary button triggers the interactive Inquiry Modal (<code>.open-inquiry-btn</code>)
            </span>
          </label>
        </div>
      )}
    </div>
  );
}
