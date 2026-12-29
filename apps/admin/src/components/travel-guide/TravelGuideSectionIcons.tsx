import {
  Activity,
  AlertTriangle,
  Backpack,
  Banknote,
  Bed,
  BookOpen,
  Calendar,
  Camera,
  Compass,
  Droplets,
  Footprints,
  Handshake,
  HeartPulse,
  HelpCircle,
  Lightbulb,
  Mountain,
  Plane,
  RotateCw,
  ShieldCheck,
  ShieldPlus,
} from 'lucide-react';
import type { TravelGuideIconKey } from '../../lib/travelGuidePresets';

export interface TravelGuideSectionEditorBaseProps {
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

export const TRAVEL_GUIDE_ICON_OPTIONS: Array<{ value: TravelGuideIconKey; label: string }> = [
  { value: 'calendar', label: 'Calendar / Season' },
  { value: 'mountain', label: 'Mountain / Altitude' },
  { value: 'shield', label: 'Shield Verified' },
  { value: 'passport', label: 'Passport / Visa' },
  { value: 'backpack', label: 'Backpack / Gear' },
  { value: 'shield_plus', label: 'Shield Plus / Insurance' },
  { value: 'medkit', label: 'Medical Kit / First Aid' },
  { value: 'droplet', label: 'Water Droplet / Hydration' },
  { value: 'footprints', label: 'Footprints / Pacing' },
  { value: 'bed', label: 'Bed / Climb High Sleep Low' },
  { value: 'activity', label: 'Pulse / Oximeter' },
  { value: 'handshake', label: 'Namaste / Greeting' },
  { value: 'rotate_cw', label: 'Clockwise / Stupa' },
  { value: 'camera', label: 'Camera / Photography' },
  { value: 'banknote', label: 'Currency / Tipping' },
  { value: 'plane', label: 'Plane / Mountain Flights' },
  { value: 'help_circle', label: 'Help / FAQ' },
  { value: 'lightbulb', label: 'Lightbulb / Pro Tip' },
  { value: 'alert_triangle', label: 'Alert / Altitude Warning' },
  { value: 'compass', label: 'Compass / Guide' },
];

export function TravelGuideIcon({
  name,
  size = 18,
}: {
  name: TravelGuideIconKey | string;
  size?: number;
}) {
  switch (name) {
    case 'calendar':
      return <Calendar size={size} />;
    case 'mountain':
      return <Mountain size={size} />;
    case 'shield':
      return <ShieldCheck size={size} />;
    case 'passport':
      return <BookOpen size={size} />;
    case 'backpack':
      return <Backpack size={size} />;
    case 'shield_plus':
      return <ShieldPlus size={size} />;
    case 'medkit':
      return <HeartPulse size={size} />;
    case 'droplet':
      return <Droplets size={size} />;
    case 'footprints':
      return <Footprints size={size} />;
    case 'bed':
      return <Bed size={size} />;
    case 'activity':
      return <Activity size={size} />;
    case 'handshake':
      return <Handshake size={size} />;
    case 'rotate_cw':
      return <RotateCw size={size} />;
    case 'camera':
      return <Camera size={size} />;
    case 'banknote':
      return <Banknote size={size} />;
    case 'plane':
      return <Plane size={size} />;
    case 'help_circle':
      return <HelpCircle size={size} />;
    case 'lightbulb':
      return <Lightbulb size={size} />;
    case 'alert_triangle':
      return <AlertTriangle size={size} />;
    case 'compass':
    default:
      return <Compass size={size} />;
  }
}
