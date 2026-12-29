import type { MedicalKitSectionKind } from '../../lib/medicalKitPresets';
import { MedicalKitAltitudeMedsSectionEditor } from './MedicalKitAltitudeMedsSectionEditor';
import { MedicalKitCategoryGridSectionEditor } from './MedicalKitCategoryGridSectionEditor';
import { MedicalKitFaqCtaSectionEditor } from './MedicalKitFaqCtaSectionEditor';
import { MedicalKitHeroSectionEditor } from './MedicalKitHeroSectionEditor';
import { MedicalKitOverviewSectionEditor } from './MedicalKitOverviewSectionEditor';
import type { MedicalKitSectionEditorBaseProps } from './MedicalKitSectionIcons';

export interface MedicalKitSectionDispatcherProps extends MedicalKitSectionEditorBaseProps {
  kind: MedicalKitSectionKind;
}

export function MedicalKitSectionDispatcher({
  kind,
  ...props
}: MedicalKitSectionDispatcherProps) {
  switch (kind) {
    case 'medkit_hero_showcase':
      return <MedicalKitHeroSectionEditor {...props} />;
    case 'medkit_overview_disclaimer':
      return <MedicalKitOverviewSectionEditor {...props} />;
    case 'medkit_altitude_meds':
      return <MedicalKitAltitudeMedsSectionEditor {...props} />;
    case 'medkit_pain_relief':
    case 'medkit_stomach_care':
    case 'medkit_blister_care':
    case 'medkit_water_sanitation':
      return <MedicalKitCategoryGridSectionEditor kind={kind} {...props} />;
    case 'medkit_faq_cta':
      return <MedicalKitFaqCtaSectionEditor {...props} />;
    default:
      return null;
  }
}
