import type { NepalVisaSectionKind } from '../../lib/nepalVisaPresets';
import { NepalVisaAirportStepsSectionEditor } from './NepalVisaAirportStepsSectionEditor';
import { NepalVisaDocumentsSectionEditor } from './NepalVisaDocumentsSectionEditor';
import { NepalVisaEligibilitySectionEditor } from './NepalVisaEligibilitySectionEditor';
import { NepalVisaExtensionSectionEditor } from './NepalVisaExtensionSectionEditor';
import { NepalVisaFaqSectionEditor } from './NepalVisaFaqSectionEditor';
import { NepalVisaFeesSectionEditor } from './NepalVisaFeesSectionEditor';
import { NepalVisaHeroSectionEditor } from './NepalVisaHeroSectionEditor';
import type { NepalVisaSectionEditorBaseProps } from './NepalVisaSectionIcons';
import { NepalVisaSidebarSectionEditor } from './NepalVisaSidebarSectionEditor';

export interface NepalVisaSectionDispatcherProps extends NepalVisaSectionEditorBaseProps {
  kind: NepalVisaSectionKind;
}

export function NepalVisaSectionDispatcher({
  kind,
  ...props
}: NepalVisaSectionDispatcherProps) {
  switch (kind) {
    case 'nepal_visa_hero':
      return <NepalVisaHeroSectionEditor {...props} />;
    case 'nepal_visa_fees':
      return <NepalVisaFeesSectionEditor {...props} />;
    case 'nepal_visa_airport_steps':
      return <NepalVisaAirportStepsSectionEditor {...props} />;
    case 'nepal_visa_documents':
      return <NepalVisaDocumentsSectionEditor {...props} />;
    case 'nepal_visa_eligibility':
      return <NepalVisaEligibilitySectionEditor {...props} />;
    case 'nepal_visa_extension':
      return <NepalVisaExtensionSectionEditor {...props} />;
    case 'nepal_visa_faqs':
      return <NepalVisaFaqSectionEditor {...props} />;
    case 'nepal_visa_sidebar':
      return <NepalVisaSidebarSectionEditor {...props} />;
    default:
      return null;
  }
}
