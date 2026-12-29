import type { CsrSectionKind } from '../../lib/csrPresets';
import { CsrEducationGallerySectionEditor } from './CsrEducationGallerySectionEditor';
import { CsrFaqSectionEditor } from './CsrFaqSectionEditor';
import { CsrFeatureStorySectionEditor } from './CsrFeatureStorySectionEditor';
import { CsrFieldJournalSectionEditor } from './CsrFieldJournalSectionEditor';
import { CsrFounderStorySectionEditor } from './CsrFounderStorySectionEditor';
import { CsrHeroSectionEditor } from './CsrHeroSectionEditor';
import { CsrImpactLedgerSectionEditor } from './CsrImpactLedgerSectionEditor';
import { CsrPorterCharterSectionEditor } from './CsrPorterCharterSectionEditor';
import { CsrPrimaryRecordsSectionEditor } from './CsrPrimaryRecordsSectionEditor';
import type { CsrSectionEditorBaseProps } from './CsrSectionIcons';
import { CsrTrailVoicesSectionEditor } from './CsrTrailVoicesSectionEditor';

export interface CsrSectionDispatcherProps extends CsrSectionEditorBaseProps {
  kind: CsrSectionKind;
}

export function CsrSectionDispatcher({ kind, ...props }: CsrSectionDispatcherProps) {
  switch (kind) {
    case 'csr_hero_showcase':
      return <CsrHeroSectionEditor {...props} />;
    case 'csr_impact_ledger':
      return <CsrImpactLedgerSectionEditor {...props} />;
    case 'csr_founder_story':
      return <CsrFounderStorySectionEditor {...props} />;
    case 'csr_feature_story':
      return <CsrFeatureStorySectionEditor {...props} />;
    case 'csr_field_journal':
      return <CsrFieldJournalSectionEditor {...props} />;
    case 'csr_education_gallery':
      return <CsrEducationGallerySectionEditor {...props} />;
    case 'csr_trail_voices':
      return <CsrTrailVoicesSectionEditor {...props} />;
    case 'csr_primary_records':
      return <CsrPrimaryRecordsSectionEditor {...props} />;
    case 'csr_porter_charter':
      return <CsrPorterCharterSectionEditor {...props} />;
    case 'csr_faq_showcase':
      return <CsrFaqSectionEditor {...props} />;
    default:
      return null;
  }
}
