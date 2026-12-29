import {
  Activity,
  AlertTriangle,
  Building2,
  CheckSquare,
  CircleDollarSign,
  Compass,
  FileCheck2,
  Globe,
  HelpCircle,
  Info,
  MessageSquare,
  Mountain,
  MountainSnow,
  Shield,
  ShieldCheck,
  ShieldPlus,
  Trees,
} from 'lucide-react';
import type { TravelInsuranceIconKey } from '../../lib/travelInsurancePresets';

export interface TravelInsuranceSectionEditorBaseProps {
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

export const TRAVEL_INSURANCE_ICON_OPTIONS: Array<{
  value: TravelInsuranceIconKey;
  label: string;
}> = [
  { value: 'shield_check', label: 'Shield Check (Policy / Cover)' },
  { value: 'shield_plus', label: 'Shield Plus (Medical Rescue)' },
  { value: 'shield', label: 'Shield (Insurers)' },
  { value: 'mountain', label: 'Mountain (High Altitude)' },
  { value: 'mountain_snow', label: 'Snow Peak (Mountaineering)' },
  { value: 'trees', label: 'Trees (Foothill / Valley)' },
  { value: 'dollar_circle', label: 'Dollar Circle (Charter Cost)' },
  { value: 'hospital', label: 'Hospital (Partner Clinics)' },
  { value: 'file_check', label: 'File Check (Policy Verification)' },
  { value: 'check_square', label: 'Check Square (Checklist)' },
  { value: 'compass', label: 'Compass (Explorer / Adventure)' },
  { value: 'activity', label: 'Pulse / Activity (Evacuation)' },
  { value: 'globe', label: 'Globe (Worldwide)' },
  { value: 'alert_triangle', label: 'Alert Triangle (Warning)' },
  { value: 'message_square', label: 'Message Bubble (Inquiry)' },
  { value: 'help_circle', label: 'Help Circle (FAQs)' },
  { value: 'info', label: 'Info Circle' },
];

export function renderTravelInsuranceIcon(
  icon: TravelInsuranceIconKey | string | undefined,
  size = 16
) {
  switch (icon) {
    case 'shield_plus':
      return <ShieldPlus size={size} />;
    case 'shield':
      return <Shield size={size} />;
    case 'mountain':
      return <Mountain size={size} />;
    case 'mountain_snow':
      return <MountainSnow size={size} />;
    case 'trees':
      return <Trees size={size} />;
    case 'dollar_circle':
      return <CircleDollarSign size={size} />;
    case 'hospital':
      return <Building2 size={size} />;
    case 'file_check':
      return <FileCheck2 size={size} />;
    case 'alert_triangle':
      return <AlertTriangle size={size} />;
    case 'check_square':
      return <CheckSquare size={size} />;
    case 'message_square':
      return <MessageSquare size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'activity':
      return <Activity size={size} />;
    case 'globe':
      return <Globe size={size} />;
    case 'help_circle':
      return <HelpCircle size={size} />;
    case 'info':
      return <Info size={size} />;
    case 'shield_check':
    default:
      return <ShieldCheck size={size} />;
  }
}
