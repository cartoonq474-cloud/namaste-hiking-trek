import type { FixedDeparturesSectionKind } from '../../lib/fixedDeparturesPresets';
import { FixedDeparturesFaqSectionEditor } from './FixedDeparturesFaqSectionEditor';
import {
  FixedDeparturesHeroSectionEditor,
  type FixedDeparturesSectionEditorBaseProps,
} from './FixedDeparturesHeroSectionEditor';
import { FixedDeparturesHowItWorksSectionEditor } from './FixedDeparturesHowItWorksSectionEditor';
import { FixedDeparturesWorkspaceSectionEditor } from './FixedDeparturesWorkspaceSectionEditor';

export interface FixedDeparturesSectionDispatcherProps
  extends FixedDeparturesSectionEditorBaseProps {
  kind: FixedDeparturesSectionKind;
}

export function FixedDeparturesSectionDispatcher({
  kind,
  ...props
}: FixedDeparturesSectionDispatcherProps) {
  switch (kind) {
    case 'fixed_departures_hero':
      return <FixedDeparturesHeroSectionEditor {...props} />;
    case 'fixed_departures_workspace':
      return <FixedDeparturesWorkspaceSectionEditor {...props} />;
    case 'fixed_departures_how_it_works':
      return <FixedDeparturesHowItWorksSectionEditor {...props} />;
    case 'fixed_departures_faq':
      return <FixedDeparturesFaqSectionEditor {...props} />;
    default:
      return null;
  }
}
