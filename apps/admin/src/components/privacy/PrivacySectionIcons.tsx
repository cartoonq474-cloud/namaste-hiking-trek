import {
  Activity,
  Camera,
  CreditCard,
  FileText,
  Globe,
  HelpCircle,
  Layers,
  Lock,
  Shield,
  Users,
} from 'lucide-react';
import type { PrivacyCalloutTone, PrivacyIconKey } from '../../lib/privacyPolicyPresets';

export interface PrivacySectionEditorBaseProps {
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

export const PRIVACY_ICON_OPTIONS: Array<{ value: PrivacyIconKey; label: string }> = [
  { value: 'shield', label: 'Shield (Commitment)' },
  { value: 'file_text', label: 'Document (Collection)' },
  { value: 'layers', label: 'Layers (Data Usage)' },
  { value: 'activity', label: 'Medical Pulse (Safety)' },
  { value: 'credit_card', label: 'Card (Payment Security)' },
  { value: 'users', label: 'Users (Third Parties)' },
  { value: 'camera', label: 'Camera (Media Consent)' },
  { value: 'help_circle', label: 'Help Circle (Rights)' },
  { value: 'lock', label: 'Lock (Encryption)' },
  { value: 'globe', label: 'Globe (Compliance)' },
];

export const PRIVACY_CALLOUT_TONE_OPTIONS: Array<{
  value: PrivacyCalloutTone;
  label: string;
  hex: string;
}> = [
  { value: 'emerald', label: 'Emerald (#10b981)', hex: '#10b981' },
  { value: 'blue', label: 'Info Blue (#3b82f6)', hex: '#3b82f6' },
  { value: 'amber', label: 'Notice Amber (#f59e0b)', hex: '#f59e0b' },
];

export function PrivacyIcon({
  name,
  size = 20,
}: {
  name: PrivacyIconKey;
  size?: number;
}) {
  switch (name) {
    case 'shield':
      return <Shield size={size} />;
    case 'file_text':
      return <FileText size={size} />;
    case 'layers':
      return <Layers size={size} />;
    case 'activity':
      return <Activity size={size} />;
    case 'credit_card':
      return <CreditCard size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'camera':
      return <Camera size={size} />;
    case 'help_circle':
      return <HelpCircle size={size} />;
    case 'lock':
      return <Lock size={size} />;
    case 'globe':
      return <Globe size={size} />;
    default:
      return <Shield size={size} />;
  }
}
