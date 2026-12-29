import {
  Award,
  Building2,
  CheckCircle2,
  Compass,
  CreditCard,
  Factory,
  FileText,
  Globe,
  Landmark,
  Leaf,
  MapPin,
  Mountain,
  Receipt,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { LegalIconKey, LegalTone } from '../../lib/legalDocumentsPresets';

export const LEGAL_ICON_OPTIONS: Array<{ value: LegalIconKey; label: string }> = [
  { value: 'building', label: 'Company Registrar (Building)' },
  { value: 'compass', label: 'Department of Tourism (Compass)' },
  { value: 'receipt', label: 'Inland Revenue / Tax (Receipt)' },
  { value: 'factory', label: 'Small Industry / Gharelu' },
  { value: 'landmark', label: 'Central Bank / NRB (Landmark)' },
  { value: 'map_pin', label: 'Municipal / Location Pin' },
  { value: 'users', label: 'Association / Crew (Users)' },
  { value: 'mountain', label: 'Mountaineering / NMA (Mountain)' },
  { value: 'leaf', label: 'Eco / Tourism Board (Leaf)' },
  { value: 'credit_card', label: 'Protected Payments (Card)' },
  { value: 'shield_check', label: 'Safety / Shield Check' },
  { value: 'file_text', label: 'Official Permit (Document)' },
  { value: 'check_circle', label: 'Verified Check Circle' },
  { value: 'globe', label: 'Foreign Exchange (Globe)' },
  { value: 'award', label: 'Board Certification (Award)' },
];

export const LEGAL_TONE_STYLES: Record<
  LegalTone,
  { bg: string; color: string; border: string }
> = {
  emerald: { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' },
  indigo: { bg: '#eef2ff', color: '#4338ca', border: '#c7d2fe' },
};

export function LegalIcon({
  name,
  size = 18,
}: {
  name: LegalIconKey;
  size?: number;
}) {
  switch (name) {
    case 'building':
      return <Building2 size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'receipt':
      return <Receipt size={size} />;
    case 'factory':
      return <Factory size={size} />;
    case 'landmark':
      return <Landmark size={size} />;
    case 'map_pin':
      return <MapPin size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'mountain':
      return <Mountain size={size} />;
    case 'leaf':
      return <Leaf size={size} />;
    case 'credit_card':
      return <CreditCard size={size} />;
    case 'shield_check':
      return <ShieldCheck size={size} />;
    case 'file_text':
      return <FileText size={size} />;
    case 'check_circle':
      return <CheckCircle2 size={size} />;
    case 'globe':
      return <Globe size={size} />;
    case 'award':
      return <Award size={size} />;
    default:
      return <ShieldCheck size={size} />;
  }
}

export interface LegalSectionEditorBaseProps {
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
