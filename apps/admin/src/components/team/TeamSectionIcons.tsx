import {
  Award,
  Banknote,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Globe,
  GraduationCap,
  Headset,
  Leaf,
  MapPin,
  Mountain,
  Plane,
  Scale,
  ShieldCheck,
  ShieldPlus,
  Star,
  Tent,
  Users,
} from 'lucide-react';
import type { TeamIconKey } from '../../lib/teamPresets';

export const TEAM_ICON_OPTIONS: Array<{ value: TeamIconKey; label: string }> = [
  { value: 'calendar_check', label: 'Calendar Check (Operating Longevity)' },
  { value: 'award', label: 'Award Medal (Licensed / Veteran / NATHM)' },
  { value: 'users', label: 'Users Group (Core Leaders)' },
  { value: 'shield_check', label: 'Shield Check (Insured / Certifications)' },
  { value: 'shield_plus', label: 'Medical Shield (WFR / Evacuation)' },
  { value: 'map_pin', label: 'Map Pin (Native Region)' },
  { value: 'mountain', label: 'Mountain Peak (Experience / NMA)' },
  { value: 'graduation_cap', label: 'Graduation Cap (Education / Tourism)' },
  { value: 'compass', label: 'Compass (Specialties / Trip Planning)' },
  { value: 'globe', label: 'Globe (Languages / Specialist)' },
  { value: 'star', label: 'Star (Top-Rated Leader)' },
  { value: 'scale', label: 'Balance Scale (Load Cap / Fairness)' },
  { value: 'tent', label: 'Alpine Tent (Gear & Lodging)' },
  { value: 'banknote', label: 'Banknote (Fair & Direct Wages)' },
  { value: 'clipboard_check', label: 'Clipboard Check (Permit & TIMS Desk)' },
  { value: 'plane', label: 'Plane (Lukla Flight Dispatch)' },
  { value: 'headset', label: 'Headset / Dispatch (24/7 Rescue)' },
  { value: 'leaf', label: 'Leaf (TAAN / Responsible Tourism)' },
  { value: 'check_circle', label: 'Verified Check Circle' },
];

export function TeamIcon({
  name,
  size = 18,
}: {
  name: TeamIconKey;
  size?: number;
}) {
  switch (name) {
    case 'calendar_check':
      return <CalendarCheck size={size} />;
    case 'award':
      return <Award size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'shield_check':
      return <ShieldCheck size={size} />;
    case 'shield_plus':
      return <ShieldPlus size={size} />;
    case 'map_pin':
      return <MapPin size={size} />;
    case 'mountain':
      return <Mountain size={size} />;
    case 'graduation_cap':
      return <GraduationCap size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'globe':
      return <Globe size={size} />;
    case 'star':
      return <Star size={size} />;
    case 'scale':
      return <Scale size={size} />;
    case 'tent':
      return <Tent size={size} />;
    case 'banknote':
      return <Banknote size={size} />;
    case 'clipboard_check':
      return <ClipboardCheck size={size} />;
    case 'plane':
      return <Plane size={size} />;
    case 'headset':
      return <Headset size={size} />;
    case 'leaf':
      return <Leaf size={size} />;
    case 'check_circle':
      return <CheckCircle2 size={size} />;
    default:
      return <ShieldCheck size={size} />;
  }
}

export interface TeamSectionEditorBaseProps {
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
