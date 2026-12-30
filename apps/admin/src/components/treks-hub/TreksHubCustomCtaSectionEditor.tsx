import { useMemo, useState } from 'react';
import { Monitor, RotateCcw, Smartphone, Sparkles } from 'lucide-react';
import {
  DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA,
  normalizeTreksHubCustomCtaData,
  serializeTreksHubCustomCtaContent,
  TreksHubCtaTheme,
  TreksHubCustomCtaData,
} from '../../lib/treksHubPresets';
import type { TreksHubSectionEditorBaseProps } from './TreksHubIcons';
import { RichTextarea } from '../ui/RichTextEditor';

const CTA_THEME_BG: Record<TreksHubCtaTheme, string> = {
  dark_navy: '#071D36',
  midnight_gradient: 'linear-gradient(135deg, #071D36 0%, #0C2B4E 100%)',
  emerald_deep: 'linear-gradient(135deg, #064E3B 0%, #047857 100%)',
};

export function TreksHubCustomCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: TreksHubSectionEditorBaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const data = useMemo(
    () => normalizeTreksHubCustomCtaData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: TreksHubCustomCtaData) {
    onChange({
      heading: next.heading,
      subheading: next.description || null,
      contentJson: serializeTreksHubCustomCtaContent(contentJson, next),
    });
  }

  function update(patch: Partial<TreksHubCustomCtaData>) {
    commit({ ...data, ...patch });
  }

  return (
    <div className="home-hero-studio thub-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 9 · Custom Itinerary Dark CTA Banner Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the bottom conversion banner on <code>nepal-trekking-packages.html</code> — dark navy band driving custom Himalayan itineraries, private departures, and helicopter returns to <code>/custom-plan</code>.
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
            onClick={() => commit({ ...DEFAULT_TREKS_HUB_CUSTOM_CTA_DATA })}
          >
            <RotateCcw size={13} /> Load Page Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSwitchToStandard}
            >
              Standard CTA Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className={`thub-cta-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}
        style={{ background: CTA_THEME_BG[data.theme] || CTA_THEME_BG.dark_navy }}
      >
        <h3>{data.heading}</h3>
        <p>{data.description}</p>
        <div className="thub-cta-actions">
          {data.primaryCtaLabel && (
            <span className="thub-cta-btn-primary">{data.primaryCtaLabel}</span>
          )}
          {data.secondaryCtaLabel && (
            <span className="thub-cta-btn-secondary">{data.secondaryCtaLabel}</span>
          )}
        </div>
      </div>

      {/* Editor Fields */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Banner Heading (H2)</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              placeholder="Don't see your dream trekking route?"
            />
          </div>
          <div className="form-field">
            <label>Surface Theme</label>
            <select
              value={data.theme}
              onChange={(e) => update({ theme: e.target.value as TreksHubCtaTheme })}
            >
              <option value="dark_navy">Dark Navy (Default #071D36)</option>
              <option value="midnight_gradient">Midnight Navy Gradient</option>
              <option value="emerald_deep">Deep Himalayan Emerald</option>
            </select>
          </div>
        </div>

        <div className="form-field">
          <label>Supporting Copy</label>
          <RichTextarea
            rows={2}
            value={data.description}
            onChange={(e) => update({ description: e.target.value })}
          />
        </div>

        <div className="cms-form-grid">
          <div className="form-field">
            <label>Primary Button Label</label>
            <input
              value={data.primaryCtaLabel}
              onChange={(e) => update({ primaryCtaLabel: e.target.value })}
              placeholder="Plan A Custom Itinerary"
            />
          </div>
          <div className="form-field">
            <label>Primary Button URL</label>
            <input
              value={data.primaryCtaUrl}
              onChange={(e) => update({ primaryCtaUrl: e.target.value })}
              placeholder="custom-plan"
            />
          </div>
          <div className="form-field">
            <label>Secondary Button Label (Optional)</label>
            <input
              value={data.secondaryCtaLabel}
              onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
              placeholder="Leave blank to match live single CTA"
            />
          </div>
          <div className="form-field">
            <label>Secondary Button URL (Optional)</label>
            <input
              value={data.secondaryCtaUrl}
              onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
              placeholder="contact"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
