import type { PrivacyPolicySectionKind } from '../../lib/privacyPolicyPresets';
import { PrivacyBulletCardSectionEditor } from './PrivacyBulletCardSectionEditor';
import { PrivacyCommitmentSectionEditor } from './PrivacyCommitmentSectionEditor';
import { PrivacyHeroSectionEditor } from './PrivacyHeroSectionEditor';
import { PrivacyNarrativeCardSectionEditor } from './PrivacyNarrativeCardSectionEditor';
import { PrivacyRightsContactSectionEditor } from './PrivacyRightsContactSectionEditor';
import type { PrivacySectionEditorBaseProps } from './PrivacySectionIcons';

export interface PrivacyPolicySectionDispatcherProps extends PrivacySectionEditorBaseProps {
  kind: PrivacyPolicySectionKind;
}

export function PrivacyPolicySectionDispatcher({
  kind,
  ...props
}: PrivacyPolicySectionDispatcherProps) {
  switch (kind) {
    case 'privacy_hero_showcase':
      return <PrivacyHeroSectionEditor {...props} />;
    case 'privacy_commitment_card':
      return <PrivacyCommitmentSectionEditor {...props} />;
    case 'privacy_bullet_card':
      return <PrivacyBulletCardSectionEditor {...props} />;
    case 'privacy_narrative_card':
      return <PrivacyNarrativeCardSectionEditor {...props} />;
    case 'privacy_rights_contact':
      return <PrivacyRightsContactSectionEditor {...props} />;
    default:
      return null;
  }
}
