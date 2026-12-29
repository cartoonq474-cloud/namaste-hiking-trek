import {
  Activity,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  CreditCard,
  GraduationCap,
  Heart,
  Leaf,
  Mountain,
  Package,
  Scale,
  ShieldPlus,
  Sparkles,
  Users,
} from 'lucide-react';
import type { CareersIconKey } from '../../lib/careersPresets';

export const CAREERS_ICON_OPTIONS: Array<{ value: CareersIconKey; label: string }> = [
  { value: 'scale', label: 'Balance Scale (Fair Pay & Welfare)' },
  { value: 'shield_plus', label: 'Medical Shield (Safety & Insurance)' },
  { value: 'graduation_cap', label: 'Graduation Cap (Training & Certification)' },
  { value: 'leaf', label: 'Leaf (Eco-Trekking & Conservation)' },
  { value: 'credit_card', label: 'Card / Salary & Tips' },
  { value: 'activity', label: 'Pulse / Heli Evacuation Cover' },
  { value: 'package', label: 'Gear Box / Technical Stipend' },
  { value: 'mountain', label: 'Mountain / Summit Bonuses' },
  { value: 'calendar', label: 'Calendar / Paid Leave' },
  { value: 'check_circle', label: 'Verified / Certifications' },
  { value: 'compass', label: 'Compass / Guiding' },
  { value: 'heart', label: 'Heart / Care & Culture' },
  { value: 'users', label: 'Team / Crew' },
  { value: 'award', label: 'Award / Credentials' },
  { value: 'briefcase', label: 'Briefcase / Operations' },
  { value: 'sparkles', label: 'Sparkles / Perks' },
];

export function CareersIcon({
  name,
  size = 20,
}: {
  name: CareersIconKey;
  size?: number;
}) {
  switch (name) {
    case 'scale':
      return <Scale size={size} />;
    case 'shield_plus':
      return <ShieldPlus size={size} />;
    case 'graduation_cap':
      return <GraduationCap size={size} />;
    case 'leaf':
      return <Leaf size={size} />;
    case 'credit_card':
      return <CreditCard size={size} />;
    case 'activity':
      return <Activity size={size} />;
    case 'package':
      return <Package size={size} />;
    case 'mountain':
      return <Mountain size={size} />;
    case 'calendar':
      return <Calendar size={size} />;
    case 'check_circle':
      return <CheckCircle2 size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'heart':
      return <Heart size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'award':
      return <Award size={size} />;
    case 'briefcase':
      return <Briefcase size={size} />;
    case 'sparkles':
      return <Sparkles size={size} />;
    default:
      return <ShieldPlus size={size} />;
  }
}

export interface CareersSectionEditorBaseProps {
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
