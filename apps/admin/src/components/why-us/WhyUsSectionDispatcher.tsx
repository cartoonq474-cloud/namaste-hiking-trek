import type { WhyUsSectionKind } from '../../lib/whyUsPresets';
import { WhyUsCertificationsHubSectionEditor } from './WhyUsCertificationsHubSectionEditor';
import { WhyUsComparisonMatrixSectionEditor } from './WhyUsComparisonMatrixSectionEditor';
import { WhyUsFaqSectionEditor } from './WhyUsFaqSectionEditor';
import { WhyUsFounderMessageSectionEditor } from './WhyUsFounderMessageSectionEditor';
import { WhyUsGearPackSectionEditor } from './WhyUsGearPackSectionEditor';
import { WhyUsHeroSectionEditor } from './WhyUsHeroSectionEditor';
import { WhyUsMountainLeadersSectionEditor } from './WhyUsMountainLeadersSectionEditor';
import { WhyUsPorterCharterSectionEditor } from './WhyUsPorterCharterSectionEditor';
import { WhyUsReviewsHubSectionEditor } from './WhyUsReviewsHubSectionEditor';
import { WhyUsSafetySystemSectionEditor } from './WhyUsSafetySystemSectionEditor';
import type { WhyUsSectionEditorBaseProps } from './WhyUsSectionIcons';
import { WhyUsTwelvePillarsSectionEditor } from './WhyUsTwelvePillarsSectionEditor';

export interface WhyUsSectionDispatcherProps extends WhyUsSectionEditorBaseProps {
  kind: WhyUsSectionKind;
}

export function WhyUsSectionDispatcher({ kind, ...props }: WhyUsSectionDispatcherProps) {
  switch (kind) {
    case 'why_us_hero_showcase':
      return <WhyUsHeroSectionEditor {...props} />;
    case 'why_us_founder_message':
      return <WhyUsFounderMessageSectionEditor {...props} />;
    case 'why_us_comparison_matrix':
      return <WhyUsComparisonMatrixSectionEditor {...props} />;
    case 'why_us_twelve_pillars':
      return <WhyUsTwelvePillarsSectionEditor {...props} />;
    case 'why_us_safety_system':
      return <WhyUsSafetySystemSectionEditor {...props} />;
    case 'why_us_porter_charter':
      return <WhyUsPorterCharterSectionEditor {...props} />;
    case 'why_us_gear_pack':
      return <WhyUsGearPackSectionEditor {...props} />;
    case 'why_us_mountain_leaders':
      return <WhyUsMountainLeadersSectionEditor {...props} />;
    case 'why_us_reviews_hub':
      return <WhyUsReviewsHubSectionEditor {...props} />;
    case 'why_us_certifications_hub':
      return <WhyUsCertificationsHubSectionEditor {...props} />;
    case 'why_us_faq_showcase':
      return <WhyUsFaqSectionEditor {...props} />;
    default:
      return null;
  }
}
