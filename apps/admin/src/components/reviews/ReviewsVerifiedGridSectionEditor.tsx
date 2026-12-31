import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  ImagePlus,
  Info,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import {
  AVATAR_GRADIENT_PRESETS,
  DEFAULT_REVIEWS_VERIFIED_GRID_DATA,
  deriveReviewerInitials,
  normalizeReviewsVerifiedGridData,
  resolveReviewsPreviewUrl,
  ReviewPlatformKey,
  ReviewRegionKey,
  ReviewsVerifiedGridData,
  serializeReviewsVerifiedGridContent,
  VerifiedReviewCardItem,
} from '../../lib/reviewsPagePresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import {
  GoldStarRow,
  PLATFORM_OPTIONS,
  PlatformBrandIcon,
  REGION_FILTER_OPTIONS,
  ReviewsSectionEditorBaseProps,
} from './ReviewsSectionHelpers';
import { RichTextarea } from '../ui/RichTextEditor';

type GridTab = 'reviews' | 'controls';
type PhotoPickerMode = { type: 'guideAvatar' } | { type: 'trailPhoto'; photoIdx: number } | null;

export function ReviewsVerifiedGridSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ReviewsSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<GridTab>('reviews');
  const [previewRegion, setPreviewRegion] = useState<'all' | ReviewRegionKey>('all');
  const [previewSearch, setPreviewSearch] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [pickerMode, setPickerMode] = useState<PhotoPickerMode>(null);

  const data = useMemo(
    () => normalizeReviewsVerifiedGridData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  const safeIdx = Math.min(selectedIdx, Math.max(0, data.reviews.length - 1));
  const activeReview = data.reviews[safeIdx] || null;

  const filteredWithIndex = useMemo(() => {
    const q = previewSearch.trim().toLowerCase();
    return data.reviews
      .map((review, index) => ({ review, index }))
      .filter(({ review }) => {
        const matchRegion = previewRegion === 'all' || review.region === previewRegion;
        const matchQuery =
          !q ||
          `${review.reviewerName} ${review.tripDateMeta} ${review.trekLabel} ${review.guideLabel} ${review.headline} ${review.reviewText}`
            .toLowerCase()
            .includes(q);
        return matchRegion && matchQuery;
      });
  }, [data.reviews, previewRegion, previewSearch]);

  function getTabCount(tabKey: 'all' | ReviewRegionKey): number {
    if (tabKey === 'all') return data.reviews.length;
    return data.reviews.filter((r) => r.region === tabKey).length;
  }

  function commit(next: ReviewsVerifiedGridData) {
    onChange({
      heading: next.heading,
      subheading: next.subheading || null,
      contentJson: serializeReviewsVerifiedGridContent(contentJson, next),
    });
  }

  function update(patch: Partial<ReviewsVerifiedGridData>) {
    commit({ ...data, ...patch });
  }

  function updateReview(idx: number, patch: Partial<VerifiedReviewCardItem>) {
    update({
      reviews: data.reviews.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    });
  }

  function moveReview(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.reviews.length) return;
    const copy = [...data.reviews];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ reviews: copy });
    setSelectedIdx(target);
  }

  function duplicateReview(idx: number) {
    const orig = data.reviews[idx];
    if (!orig) return;
    const clone: VerifiedReviewCardItem = {
      ...orig,
      reviewerName: `${orig.reviewerName} (Copy)`,
      photos: orig.photos.map((p) => ({ ...p })),
    };
    const next = [...data.reviews.slice(0, idx + 1), clone, ...data.reviews.slice(idx + 1)];
    update({ reviews: next });
    setSelectedIdx(idx + 1);
  }

  function addReview() {
    const next: VerifiedReviewCardItem = {
      region: previewRegion === 'all' ? 'everest' : previewRegion,
      verifiedLabel: 'Verified Trekker',
      sourcePlatform: 'google',
      sourceLabel: 'Google Reviews',
      rating: 5,
      reviewerName: 'New Trekker',
      reviewerInitials: 'NT',
      avatarGradient: AVATAR_GRADIENT_PRESETS[data.reviews.length % AVATAR_GRADIENT_PRESETS.length].value,
      tripDateMeta: 'Everest Base Camp • Apr 2026',
      trekLabel: 'Everest Base Camp (14 Days) ↗',
      trekUrl: 'treks/everest-base-camp-trek',
      guideLabel: 'Lead Guide: Lal Gurung ↗',
      guideUrl: 'team/lal-gurung',
      guideAvatarUrl: 'images/team/lal-gurung.avif',
      headline: 'Unforgettable Himalayan trek with local experts',
      reviewText:
        'Add the verified trekker quote highlighting guide care, pacing, teahouses, and logistics.',
      photos: [],
      routeFooterNote: '14-Day Khumbu Route',
      helpfulCount: 10,
    };
    update({ reviews: [...data.reviews, next] });
    setSelectedIdx(data.reviews.length);
    setActiveTab('reviews');
  }

  function removeReview(idx: number) {
    if (data.reviews.length <= 1) return;
    update({ reviews: data.reviews.filter((_, i) => i !== idx) });
    setSelectedIdx(Math.max(0, idx - 1));
  }

  function handleMediaPick(item: PickableMedia) {
    if (!pickerMode || !activeReview) return;
    if (pickerMode.type === 'guideAvatar') {
      updateReview(safeIdx, { guideAvatarUrl: item.secureUrl });
    } else if (pickerMode.type === 'trailPhoto') {
      const photos = [...activeReview.photos];
      photos[pickerMode.photoIdx] = {
        url: item.secureUrl,
        alt: item.altText || item.title || photos[pickerMode.photoIdx]?.alt || '',
      };
      updateReview(safeIdx, { photos });
    }
    setPickerMode(null);
  }

  return (
    <div className="home-hero-studio reviews-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 4 · Search &amp; Filterable Verified Review Cards Grid</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#verified-reviews</code> on <code>reviews.html</code> — interactive live
            search box, region filter pills with dynamic counts, verified trekker cards with platform
            badges, trek &amp; guide pills, 3-photo lightbox strips, and helpful vote counters.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_REVIEWS_VERIFIED_GRID_DATA,
                filterTabs: DEFAULT_REVIEWS_VERIFIED_GRID_DATA.filterTabs.map((t) => ({ ...t })),
                reviews: DEFAULT_REVIEWS_VERIFIED_GRID_DATA.reviews.map((r) => ({
                  ...r,
                  photos: r.photos.map((p) => ({ ...p })),
                })),
              })
            }
          >
            <RotateCcw size={13} /> Load Reviews Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Testimonials Block
            </button>
          )}
        </div>
      </div>

      {/* Live Interactive Search, Filter & Cards Preview */}
      <div className="about-studio-surface">
        <div className="about-studio-center-head">
          <h3>{data.heading}</h3>
          {data.subheading && <p className="about-studio-muted-p">{data.subheading}</p>}
        </div>

        <div className="reviews-studio-filter-box">
          <div className="reviews-studio-search-wrap">
            <Search size={15} className="reviews-studio-search-icon" />
            <input
              type="text"
              className="reviews-studio-search-input"
              value={previewSearch}
              onChange={(e) => setPreviewSearch(e.target.value)}
              placeholder={data.searchPlaceholder}
            />
          </div>
          <div className="reviews-studio-filter-pills">
            {data.filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`reviews-studio-filter-pill${previewRegion === tab.key ? ' active' : ''}`}
                onClick={() => setPreviewRegion(tab.key)}
              >
                {tab.label} ({getTabCount(tab.key)})
              </button>
            ))}
          </div>
        </div>

        {filteredWithIndex.length === 0 ? (
          <div className="reviews-studio-empty-preview">
            <p style={{ margin: '0 0 4px', fontWeight: 700, color: '#0F172A', fontSize: '0.92rem' }}>
              {data.emptyStateTitle}
            </p>
            <p style={{ margin: '0 0 12px', color: '#64748B', fontSize: '0.8rem' }}>
              {data.emptyStateMessage}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setPreviewSearch('');
                setPreviewRegion('all');
              }}
            >
              {data.emptyStateButtonLabel}
            </button>
          </div>
        ) : (
          <div className="reviews-studio-cards-grid">
            {filteredWithIndex.map(({ review, index }) => (
              <div
                key={index}
                role="button"
                tabIndex={0}
                className={`reviews-studio-review-card${safeIdx === index ? ' is-active' : ''}`}
                onClick={() => {
                  setSelectedIdx(index);
                  setActiveTab('reviews');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSelectedIdx(index);
                    setActiveTab('reviews');
                  }
                }}
              >
                <div>
                  <div className="reviews-studio-card-topbar">
                    <span className="reviews-studio-verified-pill">
                      <CheckCircle2 size={11} />
                      {review.verifiedLabel}
                    </span>
                    <span className="reviews-studio-source-tag">
                      <PlatformBrandIcon platform={review.sourcePlatform} size={14} />
                      <span>{review.sourceLabel}</span>
                      <GoldStarRow count={review.rating} size={11} />
                    </span>
                  </div>

                  <div className="reviews-studio-user-row">
                    <div
                      className="reviews-studio-avatar-circle"
                      style={{ background: review.avatarGradient }}
                    >
                      {review.reviewerInitials || deriveReviewerInitials(review.reviewerName)}
                    </div>
                    <div>
                      <strong className="reviews-studio-user-name">{review.reviewerName}</strong>
                      <span className="reviews-studio-user-meta">{review.tripDateMeta}</span>
                    </div>
                  </div>

                  <div className="reviews-studio-tags-row">
                    {review.trekLabel && (
                      <span className="reviews-studio-trek-pill">{review.trekLabel}</span>
                    )}
                    {review.guideLabel && (
                      <span className="reviews-studio-guide-pill">
                        {review.guideAvatarUrl && (
                          <img
                            src={resolveReviewsPreviewUrl(review.guideAvatarUrl)}
                            alt=""
                            className="reviews-studio-guide-mini"
                          />
                        )}
                        <span>{review.guideLabel}</span>
                      </span>
                    )}
                  </div>

                  <h4 className="reviews-studio-card-headline">
                    &ldquo;{review.headline}&rdquo;
                  </h4>
                  <p className="reviews-studio-card-quote">&ldquo;{review.reviewText}&rdquo;</p>

                  {review.photos.length > 0 && (
                    <div className="reviews-studio-thumbs">
                      {review.photos.slice(0, 3).map((photo, pIdx) => (
                        <img
                          key={pIdx}
                          src={resolveReviewsPreviewUrl(photo.url)}
                          alt={photo.alt}
                          className="reviews-studio-thumb"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="reviews-studio-card-footer">
                  <span className="reviews-studio-route-note">{review.routeFooterNote}</span>
                  <span className="reviews-studio-helpful-pill">
                    <ThumbsUp size={11} />
                    <span>Helpful {review.helpfulCount}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'reviews' ? ' active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          Verified Review Cards ({data.reviews.length})
        </button>
        <button
          type="button"
          className={`about-studio-tab${activeTab === 'controls' ? ' active' : ''}`}
          onClick={() => setActiveTab('controls')}
        >
          Search Bar, Region Pills &amp; Empty State
        </button>
      </div>

      {activeTab === 'reviews' && (
        <div className="about-studio-panel">
          <div className="reviews-studio-sync-note">
            <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              Featured cards edited here control the core <code>#reviews-grid-container</code>{' '}
              showcase on <code>/reviews</code>. Published testimonials in{' '}
              <strong>Testimonials &amp; FAQs</strong> also auto-append live via{' '}
              <code>js/cms-sync.js</code>.
            </span>
          </div>

          <div className="reviews-studio-pill-strip">
            {data.reviews.map((rev, idx) => (
              <button
                key={idx}
                type="button"
                className={`reviews-studio-item-pill${safeIdx === idx ? ' active' : ''}`}
                onClick={() => setSelectedIdx(idx)}
              >
                <span>
                  #{idx + 1} {rev.reviewerName}
                </span>
              </button>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addReview}>
              <Plus size={13} /> Add Review Card
            </button>
          </div>

          {activeReview && (
            <div className="nht-repeat-item" style={{ marginBottom: 0 }}>
              <div className="nht-repeat-item-head">
                <span>
                  Review Card #{safeIdx + 1}: {activeReview.reviewerName}
                </span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Duplicate card"
                    onClick={() => duplicateReview(safeIdx)}
                  >
                    <Copy size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === 0}
                    onClick={() => moveReview(safeIdx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={safeIdx === data.reviews.length - 1}
                    onClick={() => moveReview(safeIdx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={data.reviews.length <= 1}
                    onClick={() => removeReview(safeIdx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Reviewer Name</label>
                  <input
                    value={activeReview.reviewerName}
                    onChange={(e) =>
                      updateReview(safeIdx, {
                        reviewerName: e.target.value,
                        reviewerInitials: deriveReviewerInitials(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Avatar Initials</label>
                  <input
                    maxLength={3}
                    value={activeReview.reviewerInitials}
                    onChange={(e) =>
                      updateReview(safeIdx, { reviewerInitials: e.target.value.toUpperCase() })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Region Filter Tab</label>
                  <select
                    value={activeReview.region}
                    onChange={(e) =>
                      updateReview(safeIdx, { region: e.target.value as ReviewRegionKey })
                    }
                  >
                    {REGION_FILTER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Verified Shield Label</label>
                  <input
                    value={activeReview.verifiedLabel}
                    onChange={(e) => updateReview(safeIdx, { verifiedLabel: e.target.value })}
                    placeholder="Verified Trekker"
                  />
                </div>
                <div className="form-field">
                  <label>Source Platform Icon</label>
                  <select
                    value={activeReview.sourcePlatform}
                    onChange={(e) => {
                      const nextPlat = e.target.value as ReviewPlatformKey;
                      const label =
                        PLATFORM_OPTIONS.find((p) => p.value === nextPlat)?.label ||
                        activeReview.sourceLabel;
                      updateReview(safeIdx, { sourcePlatform: nextPlat, sourceLabel: label });
                    }}
                  >
                    {PLATFORM_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Star Rating (1–5)</label>
                  <select
                    value={activeReview.rating}
                    onChange={(e) => updateReview(safeIdx, { rating: Number(e.target.value) })}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Trip &amp; Date Line</label>
                  <input
                    value={activeReview.tripDateMeta}
                    onChange={(e) => updateReview(safeIdx, { tripDateMeta: e.target.value })}
                    placeholder="EBC & Gokyo Lakes • Sep 2024"
                  />
                </div>
                <div className="form-field">
                  <label>Avatar Badge Gradient</label>
                  <div className="reviews-studio-swatch-row">
                    {AVATAR_GRADIENT_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        title={preset.label}
                        className={`reviews-studio-swatch${activeReview.avatarGradient === preset.value ? ' active' : ''}`}
                        style={{ background: preset.value }}
                        onClick={() => updateReview(safeIdx, { avatarGradient: preset.value })}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field">
                  <label>Trek Pill Label</label>
                  <input
                    value={activeReview.trekLabel}
                    onChange={(e) => updateReview(safeIdx, { trekLabel: e.target.value })}
                    placeholder="EBC & Gokyo Lakes Trek ↗"
                  />
                </div>
                <div className="form-field">
                  <label>Trek Pill URL</label>
                  <input
                    value={activeReview.trekUrl}
                    onChange={(e) => updateReview(safeIdx, { trekUrl: e.target.value })}
                    placeholder="treks/everest-base-camp-via-gokyo-lake-trek"
                  />
                </div>
                <div className="form-field">
                  <label>Lead Guide Pill Label</label>
                  <input
                    value={activeReview.guideLabel}
                    onChange={(e) => updateReview(safeIdx, { guideLabel: e.target.value })}
                    placeholder="Lead Guide: Surya Bahadur Kumal ↗"
                  />
                </div>
                <div className="form-field">
                  <label>Lead Guide Profile URL</label>
                  <input
                    value={activeReview.guideUrl}
                    onChange={(e) => updateReview(safeIdx, { guideUrl: e.target.value })}
                    placeholder="team/surya-bahadur-kumal"
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Guide Mini Avatar</label>
                <div className="nht-img-field-row">
                  {activeReview.guideAvatarUrl && (
                    <img
                      src={resolveReviewsPreviewUrl(activeReview.guideAvatarUrl)}
                      alt=""
                      className="nht-img-preview"
                      style={{ borderRadius: '50%', width: 34, height: 34 }}
                    />
                  )}
                  <input
                    value={activeReview.guideAvatarUrl}
                    onChange={(e) => updateReview(safeIdx, { guideAvatarUrl: e.target.value })}
                    placeholder="images/team/lal-gurung.avif"
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setPickerMode({ type: 'guideAvatar' })}
                  >
                    <ImagePlus size={14} /> Media Library
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label>Review Headline</label>
                <input
                  value={activeReview.headline}
                  onChange={(e) => updateReview(safeIdx, { headline: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label>Full Trekker Review</label>
                <RichTextarea
                  rows={3}
                  value={activeReview.reviewText}
                  onChange={(e) => updateReview(safeIdx, { reviewText: e.target.value })}
                />
              </div>

              {/* 3-Photo Trail Strip */}
              <div className="form-field">
                <label>Trail Photo Thumbnails (up to 3 — opens Photo Lightbox on click)</label>
                {activeReview.photos.map((photo, pIdx) => (
                  <div
                    key={pIdx}
                    className="nht-img-field-row"
                    style={{ marginBottom: 8, flexWrap: 'wrap' }}
                  >
                    {photo.url && (
                      <img
                        src={resolveReviewsPreviewUrl(photo.url)}
                        alt=""
                        className="nht-img-preview"
                      />
                    )}
                    <input
                      value={photo.url}
                      onChange={(e) => {
                        const nextPhotos = activeReview.photos.map((p, i) =>
                          i === pIdx ? { ...p, url: e.target.value } : p
                        );
                        updateReview(safeIdx, { photos: nextPhotos });
                      }}
                      placeholder="images/treks/..."
                    />
                    <input
                      value={photo.alt}
                      onChange={(e) => {
                        const nextPhotos = activeReview.photos.map((p, i) =>
                          i === pIdx ? { ...p, alt: e.target.value } : p
                        );
                        updateReview(safeIdx, { photos: nextPhotos });
                      }}
                      placeholder="Lightbox caption / alt text"
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setPickerMode({ type: 'trailPhoto', photoIdx: pIdx })}
                    >
                      <ImagePlus size={13} />
                    </button>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() =>
                        updateReview(safeIdx, {
                          photos: activeReview.photos.filter((_, i) => i !== pIdx),
                        })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                {activeReview.photos.length < 3 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      updateReview(safeIdx, {
                        photos: [...activeReview.photos, { url: '', alt: '' }],
                      })
                    }
                  >
                    <Plus size={13} /> Add Trail Photo
                  </button>
                )}
              </div>

              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Footer Route Note</label>
                  <input
                    value={activeReview.routeFooterNote}
                    onChange={(e) => updateReview(safeIdx, { routeFooterNote: e.target.value })}
                    placeholder="14-Day Khumbu Route"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Initial Helpful Votes</label>
                  <input
                    type="number"
                    min={0}
                    value={activeReview.helpfulCount}
                    onChange={(e) =>
                      updateReview(safeIdx, {
                        helpfulCount: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'controls' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Section Heading</label>
              <input
                value={data.heading}
                onChange={(e) => update({ heading: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Optional Subheading</label>
              <input
                value={data.subheading}
                onChange={(e) => update({ subheading: e.target.value })}
                placeholder="Leave blank to match live reviews.html"
              />
            </div>
          </div>

          <div className="form-field">
            <label>Live Search Input Placeholder</label>
            <input
              value={data.searchPlaceholder}
              onChange={(e) => update({ searchPlaceholder: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label>Region Filter Tab Labels (counts auto-compute from cards)</label>
            <div className="cms-form-grid">
              {data.filterTabs.map((tab, idx) => (
                <div key={tab.key} className="form-field" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.74rem' }}>
                    Filter Key: <code>{tab.key}</code> ({getTabCount(tab.key)})
                  </label>
                  <input
                    value={tab.label}
                    onChange={(e) =>
                      update({
                        filterTabs: data.filterTabs.map((t, i) =>
                          i === idx ? { ...t, label: e.target.value } : t
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Empty State Heading</label>
              <input
                value={data.emptyStateTitle}
                onChange={(e) => update({ emptyStateTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Reset Filter Button Label</label>
              <input
                value={data.emptyStateButtonLabel}
                onChange={(e) => update({ emptyStateButtonLabel: e.target.value })}
              />
            </div>
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label>Empty State Helper Text</label>
            <input
              value={data.emptyStateMessage}
              onChange={(e) => update({ emptyStateMessage: e.target.value })}
            />
          </div>
        </div>
      )}

      {pickerMode && (
        <MediaPickerModal
          title={
            pickerMode.type === 'guideAvatar'
              ? 'Choose Lead Guide Mini Avatar'
              : 'Choose Trail Review Photo'
          }
          onSelect={handleMediaPick}
          onClose={() => setPickerMode(null)}
        />
      )}
    </div>
  );
}
