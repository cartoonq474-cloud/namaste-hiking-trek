import { useMemo, useState } from 'react';
import {
  Check,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Play,
  Plus,
  Search,
  Star,
  ThumbsUp,
  Video,
  X,
} from 'lucide-react';
import type { DestinationOption, MediaOption } from './TrekPackageStudio';

export interface VideoReviewCardItem {
  trekker: string;
  trekLabel: string;
  rating: string;
  dateLabel: string;
  thumbnailSrc: string;
  videoUrl: string;
}

export interface CustomerReviewCardItem {
  authorName: string;
  country: string;
  dateLabel: string;
  title: string;
  content: string;
  guideName: string;
  helpfulVotes: number;
}

export interface PlatformCountsMap {
  google: string;
  tripadvisor: string;
  trustpilot: string;
  sourceforge: string;
}

export interface RelatedTrekCardItem {
  slug: string;
  title: string;
  badge: string;
  durationDays?: number;
  priceText: string;
  ratingText: string;
  imageSrc: string;
}

export interface AvailablePackageOption {
  id: string;
  title: string;
  slug: string;
  durationDays: number;
  priceAmount: string;
  currency: string;
  region?: { id: string; name: string; slug: string } | null;
}

interface ReviewsDestinationsEditorProps {
  trekTitle: string;
  currentSlug: string;
  regionName: string;
  reviewsHeading: string;
  onReviewsHeadingChange: (val: string) => void;
  reviewsSubheading: string;
  onReviewsSubheadingChange: (val: string) => void;
  reviewsStats: string;
  onReviewsStatsChange: (val: string) => void;
  averageScore: string;
  onAverageScoreChange: (val: string) => void;
  platformCounts: PlatformCountsMap;
  onPlatformCountsChange: (next: PlatformCountsMap) => void;
  videoReviews: VideoReviewCardItem[];
  onVideoReviewsChange: (next: VideoReviewCardItem[]) => void;
  customerReviews: CustomerReviewCardItem[];
  onCustomerReviewsChange: (next: CustomerReviewCardItem[]) => void;
  regionReturnTitle: string;
  onRegionReturnTitleChange: (val: string) => void;
  regionReturnSubtitle: string;
  onRegionReturnSubtitleChange: (val: string) => void;
  ymlEyebrow: string;
  onYmlEyebrowChange: (val: string) => void;
  ymlHeading: string;
  onYmlHeadingChange: (val: string) => void;
  ymlSubtitle: string;
  onYmlSubtitleChange: (val: string) => void;
  relatedTreks: RelatedTrekCardItem[];
  onRelatedTreksChange: (next: RelatedTrekCardItem[]) => void;
  destinations: DestinationOption[];
  destinationIds: string[];
  onDestinationIdsChange: (next: string[]) => void;
  availablePackages: AvailablePackageOption[];
  mediaItems: MediaOption[];
  resolvePreviewSrc: (src: string) => string;
}

const STANDARD_VIDEO_REVIEWS: VideoReviewCardItem[] = [
  {
    trekker: 'David',
    trekLabel: 'Annapurna Circuit Group',
    rating: '4.8',
    dateLabel: '9 May',
    thumbnailSrc: '../../images/video-thumb-david.png',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
  {
    trekker: 'Emma',
    trekLabel: 'Langtang Valley Explorer',
    rating: '5.0',
    dateLabel: '28 February',
    thumbnailSrc: '../../images/video-thumb-emma.png',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
  {
    trekker: 'Chad',
    trekLabel: 'Manaslu Restricted Circuit',
    rating: '4.9',
    dateLabel: '11 January',
    thumbnailSrc: '../../images/video-thumb-chad.png',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
  {
    trekker: 'Angelina',
    trekLabel: 'Langtang Valley Trek',
    rating: '4.9',
    dateLabel: '14 March',
    thumbnailSrc: '../../images/video-thumb-angelina.png',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
];

function buildStandardCustomerReviews(trekName: string): CustomerReviewCardItem[] {
  const label = trekName.trim() || 'Langtang Valley Trek';
  return [
    {
      authorName: 'Madeline Thomson',
      country: 'AUSTRALIA',
      dateLabel: '16th June 2026',
      title: `an unforgettable ${label} experience`,
      content: `Our ${label} with Namaste Hiking Trek went beyond every expectation we had. What first pulled us towards them was their strict safety protocol and personal care. Our guide and the team made sure we were comfortable, safe, and well-acclimatized every single day!`,
      guideName: 'Sagar Gurung',
      helpfulVotes: 15,
    },
    {
      authorName: 'Brenna Shaw',
      country: 'UNITED STATES',
      dateLabel: '9th June 2026',
      title: '5+++ stars for Namaste Hiking Trek',
      content:
        'Absolute 5-star experience from start to finish! Our guide Sagar checked oxygen levels daily, monitored our pacing, and adjusted our day-by-day walks based on how we were acclimatizing. The tea lodge arrangements were high quality, clean, and warm.',
      guideName: 'Sagar Gurung',
      helpfulVotes: 22,
    },
  ];
}

const LANGTANG_RELATED_PRESET: RelatedTrekCardItem[] = [
  {
    slug: 'gosaikunda-lake-trek',
    title: 'Gosaikunda Lake Trek (7 Days)',
    badge: 'Langtang Region',
    durationDays: 7,
    priceText: 'USD 695',
    ratingText: '5 · 18 reviews',
    imageSrc: '../../images/treks/gosaikunda-lake/gosaikunda-lake-trek-mountain-panorama-prayer-flags-09.jpg',
  },
  {
    slug: 'langtang-gosaikunda-trek',
    title: 'Langtang & Gosaikunda Trek (16 Days)',
    badge: 'Langtang Region',
    durationDays: 16,
    priceText: 'USD 1,380',
    ratingText: '5 · 24 reviews',
    imageSrc: '../../images/treks/langtang-valley/langtang-trek-snowy-mountain-landscape-05.jpg',
  },
  {
    slug: 'tamang-heritage-trail-trek',
    title: 'Tamang Heritage Trail (9 Days)',
    badge: '9 Days',
    durationDays: 9,
    priceText: 'USD 790',
    ratingText: '5 · 12 reviews',
    imageSrc: '../../images/treks/langtang-valley/langtang-trek-trekking-community-group-photo-07.jpg',
  },
];

const PLATFORM_TABS: Array<{ key: keyof PlatformCountsMap; label: string; badgeColor: string }> = [
  { key: 'google', label: 'Google Reviews', badgeColor: '#4285F4' },
  { key: 'tripadvisor', label: 'TripAdvisor', badgeColor: '#00AA6C' },
  { key: 'trustpilot', label: 'Trustpilot', badgeColor: '#00B67A' },
  { key: 'sourceforge', label: 'SourceForge', badgeColor: '#EE5A24' },
];

export function ReviewsDestinationsEditor({
  trekTitle,
  currentSlug,
  regionName,
  reviewsHeading,
  onReviewsHeadingChange,
  reviewsSubheading,
  onReviewsSubheadingChange,
  reviewsStats,
  onReviewsStatsChange,
  averageScore,
  onAverageScoreChange,
  platformCounts,
  onPlatformCountsChange,
  videoReviews,
  onVideoReviewsChange,
  customerReviews,
  onCustomerReviewsChange,
  regionReturnTitle,
  onRegionReturnTitleChange,
  regionReturnSubtitle,
  onRegionReturnSubtitleChange,
  ymlEyebrow,
  onYmlEyebrowChange,
  ymlHeading,
  onYmlHeadingChange,
  ymlSubtitle,
  onYmlSubtitleChange,
  relatedTreks,
  onRelatedTreksChange,
  destinations,
  destinationIds,
  onDestinationIdsChange,
  availablePackages,
  mediaItems,
  resolvePreviewSrc,
}: ReviewsDestinationsEditorProps) {
  const [activeReviewTab, setActiveReviewTab] = useState<'video' | 'customer' | 'platform'>('platform');
  const [activePlatform, setActivePlatform] = useState<keyof PlatformCountsMap>('google');
  const [editingVideoIdx, setEditingVideoIdx] = useState<number | null>(null);
  const [editingCustIdx, setEditingCustIdx] = useState<number | null>(null);
  const [destSearch, setDestSearch] = useState('');
  const [ymlMediaPickerIdx, setYmlMediaPickerIdx] = useState<number | null>(null);
  const [videoMediaPickerIdx, setVideoMediaPickerIdx] = useState<number | null>(null);

  const cleanRegion = regionName.trim() || 'Langtang Region';
  const cleanTitle = trekTitle.trim() || 'Langtang Valley Trek';

  const filteredDestinations = useMemo(() => {
    const q = destSearch.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter(
      (d) => d.name.toLowerCase().includes(q) || d.slug.toLowerCase().includes(q)
    );
  }, [destinations, destSearch]);

  const selectablePackages = useMemo(
    () =>
      availablePackages.filter(
        (pkg) => pkg.slug.toLowerCase() !== currentSlug.trim().toLowerCase()
      ),
    [availablePackages, currentSlug]
  );

  function addPackageToRelated(pkgId: string) {
    if (!pkgId) return;
    const pkg = availablePackages.find((p) => p.id === pkgId);
    if (!pkg) return;
    if (relatedTreks.some((r) => r.slug === pkg.slug)) return;
    const priceFormatted = Number.isFinite(Number(pkg.priceAmount))
      ? `${pkg.currency || 'USD'} ${Number(pkg.priceAmount).toLocaleString()}`
      : `${pkg.currency || 'USD'} ${pkg.priceAmount}`;
    onRelatedTreksChange([
      ...relatedTreks,
      {
        slug: pkg.slug,
        title: pkg.title.includes(String(pkg.durationDays))
          ? pkg.title
          : `${pkg.title} (${pkg.durationDays} Days)`,
        badge: pkg.region?.name || `${pkg.durationDays} Days`,
        durationDays: pkg.durationDays,
        priceText: priceFormatted,
        ratingText: '5 · 18 reviews',
        imageSrc: '',
      },
    ]);
  }

  function renderEmeraldStars() {
    return (
      <span className="trek-rev-stars" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} size={14} fill="#10b981" stroke="none" />
        ))}
      </span>
    );
  }

  return (
    <section className="trek-studio-section">
      <div className="trek-studio-section-head">
        <div>
          <h2 className="trek-studio-section-title">
            11. Reviews Header, Linked Destinations &amp; Related Trips ({destinationIds.length} Dest · {relatedTreks.length} Related)
          </h2>
          <div className="trek-studio-accent-bar" />
          <p className="trek-studio-section-sub">
            Mirrors <code>#section-reviews</code> (Video, Customer &amp; Platform tabs), the bottom <code>.trek-region-return-bar</code>, and the 3-column <code>.you-might-like-section</code> on <code>/treks/langtang-valley-trek/</code>.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            onReviewsHeadingChange('Best Himalayan Trekking Reviews');
            onReviewsSubheadingChange(
              'Over 15,000 adventure seekers have explored Everest, Annapurna, and Manaslu with Namaste Hiking Trek.'
            );
            onReviewsStatsChange('1,549 Verified Reviews');
            onAverageScoreChange('4.9');
          }}
        >
          Reset Reviews Header Defaults
        </button>
      </div>

      {/* =================================================================
          BLOCK 1: #section-reviews Header + 3-Pill Tab Showcase
         ================================================================= */}
      <div className="trek-rev-canvas">
        <div className="trek-rev-canvas-head">
          <span className="trek-vis-anchor-tag">#section-reviews</span>
          <span className="trek-details-char-hint">Live Frontend Mirror</span>
        </div>

        <input
          id="st-rev-h"
          aria-label="Reviews Heading"
          className="trek-rev-heading-input"
          value={reviewsHeading}
          onChange={(e) => onReviewsHeadingChange(e.target.value)}
          placeholder="Best Himalayan Trekking Reviews"
        />
        <textarea
          id="st-rev-sub"
          aria-label="Reviews Subheading"
          rows={2}
          className="trek-rev-sub-input"
          value={reviewsSubheading}
          onChange={(e) => onReviewsSubheadingChange(e.target.value)}
          placeholder="Over 15,000 adventure seekers have explored Everest, Annapurna, and Manaslu with Namaste Hiking Trek."
        />

        {/* 3-Pill Tab Switcher Mirror */}
        <div className="trek-rev-tabs-container" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeReviewTab === 'video'}
            className={`trek-rev-tab-btn ${activeReviewTab === 'video' ? 'active' : ''}`}
            onClick={() => setActiveReviewTab('video')}
          >
            <Video size={16} />
            Video Reviews ({videoReviews.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeReviewTab === 'customer'}
            className={`trek-rev-tab-btn ${activeReviewTab === 'customer' ? 'active' : ''}`}
            onClick={() => setActiveReviewTab('customer')}
          >
            <MessageSquare size={16} />
            Customer Reviews ({customerReviews.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeReviewTab === 'platform'}
            className={`trek-rev-tab-btn ${activeReviewTab === 'platform' ? 'active' : ''}`}
            onClick={() => setActiveReviewTab('platform')}
          >
            <Star size={16} fill="#EAB308" stroke="#EAB308" />
            Platform Reviews
          </button>
        </div>

        {/* TAB 1: VIDEO REVIEWS */}
        {activeReviewTab === 'video' && (
          <div>
            <div className="trek-rev-pane-toolbar">
              <span className="trek-details-char-hint">
                Portrait 3:4 video testimonial cards shown in the horizontal carousel.
              </span>
              <div className="cms-actions-row">
                {videoReviews.length === 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onVideoReviewsChange(STANDARD_VIDEO_REVIEWS)}
                  >
                    Load 4 Standard Video Reviews
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const nextIdx = videoReviews.length;
                    onVideoReviewsChange([
                      ...videoReviews,
                      {
                        trekker: '',
                        trekLabel: cleanTitle,
                        rating: '5.0',
                        dateLabel: '12 May',
                        thumbnailSrc: '',
                        videoUrl: '',
                      },
                    ]);
                    setEditingVideoIdx(nextIdx);
                  }}
                >
                  + Add Video Review
                </button>
              </div>
            </div>

            {videoReviews.length === 0 ? (
              <div className="trek-pack-empty">
                <div className="trek-pack-empty-title">No Video Reviews Configured</div>
                <p>
                  Load the 4 standard Himalayan trekker video cards or add custom video testimonials for this trek.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onVideoReviewsChange(STANDARD_VIDEO_REVIEWS)}
                >
                  Load 4 Standard Video Reviews
                </button>
              </div>
            ) : (
              <div className="trek-rev-video-grid">
                {videoReviews.map((vr, idx) => {
                  const thumb = resolvePreviewSrc(vr.thumbnailSrc);
                  const isEditing = editingVideoIdx === idx;
                  return (
                    <div key={idx} className="trek-rev-video-wrap">
                      <div className="trek-rev-video-card">
                        {thumb ? (
                          <img src={thumb} alt={vr.trekker || 'Video review'} className="trek-rev-video-bg" />
                        ) : (
                          <div className="trek-rev-video-placeholder">
                            <Video size={28} />
                            <span>No thumbnail</span>
                          </div>
                        )}
                        <div className="trek-rev-video-scrim" />
                        <div className="trek-rev-video-badges">
                          <span className="trek-rev-rating-pill">★ {vr.rating || '5.0'}</span>
                          {vr.dateLabel && (
                            <span className="trek-rev-date-pill">{vr.dateLabel}</span>
                          )}
                        </div>
                        <div className="trek-rev-play-circle" aria-hidden="true">
                          <Play size={18} fill="#0c2b4e" stroke="#0c2b4e" />
                        </div>
                        <div className="trek-rev-video-user">
                          <div className="trek-rev-video-name">
                            {vr.trekker || 'Trekker Name'}
                          </div>
                          <div className="trek-rev-video-trek">
                            {vr.trekLabel || cleanTitle}
                          </div>
                        </div>
                      </div>

                      <div className="trek-rev-card-controls">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingVideoIdx(isEditing ? null : idx)}
                        >
                          {isEditing ? 'Done' : 'Edit'}
                        </button>
                        <button
                          type="button"
                          className="trek-pack-mini-btn danger"
                          title="Remove video review"
                          onClick={() => {
                            onVideoReviewsChange(videoReviews.filter((_, i) => i !== idx));
                            if (editingVideoIdx === idx) setEditingVideoIdx(null);
                          }}
                        >
                          ✕
                        </button>
                      </div>

                      {isEditing && (
                        <div className="trek-rev-inline-editor">
                          <input
                            placeholder="Trekker Name (e.g. Emma)"
                            value={vr.trekker}
                            onChange={(e) =>
                              onVideoReviewsChange(
                                videoReviews.map((item, i) =>
                                  i === idx ? { ...item, trekker: e.target.value } : item
                                )
                              )
                            }
                          />
                          <input
                            placeholder="Trek Label (e.g. Langtang Valley Explorer)"
                            value={vr.trekLabel}
                            onChange={(e) =>
                              onVideoReviewsChange(
                                videoReviews.map((item, i) =>
                                  i === idx ? { ...item, trekLabel: e.target.value } : item
                                )
                              )
                            }
                          />
                          <div style={{ display: 'flex', gap: 6 }}>
                            <input
                              placeholder="Rating (4.9)"
                              value={vr.rating}
                              style={{ width: 80 }}
                              onChange={(e) =>
                                onVideoReviewsChange(
                                  videoReviews.map((item, i) =>
                                    i === idx ? { ...item, rating: e.target.value } : item
                                  )
                                )
                              }
                            />
                            <input
                              placeholder="Date (28 Feb)"
                              value={vr.dateLabel}
                              onChange={(e) =>
                                onVideoReviewsChange(
                                  videoReviews.map((item, i) =>
                                    i === idx ? { ...item, dateLabel: e.target.value } : item
                                  )
                                )
                              }
                            />
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <input
                              placeholder="Thumbnail URL"
                              value={vr.thumbnailSrc}
                              onChange={(e) =>
                                onVideoReviewsChange(
                                  videoReviews.map((item, i) =>
                                    i === idx ? { ...item, thumbnailSrc: e.target.value } : item
                                  )
                                )
                              }
                            />
                            {mediaItems.length > 0 && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                title="Pick from Media Library"
                                onClick={() =>
                                  setVideoMediaPickerIdx(videoMediaPickerIdx === idx ? null : idx)
                                }
                              >
                                <ImageIcon size={13} />
                              </button>
                            )}
                          </div>
                          {videoMediaPickerIdx === idx && (
                            <div className="trek-rev-media-strip">
                              {mediaItems.slice(0, 12).map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  className="trek-rev-media-thumb-btn"
                                  onClick={() => {
                                    onVideoReviewsChange(
                                      videoReviews.map((item, i) =>
                                        i === idx ? { ...item, thumbnailSrc: m.secureUrl } : item
                                      )
                                    );
                                    setVideoMediaPickerIdx(null);
                                  }}
                                >
                                  <img src={m.variants?.thumb || m.secureUrl} alt={m.altText || ''} />
                                </button>
                              ))}
                            </div>
                          )}
                          <input
                            placeholder="Video MP4 URL"
                            value={vr.videoUrl}
                            onChange={(e) =>
                              onVideoReviewsChange(
                                videoReviews.map((item, i) =>
                                  i === idx ? { ...item, videoUrl: e.target.value } : item
                                )
                              )
                            }
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CUSTOMER REVIEWS */}
        {activeReviewTab === 'customer' && (
          <div>
            <div className="trek-rev-pane-toolbar">
              <span className="trek-details-char-hint">
                Detailed trekker reviews with verified purchase badge, guide attribution &amp; helpful votes.
              </span>
              <div className="cms-actions-row">
                {customerReviews.length === 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onCustomerReviewsChange(buildStandardCustomerReviews(cleanTitle))}
                  >
                    Load 2 Standard Customer Reviews
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const nextIdx = customerReviews.length;
                    onCustomerReviewsChange([
                      ...customerReviews,
                      {
                        authorName: '',
                        country: 'UNITED STATES',
                        dateLabel: 'June 2026',
                        title: '',
                        content: '',
                        guideName: 'Sagar Gurung',
                        helpfulVotes: 10,
                      },
                    ]);
                    setEditingCustIdx(nextIdx);
                  }}
                >
                  + Add Customer Review
                </button>
              </div>
            </div>

            {customerReviews.length === 0 ? (
              <div className="trek-pack-empty">
                <div className="trek-pack-empty-title">No Customer Reviews Added Yet</div>
                <p>
                  Load sample verified trekker reviews or add real customer stories for this package.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onCustomerReviewsChange(buildStandardCustomerReviews(cleanTitle))}
                >
                  Load 2 Standard Customer Reviews
                </button>
              </div>
            ) : (
              <div className="trek-rev-customer-stack">
                {customerReviews.map((cr, idx) => {
                  const isEditing = editingCustIdx === idx;
                  const initials = (cr.authorName || 'TR')
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <div key={idx} className="trek-rev-customer-card">
                      <div className="trek-rev-customer-top">
                        <div className="trek-rev-reviewer-profile">
                          <div className="trek-rev-avatar-circle">{initials}</div>
                          <div>
                            <div className="trek-rev-reviewer-name">
                              {cr.authorName || 'Trekker Name'}{' '}
                              {cr.country && (
                                <span className="trek-rev-reviewer-country">· {cr.country}</span>
                              )}
                            </div>
                            <div className="trek-rev-date-txt">{cr.dateLabel || 'Recent departure'}</div>
                          </div>
                        </div>

                        <div className="cms-actions-row">
                          <span className="trek-rev-verified-pill">
                            <Check size={12} strokeWidth={3} />
                            Verified Purchase
                          </span>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditingCustIdx(isEditing ? null : idx)}
                          >
                            {isEditing ? 'Preview Card' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            className="trek-pack-mini-btn danger"
                            title="Remove customer review"
                            onClick={() => {
                              onCustomerReviewsChange(customerReviews.filter((_, i) => i !== idx));
                              if (editingCustIdx === idx) setEditingCustIdx(null);
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="trek-rev-customer-edit-grid">
                          <input
                            placeholder="Author Name (e.g. Madeline Thomson)"
                            value={cr.authorName}
                            onChange={(e) =>
                              onCustomerReviewsChange(
                                customerReviews.map((item, i) =>
                                  i === idx ? { ...item, authorName: e.target.value } : item
                                )
                              )
                            }
                          />
                          <input
                            placeholder="Country (e.g. AUSTRALIA)"
                            value={cr.country}
                            onChange={(e) =>
                              onCustomerReviewsChange(
                                customerReviews.map((item, i) =>
                                  i === idx ? { ...item, country: e.target.value } : item
                                )
                              )
                            }
                          />
                          <input
                            placeholder="Date (e.g. 16th June 2026)"
                            value={cr.dateLabel}
                            onChange={(e) =>
                              onCustomerReviewsChange(
                                customerReviews.map((item, i) =>
                                  i === idx ? { ...item, dateLabel: e.target.value } : item
                                )
                              )
                            }
                          />
                          <input
                            placeholder="Guide Name (e.g. Sagar Gurung)"
                            value={cr.guideName}
                            onChange={(e) =>
                              onCustomerReviewsChange(
                                customerReviews.map((item, i) =>
                                  i === idx ? { ...item, guideName: e.target.value } : item
                                )
                              )
                            }
                          />
                          <input
                            style={{ gridColumn: '1 / -1' }}
                            placeholder="Review Headline"
                            value={cr.title}
                            onChange={(e) =>
                              onCustomerReviewsChange(
                                customerReviews.map((item, i) =>
                                  i === idx ? { ...item, title: e.target.value } : item
                                )
                              )
                            }
                          />
                          <textarea
                            style={{ gridColumn: '1 / -1' }}
                            rows={3}
                            placeholder="Full trekker review quote…"
                            value={cr.content}
                            onChange={(e) =>
                              onCustomerReviewsChange(
                                customerReviews.map((item, i) =>
                                  i === idx ? { ...item, content: e.target.value } : item
                                )
                              )
                            }
                          />
                        </div>
                      ) : (
                        <>
                          <div className="trek-rev-rating-row">
                            {renderEmeraldStars()}
                            <h4 className="trek-rev-card-title">
                              {cr.title || 'Unforgettable Himalayan trek experience'}
                            </h4>
                          </div>
                          <div className="trek-rev-subline">
                            Review for {cleanTitle} · <span className="trek-rev-book-link">Book this trek</span>
                          </div>
                          <p className="trek-rev-body-quote">
                            {cr.content || 'Add review content in Edit mode…'}
                          </p>
                          <div className="trek-rev-customer-footer">
                            <span>
                              Guided by <strong>{cr.guideName || 'Lead Guide'}</strong>
                            </span>
                            <span className="trek-rev-helpful-pill">
                              <ThumbsUp size={13} />
                              Helpful ({cr.helpfulVotes ?? 0})
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PLATFORM REVIEWS */}
        {activeReviewTab === 'platform' && (
          <div>
            <div className="trek-rev-platform-subtabs">
              {PLATFORM_TABS.map((pt) => (
                <button
                  key={pt.key}
                  type="button"
                  className={`trek-rev-platform-subtab ${activePlatform === pt.key ? 'active' : ''}`}
                  onClick={() => setActivePlatform(pt.key)}
                >
                  <span
                    className="trek-rev-platform-dot"
                    style={{ background: pt.badgeColor }}
                    aria-hidden="true"
                  />
                  {pt.label}
                </button>
              ))}
            </div>

            <div className="trek-rev-platform-summary">
              <div className="trek-rev-summary-left">
                {renderEmeraldStars()}
                <input
                  aria-label="Average Review Score"
                  className="trek-rev-score-input"
                  value={averageScore}
                  maxLength={16}
                  onChange={(e) => onAverageScoreChange(e.target.value)}
                  placeholder="4.9"
                />
                <span className="trek-rev-count-paren">(</span>
                <input
                  aria-label={`${activePlatform} review count label`}
                  className="trek-rev-count-input"
                  value={platformCounts[activePlatform]}
                  maxLength={80}
                  onChange={(e) =>
                    onPlatformCountsChange({
                      ...platformCounts,
                      [activePlatform]: e.target.value,
                    })
                  }
                  placeholder="1,549 Verified Reviews"
                />
                <span className="trek-rev-count-paren">)</span>
              </div>

              <span className="trek-rev-leave-btn">Leave a Review</span>
            </div>

            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="st-rev-stat">Overall Platform Review Summary (Saved Legacy Field)</label>
              <input
                id="st-rev-stat"
                value={reviewsStats}
                onChange={(e) => onReviewsStatsChange(e.target.value)}
                placeholder="1,549 Verified Reviews"
              />
            </div>
          </div>
        )}
      </div>

      {/* =================================================================
          BLOCK 2: CONNECTED DESTINATIONS & REGION RETURN BAR
         ================================================================= */}
      <div className="trek-rev-block">
        <div className="trek-rev-block-head">
          <div>
            <h3 className="trek-rev-block-title">
              <MapPin size={16} />
              Connected Destinations &amp; Region Return Bar
            </h3>
            <p className="trek-rev-block-sub">
              Links this package to destination hubs and configures the bottom emerald-tinted <code>.trek-region-return-bar</code>.
            </p>
          </div>
          <div className="cms-actions-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onDestinationIdsChange(destinations.map((d) => d.id))}
            >
              Select All ({destinations.length})
            </button>
            {destinationIds.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onDestinationIdsChange([])}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="trek-rev-dest-search-row">
          <div className="trek-details-search-wrap" style={{ maxWidth: 360 }}>
            <Search size={15} className="trek-details-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="trek-details-search-input"
              placeholder="Filter destinations…"
              value={destSearch}
              onChange={(e) => setDestSearch(e.target.value)}
            />
            {destSearch && (
              <button
                type="button"
                className="trek-details-search-clear"
                onClick={() => setDestSearch('')}
              >
                <X size={13} />
              </button>
            )}
          </div>
          <span className="trek-vis-status-pill is-ok">
            {destinationIds.length} of {destinations.length} linked
          </span>
        </div>

        {destinations.length === 0 ? (
          <p className="trek-details-char-hint" style={{ margin: '8px 0 16px' }}>
            No destinations available yet. Create destinations in the Destinations module first.
          </p>
        ) : (
          <div className="trek-rev-dest-grid">
            {filteredDestinations.map((dest) => {
              const checked = destinationIds.includes(dest.id);
              return (
                <button
                  key={dest.id}
                  type="button"
                  className={`trek-rev-dest-chip ${checked ? 'is-selected' : ''}`}
                  onClick={() =>
                    onDestinationIdsChange(
                      checked
                        ? destinationIds.filter((id) => id !== dest.id)
                        : [...destinationIds, dest.id]
                    )
                  }
                >
                  <span className="trek-rev-dest-check" aria-hidden="true">
                    {checked && <Check size={11} strokeWidth={3} />}
                  </span>
                  <span>{dest.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* .trek-region-return-bar Mirror */}
        <div className="trek-rev-return-bar">
          <div className="trek-rev-return-copy">
            <input
              aria-label="Region Return Bar Heading"
              className="trek-rev-return-title-input"
              value={regionReturnTitle}
              onChange={(e) => onRegionReturnTitleChange(e.target.value)}
              placeholder={`Explore More in ${cleanRegion} & Prepare for Nepal`}
            />
            <input
              aria-label="Region Return Bar Subtitle"
              className="trek-rev-return-sub-input"
              value={regionReturnSubtitle}
              onChange={(e) => onRegionReturnSubtitleChange(e.target.value)}
              placeholder="Compare regional itineraries, browse all 39 trek routes, or review essential gear, insurance & medical guides."
            />
          </div>
          <div className="trek-rev-return-pills" aria-hidden="true">
            <span>All {cleanRegion} Treks →</span>
            <span>All 12 Regions</span>
            <span>All Trek Packages</span>
            <span>Gear Checklist</span>
            <span>Heli Insurance</span>
            <span>Medical Kit</span>
          </div>
        </div>
      </div>

      {/* =================================================================
          BLOCK 3: "YOU MIGHT ALSO LIKE" 3-COLUMN RECOMMENDATIONS
         ================================================================= */}
      <div className="trek-rev-yml-canvas">
        <div className="trek-rev-yml-header">
          <input
            aria-label="Recommendations Eyebrow Pill"
            className="trek-rev-yml-eyebrow-input"
            value={ymlEyebrow}
            maxLength={60}
            onChange={(e) => onYmlEyebrowChange(e.target.value)}
            placeholder="MORE ADVENTURES"
          />
          <div className="trek-rev-yml-title-row">
            <span className="trek-rev-yml-accent-bar" />
            <input
              aria-label="Recommendations Heading"
              className="trek-rev-yml-title-input"
              value={ymlHeading}
              maxLength={160}
              onChange={(e) => onYmlHeadingChange(e.target.value)}
              placeholder="You might also like"
            />
          </div>
          <input
            aria-label="Recommendations Subtitle"
            className="trek-rev-yml-sub-input"
            value={ymlSubtitle}
            maxLength={400}
            onChange={(e) => onYmlSubtitleChange(e.target.value)}
            placeholder={`Handpicked trips in the ${cleanRegion} and surrounding Himalayan valleys — natural next steps from this route.`}
          />
        </div>

        <div className="trek-rev-yml-toolbar">
          <select
            aria-label="Add existing trek package to You Might Also Like"
            className="trek-details-template-select"
            value=""
            onChange={(e) => addPackageToRelated(e.target.value)}
          >
            <option value="">+ Link existing trek package…</option>
            {selectablePackages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.title} ({pkg.durationDays}d · {pkg.currency} {pkg.priceAmount})
              </option>
            ))}
          </select>

          <div className="cms-actions-row">
            {relatedTreks.length === 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onRelatedTreksChange(LANGTANG_RELATED_PRESET)}
              >
                Load 3 Langtang Next-Step Treks
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={relatedTreks.length >= 6}
              onClick={() =>
                onRelatedTreksChange([
                  ...relatedTreks,
                  {
                    slug: '',
                    title: '',
                    badge: cleanRegion,
                    durationDays: 7,
                    priceText: 'USD 695',
                    ratingText: '5 · 18 reviews',
                    imageSrc: '',
                  },
                ])
              }
            >
              <Plus size={14} /> Add Recommendation Card
            </button>
          </div>
        </div>

        {relatedTreks.length === 0 ? (
          <div className="trek-pack-empty">
            <div className="trek-pack-empty-title">No “You Might Also Like” Cards Selected</div>
            <p>
              Mirror the 3-column recommendation cards at the bottom of <code>/treks/langtang-valley-trek/</code> by picking existing packages or loading the Langtang preset.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onRelatedTreksChange(LANGTANG_RELATED_PRESET)}
            >
              Load 3 Langtang Next-Step Treks
            </button>
          </div>
        ) : (
          <div className="trek-rev-yml-grid">
            {relatedTreks.map((card, idx) => {
              const previewImg = resolvePreviewSrc(card.imageSrc);
              return (
                <div key={idx} className="trek-rev-yml-card">
                  <div className="trek-rev-yml-card-img">
                    {previewImg ? (
                      <img src={previewImg} alt={card.title || 'Related trek'} />
                    ) : (
                      <div className="trek-rev-yml-img-empty">
                        <ImageIcon size={24} />
                        <span>Add cover image</span>
                      </div>
                    )}
                    <span className="trek-rev-yml-card-badge">
                      {card.badge || (card.durationDays ? `${card.durationDays} Days` : cleanRegion)}
                    </span>
                    <div className="trek-rev-yml-card-overlay-btns">
                      {mediaItems.length > 0 && (
                        <button
                          type="button"
                          className="trek-pack-mini-btn"
                          title="Choose image from Media Library"
                          onClick={() =>
                            setYmlMediaPickerIdx(ymlMediaPickerIdx === idx ? null : idx)
                          }
                        >
                          <ImageIcon size={12} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="trek-pack-mini-btn danger"
                        title="Remove card"
                        onClick={() => {
                          onRelatedTreksChange(relatedTreks.filter((_, i) => i !== idx));
                          if (ymlMediaPickerIdx === idx) setYmlMediaPickerIdx(null);
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {ymlMediaPickerIdx === idx && (
                    <div className="trek-rev-media-strip" style={{ padding: 8 }}>
                      {mediaItems.slice(0, 10).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          className="trek-rev-media-thumb-btn"
                          onClick={() => {
                            onRelatedTreksChange(
                              relatedTreks.map((item, i) =>
                                i === idx ? { ...item, imageSrc: m.secureUrl } : item
                              )
                            );
                            setYmlMediaPickerIdx(null);
                          }}
                        >
                          <img src={m.variants?.thumb || m.secureUrl} alt={m.altText || ''} />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="trek-rev-yml-card-body">
                    <input
                      aria-label={`Related trek #${idx + 1} title`}
                      className="trek-rev-yml-card-title-input"
                      value={card.title}
                      placeholder="Trek Title (e.g. Gosaikunda Lake Trek (7 Days))"
                      onChange={(e) =>
                        onRelatedTreksChange(
                          relatedTreks.map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item
                          )
                        )
                      }
                    />
                    <div className="trek-rev-yml-rating-row">
                      {renderEmeraldStars()}
                      <input
                        aria-label={`Related trek #${idx + 1} rating text`}
                        className="trek-rev-yml-micro-input"
                        value={card.ratingText}
                        placeholder="5 · 18 reviews"
                        onChange={(e) =>
                          onRelatedTreksChange(
                            relatedTreks.map((item, i) =>
                              i === idx ? { ...item, ratingText: e.target.value } : item
                            )
                          )
                        }
                      />
                    </div>
                    <div className="trek-rev-yml-meta-inputs">
                      <input
                        aria-label={`Related trek #${idx + 1} slug`}
                        placeholder="slug (e.g. gosaikunda-lake-trek)"
                        value={card.slug}
                        onChange={(e) =>
                          onRelatedTreksChange(
                            relatedTreks.map((item, i) =>
                              i === idx ? { ...item, slug: e.target.value } : item
                            )
                          )
                        }
                      />
                      <input
                        aria-label={`Related trek #${idx + 1} badge`}
                        placeholder="Badge (Langtang Region)"
                        value={card.badge}
                        onChange={(e) =>
                          onRelatedTreksChange(
                            relatedTreks.map((item, i) =>
                              i === idx ? { ...item, badge: e.target.value } : item
                            )
                          )
                        }
                      />
                    </div>

                    <div className="trek-rev-yml-card-footer">
                      <div>
                        <span className="trek-rev-yml-price-label">Starting from</span>
                        <input
                          aria-label={`Related trek #${idx + 1} price`}
                          className="trek-rev-yml-price-input"
                          value={card.priceText}
                          placeholder="USD 695"
                          onChange={(e) =>
                            onRelatedTreksChange(
                              relatedTreks.map((item, i) =>
                                i === idx ? { ...item, priceText: e.target.value } : item
                              )
                            )
                          }
                        />
                      </div>
                      <span className="trek-rev-yml-view-btn">View Trip →</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
