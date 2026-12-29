import type { GuideProfileSectionKind } from '../../lib/guideProfilePresets';
import { GuideProfileBioDetailsSectionEditor } from './GuideProfileBioDetailsSectionEditor';
import { GuideProfileCtaSectionEditor } from './GuideProfileCtaSectionEditor';
import {
  GuideProfileHeroSectionEditor,
  GuideProfileSectionEditorBaseProps,
} from './GuideProfileHeroSectionEditor';
import { GuideProfileReviewsSectionEditor } from './GuideProfileReviewsSectionEditor';
import { GuideProfileTreksSectionEditor } from './GuideProfileTreksSectionEditor';

export interface GuideProfileSectionDispatcherProps extends GuideProfileSectionEditorBaseProps {
  kind: GuideProfileSectionKind;
}

export function GuideProfileSectionDispatcher({
  kind,
  ...props
}: GuideProfileSectionDispatcherProps) {
  switch (kind) {
    case 'guide_profile_hero':
      return <GuideProfileHeroSectionEditor {...props} />;
    case 'guide_profile_bio_details':
      return <GuideProfileBioDetailsSectionEditor {...props} />;
    case 'guide_profile_treks':
      return <GuideProfileTreksSectionEditor {...props} />;
    case 'guide_profile_reviews':
      return <GuideProfileReviewsSectionEditor {...props} />;
    case 'guide_profile_cta':
      return <GuideProfileCtaSectionEditor {...props} />;
    default:
      return null;
  }
}
