import type { TermsConditionsSectionKind } from '../../lib/termsConditionsPresets';
import { TermsBulletCardSectionEditor } from './TermsBulletCardSectionEditor';
import { TermsContractCardSectionEditor } from './TermsContractCardSectionEditor';
import { TermsGoverningLawContactSectionEditor } from './TermsGoverningLawContactSectionEditor';
import { TermsHeroSectionEditor } from './TermsHeroSectionEditor';
import { TermsNarrativeCardSectionEditor } from './TermsNarrativeCardSectionEditor';
import type { TermsSectionEditorBaseProps } from './TermsSectionIcons';

export interface TermsConditionsSectionDispatcherProps extends TermsSectionEditorBaseProps {
  kind: TermsConditionsSectionKind;
}

export function TermsConditionsSectionDispatcher({
  kind,
  ...props
}: TermsConditionsSectionDispatcherProps) {
  switch (kind) {
    case 'terms_hero_showcase':
      return <TermsHeroSectionEditor {...props} />;
    case 'terms_contract_card':
      return <TermsContractCardSectionEditor {...props} />;
    case 'terms_bullet_card':
      return <TermsBulletCardSectionEditor {...props} />;
    case 'terms_narrative_card':
      return <TermsNarrativeCardSectionEditor {...props} />;
    case 'terms_governing_law_contact':
      return <TermsGoverningLawContactSectionEditor {...props} />;
    default:
      return null;
  }
}
