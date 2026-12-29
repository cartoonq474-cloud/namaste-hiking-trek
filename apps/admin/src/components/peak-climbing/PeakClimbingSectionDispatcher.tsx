import type { PeakClimbingSectionKind } from '../../lib/peakClimbingPresets';
import { PeakClimbingCompareSectionEditor } from './PeakClimbingCompareSectionEditor';
import { PeakClimbingExpeditionsSectionEditor } from './PeakClimbingExpeditionsSectionEditor';
import { PeakClimbingExperiencesSectionEditor } from './PeakClimbingExperiencesSectionEditor';
import { PeakClimbingFaqSectionEditor } from './PeakClimbingFaqSectionEditor';
import { PeakClimbingGuideSectionEditor } from './PeakClimbingGuideSectionEditor';
import { PeakClimbingHeroSectionEditor } from './PeakClimbingHeroSectionEditor';
import { PeakClimbingLogisticsSectionEditor } from './PeakClimbingLogisticsSectionEditor';
import type { PeakClimbingSectionEditorBaseProps } from './PeakClimbingSectionIcons';
import { PeakClimbingTrustBandSectionEditor } from './PeakClimbingTrustBandSectionEditor';

export interface PeakClimbingSectionDispatcherProps
  extends PeakClimbingSectionEditorBaseProps {
  kind: PeakClimbingSectionKind;
}

export function PeakClimbingSectionDispatcher({
  kind,
  ...props
}: PeakClimbingSectionDispatcherProps) {
  switch (kind) {
    case 'peak_climbing_hero':
      return <PeakClimbingHeroSectionEditor {...props} />;
    case 'peak_climbing_expeditions':
      return <PeakClimbingExpeditionsSectionEditor {...props} />;
    case 'peak_climbing_compare':
      return <PeakClimbingCompareSectionEditor {...props} />;
    case 'peak_climbing_experiences':
      return <PeakClimbingExperiencesSectionEditor {...props} />;
    case 'peak_climbing_guide':
      return <PeakClimbingGuideSectionEditor {...props} />;
    case 'peak_climbing_logistics':
      return <PeakClimbingLogisticsSectionEditor {...props} />;
    case 'peak_climbing_trust_band':
      return <PeakClimbingTrustBandSectionEditor {...props} />;
    case 'peak_climbing_faq':
      return <PeakClimbingFaqSectionEditor {...props} />;
    default:
      return null;
  }
}
