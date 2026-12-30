import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  AboutReviewCardItem,
  AboutReviewPlatform,
  AboutReviewsShowcaseData,
  DEFAULT_ABOUT_REVIEWS_DATA,
  normalizeAboutReviewsData,
  serializeAboutReviewsContent,
} from '../../lib/aboutUsPresets';
import type { AboutSectionEditorBaseProps } from './AboutSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ReviewsTab = 'cards' | 'scores' | 'protocol';

export function AboutReviewsSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: AboutSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ReviewsTab>('cards');
  const [previewPlatform, setPreviewPlatform] = useState<AboutReviewPlatform>('google');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const data = useMemo(
    () => normalizeAboutReviewsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: AboutReviewsShowcaseData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeAboutReviewsContent(contentJson, next),
    });
  }

  function update(patch: Partial<AboutReviewsShowcaseData>) {
    commit({ ...data, ...patch });
  }

  function updateReview(idx: number, patch: Partial<AboutReviewCardItem>) {
    commit({
      ...data,
      reviews: data.reviews.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  const platformReviews = data.reviews
    .map((review, index) => ({ review, index }))
    .filter(({ review }) => review.platform === previewPlatform);

  const safeIdx = data.reviews.length > 0 ? Math.min(selectedIdx, data.reviews.length - 1) : -1;
  const activeReview = safeIdx >= 0 ? data.reviews[safeIdx] : null;

  return (
    <div className="home-hero-studio about-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 11 · Verified Reviews &amp; Lukla Protocol Studio</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#reviews</code> on <code>about-us.html</code> — Google &amp; TripAdvisor summary score bar, interactive platform pill tabs, 2-column review feature cards, Lukla Weather Protocol case study, and Read All Reviews CTA.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_ABOUT_REVIEWS_DATA,
                reviews: DEFAULT_ABOUT_REVIEWS_DATA.reviews.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load About Us Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Feature Grid
            </button>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="about-studio-surface">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        {/* Summary Score Bar */}
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-rev-summary about-studio-zone${activeTab === 'scores' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('scores')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('scores')}
        >
          <div className="about-studio-rev-metric">
            <span className="about-studio-rev-badge-g">G</span>
            <div>
              <div className="about-studio-rev-score-row">
                <strong>{data.googleScore}</strong>
                <span className="about-studio-stars">★★★★★</span>
              </div>
              <div className="about-studio-rev-count">{data.googleReviewCount}</div>
            </div>
          </div>
          <span className="about-studio-rev-divider" />
          <div className="about-studio-rev-metric">
            <span className="about-studio-rev-badge-ta">TA</span>
            <div>
              <div className="about-studio-rev-score-row">
                <strong>{data.tripadvisorScore}</strong>
                <span className="about-studio-ta-dots">
                  <i /><i /><i /><i /><i />
                </span>
              </div>
              <div className="about-studio-rev-count">{data.tripadvisorReviewCount}</div>
            </div>
          </div>
        </div>

        {/* Platform Switcher */}
        <div className="about-studio-filter-pills">
          <button
            type="button"
            className={`about-studio-filter-pill${previewPlatform === 'google' ? ' active' : ''}`}
            onClick={() => setPreviewPlatform('google')}
          >
            Google Reviews ({data.reviews.filter((r) => r.platform === 'google').length})
          </button>
          <button
            type="button"
            className={`about-studio-filter-pill${previewPlatform === 'tripadvisor' ? ' active' : ''}`}
            onClick={() => setPreviewPlatform('tripadvisor')}
          >
            TripAdvisor ({data.reviews.filter((r) => r.platform === 'tripadvisor').length})
          </button>
        </div>

        {/* 2-Column Review Cards */}
        <div className="about-studio-2col">
          {platformReviews.map(({ review, index }) => (
            <button
              key={index}
              type="button"
              className={`about-studio-rev-card${activeTab === 'cards' && safeIdx === index ? ' is-active' : ''}`}
              onClick={() => {
                setSelectedIdx(index);
                setActiveTab('cards');
              }}
            >
              <div className="about-studio-rev-card-head">
                <div className="about-studio-rev-user">
                  <span className="about-studio-rev-avatar">
                    {(review.author || 'T').slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <div className="about-studio-rev-name">{review.author}</div>
                    <div className="about-studio-rev-country">{review.country}</div>
                  </div>
                </div>
                <span className="about-studio-rev-date">{review.date}</span>
              </div>
              <div className="about-studio-stars" style={{ marginBottom: 6 }}>
                {'★'.repeat(review.rating)}
              </div>
              <p className="about-studio-rev-quote">&ldquo;{review.quote}&rdquo;</p>
              {review.trekTag && (
                <span className="about-studio-rev-tag">{review.trekTag}</span>
              )}
            </button>
          ))}
        </div>

        {/* Lukla Case Study Preview */}
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-protocol-box about-studio-zone${activeTab === 'protocol' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('protocol')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('protocol')}
        >
          <h4>{data.protocolTitle}</h4>
          <p>{data.protocolParagraph1}</p>
          <p style={{ marginBottom: 0 }}>{data.protocolParagraph2}</p>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <span className="about-studio-pill-outline">{data.ctaLabel}</span>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {([
          ['cards', `Review Cards (${data.reviews.length})`],
          ['scores', 'Header, Scores & CTA'],
          ['protocol', 'Lukla Weather Protocol Box'],
        ] as Array<[ReviewsTab, string]>).map(([key, label]) => (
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

      {activeTab === 'scores' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading</label>
              <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Section Subheading</label>
              <input
                value={data.subheading}
                onChange={(e) => update({ subheading: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Google Rating Score</label>
              <input
                value={data.googleScore}
                onChange={(e) => update({ googleScore: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Google Review Count Label</label>
              <input
                value={data.googleReviewCount}
                onChange={(e) => update({ googleReviewCount: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>TripAdvisor Rating Score</label>
              <input
                value={data.tripadvisorScore}
                onChange={(e) => update({ tripadvisorScore: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>TripAdvisor Review Count Label</label>
              <input
                value={data.tripadvisorReviewCount}
                onChange={(e) => update({ tripadvisorReviewCount: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom CTA Label</label>
              <input value={data.ctaLabel} onChange={(e) => update({ ctaLabel: e.target.value })} />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Bottom CTA URL</label>
              <input value={data.ctaUrl} onChange={(e) => update({ ctaUrl: e.target.value })} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0C2B4E' }}>
              {activeReview
                ? `Editing Review #${safeIdx + 1}: ${activeReview.author} (${activeReview.platform})`
                : 'Select or add a review'}
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next = [
                  ...data.reviews,
                  {
                    platform: previewPlatform,
                    author: 'New Trekker',
                    country: 'United States',
                    date: '2026',
                    rating: 5,
                    quote: '',
                    trekTag: 'Everest Base Camp Trek',
                  },
                ];
                commit({ ...data, reviews: next });
                setSelectedIdx(next.length - 1);
              }}
            >
              <Plus size={14} /> Add {previewPlatform === 'google' ? 'Google' : 'TripAdvisor'} Review
            </button>
          </div>

          {activeReview && (
            <div className="nht-repeat-item is-selected-card">
              <div className="nht-repeat-item-head">
                <span>
                  #{safeIdx + 1} · {activeReview.author}
                </span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() => {
                    const next = data.reviews.filter((_, i) => i !== safeIdx);
                    commit({ ...data, reviews: next });
                    setSelectedIdx(Math.max(0, safeIdx - 1));
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Platform Tab</label>
                  <select
                    value={activeReview.platform}
                    onChange={(e) => {
                      const p = e.target.value as AboutReviewPlatform;
                      updateReview(safeIdx, { platform: p });
                      setPreviewPlatform(p);
                    }}
                  >
                    <option value="google">Google Reviews</option>
                    <option value="tripadvisor">TripAdvisor</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Reviewer Name</label>
                  <input
                    value={activeReview.author}
                    onChange={(e) => updateReview(safeIdx, { author: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Country</label>
                  <input
                    value={activeReview.country}
                    onChange={(e) => updateReview(safeIdx, { country: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Month &amp; Year</label>
                  <input
                    value={activeReview.date}
                    onChange={(e) => updateReview(safeIdx, { date: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Trek Tag Badge</label>
                  <input
                    value={activeReview.trekTag}
                    onChange={(e) => updateReview(safeIdx, { trekTag: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Star Rating (1–5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={activeReview.rating}
                    onChange={(e) =>
                      updateReview(safeIdx, {
                        rating: Math.min(5, Math.max(1, Number(e.target.value) || 5)),
                      })
                    }
                  />
                </div>
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Review Quote</label>
                <RichTextarea
                  rows={3}
                  value={activeReview.quote}
                  onChange={(e) => updateReview(safeIdx, { quote: e.target.value })}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'protocol' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Case Study Heading</label>
            <input
              value={data.protocolTitle}
              onChange={(e) => update({ protocolTitle: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Paragraph 1 (Problem Context)</label>
            <RichTextarea
              rows={3}
              value={data.protocolParagraph1}
              onChange={(e) => update({ protocolParagraph1: e.target.value })}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Paragraph 2 (Namaste Hiking Trek Contingency Action)</label>
            <RichTextarea
              rows={3}
              value={data.protocolParagraph2}
              onChange={(e) => update({ protocolParagraph2: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
