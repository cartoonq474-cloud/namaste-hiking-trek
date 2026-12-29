import {
  Award,
  Flame,
  GraduationCap,
  Heart,
  Leaf,
  Package,
  Percent,
  Scale,
  Shield,
  ShieldPlus,
  Users,
} from 'lucide-react';
import type { CsrAccentTone, CsrIconKey } from '../../lib/csrPresets';

export interface CsrSectionEditorBaseProps {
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

export const CSR_ICON_OPTIONS: Array<{ value: CsrIconKey; label: string }> = [
  { value: 'percent', label: 'Percent / Profit Share' },
  { value: 'package', label: 'Relief Crates / Supplies' },
  { value: 'shield_plus', label: 'Medical Cover / Shield+' },
  { value: 'graduation_cap', label: 'Education / Schools' },
  { value: 'shield', label: 'Protection / Charter' },
  { value: 'users', label: 'Mountain Crew / Community' },
  { value: 'flame', label: 'Clean Cooking / Stove' },
  { value: 'heart', label: 'Care & Solidarity' },
  { value: 'leaf', label: 'Forest / Eco Conservation' },
  { value: 'award', label: 'Recognition / Certificate' },
  { value: 'scale', label: 'Weight Scale / Fairness' },
];

export const CSR_TONE_STYLES: Record<
  CsrAccentTone,
  { bg: string; color: string; border: string }
> = {
  emerald: { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' },
  alpine: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
  amber: { bg: '#fef3c7', color: '#d97706', border: '#fde68a' },
  navy: { bg: '#f1f5f9', color: '#0c2b4e', border: '#cbd5e1' },
};

export function CsrIcon({ name, size = 18 }: { name: CsrIconKey; size?: number }) {
  switch (name) {
    case 'percent':
      return <Percent size={size} />;
    case 'package':
      return <Package size={size} />;
    case 'shield_plus':
      return <ShieldPlus size={size} />;
    case 'graduation_cap':
      return <GraduationCap size={size} />;
    case 'shield':
      return <Shield size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'flame':
      return <Flame size={size} />;
    case 'heart':
      return <Heart size={size} />;
    case 'leaf':
      return <Leaf size={size} />;
    case 'award':
      return <Award size={size} />;
    case 'scale':
      return <Scale size={size} />;
    default:
      return <Shield size={size} />;
  }
}
