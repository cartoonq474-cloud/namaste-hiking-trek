import { useMemo } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import {
  DEFAULT_NEWS_NEWSLETTER_CTA_DATA,
  NewsNewsletterCtaData,
  NewsNewsletterTheme,
  normalizeNewsNewsletterCtaData,
  serializeNewsNewsletterCtaContent,
} from '../../lib/newsPagePresets';
import type { NewsSectionEditorBaseProps } from './NewsHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

export function NewsNewsletterCtaSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: NewsSectionEditorBaseProps) {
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

  return (
    <div className="home-hero-studio blogs-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Himalayan Trail Updates Newsletter CTA</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors the dark newsletter subscription banner at the bottom of <code>news.html</code> (<code>#news-newsletter-form</code>).
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => commit({ ...DEFAULT_NEWS_NEWSLETTER_CTA_DATA })}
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

      <div className="nht-sec-fields">
        <div className="nht-sec-grid-2">
          <div className="form-group">
            <label>Heading</label>
            <input
              type="text"
              value={data.heading}
              onChange={(e) => update({ heading: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Background Theme</label>
            <select
              value={data.theme}
              onChange={(e) => update({ theme: e.target.value as NewsNewsletterTheme })}
            >
              <option value="navy">Deep Navy (Default)</option>
              <option value="midnight">Midnight Gradient</option>
              <option value="emerald">Emerald Mountain</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Description</label>
          <RichTextarea
            value={data.description}
            onChange={(e) => update({ description: e.target.value })}
            rows={2}
          />
        </div>
        <div className="nht-sec-grid-2">
          <div className="form-group">
            <label>Input Placeholder</label>
            <input
              type="text"
              value={data.inputPlaceholder}
              onChange={(e) => update({ inputPlaceholder: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Button Label</label>
            <input
              type="text"
              value={data.buttonLabel}
              onChange={(e) => update({ buttonLabel: e.target.value })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
