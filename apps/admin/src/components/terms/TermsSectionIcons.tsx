import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CreditCard,
  FileText,
  Globe,
  Heart,
  Landmark,
  Shield,
  XCircle,
} from 'lucide-react';
import type { TermsCalloutTone, TermsIconKey } from '../../lib/termsConditionsPresets';

export const TERMS_ICON_OPTIONS: Array<{ value: TermsIconKey; label: string }> = [
  { value: 'file_text', label: 'Contract Document' },
  { value: 'credit_card', label: 'Booking & Deposit' },
  { value: 'x_circle', label: 'Cancellation Policy' },
  { value: 'shield', label: 'Insurance & Safety' },
  { value: 'cloud', label: 'Mountain Weather' },
  { value: 'heart', label: 'Porter & Staff Welfare' },
  { value: 'globe', label: 'Passport & Visa' },
  { value: 'landmark', label: 'Governing Law / Court' },
  { value: 'alert_triangle', label: 'Important Notice' },
  { value: 'check_circle', label: 'Verified Standard' },
];

export const TERMS_CALLOUT_TONE_OPTIONS: Array<{
  value: TermsCalloutTone;
  label: string;
  swatch: string;
}> = [
  { value: 'emerald', label: 'Emerald (Operational)', swatch: '#10b981' },
  { value: 'red', label: 'Red (Mandatory Alert)', swatch: '#ef4444' },
  { value: 'blue', label: 'Blue (Operations Contact)', swatch: '#3b82f6' },
  { value: 'amber', label: 'Amber (Advisory)', swatch: '#f59e0b' },
];

export function TermsIcon({
  name,
  size = 20,
}: {
  name: TermsIconKey;
  size?: number;
}) {
  switch (name) {
    case 'credit_card':
      return <CreditCard size={size} />;
    case 'x_circle':
      return <XCircle size={size} />;
    case 'shield':
      return <Shield size={size} />;
    case 'cloud':
      return <Cloud size={size} />;
    case 'heart':
      return <Heart size={size} />;
    case 'globe':
      return <Globe size={size} />;
    case 'landmark':
      return <Landmark size={size} />;
    case 'alert_triangle':
      return <AlertTriangle size={size} />;
    case 'check_circle':
      return <CheckCircle2 size={size} />;
    case 'file_text':
    default:
      return <FileText size={size} />;
  }
}

export interface TermsSectionEditorBaseProps {
  sectionKey?: string;
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  onChange: (patch: {
    heading?: string | null;
    subheading?: string | null;
    contentJson?: Record<string, unknown>;
  }) => void;
  allowModeSwitch?: boolean;
  onSwitchToStandard?: () => void;
}
