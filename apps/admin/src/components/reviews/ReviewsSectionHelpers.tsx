import { Compass, Globe, Star } from 'lucide-react';
import {
  resolveReviewsPreviewUrl,
  ReviewPlatformKey,
  ReviewRegionKey,
} from '../../lib/reviewsPagePresets';

export interface ReviewsSectionEditorBaseProps {
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: {
    heading?: string | null;
    subheading?: string | null;
    contentJson?: Record<string, unknown>;
  }) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}

export const PLATFORM_OPTIONS: Array<{ value: ReviewPlatformKey; label: string }> = [
  { value: 'tripadvisor', label: 'TripAdvisor' },
  { value: 'google', label: 'Google Reviews' },
  { value: 'trustpilot', label: 'Trustpilot' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'bookmundi', label: 'Bookmundi' },
  { value: 'tourradar', label: 'TourRadar' },
];

export const REGION_FILTER_OPTIONS: Array<{ value: ReviewRegionKey; label: string }> = [
  { value: 'everest', label: 'Everest Khumbu' },
  { value: 'annapurna', label: 'Annapurna Massif' },
  { value: 'manaslu', label: 'Manaslu Circuit' },
  { value: 'langtang', label: 'Langtang Valley' },
  { value: 'mustang', label: 'Upper Mustang' },
  { value: 'remote', label: 'Remote & Peak Climbing' },
];

export function GoldStarRow({
  count = 5,
  size = 15,
}: {
  count?: number;
  size?: number;
}) {
  const safeCount = Math.min(5, Math.max(1, Math.round(count)));
  return (
    <span className="reviews-studio-stars" aria-label={`${safeCount} out of 5 stars`}>
      {Array.from({ length: safeCount }).map((_, i) => (
        <Star key={i} size={size} fill="#F59E0B" color="#F59E0B" />
      ))}
    </span>
  );
}

export function PlatformBrandIcon({
  platform,
  size = 28,
}: {
  platform: ReviewPlatformKey;
  size?: number;
}) {
  switch (platform) {
    case 'tripadvisor':
      return (
        <img
          src={resolveReviewsPreviewUrl('images/recommended/tripadvisor_icon_official.svg')}
          alt="TripAdvisor"
          width={size}
          height={size}
          style={{ display: 'block', objectFit: 'contain' }}
        />
      );
    case 'trustpilot':
      return (
        <img
          src={resolveReviewsPreviewUrl('images/recommended/trustpilot_icon_official.svg')}
          alt="Trustpilot"
          width={size}
          height={size}
          style={{ display: 'block', objectFit: 'contain' }}
        />
      );
    case 'google':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.1-6.68-4.93H1.41v3.15C3.39 21.32 7.42 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.32 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.41C.51 8.37 0 10.13 0 12s.51 3.63 1.41 5.42l3.91-3.15z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.42 0 3.39 2.68 1.41 6.58l3.91 3.15c.94-2.83 3.57-4.98 6.68-4.98z"
          />
        </svg>
      );
    case 'facebook':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#1877F2"
            d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
          />
        </svg>
      );
    case 'bookmundi':
      return <Compass size={size} color="#0D9488" />;
    case 'tourradar':
    default:
      return <Globe size={size} color="#0284C7" />;
  }
}
