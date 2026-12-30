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
  BlogsNewsletterCtaData,
  BlogsNewsletterTheme,
  DEFAULT_BLOGS_NEWSLETTER_CTA_DATA,
  normalizeBlogsNewsletterCtaData,
  serializeBlogsNewsletterCtaContent,
} from '../../lib/blogsPagePresets';
import type { BlogsSectionEditorBaseProps } from './BlogsHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

const THEME_BG: Record<BlogsNewsletterTheme, string> = {
  navy: '#071D36',
  midnight: 'linear-gradient(135deg, #071D36 0%, #0C2B4E 100%)',
  emerald: 'linear-gradient(135deg, #064E3B 0%, #047857 100%)',
};

export function BlogsNewsletterCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: BlogsSectionEditorBaseProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewEmail, setPreviewEmail] = useState('');
  const [previewSubscribed, setPreviewSubscribed] = useState(false);

  const data = useMemo(
    () => normalizeBlogsNewsletterCtaData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: BlogsNewsletterCtaData) {
    onChange({
      heading: next.heading,
      subheading: next.description || null,
      contentJson: serializeBlogsNewsletterCtaContent(contentJson, next),
    });
  }

  function update(patch: Partial<BlogsNewsletterCtaData>) {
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
            <span>Section 4 · Blogs Newsletter CTA Banner Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the dark newsletter subscription band at the bottom of <code>blogs.html</code> (<code>#blog-newsletter-form</code>) — centered white headline, slate lead copy, and inline email input + emerald Subscribe CTA.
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
              commit({ ...DEFAULT_BLOGS_NEWSLETTER_CTA_DATA });
              setPreviewSubscribed(false);
            }}
          >
            <RotateCcw size={13} /> Load /blogs Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard CTA Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview Canvas mirroring blogs.html Newsletter CTA */}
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

      {/* Editor Fields */}
      <div className="about-studio-panel">
        <div className="cms-form-grid">
          <div className="form-field">
            <label>Banner Headline</label>
            <input
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
              placeholder="Subscribe to Himalayan Travel Updates"
            />
          </div>
          <div className="form-field">
            <label>Background Theme</label>
            <select
              value={data.theme}
              onChange={(e) => update({ theme: e.target.value as BlogsNewsletterTheme })}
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
            rows={2}
            value={data.description}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="Get seasonal trail updates, permit news, and exclusive trekking discounts..."
          />
        </div>

        <div className="cms-form-grid">
          <div className="form-field">
            <label>Email Input Placeholder</label>
            <input
              value={data.inputPlaceholder}
              onChange={(e) => update({ inputPlaceholder: e.target.value })}
              placeholder="Enter your email address"
            />
          </div>
          <div className="form-field">
            <label>Submit Button Label</label>
            <input
              value={data.buttonLabel}
              onChange={(e) => update({ buttonLabel: e.target.value })}
              placeholder="Subscribe"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Email Field Label (Form Delivery)</label>
            <input
              value={data.fieldLabel}
              onChange={(e) => update({ fieldLabel: e.target.value })}
              placeholder="Email Address"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>HTML Form ID</label>
            <input
              value={data.formId}
              onChange={(e) => update({ formId: e.target.value })}
              placeholder="blog-newsletter-form"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
