import type { ReviewsPageSectionKind } from '../../lib/reviewsPagePresets';
import { ReviewsFaqSectionEditor } from './ReviewsFaqSectionEditor';
import { ReviewsGuideLeaderboardSectionEditor } from './ReviewsGuideLeaderboardSectionEditor';
import { ReviewsHeroSectionEditor } from './ReviewsHeroSectionEditor';
import { ReviewsPlatformsSectionEditor } from './ReviewsPlatformsSectionEditor';
import type { ReviewsSectionEditorBaseProps } from './ReviewsSectionHelpers';
import { ReviewsSubmissionModalSectionEditor } from './ReviewsSubmissionModalSectionEditor';
import { ReviewsVerifiedGridSectionEditor } from './ReviewsVerifiedGridSectionEditor';
import { ReviewsVideoStoriesSectionEditor } from './ReviewsVideoStoriesSectionEditor';

export interface ReviewsPageSectionDispatcherProps extends ReviewsSectionEditorBaseProps {
  kind: ReviewsPageSectionKind;
}

export function ReviewsPageSectionDispatcher({
  kind,
  ...props
}: ReviewsPageSectionDispatcherProps) {
  switch (kind) {
    case 'reviews_hero_showcase':
      return <ReviewsHeroSectionEditor {...props} />;
    case 'reviews_platform_badges':
      return <ReviewsPlatformsSectionEditor {...props} />;
    case 'reviews_video_stories':
      return <ReviewsVideoStoriesSectionEditor {...props} />;
    case 'reviews_verified_grid':
      return <ReviewsVerifiedGridSectionEditor {...props} />;
    case 'reviews_guide_leaderboard':
      return <ReviewsGuideLeaderboardSectionEditor {...props} />;
    case 'reviews_faq_accordion':
      return <ReviewsFaqSectionEditor {...props} />;
    case 'reviews_submission_modal':
      return <ReviewsSubmissionModalSectionEditor {...props} />;
    default:
      return null;
  }
}
