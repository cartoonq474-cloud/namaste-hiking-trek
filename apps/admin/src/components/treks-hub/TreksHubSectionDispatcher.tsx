import type { TreksHubSectionKind } from '../../lib/treksHubPresets';
import { TreksHubComparisonSectionEditor } from './TreksHubComparisonSectionEditor';
import { TreksHubCustomCtaSectionEditor } from './TreksHubCustomCtaSectionEditor';
import { TreksHubFaqSectionEditor } from './TreksHubFaqSectionEditor';
import { TreksHubFilterSectionEditor } from './TreksHubFilterSectionEditor';
import { TreksHubHeroSectionEditor } from './TreksHubHeroSectionEditor';
import type { TreksHubSectionEditorBaseProps } from './TreksHubIcons';
import { TreksHubListingSectionEditor } from './TreksHubListingSectionEditor';
import { TreksHubPreparationSectionEditor } from './TreksHubPreparationSectionEditor';
import { TreksHubSeasonsSectionEditor } from './TreksHubSeasonsSectionEditor';
import { TreksHubWhyBookSectionEditor } from './TreksHubWhyBookSectionEditor';

export interface TreksHubSectionDispatcherProps
  extends TreksHubSectionEditorBaseProps {
  kind: TreksHubSectionKind;
}

export function TreksHubSectionDispatcher({
  kind,
  ...props
}: TreksHubSectionDispatcherProps) {
  switch (kind) {
    case 'treks_hub_hero':
      return <TreksHubHeroSectionEditor {...props} />;
    case 'treks_hub_filter':
      return <TreksHubFilterSectionEditor {...props} />;
    case 'treks_hub_listing':
      return <TreksHubListingSectionEditor {...props} />;
    case 'treks_hub_comparison':
      return <TreksHubComparisonSectionEditor {...props} />;
    case 'treks_hub_seasons':
      return <TreksHubSeasonsSectionEditor {...props} />;
    case 'treks_hub_preparation':
      return <TreksHubPreparationSectionEditor {...props} />;
    case 'treks_hub_why_book':
      return <TreksHubWhyBookSectionEditor {...props} />;
    case 'treks_hub_faq':
      return <TreksHubFaqSectionEditor {...props} />;
    case 'treks_hub_custom_cta':
      return <TreksHubCustomCtaSectionEditor {...props} />;
    default:
      return null;
  }
}
