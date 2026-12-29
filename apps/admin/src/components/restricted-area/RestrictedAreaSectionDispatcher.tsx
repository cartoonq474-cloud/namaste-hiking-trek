import type { RestrictedAreaSectionKind } from '../../lib/restrictedAreaPresets';
import { RestrictedAreaBestTreksSectionEditor } from './RestrictedAreaBestTreksSectionEditor';
import { RestrictedAreaCompareSectionEditor } from './RestrictedAreaCompareSectionEditor';
import { RestrictedAreaExperiencesSectionEditor } from './RestrictedAreaExperiencesSectionEditor';
import { RestrictedAreaFaqSectionEditor } from './RestrictedAreaFaqSectionEditor';
import { RestrictedAreaGuideSectionEditor } from './RestrictedAreaGuideSectionEditor';
import { RestrictedAreaHeroSectionEditor } from './RestrictedAreaHeroSectionEditor';
import { RestrictedAreaLogisticsSectionEditor } from './RestrictedAreaLogisticsSectionEditor';
import type { RestrictedAreaSectionEditorBaseProps } from './RestrictedAreaSectionIcons';
import { RestrictedAreaTrustBandSectionEditor } from './RestrictedAreaTrustBandSectionEditor';

export interface RestrictedAreaSectionDispatcherProps
  extends RestrictedAreaSectionEditorBaseProps {
  kind: RestrictedAreaSectionKind;
}

export function RestrictedAreaSectionDispatcher({
  kind,
  ...props
}: RestrictedAreaSectionDispatcherProps) {
  switch (kind) {
    case 'restricted_area_hero':
      return <RestrictedAreaHeroSectionEditor {...props} />;
    case 'restricted_area_best_treks':
      return <RestrictedAreaBestTreksSectionEditor {...props} />;
    case 'restricted_area_compare':
      return <RestrictedAreaCompareSectionEditor {...props} />;
    case 'restricted_area_experiences':
      return <RestrictedAreaExperiencesSectionEditor {...props} />;
    case 'restricted_area_guide':
      return <RestrictedAreaGuideSectionEditor {...props} />;
    case 'restricted_area_logistics':
      return <RestrictedAreaLogisticsSectionEditor {...props} />;
    case 'restricted_area_trust_band':
      return <RestrictedAreaTrustBandSectionEditor {...props} />;
    case 'restricted_area_faq':
      return <RestrictedAreaFaqSectionEditor {...props} />;
    default:
      return null;
  }
}
