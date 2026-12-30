import { useMemo, useState } from 'react';
import {
  ImagePlus,
  MessageSquare,
  PenLine,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_REVIEWS_HERO_DATA,
  normalizeReviewsHeroData,
  resolveReviewsPreviewUrl,
  ReviewsHeroData,
  serializeReviewsHeroContent,
} from '../../lib/reviewsPagePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  GoldStarRow,
  PlatformBrandIcon,
  ReviewsSectionEditorBaseProps,
} from './ReviewsSectionHelpers';
import { RichTextarea } from '../ui/RichTextEditor';

type HeroTab = 'copy' | 'scorecard' | 'bars' | 'actions';

export function ReviewsHeroSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ReviewsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<HeroTab>('copy');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const data = useMemo(
    () => normalizeReviewsHeroData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: ReviewsHeroData) {
    onChange({
      heading: next.title,
      subheading: next.description,
      contentJson: serializeReviewsHeroContent(contentJson, next),
    });
  }

  function update(patch: Partial<ReviewsHeroData>) {
    commit({ ...data, ...patch });
  }

  function handleMediaPick(item: PickableMedia) {
    update({ backgroundImageUrl: item.secureUrl });
    setShowMediaPicker(false);
  }

  const bgUrl = resolveReviewsPreviewUrl(data.backgroundImageUrl);

  return (
    <div className="home-hero-studio reviews-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 1 · Hero &amp; Overall Rating Scorecard</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>.reviews-hero-section</code> &amp; <code>.review-scorecard-grid</code> on{' '}
            <code>reviews.html</code> — full-viewport dark Himalayan hero, frosted glass 5.0 aggregate
            scorecard, horizontal rating distribution bars, and Browse / Write a Review triggers. Click
            any preview zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REVIEWS_HERO_DATA,
                ratingBars: DEFAULT_REVIEWS_HERO_DATA.ratingBars.map((b) => ({ ...b })),
              })
            }
          >
            <RotateCcw size={13} /> Load Reviews Defaults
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
        className="reviews-studio-hero-canvas"
        style={{
          backgroundImage: bgUrl
            ? `linear-gradient(135deg, rgba(7, 29, 54, 0.94) 0%, rgba(15, 23, 42, 0.97) 100%), url("${bgUrl}")`
            : 'linear-gradient(135deg, #071D36 0%, #0F172A 100%)',
        }}
      >
        <div className="reviews-studio-hero-top">
          <div
            role="button"
            tabIndex={0}
            className={`reviews-studio-zone reviews-studio-zone--dark${activeTab === 'copy' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('copy')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('copy')}
          >
            <h3 className="reviews-studio-hero-title">{data.title}</h3>
            <p className="reviews-studio-hero-desc">{data.description}</p>
          </div>
        </div>

        {/* Split Glassmorphic Scorecard */}
        <div className="reviews-studio-scorecard">
          <div
            role="button"
            tabIndex={0}
            className={`reviews-studio-scorecard-stat reviews-studio-zone${activeTab === 'scorecard' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('scorecard')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('scorecard')}
          >
            <div className="reviews-studio-big-score">{data.overallScore}</div>
            <div>
              <GoldStarRow count={data.starCount} size={15} />
              <div className="reviews-studio-verified-row">
                <ShieldCheck size={16} color="#34D399" />
                <span>{data.verifiedCountLabel}</span>
              </div>
              <div className="reviews-studio-platforms-sub">
                {data.showPlatformIcons && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <PlatformBrandIcon platform="tripadvisor" size={14} />
                    <PlatformBrandIcon platform="google" size={13} />
                    <PlatformBrandIcon platform="trustpilot" size={13} />
                    <PlatformBrandIcon platform="facebook" size={13} />
                  </span>
                )}
                <span>{data.platformsSummary}</span>
              </div>
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            className={`reviews-studio-bars reviews-studio-zone${activeTab === 'bars' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('bars')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('bars')}
          >
            {data.ratingBars.map((bar, idx) => (
              <div key={idx} className="reviews-studio-bar-row">
                <span className="reviews-studio-bar-lbl">
                  {bar.stars} <Star size={11} fill="#F59E0B" color="#F59E0B" />
                </span>
                <div className="reviews-studio-bar-track">
                  <div
                    className="reviews-studio-bar-fill"
                    style={{ width: `${Math.min(100, Math.max(0, bar.percent))}%` }}
                  />
                </div>
                <span className="reviews-studio-bar-pct">{bar.percent}%</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div
            role="button"
            tabIndex={0}
            className={`reviews-studio-hero-actions reviews-studio-zone reviews-studio-zone--dark${activeTab === 'actions' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('actions')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('actions')}
          >
            <span className="reviews-studio-btn-primary">
              <MessageSquare size={15} />
              <span>{data.primaryCtaLabel}</span>
            </span>
            {data.secondaryCtaLabel && (
              <span className="reviews-studio-btn-glass">
                <PenLine size={15} />
                <span>{data.secondaryCtaLabel}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {(
          [
            ['copy', 'Headline & Intro'],
            ['scorecard', 'Overall Scorecard'],
            ['bars', 'Star Distribution Bars'],
            ['actions', 'Hero Buttons & Backdrop'],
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
              placeholder="Real Stories from Real Trekkers"
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Hero Subtitle Paragraph</label>
            <RichTextarea
              rows={3}
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </div>
        </div>
      )}

      {activeTab === 'scorecard' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Overall Rating Number</label>
              <input
                value={data.overallScore}
                onChange={(e) => update({ overallScore: e.target.value })}
                placeholder="5.0"
              />
            </div>
            <div className="form-field">
              <label>Gold Star Count (1–5)</label>
              <select
                value={data.starCount}
                onChange={(e) => update({ starCount: Number(e.target.value) })}
              >
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
              </select>
            </div>
            <div className="form-field">
              <label>Verified Review Count Label</label>
              <input
                value={data.verifiedCountLabel}
                onChange={(e) => update({ verifiedCountLabel: e.target.value })}
                placeholder="1,200+ Verified Reviews"
              />
            </div>
            <div className="form-field">
              <label>Platform Summary Line</label>
              <input
                value={data.platformsSummary}
                onChange={(e) => update({ platformsSummary: e.target.value })}
                placeholder="5.0 / 5.0 Across TripAdvisor, Google, Trustpilot & Facebook"
              />
            </div>
          </div>
          <label className="about-studio-check">
            <input
              type="checkbox"
              checked={data.showPlatformIcons}
              onChange={(e) => update({ showPlatformIcons: e.target.checked })}
            />
            <span>Display mini TripAdvisor, Google, Trustpilot &amp; Facebook icons beside summary</span>
          </label>
        </div>
      )}

      {activeTab === 'bars' && (
        <div className="about-studio-panel">
          {data.ratingBars.map((bar, idx) => (
            <div key={idx} className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>Distribution Row #{idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  disabled={data.ratingBars.length <= 1}
                  onClick={() =>
                    update({ ratingBars: data.ratingBars.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Star Tier</label>
                  <select
                    value={bar.stars}
                    onChange={(e) =>
                      update({
                        ratingBars: data.ratingBars.map((b, i) =>
                          i === idx ? { ...b, stars: Number(e.target.value) } : b
                        ),
                      })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((s) => (
                      <option key={s} value={s}>
                        {s} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Percentage ({bar.percent}%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={bar.percent}
                    onChange={(e) =>
                      update({
                        ratingBars: data.ratingBars.map((b, i) =>
                          i === idx
                            ? {
                                ...b,
                                percent: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                              }
                            : b
                        ),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          ))}
          {data.ratingBars.length < 5 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                update({
                  ratingBars: [
                    ...data.ratingBars,
                    { stars: Math.max(1, 5 - data.ratingBars.length), percent: 0 },
                  ],
                })
              }
            >
              <Plus size={14} /> Add Star Distribution Row
            </button>
          )}
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Primary Emerald CTA Label</label>
              <input
                value={data.primaryCtaLabel}
                onChange={(e) => update({ primaryCtaLabel: e.target.value })}
                placeholder="Browse Trekker Reviews"
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Anchor / URL</label>
              <input
                value={data.primaryCtaUrl}
                onChange={(e) => update({ primaryCtaUrl: e.target.value })}
                placeholder="#verified-reviews"
              />
            </div>
            <div className="form-field">
              <label>Secondary Glass CTA Label</label>
              <input
                value={data.secondaryCtaLabel}
                onChange={(e) => update({ secondaryCtaLabel: e.target.value })}
                placeholder="Write a Review"
              />
            </div>
            <div className="form-field">
              <label>Fallback URL (if modal disabled)</label>
              <input
                value={data.secondaryCtaUrl}
                onChange={(e) => update({ secondaryCtaUrl: e.target.value })}
                placeholder="#leave-review-modal"
              />
            </div>
          </div>
          <label className="about-studio-check" style={{ marginBottom: 14 }}>
            <input
              type="checkbox"
              checked={data.secondaryCtaOpensModal}
              onChange={(e) => update({ secondaryCtaOpensModal: e.target.checked })}
            />
            <span>
              Secondary button triggers the interactive Write a Review Modal (
              <code>.open-review-modal-btn</code>)
            </span>
          </label>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Mountain Hero Background Image</label>
            <div className="nht-img-field-row">
              {bgUrl && <img src={bgUrl} alt="" className="nht-img-preview" />}
              <input
                value={data.backgroundImageUrl}
                onChange={(e) => update({ backgroundImageUrl: e.target.value })}
                placeholder="images/himalayan-bg.jpg"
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
        </div>
      )}

      {showMediaPicker && (
        <MediaPickerModal
          title="Choose Reviews Hero Background"
          onSelect={handleMediaPick}
          onClose={() => setShowMediaPicker(false)}
        />
      )}
    </div>
  );
}
