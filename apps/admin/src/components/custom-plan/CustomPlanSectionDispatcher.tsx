import type { CustomPlanSectionKind } from '../../lib/customPlanPresets';
import { CustomPlanDestinationsSectionEditor } from './CustomPlanDestinationsSectionEditor';
import { CustomPlanFormSectionEditor } from './CustomPlanFormSectionEditor';
import {
  CustomPlanHeroSectionEditor,
  CustomPlanSectionEditorBaseProps,
} from './CustomPlanHeroSectionEditor';
import { CustomPlanJourneyGuideSectionEditor } from './CustomPlanJourneyGuideSectionEditor';

export interface CustomPlanSectionDispatcherProps extends CustomPlanSectionEditorBaseProps {
  kind: CustomPlanSectionKind;
}

export function CustomPlanSectionDispatcher({
  kind,
  ...props
}: CustomPlanSectionDispatcherProps) {
  switch (kind) {
    case 'custom_plan_hero':
      return <CustomPlanHeroSectionEditor {...props} />;
    case 'custom_plan_form':
      return <CustomPlanFormSectionEditor {...props} />;
    case 'custom_plan_destinations':
      return <CustomPlanDestinationsSectionEditor {...props} />;
    case 'custom_plan_journey_guide':
      return <CustomPlanJourneyGuideSectionEditor {...props} />;
    default:
      return null;
  }
}
