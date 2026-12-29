import type { NepalTourPackagesSectionKind } from '../../lib/nepalTourPackagesPresets';
import {
  TourPackagesHeroSectionEditor,
  type TourPackagesSectionEditorBaseProps,
} from './TourPackagesHeroSectionEditor';
import { TourPackagesGridSectionEditor } from './TourPackagesGridSectionEditor';

export interface TourPackagesSectionDispatcherProps
  extends TourPackagesSectionEditorBaseProps {
  kind: NepalTourPackagesSectionKind;
}

export function TourPackagesSectionDispatcher({
  kind,
  ...props
}: TourPackagesSectionDispatcherProps) {
  switch (kind) {
    case 'tour_packages_hero':
      return <TourPackagesHeroSectionEditor {...props} />;
    case 'tour_packages_grid':
      return <TourPackagesGridSectionEditor {...props} />;
    default:
      return null;
  }
}
