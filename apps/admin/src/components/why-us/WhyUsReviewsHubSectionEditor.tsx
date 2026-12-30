import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_WHY_US_REVIEWS_DATA,
  normalizeWhyUsReviewsData,
  serializeWhyUsReviewsContent,
  WhyUsReviewPlatform,
  WhyUsReviewsHubData,
} from '../../lib/whyUsPresets';
import type { WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { RichTextarea } from '../ui/RichTextEditor';

type ReviewsTab = 'header' | 'filters' | 'cards';

export function WhyUsReviewsHubSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: WhyUsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<ReviewsTab>('cards');
  const [previewPlatform, setPreviewPlatform] = useState<string>('all');
  const [previewTrek, setPreviewTrek] = useState<string>('all');
  const [selectedReviewIdx, setSelectedReviewIdx] = useState<number>(0);

  const data = useMemo(
    () => normalizeWhyUsReviewsData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: WhyUsReviewsHubData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading,
      contentJson: serializeWhyUsReviewsContent(contentJson, next),
    });
  }

  function update(patch: Partial<WhyUsReviewsHubData>) {
    commit({ ...data, ...patch });
  }

  function moveReview(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.reviews.length) return;
    const copy = [...data.reviews];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ reviews: copy });
    setSelectedReviewIdx(target);
  }

  const filteredReviews = data.reviews
    .map((r, originalIdx) => ({ r, originalIdx }))
    .filter(({ r }) => {
      const pMatch = previewPlatform === 'all' || r.platform === previewPlatform;
      const tMatch = previewTrek === 'all' || r.trekKey === previewTrek;
      return pMatch && tMatch;
    });

  const activeReview = data.reviews[selectedReviewIdx] || data.reviews[0];

  return (
    <div className="home-hero-studio whyus-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 9 · Interactive Traveler Reviews Hub (#reviews)</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#reviews</code> (<code>.interactive-review-container</code>) on <code>/why-us</code> — platform tabs (TripAdvisor, Google, Trustpilot), route filter pills (Everest, Annapurna, Manaslu, Langtang), verified cards grid, and CTA to <code>/reviews</code>. Test filters directly in the preview!
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_WHY_US_REVIEWS_DATA,
                platformTabs: DEFAULT_WHY_US_REVIEWS_DATA.platformTabs.map((t) => ({ ...t })),
                routePills: DEFAULT_WHY_US_REVIEWS_DATA.routePills.map((p) => ({ ...p })),
                reviews: DEFAULT_WHY_US_REVIEWS_DATA.reviews.map((r) => ({ ...r })),
              })
            }
          >
            <RotateCcw size={13} /> Load 8 Verified Reviews
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Testimonials
            </button>
          )}
        </div>
      </div>

      {/* Interactive Live Preview */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div
          role="button"
          tabIndex={0}
          className={`about-studio-center-head whyus-studio-zone${activeTab === 'header' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('header')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
        >
          <h3>{data.heading}</h3>
          <p className="about-studio-muted-p">{data.subheading}</p>
        </div>

        <div className="whyus-reviews-shell">
          <div className="whyus-review-tabs">
            {data.platformTabs.map((tab, idx) => (
              <button
                key={idx}
                type="button"
                className={`whyus-review-tab${previewPlatform === tab.key ? ' is-active' : ''}`}
                onClick={() => setPreviewPlatform(tab.key)}
              >
                <span>{tab.label}</span>
                {tab.ratingText && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                    {tab.ratingText} <Star size={11} fill="currentColor" />
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="whyus-route-pills">
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>
              {data.routeFilterLabel}
            </span>
            {data.routePills.map((pill, idx) => (
              <button
                key={idx}
                type="button"
                className={`whyus-route-pill${previewTrek === pill.key ? ' is-active' : ''}`}
                onClick={() => setPreviewTrek(pill.key)}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {filteredReviews.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '24px 16px',
                border: '1px dashed #e2e8f0',
                borderRadius: 12,
              }}
            >
              <p style={{ margin: '0 0 10px', fontSize: '0.82rem', color: '#475569' }}>
                {data.emptyMessage}
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setPreviewPlatform('all');
                  setPreviewTrek('all');
                }}
              >
                {data.resetButtonLabel}
              </button>
            </div>
          ) : (
            <div className="whyus-reviews-grid">
              {filteredReviews.map(({ r, originalIdx }) => (
                <button
                  key={originalIdx}
                  type="button"
                  className={`whyus-review-card${activeTab === 'cards' && selectedReviewIdx === originalIdx ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedReviewIdx(originalIdx);
                    setActiveTab('cards');
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 6,
                        marginBottom: 8,
                      }}
                    >
                      <span
                        className={`whyus-review-pill ${
                          r.platform === 'google'
                            ? 'whyus-review-pill--alpine'
                            : 'whyus-review-pill--emerald'
                        }`}
                      >
                        {r.platformBadge}
                      </span>
                      <span
                        style={{
                          display: 'inline-flex',
                          gap: 1,
                          color: r.platform === 'google' ? '#2c82c9' : '#059669',
                        }}
                      >
                        {Array.from({ length: r.rating }).map((_, sIdx) => (
                          <Star key={sIdx} size={10} fill="currentColor" />
                        ))}
                      </span>
                    </div>
                    <h4 className="whyus-pillar-title" style={{ fontSize: '0.84rem' }}>
                      {r.title}
                    </h4>
                    <p className="whyus-pillar-desc" style={{ fontSize: '0.73rem' }}>
                      {r.text}
                    </p>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      borderTop: '1px solid #e2e8f0',
                      paddingTop: 8,
                    }}
                  >
                    <span className="whyus-review-avatar">{r.initials}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.76rem', color: '#0c2b4e' }}>
                        {r.authorName}
                      </div>
                      <div style={{ fontSize: '0.67rem', color: '#64748b' }}>{r.authorMeta}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {data.ctaLabel && (
            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <span
                role="button"
                tabIndex={0}
                className="whyus-cta-pill-preview"
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveTab('header')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('header')}
              >
                <span>{data.ctaLabel}</span>
                <ArrowUpRight size={14} />
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'header' ? ' active' : ''}`}
          onClick={() => setActiveTab('header')}
        >
          Header &amp; Bottom CTA
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'filters' ? ' active' : ''}`}
          onClick={() => setActiveTab('filters')}
        >
          Platform Tabs &amp; Route Pills
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'cards' ? ' active' : ''}`}
          onClick={() => setActiveTab('cards')}
        >
          Review Cards ({data.reviews.length})
        </button>
      </div>

      {activeTab === 'header' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Section Heading</label>
            <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Section Subheading</label>
            <RichTextarea
              rows={2}
              value={data.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Bottom CTA Button Label</label>
              <input
                value={data.ctaLabel}
                onChange={(e) => update({ ctaLabel: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Bottom CTA Target URL</label>
              <input value={data.ctaUrl} onChange={(e) => update({ ctaUrl: e.target.value })} />
            </div>
          </div>
          <div className="cms-form-grid">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Empty Filter State Message</label>
              <input
                value={data.emptyMessage}
                onChange={(e) => update({ emptyMessage: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Reset Filters Button Label</label>
              <input
                value={data.resetButtonLabel}
                onChange={(e) => update({ resetButtonLabel: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'filters' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Route Filter Bar Label</label>
            <input
              value={data.routeFilterLabel}
              onChange={(e) => update({ routeFilterLabel: e.target.value })}
            />
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: 8, color: '#0c2b4e' }}>
            Platform Tabs
          </div>
          <div className="about-studio-repeat-grid" style={{ marginBottom: 16 }}>
            {data.platformTabs.map((tab, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Tab Label</label>
                    <input
                      value={tab.label}
                      onChange={(e) =>
                        update({
                          platformTabs: data.platformTabs.map((x, i) =>
                            i === idx ? { ...x, label: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Rating Text (optional)</label>
                    <input
                      value={tab.ratingText}
                      placeholder="5.0"
                      onChange={(e) =>
                        update({
                          platformTabs: data.platformTabs.map((x, i) =>
                            i === idx ? { ...x, ratingText: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ fontWeight: 700, fontSize: '0.8rem', marginBottom: 8, color: '#0c2b4e' }}>
            Route Filter Pills
          </div>
          <div className="about-studio-repeat-grid">
            {data.routePills.map((pill, idx) => (
              <div key={idx} className="nht-repeat-item">
                <div className="nht-repeat-item-head">
                  <span>Pill #{idx + 1}</span>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.routePills.length <= 1}
                    onClick={() =>
                      update({ routePills: data.routePills.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="cms-form-grid">
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Filter Key</label>
                    <input
                      value={pill.key}
                      onChange={(e) =>
                        update({
                          routePills: data.routePills.map((x, i) =>
                            i === idx ? { ...x, key: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Pill Label</label>
                    <input
                      value={pill.label}
                      onChange={(e) =>
                        update({
                          routePills: data.routePills.map((x, i) =>
                            i === idx ? { ...x, label: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: 10 }}
            onClick={() =>
              update({
                routePills: [...data.routePills, { key: 'mustang', label: 'Upper Mustang' }],
              })
            }
          >
            <Plus size={14} /> Add Route Filter Pill
          </button>
        </div>
      )}

      {activeTab === 'cards' && (
        <div className="about-studio-panel">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {data.reviews.map((r, idx) => (
              <button
                key={idx}
                type="button"
                className={`whyus-route-pill${selectedReviewIdx === idx ? ' is-active' : ''}`}
                onClick={() => setSelectedReviewIdx(idx)}
              >
                {idx + 1}. {r.authorName || 'Review'}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const next = [
                  ...data.reviews,
                  {
                    platform: 'tripadvisor' as WhyUsReviewPlatform,
                    platformBadge: 'TripAdvisor Verified',
                    trekKey: 'everest',
                    rating: 5,
                    title: '"Unforgettable Himalayan Experience"',
                    text: '',
                    initials: 'NT',
                    authorName: 'New Traveler',
                    authorMeta: 'Country • Everest Base Camp Trek',
                  },
                ];
                update({ reviews: next });
                setSelectedReviewIdx(next.length - 1);
              }}
            >
              <Plus size={13} /> Add Review
            </button>
          </div>

          {activeReview && (
            <div className="nht-repeat-item is-selected-card">
              <div className="nht-repeat-item-head">
                <span>
                  Editing Review #{selectedReviewIdx + 1}: {activeReview.authorName}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={selectedReviewIdx === 0}
                    onClick={() => moveReview(selectedReviewIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={selectedReviewIdx === data.reviews.length - 1}
                    onClick={() => moveReview(selectedReviewIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.reviews.length <= 1}
                    onClick={() => {
                      const next = data.reviews.filter((_, i) => i !== selectedReviewIdx);
                      update({ reviews: next });
                      setSelectedReviewIdx(Math.max(0, selectedReviewIdx - 1));
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Platform</label>
                  <select
                    value={activeReview.platform}
                    onChange={(e) => {
                      const p = e.target.value as WhyUsReviewPlatform;
                      const badge =
                        p === 'google'
                          ? 'Google Review'
                          : p === 'trustpilot'
                            ? 'Trustpilot Verified'
                            : 'TripAdvisor Verified';
                      update({
                        reviews: data.reviews.map((r, i) =>
                          i === selectedReviewIdx ? { ...r, platform: p, platformBadge: badge } : r
                        ),
                      });
                    }}
                  >
                    <option value="tripadvisor">TripAdvisor</option>
                    <option value="google">Google Reviews</option>
                    <option value="trustpilot">Trustpilot</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Route Filter Key</label>
                  <select
                    value={activeReview.trekKey}
                    onChange={(e) =>
                      update({
                        reviews: data.reviews.map((r, i) =>
                          i === selectedReviewIdx ? { ...r, trekKey: e.target.value } : r
                        ),
                      })
                    }
                  >
                    {data.routePills
                      .filter((p) => p.key !== 'all')
                      .map((p) => (
                        <option key={p.key} value={p.key}>
                          {p.label} ({p.key})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Review Headline</label>
                  <input
                    value={activeReview.title}
                    onChange={(e) =>
                      update({
                        reviews: data.reviews.map((r, i) =>
                          i === selectedReviewIdx ? { ...r, title: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Badge Label &amp; Rating (1–5)</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      value={activeReview.platformBadge}
                      style={{ flex: 1 }}
                      onChange={(e) =>
                        update({
                          reviews: data.reviews.map((r, i) =>
                            i === selectedReviewIdx ? { ...r, platformBadge: e.target.value } : r
                          ),
                        })
                      }
                    />
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={activeReview.rating}
                      style={{ width: 64 }}
                      onChange={(e) =>
                        update({
                          reviews: data.reviews.map((r, i) =>
                            i === selectedReviewIdx
                              ? { ...r, rating: Math.min(5, Math.max(1, Number(e.target.value) || 5)) }
                              : r
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="form-field">
                <label>Review Quote Body</label>
                <RichTextarea
                  rows={3}
                  value={activeReview.text}
                  onChange={(e) =>
                    update({
                      reviews: data.reviews.map((r, i) =>
                        i === selectedReviewIdx ? { ...r, text: e.target.value } : r
                      ),
                    })
                  }
                />
              </div>

              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Author Name &amp; Avatar Initials</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      value={activeReview.authorName}
                      style={{ flex: 1 }}
                      onChange={(e) =>
                        update({
                          reviews: data.reviews.map((r, i) =>
                            i === selectedReviewIdx ? { ...r, authorName: e.target.value } : r
                          ),
                        })
                      }
                    />
                    <input
                      value={activeReview.initials}
                      maxLength={3}
                      style={{ width: 64 }}
                      onChange={(e) =>
                        update({
                          reviews: data.reviews.map((r, i) =>
                            i === selectedReviewIdx ? { ...r, initials: e.target.value } : r
                          ),
                        })
                      }
                    />
                  </div>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Country &amp; Trek Subtitle</label>
                  <input
                    value={activeReview.authorMeta}
                    placeholder="Australia • Everest Base Camp Trek"
                    onChange={(e) =>
                      update({
                        reviews: data.reviews.map((r, i) =>
                          i === selectedReviewIdx ? { ...r, authorMeta: e.target.value } : r
                        ),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
