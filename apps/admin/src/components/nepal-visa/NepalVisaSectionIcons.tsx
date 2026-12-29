import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Globe,
  HelpCircle,
  Home,
  Info,
  MapPin,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import type { NepalVisaIconKey } from '../../lib/nepalVisaPresets';
import type { PageSectionItem } from '../ui/PageSectionBuilder';

export interface NepalVisaSectionEditorBaseProps {
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: Partial<PageSectionItem>) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}

export const NEPAL_VISA_ICON_OPTIONS: Array<{ value: NepalVisaIconKey; label: string }> = [
  { value: 'passport', label: 'Passport / Book' },
  { value: 'hotel', label: 'Hotel / Home' },
  { value: 'credit_card', label: 'Cash / Card' },
  { value: 'plane', label: 'Flight / Airport' },
  { value: 'check_circle', label: 'Exempt / Check Circle' },
  { value: 'globe', label: 'SAARC / Globe' },
  { value: 'alert_triangle', label: 'Advance Visa / Warning' },
  { value: 'map_pin', label: 'Immigration Office / Pin' },
  { value: 'clock', label: 'Duration / Clock' },
  { value: 'file_text', label: 'Document / Form' },
  { value: 'help_circle', label: 'FAQ / Help' },
  { value: 'info', label: 'Info Advice' },
  { value: 'shield', label: 'Safety / Shield' },
  { value: 'calendar', label: 'Calendar / Dates' },
];

export function renderNepalVisaIcon(
  icon: NepalVisaIconKey,
  size = 17,
  color?: string
) {
  const props = { size, strokeWidth: 2.1, ...(color ? { color } : {}) };
  switch (icon) {
    case 'passport':
      return <BookOpen {...props} />;
    case 'hotel':
      return <Home {...props} />;
    case 'credit_card':
      return <CreditCard {...props} />;
    case 'plane':
      return <Plane {...props} />;
    case 'check_circle':
      return <CheckCircle2 {...props} />;
    case 'globe':
      return <Globe {...props} />;
    case 'alert_triangle':
      return <AlertTriangle {...props} />;
    case 'map_pin':
      return <MapPin {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'file_text':
      return <FileText {...props} />;
    case 'help_circle':
      return <HelpCircle {...props} />;
    case 'shield':
      return <ShieldCheck {...props} />;
    case 'calendar':
      return <Calendar {...props} />;
    case 'info':
    default:
      return <Info {...props} />;
  }
}
