import { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Mail,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_NEWS_NEWSLETTER_CTA_DATA,
  NewsNewsletterCtaData,
  NewsNewsletterTheme,
  normalizeNewsNewsletterCtaData,
  serializeNewsNewsletterCtaContent,
} from '../../lib/newsPagePresets';
import type { NewsSectionEditorBaseProps } from './NewsHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

const THEME_BG: Record<NewsNewsletterTheme, string> = {
  navy: '#071D36',
  midnight: 'linear-gradient(135deg, #071D36 0%, #0C2B4E 100%)',
  emerald: 'linear-gradient(135deg, #064E3B 0%, #047857 100%)',
};

export function NewsNewsletterCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NewsSectionEditorBaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewEmail, setPreviewEmail] = useState('');
  const [previewSubscribed, setPreviewSubscribed] = useState(false);

  const data = useMemo(
    () => normalizeNewsNewsletterCtaData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: NewsNewsletterCtaData) {
    onChange({
      heading: next.heading,
      subheading: next.description || null,
      contentJson: serializeNewsNewsletterCtaContent(contentJson, next),
    });
  }

  function update(patch: Partial<NewsNewsletterCtaData>) {
    commit({ ...data, ...patch });
  }

  function handlePreviewSubmit(e: FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    setPreviewSubscribed(true);
    setPreviewEmail('');
  }

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Trail Updates Newsletter CTA Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the dark newsletter subscription band at the bottom of <code>news.html</code> (<code>#news-newsletter-form</code>).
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
            onClick={() => {
              commit({ ...DEFAULT_NEWS_NEWSLETTER_CTA_DATA });
              setPreviewSubscribed(false);
            }}
          >
            <RotateCcw size={13} /> Load /news Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard CTA Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div
        className={`blogs-studio-nl-canvas${viewport === 'mobile' ? ' is-mobile-preview' : ''}`}
        style={{ background: THEME_BG[data.theme] || THEME_BG.navy }}
      >
        <div className="blogs-studio-nl-inner">
          <h3>{data.heading}</h3>
          <p>{data.description}</p>
          <div className="blogs-studio-nl-form" onClick={(e) => e.stopPropagation()}>
            <div className="blogs-studio-nl-input-wrap">
              <Mail size={15} />
              <input
                type="email"
                value={previewEmail}
                onChange={(e) => {
                  setPreviewEmail(e.target.value);
                  if (previewSubscribed) setPreviewSubscribed(false);
                }}
                placeholder={data.inputPlaceholder}
                aria-label={data.fieldLabel}
              />
            </div>
            <button
              type="button"
              className="blogs-studio-nl-btn"
              onClick={handlePreviewSubmit}
            >
              {data.buttonLabel}
            </button>
          </div>
          {previewSubscribed && (
            <div className="blogs-studio-nl-feedback">
              <CheckCircle2 size={14} /> Preview submitted via <code>#{data.formId}</code>
            </div>
          )}
        </div>
      </div>

      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Banner Headline</label>
            <input
              type="text"
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Background Theme</label>
            <select
              value={data.theme}
              onChange={(e) => update({ theme: e.target.value as NewsNewsletterTheme })}
            >
              <option value="navy">Primary Dark Navy (#071D36 — Default)</option>
              <option value="midnight">Deep Himalayan Gradient</option>
              <option value="emerald">Forest Emerald Gradient</option>
            </select>
          </div>
        </div>

        <div className="form-field">
          <label>Supporting Description</label>
          <RichTextarea
            value={data.description}
            onChange={(e) => update({ description: e.target.value })}
            rows={2}
          />
        </div>

        <div className="cms-form-grid">
          <div className="form-field">
            <label>Email Input Placeholder</label>
            <input
              type="text"
              value={data.inputPlaceholder}
              onChange={(e) => update({ inputPlaceholder: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Submit Button Label</label>
            <input
              type="text"
              value={data.buttonLabel}
              onChange={(e) => update({ buttonLabel: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Email Field Label</label>
            <input
              type="text"
              value={data.fieldLabel}
              onChange={(e) => update({ fieldLabel: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>HTML Form ID</label>
            <input
              type="text"
              value={data.formId}
              onChange={(e) => update({ formId: e.target.value })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
