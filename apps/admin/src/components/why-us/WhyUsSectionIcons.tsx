import {
  Activity,
  Award,
  Bed,
  Briefcase,
  CalendarCheck,
  ClipboardCheck,
  Cloud,
  Compass,
  CreditCard,
  Droplet,
  Gift,
  Globe,
  GraduationCap,
  Heart,
  LifeBuoy,
  MapPin,
  Mountain,
  Package,
  Plane,
  Scale,
  Shield,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  TrendingUp,
  Users,
  VolumeX,
} from 'lucide-react';
import type { WhyUsIconKey } from '../../lib/whyUsPresets';

export const WHY_US_ICON_OPTIONS: Array<{ value: WhyUsIconKey; label: string }> = [
  { value: 'award', label: 'Award / TripAdvisor' },
  { value: 'mountain', label: 'Mountain / Peaks' },
  { value: 'scale', label: 'Ethical Scale / Load Cap' },
  { value: 'shield_check', label: 'Verified Shield' },
  { value: 'calendar_check', label: 'Guaranteed Calendar' },
  { value: 'compass', label: 'Founder Leadership (Compass)' },
  { value: 'map_pin', label: 'Local / Kathmandu Pin' },
  { value: 'activity', label: 'SpO2 / Heartbeat Pulse' },
  { value: 'graduation_cap', label: 'University Degree' },
  { value: 'shield', label: 'Porter Protection Shield' },
  { value: 'credit_card', label: 'Flexible Deposit (Card)' },
  { value: 'life_buoy', label: 'Direct Operator (Life Buoy)' },
  { value: 'shopping_bag', label: 'Expedition Gear Bag' },
  { value: 'droplet', label: 'Pure Hydration (Droplet)' },
  { value: 'plane', label: 'Flight & Weather Desk' },
  { value: 'heart', label: 'Community Care (Heart)' },
  { value: 'trending_up', label: 'Controlled Ascent Pacing' },
  { value: 'clipboard_check', label: 'Lake Louise Scorecard' },
  { value: 'helicopter', label: 'Airborne Rescue / Flight' },
  { value: 'shirt', label: 'Down Jacket (Shirt)' },
  { value: 'bed', label: 'Sleeping Bag (Bed)' },
  { value: 'briefcase', label: 'Waterproof Duffel' },
  { value: 'gift', label: 'Keepsake Kit (Gift)' },
  { value: 'globe', label: 'Multilingual / Global' },
  { value: 'cloud', label: 'Mountain Weather' },
  { value: 'users', label: 'Solo & Group Trekkers' },
  { value: 'volume_x', label: 'Silent Trail Policy' },
  { value: 'package', label: 'Complimentary Gear Pack' },
];

export function WhyUsIcon({ name, size = 18 }: { name: WhyUsIconKey; size?: number }) {
  switch (name) {
    case 'award':
      return <Award size={size} />;
    case 'mountain':
      return <Mountain size={size} />;
    case 'scale':
      return <Scale size={size} />;
    case 'shield_check':
      return <ShieldCheck size={size} />;
    case 'calendar_check':
      return <CalendarCheck size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'map_pin':
      return <MapPin size={size} />;
    case 'activity':
      return <Activity size={size} />;
    case 'graduation_cap':
      return <GraduationCap size={size} />;
    case 'shield':
      return <Shield size={size} />;
    case 'credit_card':
      return <CreditCard size={size} />;
    case 'life_buoy':
      return <LifeBuoy size={size} />;
    case 'shopping_bag':
      return <ShoppingBag size={size} />;
    case 'droplet':
      return <Droplet size={size} />;
    case 'plane':
    case 'helicopter':
      return <Plane size={size} />;
    case 'heart':
      return <Heart size={size} />;
    case 'trending_up':
      return <TrendingUp size={size} />;
    case 'clipboard_check':
      return <ClipboardCheck size={size} />;
    case 'shirt':
      return <Shirt size={size} />;
    case 'bed':
      return <Bed size={size} />;
    case 'briefcase':
      return <Briefcase size={size} />;
    case 'gift':
      return <Gift size={size} />;
    case 'globe':
      return <Globe size={size} />;
    case 'cloud':
      return <Cloud size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'volume_x':
      return <VolumeX size={size} />;
    case 'package':
      return <Package size={size} />;
    default:
      return <ShieldCheck size={size} />;
  }
}

export interface WhyUsSectionEditorBaseProps {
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
