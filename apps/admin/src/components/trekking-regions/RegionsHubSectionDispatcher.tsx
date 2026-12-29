import type { TrekkingRegionsSectionKind } from '../../lib/trekkingRegionsPresets';
import { RegionsHubComparisonTableSectionEditor } from './RegionsHubComparisonTableSectionEditor';
import { RegionsHubDirectoryVersusSectionEditor } from './RegionsHubDirectoryVersusSectionEditor';
import { RegionsHubFaqCtaSectionEditor } from './RegionsHubFaqCtaSectionEditor';
import { RegionsHubGuidesSectionEditor } from './RegionsHubGuidesSectionEditor';
import { RegionsHubHeroSectionEditor } from './RegionsHubHeroSectionEditor';
import { RegionsHubProfilesSectionEditor } from './RegionsHubProfilesSectionEditor';
import { RegionsHubQuickFinderSectionEditor } from './RegionsHubQuickFinderSectionEditor';
import { RegionsHubRangeExplorerSectionEditor } from './RegionsHubRangeExplorerSectionEditor';
import type { RegionsHubSectionEditorBaseProps } from './RegionsHubSectionIcons';
import { RegionsHubStyleSeasonsSectionEditor } from './RegionsHubStyleSeasonsSectionEditor';

export interface RegionsHubSectionDispatcherProps extends RegionsHubSectionEditorBaseProps {
  kind: TrekkingRegionsSectionKind;
}

export function RegionsHubSectionDispatcher({
  kind,
  ...props
}: RegionsHubSectionDispatcherProps) {
  switch (kind) {
    case 'regions_hub_hero':
      return <RegionsHubHeroSectionEditor {...props} />;
    case 'regions_hub_range_explorer':
      return <RegionsHubRangeExplorerSectionEditor {...props} />;
    case 'regions_hub_quick_finder':
      return <RegionsHubQuickFinderSectionEditor {...props} />;
    case 'regions_hub_comparison_table':
      return <RegionsHubComparisonTableSectionEditor {...props} />;
    case 'regions_hub_profiles':
      return <RegionsHubProfilesSectionEditor {...props} />;
    case 'regions_hub_style_seasons':
      return <RegionsHubStyleSeasonsSectionEditor {...props} />;
    case 'regions_hub_directory_versus':
      return <RegionsHubDirectoryVersusSectionEditor {...props} />;
    case 'regions_hub_guide_perspectives':
      return <RegionsHubGuidesSectionEditor {...props} />;
    case 'regions_hub_faq_cta':
      return <RegionsHubFaqCtaSectionEditor {...props} />;
    default:
      return null;
  }
}
