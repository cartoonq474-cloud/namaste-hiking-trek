import type { TravelInsuranceSectionKind } from '../../lib/travelInsurancePresets';
import { TravelInsuranceAltitudeTableSectionEditor } from './TravelInsuranceAltitudeTableSectionEditor';
import { TravelInsuranceCalloutSectionEditor } from './TravelInsuranceCalloutSectionEditor';
import { TravelInsuranceCoverageSectionEditor } from './TravelInsuranceCoverageSectionEditor';
import { TravelInsuranceFaqsSectionEditor } from './TravelInsuranceFaqsSectionEditor';
import { TravelInsuranceHeroSectionEditor } from './TravelInsuranceHeroSectionEditor';
import { TravelInsuranceProvidersSectionEditor } from './TravelInsuranceProvidersSectionEditor';
import { TravelInsuranceRescueProtocolSectionEditor } from './TravelInsuranceRescueProtocolSectionEditor';
import type { TravelInsuranceSectionEditorBaseProps } from './TravelInsuranceSectionIcons';
import { TravelInsuranceSidebarSectionEditor } from './TravelInsuranceSidebarSectionEditor';

export interface TravelInsuranceSectionDispatcherProps
  extends TravelInsuranceSectionEditorBaseProps {
  kind: TravelInsuranceSectionKind;
}

export function TravelInsuranceSectionDispatcher({
  kind,
  ...props
}: TravelInsuranceSectionDispatcherProps) {
  switch (kind) {
    case 'travel_insurance_hero':
      return <TravelInsuranceHeroSectionEditor {...props} />;
    case 'travel_insurance_callout':
      return <TravelInsuranceCalloutSectionEditor {...props} />;
    case 'travel_insurance_coverage':
      return <TravelInsuranceCoverageSectionEditor {...props} />;
    case 'travel_insurance_altitude_table':
      return <TravelInsuranceAltitudeTableSectionEditor {...props} />;
    case 'travel_insurance_providers':
      return <TravelInsuranceProvidersSectionEditor {...props} />;
    case 'travel_insurance_rescue_protocol':
      return <TravelInsuranceRescueProtocolSectionEditor {...props} />;
    case 'travel_insurance_faqs':
      return <TravelInsuranceFaqsSectionEditor {...props} />;
    case 'travel_insurance_sidebar':
      return <TravelInsuranceSidebarSectionEditor {...props} />;
    default:
      return null;
  }
}
