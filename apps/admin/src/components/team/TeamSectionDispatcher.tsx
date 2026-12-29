import type { TeamSectionKind } from '../../lib/teamPresets';
import { TeamCertificationsSectionEditor } from './TeamCertificationsSectionEditor';
import { TeamHeroSectionEditor } from './TeamHeroSectionEditor';
import { TeamPorterWelfareSectionEditor } from './TeamPorterWelfareSectionEditor';
import { TeamProfileGridSectionEditor } from './TeamProfileGridSectionEditor';
import { TeamReserveCtaSectionEditor } from './TeamReserveCtaSectionEditor';
import type { TeamSectionEditorBaseProps } from './TeamSectionIcons';
import { TeamSupportOperationsSectionEditor } from './TeamSupportOperationsSectionEditor';

export interface TeamSectionDispatcherProps extends TeamSectionEditorBaseProps {
  kind: TeamSectionKind;
}

export function TeamSectionDispatcher({ kind, ...props }: TeamSectionDispatcherProps) {
  switch (kind) {
    case 'team_hero_showcase':
      return <TeamHeroSectionEditor {...props} />;
    case 'team_leadership_grid':
      return <TeamProfileGridSectionEditor variant="team_leadership_grid" {...props} />;
    case 'team_guides_grid':
      return <TeamProfileGridSectionEditor variant="team_guides_grid" {...props} />;
    case 'team_porter_welfare':
      return <TeamPorterWelfareSectionEditor {...props} />;
    case 'team_support_operations':
      return <TeamSupportOperationsSectionEditor {...props} />;
    case 'team_certifications_safety':
      return <TeamCertificationsSectionEditor {...props} />;
    case 'team_reserve_cta':
      return <TeamReserveCtaSectionEditor {...props} />;
    default:
      return null;
  }
}
