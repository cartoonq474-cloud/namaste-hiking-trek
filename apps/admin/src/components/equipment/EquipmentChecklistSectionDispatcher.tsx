import type { EquipmentChecklistSectionKind } from '../../lib/equipmentChecklistPresets';
import {
  EquipmentAllCategoriesSectionEditor,
  EquipmentCategorySectionEditor,
} from './EquipmentCategorySectionEditor';
import { EquipmentHeroSectionEditor } from './EquipmentHeroSectionEditor';
import { EquipmentProgressTrackerSectionEditor } from './EquipmentProgressTrackerSectionEditor';
import { EquipmentRentalGuideSectionEditor } from './EquipmentRentalGuideSectionEditor';
import type { EquipmentSectionEditorBaseProps } from './EquipmentSectionIcons';
import { EquipmentSidebarNavSectionEditor } from './EquipmentSidebarNavSectionEditor';

export interface EquipmentChecklistSectionDispatcherProps
  extends EquipmentSectionEditorBaseProps {
  kind: EquipmentChecklistSectionKind;
}

export function EquipmentChecklistSectionDispatcher({
  kind,
  ...props
}: EquipmentChecklistSectionDispatcherProps) {
  switch (kind) {
    case 'equipment_hero_showcase':
      return <EquipmentHeroSectionEditor {...props} />;
    case 'equipment_progress_tracker':
      return <EquipmentProgressTrackerSectionEditor {...props} />;
    case 'equipment_checklist_category':
      return <EquipmentCategorySectionEditor {...props} />;
    case 'equipment_checklist_all':
      return <EquipmentAllCategoriesSectionEditor {...props} />;
    case 'equipment_rental_guide':
      return <EquipmentRentalGuideSectionEditor {...props} />;
    case 'equipment_sidebar_nav':
      return <EquipmentSidebarNavSectionEditor {...props} />;
    default:
      return null;
  }
}
