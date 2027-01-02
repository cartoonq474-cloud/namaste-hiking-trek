import { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Image as ImageIcon,
  MessageSquare,
  Play,
  Plus,
  Star,
  ThumbsUp,
  Upload,
  Video,
} from 'lucide-react';
import { uploadAndRegisterMediaAsset, validateMediaFile } from '../lib/mediaUpload';
import type { DestinationOption, MediaOption } from './TrekPackageStudio';
import { MediaPickerModal } from './ui/MediaPickerModal';
import { useToast } from './ui/ToastContext';
import { RichTextarea } from './ui/RichTextEditor';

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
  avatarUrl?: string;
}

export interface PlatformCountsMap {
  google: string;
  tripadvisor: string;
  trustpilot: string;
}

export interface PlatformReviewCardItem {
  authorName: string;
  rating: string;
  dateLabel: string;
  title: string;
  content: string;
  reviewUrl?: string;
  avatarUrl?: string;
}

export interface PlatformReviewConfig {
  score?: string;
  countLabel?: string;
  leaveReviewLabel?: string;
  leaveReviewUrl?: string;
  cards?: PlatformReviewCardItem[];
}

export type PlatformReviewsMap = Partial<Record<keyof PlatformCountsMap, PlatformReviewConfig>>;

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
  platformReviews: PlatformReviewsMap;
  onPlatformReviewsChange: (next: PlatformReviewsMap) => void;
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

function buildDefaultPlatformReviews(trekName: string): PlatformReviewsMap {
  const clean = trekName.trim() || 'Himalayan Trek';
  return {
    google: {
      score: '4.9',
      countLabel: '1,549 Verified Reviews',
      leaveReviewLabel: 'Leave a Review',
      leaveReviewUrl: '',
      cards: [
        {
          authorName: 'Madeline Thomson',
          rating: '5.0',
          dateLabel: '16th June 2026',
          title: `the BEST ${clean} experience ever`,
          content: `Our ${clean} with Namaste Hiking Trek went beyond every expectation we had. What first pulled us towards them was their strict safety protocol and personal care. Sagar and the team made sure we were comfortable, safe, and hydrated every single day!`,
          avatarUrl: 'images/avatar-madeline.png',
        },
        {
          authorName: 'Brenna Shaw',
          rating: '5.0',
          dateLabel: '9th June 2026',
          title: '5+++ stars for Namaste Hiking Trek',
          content: 'Absolute 5-star experience from start to finish! Our guide Sagar checked oxygen levels daily, monitored our pacing, and adjusted our day-by-day walks based on how we were acclimatizing. The tea lodge arrangements were high quality, clean, and warm.',
          avatarUrl: 'images/avatar-brenna.png',
        },
      ],
    },
    tripadvisor: {
      score: '5.0',
      countLabel: '380 Verified Reviews',
      leaveReviewLabel: 'Leave a Review',
      leaveReviewUrl: '',
      cards: [
        {
          authorName: 'Sarah Jenkins',
          rating: '5.0',
          dateLabel: '14th May 2025',
          title: 'Top #1 Agency in Kathmandu',
          content: `Booking ${clean} through Namaste Hiking Trek was seamless. Exceptional guides and flawless logistics! From airport pickup to high altitude tea houses, every detail was handled professionally.`,
          avatarUrl: 'images/avatar-madeline.png',
        },
      ],
    },
    trustpilot: {
      score: '4.9',
      countLabel: '250 Verified Reviews',
      leaveReviewLabel: 'Leave a Review',
      leaveReviewUrl: '',
      cards: [
        {
          authorName: 'Emily Taylor',
          rating: '5.0',
          dateLabel: '19th February 2025',
          title: 'Transparent & Reliable Company',
          content: 'No hidden costs, 100% transparent pricing, and instant communication. Best trekking operator in Nepal hands down!',
          avatarUrl: 'images/avatar-brenna.png',
        },
      ],
    },
  };
}

const PLATFORM_TABS: Array<{ key: keyof PlatformCountsMap; label: string; badgeColor: string }> = [
  { key: 'google', label: 'Google Reviews', badgeColor: '#4285F4' },
  { key: 'tripadvisor', label: 'TripAdvisor', badgeColor: '#00AA6C' },
  { key: 'trustpilot', label: 'Trustpilot', badgeColor: '#00B67A' },
];

function renderOfficialPlatformLogo(key: keyof PlatformCountsMap) {
  if (key === 'google') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.1-6.68-4.93H1.41v3.15C3.39 21.32 7.42 24 12 24z" />
        <path fill="#FBBC05" d="M5.32 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.41C.51 8.37 0 10.13 0 12s.51 3.63 1.41 5.42l3.91-3.15z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.42 0 3.39 2.68 1.41 6.58l3.91 3.15c.94-2.83 3.57-4.98 6.68-4.98z" />
      </svg>
    );
  }
  if (key === 'tripadvisor') {
    return (
      <svg width="18" height="18" viewBox="0 0 713.5 713.5" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
        <circle fill="#34E0A1" cx="356.749" cy="356.748" r="356.748" />
        <path fill="#000000" d="M577.095,287.152l43.049-46.836h-95.465c-47.792-32.646-105.51-51.659-167.931-51.659c-62.342,0-119.899,19.054-167.612,51.659H93.432l43.049,46.836c-26.387,24.075-42.929,58.754-42.929,97.259c0,72.665,58.914,131.578,131.579,131.578c34.519,0,65.968-13.313,89.446-35.077l42.172,45.919l42.172-45.879c23.478,21.764,54.887,35.037,89.406,35.037c72.665,0,131.658-58.913,131.658-131.578C620.024,345.866,603.483,311.188,577.095,287.152z M225.17,473.458c-49.188,0-89.047-39.859-89.047-89.047s39.86-89.048,89.047-89.048c49.187,0,89.047,39.86,89.047,89.048S274.357,473.458,225.17,473.458z M356.788,381.82c0-58.595-42.61-108.898-98.853-130.383c30.413-12.716,63.776-19.771,98.813-19.771s68.439,7.055,98.853,19.771C399.399,272.962,356.788,323.226,356.788,381.82z M488.367,473.458c-49.188,0-89.048-39.859-89.048-89.047s39.86-89.048,89.048-89.048s89.047,39.86,89.047,89.048S537.554,473.458,488.367,473.458z M488.367,337.694c-25.79,0-46.677,20.887-46.677,46.677c0,25.789,20.887,46.676,46.677,46.676c25.789,0,46.676-20.887,46.676-46.676C535.042,358.621,514.156,337.694,488.367,337.694z M271.846,384.411c0,25.789-20.887,46.676-46.676,46.676s-46.676-20.887-46.676-46.676c0-25.79,20.887-46.677,46.676-46.677C250.959,337.694,271.846,358.621,271.846,384.411z" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 272 258" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
      <path fill="#00B67A" d="M271.3 98.6H167.7L135.7 0l-32.1 98.6L0 98.5l83.9 61L51.8 258l83.9-60.9 83.8 60.9-32-98.5 83.8-60.9z" />
      <path fill="#005128" d="M194.7 181.8l-7.2-22.3-51.8 37.6z" />
    </svg>
  );
}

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
  platformReviews,
  onPlatformReviewsChange,
  videoReviews,
  onVideoReviewsChange,
  customerReviews,
  onCustomerReviewsChange,
  regionReturnTitle: _regionReturnTitle,
  onRegionReturnTitleChange: _onRegionReturnTitleChange,
  regionReturnSubtitle: _regionReturnSubtitle,
  onRegionReturnSubtitleChange: _onRegionReturnSubtitleChange,
  ymlEyebrow,
  onYmlEyebrowChange,
  ymlHeading,
  onYmlHeadingChange,
  ymlSubtitle,
  onYmlSubtitleChange,
  relatedTreks,
  onRelatedTreksChange,
  destinations: _destinations,
  destinationIds: _destinationIds,
  onDestinationIdsChange: _onDestinationIdsChange,
  availablePackages,
  mediaItems,
  resolvePreviewSrc,
}: ReviewsDestinationsEditorProps) {
  const toast = useToast();
  const [activeReviewTab, setActiveReviewTab] = useState<'video' | 'customer' | 'platform'>('platform');
  const [activePlatform, setActivePlatform] = useState<keyof PlatformCountsMap>('google');
  const [editingVideoIdx, setEditingVideoIdx] = useState<number | null>(null);
  const [editingCustIdx, setEditingCustIdx] = useState<number | null>(null);
  const [ymlMediaPickerIdx, setYmlMediaPickerIdx] = useState<number | null>(null);
  const [videoMediaPickerIdx, setVideoMediaPickerIdx] = useState<number | null>(null);
  const [avatarPickerIdx, setAvatarPickerIdx] = useState<number | null>(null);
  const [platformCardAvatarTarget, setPlatformCardAvatarTarget] = useState<{
    platform: keyof PlatformCountsMap;
    idx: number;
  } | null>(null);
  const [editingPlatformCardIdx, setEditingPlatformCardIdx] = useState<number | null>(null);
  const [uploadingAvatarIdx, setUploadingAvatarIdx] = useState<number | null>(null);
  const avatarFileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingUploadIdxRef = useRef<number | null>(null);

  async function handleAvatarFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const targetIdx = pendingUploadIdxRef.current;
    e.target.value = '';
    if (!file || targetIdx === null) return;

    const validationError = validateMediaFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setUploadingAvatarIdx(targetIdx);
    try {
      const reviewerName = customerReviews[targetIdx]?.authorName || 'Traveler';
      const asset = await uploadAndRegisterMediaAsset(file, {
        folder: 'nht/testimonials',
        title: `${reviewerName} Avatar`,
        altText: `${reviewerName} review photo`,
      });
      onCustomerReviewsChange(
        customerReviews.map((item, i) =>
          i === targetIdx ? { ...item, avatarUrl: asset.secureUrl } : item
        )
      );
      toast.success(`Uploaded photo for ${reviewerName}. Remember to save changes!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not upload photo right now.');
    } finally {
      setUploadingAvatarIdx(null);
      pendingUploadIdxRef.current = null;
    }
  }

  const cleanRegion = regionName.trim() || 'Langtang Region';
  const cleanTitle = trekTitle.trim() || 'Langtang Valley Trek';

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
            11. Reviews &amp; Related Trips ({relatedTreks.length} Related)
          </h2>
          <div className="trek-studio-accent-bar" />
          <p className="trek-studio-section-sub">
            Manage video reviews, customer reviews, platform review counts, and related trip recommendations.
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
        <RichTextarea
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
            aria-selected={activeReviewTab === 'platform'}
            className={`trek-rev-tab-btn ${activeReviewTab === 'platform' ? 'active' : ''}`}
            onClick={() => setActiveReviewTab('platform')}
          >
            <Star size={16} fill="#EAB308" stroke="#EAB308" />
            Platform Reviews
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
            aria-selected={activeReviewTab === 'video'}
            className={`trek-rev-tab-btn ${activeReviewTab === 'video' ? 'active' : ''}`}
            onClick={() => setActiveReviewTab('video')}
          >
            <Video size={16} />
            Video Reviews ({videoReviews.length})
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
                          <button
                            type="button"
                            className="nht-avatar-upload-btn"
                            title={cr.avatarUrl ? 'Change reviewer photo' : 'Add reviewer photo'}
                            aria-label={cr.avatarUrl ? 'Change reviewer photo' : 'Add reviewer photo'}
                            onClick={() => setAvatarPickerIdx(idx)}
                          >
                            {cr.avatarUrl ? (
                              <img
                                src={resolvePreviewSrc(cr.avatarUrl)}
                                alt={cr.authorName || 'Reviewer'}
                                className="nht-avatar-upload-img"
                              />
                            ) : (
                              <div className="trek-rev-avatar-circle">{initials}</div>
                            )}
                            <span className="nht-avatar-cam-badge" aria-hidden="true">
                              <Camera size={11} />
                            </span>
                          </button>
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
                          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '10px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8 }}>
                            {cr.avatarUrl ? (
                              <img
                                src={resolvePreviewSrc(cr.avatarUrl)}
                                alt={cr.authorName || 'Reviewer'}
                                style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '1px solid #cbd5e1' }}
                              />
                            ) : (
                              <div className="trek-rev-avatar-circle" style={{ width: 40, height: 40 }}>{initials}</div>
                            )}
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                                onClick={() => setAvatarPickerIdx(idx)}
                              >
                                <ImageIcon size={14} />
                                <span>{cr.avatarUrl ? 'Change Photo' : 'Add Photo'}</span>
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                                disabled={uploadingAvatarIdx === idx}
                                onClick={() => {
                                  pendingUploadIdxRef.current = idx;
                                  avatarFileInputRef.current?.click();
                                }}
                              >
                                <Upload size={14} />
                                <span>{uploadingAvatarIdx === idx ? 'Uploading…' : 'Upload from Computer'}</span>
                              </button>
                              {cr.avatarUrl && (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={() =>
                                    onCustomerReviewsChange(
                                      customerReviews.map((item, i) =>
                                        i === idx ? { ...item, avatarUrl: '' } : item
                                      )
                                    )
                                  }
                                >
                                  Remove Photo
                                </button>
                              )}
                            </div>
                          </div>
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
                          <RichTextarea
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
        {activeReviewTab === 'platform' && (() => {
          const safePlatformReviews = platformReviews || {};
          const defaultAll = buildDefaultPlatformReviews(cleanTitle);
          const activeMeta = PLATFORM_TABS.find((p) => p.key === activePlatform) || PLATFORM_TABS[0];
          const defaultCfg = defaultAll[activePlatform] || {};
          const savedCfg = safePlatformReviews[activePlatform];
          const isUsingDefaults = savedCfg?.cards === undefined;
          const activeCfg: PlatformReviewConfig = savedCfg || {};
          const activeScore = activeCfg.score ?? defaultCfg.score ?? averageScore;
          const activeCount = activeCfg.countLabel ?? platformCounts[activePlatform] ?? defaultCfg.countLabel ?? '';
          const activeLeaveLabel = activeCfg.leaveReviewLabel ?? defaultCfg.leaveReviewLabel ?? 'Leave a Review';
          const activeLeaveUrl = activeCfg.leaveReviewUrl ?? '';
          const activeCards = isUsingDefaults ? (defaultCfg.cards || []) : (activeCfg.cards || []);

          const updateActiveCfg = (patch: Partial<PlatformReviewConfig>) => {
            onPlatformReviewsChange({
              ...safePlatformReviews,
              [activePlatform]: {
                score: activeScore,
                countLabel: activeCount,
                leaveReviewLabel: activeLeaveLabel,
                leaveReviewUrl: activeLeaveUrl,
                cards: activeCards,
                ...activeCfg,
                ...patch,
              },
            });
          };

          const updatePlatformCard = (cardIdx: number, patch: Partial<PlatformReviewCardItem>) => {
            const nextCards = activeCards.map((c, i) => (i === cardIdx ? { ...c, ...patch } : c));
            updateActiveCfg({ cards: nextCards });
          };

          const addPlatformCard = () => {
            const nextCards: PlatformReviewCardItem[] = [
              ...activeCards,
              {
                authorName: '',
                rating: '5.0',
                dateLabel: 'Recent trek',
                title: '',
                content: '',
                reviewUrl: activeLeaveUrl,
                avatarUrl: '',
              },
            ];
            updateActiveCfg({ cards: nextCards });
            setEditingPlatformCardIdx(nextCards.length - 1);
          };

          return (
            <div>
              <div className="trek-rev-platform-subtabs">
                {PLATFORM_TABS.map((pt) => {
                  const ptSaved = safePlatformReviews[pt.key]?.cards;
                  const cardCount = ptSaved !== undefined ? ptSaved.length : (defaultAll[pt.key]?.cards?.length || 0);
                  return (
                    <button
                      key={pt.key}
                      type="button"
                      className={`trek-rev-platform-subtab ${activePlatform === pt.key ? 'active' : ''}`}
                      onClick={() => {
                        setActivePlatform(pt.key);
                        setEditingPlatformCardIdx(null);
                      }}
                    >
                      {renderOfficialPlatformLogo(pt.key)}
                      <span>{pt.label}</span>
                      <span style={{ fontSize: '0.72rem', opacity: 0.75, marginLeft: 4 }}>({cardCount})</span>
                    </button>
                  );
                })}
              </div>

              {isUsingDefaults && (
                <div
                  style={{
                    marginTop: 12,
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    color: '#065f46',
                    fontSize: '0.8rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <span>Showing live website {activeMeta.label} reviews. Edit any card or click <strong>Add {activeMeta.label} Review</strong> and save to customize.</span>
                </div>
              )}

              {/* Editable Summary Header Preview */}
              <div className="trek-rev-platform-summary">
                <div className="trek-rev-summary-left">
                  {renderEmeraldStars()}
                  <input
                    aria-label={`${activeMeta.label} Rating Score`}
                    className="trek-rev-score-input"
                    value={activeScore}
                    maxLength={16}
                    onChange={(e) => {
                      updateActiveCfg({ score: e.target.value });
                      if (activePlatform === 'google') onAverageScoreChange(e.target.value);
                    }}
                    placeholder="4.9"
                  />
                  <span className="trek-rev-count-paren">(</span>
                  <input
                    aria-label={`${activeMeta.label} review count label`}
                    className="trek-rev-count-input"
                    value={activeCount}
                    maxLength={80}
                    onChange={(e) => {
                      updateActiveCfg({ countLabel: e.target.value });
                      onPlatformCountsChange({
                        ...platformCounts,
                        [activePlatform]: e.target.value,
                      });
                    }}
                    placeholder="1,549 Verified Reviews"
                  />
                  <span className="trek-rev-count-paren">)</span>
                </div>

                {activeLeaveUrl.trim() ? (
                  <a
                    href={activeLeaveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="trek-rev-leave-btn"
                    style={{ textDecoration: 'none' }}
                  >
                    {activeLeaveLabel || 'Leave a Review'}
                  </a>
                ) : (
                  <span className="trek-rev-leave-btn">{activeLeaveLabel || 'Leave a Review'}</span>
                )}
              </div>

              {/* Platform Settings Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 12,
                  padding: 14,
                  marginTop: 14,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                }}
              >
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>{activeMeta.label} Rating Score</label>
                  <input
                    value={activeScore}
                    maxLength={16}
                    placeholder="4.9"
                    onChange={(e) => {
                      updateActiveCfg({ score: e.target.value });
                      if (activePlatform === 'google') onAverageScoreChange(e.target.value);
                    }}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>{activeMeta.label} Review Count Text</label>
                  <input
                    value={activeCount}
                    maxLength={80}
                    placeholder="1,549 Verified Reviews"
                    onChange={(e) => {
                      updateActiveCfg({ countLabel: e.target.value });
                      onPlatformCountsChange({
                        ...platformCounts,
                        [activePlatform]: e.target.value,
                      });
                    }}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Button Text</label>
                  <input
                    value={activeLeaveLabel}
                    maxLength={60}
                    placeholder="Leave a Review"
                    onChange={(e) => updateActiveCfg({ leaveReviewLabel: e.target.value })}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>{activeMeta.label} Review Page Link (URL)</label>
                  <input
                    type="url"
                    value={activeLeaveUrl}
                    maxLength={500}
                    placeholder="https://g.page/r/..."
                    onChange={(e) => updateActiveCfg({ leaveReviewUrl: e.target.value })}
                  />
                </div>
              </div>

              {/* Editable Individual Platform Review Cards */}
              <div style={{ marginTop: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: '0.94rem', color: 'var(--nht-navy)' }}>
                      {activeMeta.label} Review Cards ({activeCards.length})
                    </strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
                      Add, edit, or reorder individual {activeMeta.label} reviews shown on this trip page.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    onClick={addPlatformCard}
                  >
                    <Plus size={14} />
                    <span>Add {activeMeta.label} Review</span>
                  </button>
                </div>

                {activeCards.length === 0 ? (
                  <div className="trek-rev-empty" style={{ padding: '20px 14px' }}>
                    No {activeMeta.label} review cards yet. Click <strong>+ Add {activeMeta.label} Review</strong> to create one.
                  </div>
                ) : (
                  <div className="trek-rev-customer-stack">
                    {activeCards.map((pc, idx) => {
                      const isEditingCard = editingPlatformCardIdx === idx;
                      const initials = (pc.authorName || 'TR')
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();

                      return (
                        <div key={idx} className="trek-rev-customer-card">
                          <div className="trek-rev-customer-top">
                            <div className="trek-rev-reviewer-profile">
                              <button
                                type="button"
                                className="nht-avatar-upload-btn"
                                title={pc.avatarUrl ? 'Change photo' : 'Add photo'}
                                onClick={() => setPlatformCardAvatarTarget({ platform: activePlatform, idx })}
                              >
                                {pc.avatarUrl ? (
                                  <img src={resolvePreviewSrc(pc.avatarUrl)} alt={pc.authorName || 'Reviewer'} className="nht-avatar-upload-img" />
                                ) : (
                                  <div className="trek-rev-avatar-circle" style={{ background: activeMeta.badgeColor }}>
                                    {initials}
                                  </div>
                                )}
                                <span className="nht-avatar-cam-badge" aria-hidden="true">
                                  <Camera size={11} />
                                </span>
                              </button>
                              <div>
                                <div className="trek-rev-reviewer-name">
                                  {pc.authorName || 'Reviewer Name'}{' '}
                                  <span style={{ fontSize: '0.78rem', color: '#059669', fontWeight: 700 }}>
                                    ★ {pc.rating || '5.0'}
                                  </span>
                                </div>
                                <div className="trek-rev-date-txt">{pc.dateLabel || activeMeta.label}</div>
                              </div>
                            </div>

                            <div className="cms-actions-row">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setEditingPlatformCardIdx(isEditingCard ? null : idx)}
                              >
                                {isEditingCard ? 'Done Editing' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                className="trek-pack-mini-btn danger"
                                title="Remove review"
                                onClick={() => {
                                  updateActiveCfg({ cards: activeCards.filter((_, i) => i !== idx) });
                                  if (editingPlatformCardIdx === idx) setEditingPlatformCardIdx(null);
                                }}
                              >
                                ✕
                              </button>
                            </div>
                          </div>

                          {isEditingCard ? (
                            <div className="trek-rev-customer-edit-grid">
                              <input
                                placeholder="Reviewer Name"
                                value={pc.authorName}
                                onChange={(e) => updatePlatformCard(idx, { authorName: e.target.value })}
                              />
                              <input
                                placeholder="Rating (e.g. 5.0)"
                                value={pc.rating}
                                onChange={(e) => updatePlatformCard(idx, { rating: e.target.value })}
                              />
                              <input
                                placeholder="Date (e.g. Oct 2026)"
                                value={pc.dateLabel}
                                onChange={(e) => updatePlatformCard(idx, { dateLabel: e.target.value })}
                              />
                              <input
                                placeholder={`${activeMeta.label} Review Link (optional)`}
                                value={pc.reviewUrl || ''}
                                onChange={(e) => updatePlatformCard(idx, { reviewUrl: e.target.value })}
                              />
                              <input
                                style={{ gridColumn: '1 / -1' }}
                                placeholder="Short Review Headline (optional)"
                                value={pc.title}
                                onChange={(e) => updatePlatformCard(idx, { title: e.target.value })}
                              />
                              <RichTextarea
                                style={{ gridColumn: '1 / -1' }}
                                rows={3}
                                placeholder="Write or paste the review text…"
                                value={pc.content}
                                onChange={(e) => updatePlatformCard(idx, { content: e.target.value })}
                              />
                            </div>
                          ) : (
                            <div style={{ marginTop: 8 }}>
                              {pc.title && (
                                <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 4, color: 'var(--nht-navy)' }}>
                                  {pc.title}
                                </div>
                              )}
                              <p style={{ margin: 0, fontSize: '0.86rem', color: '#475569', lineHeight: 1.5 }}>
                                {pc.content || 'Click Edit to add review text.'}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="form-field" style={{ marginTop: 16, marginBottom: 0 }}>
                <label htmlFor="st-rev-stat">Overall Review Summary Text</label>
                <input
                  id="st-rev-stat"
                  value={reviewsStats}
                  onChange={(e) => onReviewsStatsChange(e.target.value)}
                  placeholder="1,549 Verified Reviews"
                />
              </div>
            </div>
          );
        })()}
      </div>

      {/* =================================================================
          BLOCK 2: "YOU MIGHT ALSO LIKE" 3-COLUMN RECOMMENDATIONS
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
                    <input
                      aria-label={`Related trek #${idx + 1} cover image URL`}
                      className="trek-rev-yml-micro-input"
                      style={{ width: '100%', marginTop: 6 }}
                      placeholder="Cover image URL (e.g. images/treks/... or https://...)"
                      value={card.imageSrc}
                      onChange={(e) =>
                        onRelatedTreksChange(
                          relatedTreks.map((item, i) =>
                            i === idx ? { ...item, imageSrc: e.target.value } : item
                          )
                        )
                      }
                    />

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

      {/* Hidden file input for direct reviewer avatar upload */}
      <input
        ref={avatarFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        style={{ display: 'none' }}
        onChange={(e) => void handleAvatarFileChange(e)}
      />

      {avatarPickerIdx !== null && (
        <MediaPickerModal
          title="Choose Reviewer Photo"
          onSelect={(item) => {
            onCustomerReviewsChange(
              customerReviews.map((rev, i) =>
                i === avatarPickerIdx ? { ...rev, avatarUrl: item.secureUrl } : rev
              )
            );
            setAvatarPickerIdx(null);
            toast.success('Reviewer photo added. Remember to save changes!');
          }}
          onClose={() => setAvatarPickerIdx(null)}
        />
      )}
      {platformCardAvatarTarget && (
        <MediaPickerModal
          title="Choose Reviewer Photo"
          onSelect={(item) => {
            const { platform, idx } = platformCardAvatarTarget;
            const safe = platformReviews || {};
            const defaultCards = buildDefaultPlatformReviews(cleanTitle)[platform]?.cards || [];
            const cfg = safe[platform] || {};
            const baseCards = cfg.cards !== undefined ? cfg.cards : defaultCards;
            const nextCards = baseCards.map((c, i) =>
              i === idx ? { ...c, avatarUrl: item.secureUrl } : c
            );
            onPlatformReviewsChange({
              ...safe,
              [platform]: { ...cfg, cards: nextCards },
            });
            setPlatformCardAvatarTarget(null);
            toast.success('Reviewer photo added. Remember to save changes!');
          }}
          onClose={() => setPlatformCardAvatarTarget(null)}
        />
      )}
      {ymlMediaPickerIdx !== null && (
        <MediaPickerModal
          title="Choose Related Trek Cover Photo"
          onSelect={(item) => {
            onRelatedTreksChange(
              relatedTreks.map((card, i) =>
                i === ymlMediaPickerIdx ? { ...card, imageSrc: item.secureUrl } : card
              )
            );
            setYmlMediaPickerIdx(null);
            toast.success('Related trek cover photo updated. Remember to save changes!');
          }}
          onClose={() => setYmlMediaPickerIdx(null)}
        />
      )}
    </section>
  );
}
