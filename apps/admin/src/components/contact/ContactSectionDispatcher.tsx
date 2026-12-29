import type { ContactSectionKind } from '../../lib/contactPresets';
import { ContactChannelsSectionEditor } from './ContactChannelsSectionEditor';
import { ContactFaqCtaSectionEditor } from './ContactFaqCtaSectionEditor';
import {
  ContactHeroSectionEditor,
  type ContactSectionEditorBaseProps,
} from './ContactHeroSectionEditor';
import { ContactOfficeMapSectionEditor } from './ContactOfficeMapSectionEditor';
import { ContactWorkspaceSectionEditor } from './ContactWorkspaceSectionEditor';

export interface ContactSectionDispatcherProps extends ContactSectionEditorBaseProps {
  kind: ContactSectionKind;
}

export function ContactSectionDispatcher({ kind, ...props }: ContactSectionDispatcherProps) {
  switch (kind) {
    case 'contact_hero_showcase':
      return <ContactHeroSectionEditor {...props} />;
    case 'contact_channels_strip':
      return <ContactChannelsSectionEditor {...props} />;
    case 'contact_workspace_split':
      return <ContactWorkspaceSectionEditor {...props} />;
    case 'contact_office_map':
      return <ContactOfficeMapSectionEditor {...props} />;
    case 'contact_faq_cta':
      return <ContactFaqCtaSectionEditor {...props} />;
    default:
      return null;
  }
}
