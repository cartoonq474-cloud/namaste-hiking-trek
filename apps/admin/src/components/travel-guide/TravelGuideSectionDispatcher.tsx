import type { TravelGuideSectionKind } from '../../lib/travelGuidePresets';
import { TravelGuideAmsSectionEditor } from './TravelGuideAmsSectionEditor';
import { TravelGuideCtaSectionEditor } from './TravelGuideCtaSectionEditor';
import { TravelGuideCurrencySectionEditor } from './TravelGuideCurrencySectionEditor';
import { TravelGuideEtiquetteSectionEditor } from './TravelGuideEtiquetteSectionEditor';
import { TravelGuideFaqsSectionEditor } from './TravelGuideFaqsSectionEditor';
import { TravelGuideFlightsSectionEditor } from './TravelGuideFlightsSectionEditor';
import { TravelGuideHeroSectionEditor } from './TravelGuideHeroSectionEditor';
import { TravelGuidePillarsSectionEditor } from './TravelGuidePillarsSectionEditor';
import { TravelGuideSeasonsSectionEditor } from './TravelGuideSeasonsSectionEditor';
import type { TravelGuideSectionEditorBaseProps } from './TravelGuideSectionIcons';
import { TravelGuideSidebarSectionEditor } from './TravelGuideSidebarSectionEditor';

export interface TravelGuideSectionDispatcherProps extends TravelGuideSectionEditorBaseProps {
  kind: TravelGuideSectionKind;
}

export function TravelGuideSectionDispatcher({
  kind,
  ...props
}: TravelGuideSectionDispatcherProps) {
  switch (kind) {
    case 'travel_guide_hero':
      return <TravelGuideHeroSectionEditor {...props} />;
    case 'travel_guide_pillars':
      return <TravelGuidePillarsSectionEditor {...props} />;
    case 'travel_guide_seasons':
      return <TravelGuideSeasonsSectionEditor {...props} />;
    case 'travel_guide_ams':
      return <TravelGuideAmsSectionEditor {...props} />;
    case 'travel_guide_currency':
      return <TravelGuideCurrencySectionEditor {...props} />;
    case 'travel_guide_etiquette':
      return <TravelGuideEtiquetteSectionEditor {...props} />;
    case 'travel_guide_flights':
      return <TravelGuideFlightsSectionEditor {...props} />;
    case 'travel_guide_faqs':
      return <TravelGuideFaqsSectionEditor {...props} />;
    case 'travel_guide_sidebar':
      return <TravelGuideSidebarSectionEditor {...props} />;
    case 'travel_guide_cta':
      return <TravelGuideCtaSectionEditor {...props} />;
    default:
      return null;
  }
}
