import {
  Activity,
  Calendar,
  Clock,
  CloudRain,
  Compass,
  CreditCard,
  FileText,
  Flower2,
  Leaf,
  Map,
  MapPin,
  Mountain,
  MountainSnow,
  Package,
  Shield,
  Snowflake,
  Star,
  Sun,
  Sunrise,
  Trees,
  Users,
} from 'lucide-react';
import type { TreksHubIconKey, TreksHubToneKey } from '../../lib/treksHubPresets';

export interface TreksHubSectionEditorBaseProps {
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

export const TREKS_HUB_TONE_STYLES: Record<
  TreksHubToneKey,
  { bg: string; color: string; border: string; label: string }
> = {
  emerald: { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0', label: 'Emerald Green' },
  amber: { bg: '#FFF7ED', color: '#B45309', border: '#FED7AA', label: 'Amber / Copper' },
  teal: { bg: '#F0FDFA', color: '#0F766E', border: '#99F6E4', label: 'Himalayan Teal' },
  blue: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE', label: 'Alpine Blue' },
  rose: { bg: '#FFF1F2', color: '#BE123C', border: '#FECDD3', label: 'Canyon Rose' },
  violet: { bg: '#F5F3FF', color: '#6D28D9', border: '#DDD6FE', label: 'Twilight Violet' },
};

export const TREKS_HUB_TONE_OPTIONS: Array<{ value: TreksHubToneKey; label: string }> = [
  { value: 'emerald', label: 'Emerald (#047857)' },
  { value: 'amber', label: 'Amber (#B45309)' },
  { value: 'teal', label: 'Teal (#0F766E)' },
  { value: 'blue', label: 'Alpine Blue (#1D4ED8)' },
  { value: 'rose', label: 'Canyon Rose (#BE123C)' },
  { value: 'violet', label: 'Violet (#6D28D9)' },
];

export const TREKS_HUB_ICON_OPTIONS: Array<{ value: TreksHubIconKey; label: string }> = [
  { value: 'mountain', label: 'Mountain / Everest' },
  { value: 'sunrise', label: 'Sunrise / Annapurna' },
  { value: 'trees', label: 'Alpine Forest / Langtang' },
  { value: 'compass', label: 'Compass / Manaslu' },
  { value: 'sun', label: 'Sun / Rain-Shadow Mustang' },
  { value: 'peaks', label: 'Twin Peaks / Remote Wilds' },
  { value: 'leaf', label: 'Autumn Leaf' },
  { value: 'flower', label: 'Spring Rhododendron' },
  { value: 'snowflake', label: 'Winter Snowflake' },
  { value: 'cloud_rain', label: 'Monsoon Rain' },
  { value: 'file_text', label: 'Permits & Paperwork' },
  { value: 'activity', label: 'Acclimatization / Pulse' },
  { value: 'package', label: 'Gear & Equipment' },
  { value: 'users', label: 'Local Guides & Porters' },
  { value: 'shield', label: 'Licensed & Safety Shield' },
  { value: 'credit_card', label: 'Transparent Pricing' },
  { value: 'clock', label: 'Flexible Pacing & Dates' },
  { value: 'star', label: '5.0-Rated Support' },
  { value: 'map_pin', label: 'Location Pin' },
  { value: 'calendar', label: 'Duration / Calendar' },
  { value: 'map', label: 'Trail & Access Map' },
];

export function TreksHubIcon({
  name,
  size = 18,
}: {
  name: TreksHubIconKey;
  size?: number;
}) {
  switch (name) {
    case 'mountain':
      return <Mountain size={size} />;
    case 'sunrise':
      return <Sunrise size={size} />;
    case 'trees':
      return <Trees size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'sun':
      return <Sun size={size} />;
    case 'peaks':
      return <MountainSnow size={size} />;
    case 'leaf':
      return <Leaf size={size} />;
    case 'flower':
      return <Flower2 size={size} />;
    case 'snowflake':
      return <Snowflake size={size} />;
    case 'cloud_rain':
      return <CloudRain size={size} />;
    case 'file_text':
      return <FileText size={size} />;
    case 'activity':
      return <Activity size={size} />;
    case 'package':
      return <Package size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'shield':
      return <Shield size={size} />;
    case 'credit_card':
      return <CreditCard size={size} />;
    case 'clock':
      return <Clock size={size} />;
    case 'star':
      return <Star size={size} />;
    case 'map_pin':
      return <MapPin size={size} />;
    case 'calendar':
      return <Calendar size={size} />;
    case 'map':
      return <Map size={size} />;
    default:
      return <Mountain size={size} />;
  }
}
