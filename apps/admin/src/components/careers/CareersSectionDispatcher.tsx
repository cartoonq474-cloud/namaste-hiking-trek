import type { CareersSectionKind } from '../../lib/careersPresets';
import { CareersApplicationModalSectionEditor } from './CareersApplicationModalSectionEditor';
import { CareersHeroSectionEditor } from './CareersHeroSectionEditor';
import { CareersHiringFaqSectionEditor } from './CareersHiringFaqSectionEditor';
import { CareersOpenPositionsSectionEditor } from './CareersOpenPositionsSectionEditor';
import { CareersPerksBenefitsSectionEditor } from './CareersPerksBenefitsSectionEditor';
import type { CareersSectionEditorBaseProps } from './CareersSectionIcons';
import { CareersTeamTestimonialsSectionEditor } from './CareersTeamTestimonialsSectionEditor';
import { CareersValuesSectionEditor } from './CareersValuesSectionEditor';

export interface CareersSectionDispatcherProps extends CareersSectionEditorBaseProps {
  kind: CareersSectionKind;
}

export function CareersSectionDispatcher({ kind, ...props }: CareersSectionDispatcherProps) {
  switch (kind) {
    case 'careers_hero_showcase':
      return <CareersHeroSectionEditor {...props} />;
    case 'careers_values_grid':
      return <CareersValuesSectionEditor {...props} />;
    case 'careers_open_positions':
      return <CareersOpenPositionsSectionEditor {...props} />;
    case 'careers_perks_benefits':
      return <CareersPerksBenefitsSectionEditor {...props} />;
    case 'careers_team_testimonials':
      return <CareersTeamTestimonialsSectionEditor {...props} />;
    case 'careers_hiring_faq':
      return <CareersHiringFaqSectionEditor {...props} />;
    case 'careers_application_modal':
      return <CareersApplicationModalSectionEditor {...props} />;
    default:
      return null;
  }
}
