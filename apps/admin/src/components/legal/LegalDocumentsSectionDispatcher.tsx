import type { LegalDocumentsSectionKind } from '../../lib/legalDocumentsPresets';
import { LegalDocumentScansSectionEditor } from './LegalDocumentScansSectionEditor';
import { LegalFaqSectionEditor } from './LegalFaqSectionEditor';
import { LegalHeadquartersSectionEditor } from './LegalHeadquartersSectionEditor';
import { LegalHeroSectionEditor } from './LegalHeroSectionEditor';
import { LegalLicenseMatrixSectionEditor } from './LegalLicenseMatrixSectionEditor';
import type { LegalSectionEditorBaseProps } from './LegalSectionIcons';
import { LegalTravelerProtectionSectionEditor } from './LegalTravelerProtectionSectionEditor';

export interface LegalDocumentsSectionDispatcherProps extends LegalSectionEditorBaseProps {
  kind: LegalDocumentsSectionKind;
}

export function LegalDocumentsSectionDispatcher({
  kind,
  ...props
}: LegalDocumentsSectionDispatcherProps) {
  switch (kind) {
    case 'legal_hero_showcase':
      return <LegalHeroSectionEditor {...props} />;
    case 'legal_license_matrix':
      return <LegalLicenseMatrixSectionEditor {...props} />;
    case 'legal_document_scans':
      return <LegalDocumentScansSectionEditor {...props} />;
    case 'legal_traveler_protection':
      return <LegalTravelerProtectionSectionEditor {...props} />;
    case 'legal_headquarters':
      return <LegalHeadquartersSectionEditor {...props} />;
    case 'legal_faq_showcase':
      return <LegalFaqSectionEditor {...props} />;
    default:
      return null;
  }
}
