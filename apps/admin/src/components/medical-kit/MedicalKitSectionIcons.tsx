import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cross,
  Droplet,
  HeartPulse,
  Info,
  Pill,
  ShieldPlus,
  Stethoscope,
  Thermometer,
} from 'lucide-react';
import type {
  MedicalKitHeroIconKey,
  MedicalKitNoteIconKey,
  MedicalKitPillTone,
} from '../../lib/medicalKitPresets';

export interface MedicalKitSectionEditorBaseProps {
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

export const MEDKIT_HERO_ICON_OPTIONS: Array<{
  value: MedicalKitHeroIconKey;
  label: string;
}> = [
  { value: 'pill', label: 'Pill / Altitude Meds' },
  { value: 'activity', label: 'Pulse / Pain & Stomach' },
  { value: 'first_aid', label: 'First Aid / Blisters & Wounds' },
  { value: 'droplet', label: 'Droplet / Water Sanitation' },
  { value: 'shield_plus', label: 'Shield Plus / Medical Protection' },
  { value: 'stethoscope', label: 'Stethoscope / Physician Advice' },
  { value: 'thermometer', label: 'Thermometer / Fever & Cold' },
  { value: 'heart_pulse', label: 'Heart Pulse / Oxygen & SpO2' },
];

export const MEDKIT_PILL_TONE_OPTIONS: Array<{
  value: MedicalKitPillTone;
  label: string;
}> = [
  { value: 'emerald', label: 'Emerald (Standard Dose)' },
  { value: 'blue', label: 'Blue (Gentle / Alternative)' },
  { value: 'amber', label: 'Amber (Caution / Rx)' },
  { value: 'red', label: 'Red (Warning / Emergency)' },
  { value: 'slate', label: 'Slate (Neutral)' },
];

export const MEDKIT_NOTE_ICON_OPTIONS: Array<{
  value: MedicalKitNoteIconKey;
  label: string;
}> = [
  { value: 'info', label: 'Info Circle (Tip / Usage)' },
  { value: 'check', label: 'Check Circle (Key Advantage)' },
  { value: 'clock', label: 'Clock (Wait Time / Schedule)' },
  { value: 'alert', label: 'Warning Triangle (Caution)' },
];

export function MedicalKitHeroIcon({
  name,
  size = 16,
}: {
  name: MedicalKitHeroIconKey;
  size?: number;
}) {
  switch (name) {
    case 'pill':
      return <Pill size={size} />;
    case 'activity':
      return <Activity size={size} />;
    case 'first_aid':
      return <Cross size={size} />;
    case 'droplet':
      return <Droplet size={size} />;
    case 'shield_plus':
      return <ShieldPlus size={size} />;
    case 'stethoscope':
      return <Stethoscope size={size} />;
    case 'thermometer':
      return <Thermometer size={size} />;
    case 'heart_pulse':
      return <HeartPulse size={size} />;
    default:
      return <Pill size={size} />;
  }
}

export function MedicalKitNoteIcon({
  name,
  size = 15,
}: {
  name: MedicalKitNoteIconKey;
  size?: number;
}) {
  switch (name) {
    case 'check':
      return <CheckCircle2 size={size} />;
    case 'clock':
      return <Clock size={size} />;
    case 'alert':
      return <AlertTriangle size={size} />;
    case 'info':
    default:
      return <Info size={size} />;
  }
}
