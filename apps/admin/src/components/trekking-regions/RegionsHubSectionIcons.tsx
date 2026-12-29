import {
  Calendar,
  Car,
  CloudRain,
  Compass,
  Flag,
  Footprints,
  Gem,
  Home,
  Landmark,
  Leaf,
  Map,
  MapPin,
  Mountain,
  MountainSnow,
  Plane,
  Shield,
  ShieldCheck,
  Snowflake,
  Sprout,
  Star,
  Sun,
  Tent,
  Trees,
  TrendingUp,
  User,
  UserPlus,
  Users,
  Waves,
} from 'lucide-react';
import type {
  RegionAccessType,
  RegionCrowdLevel,
  RegionDifficultyLevel,
  RegionHubIconKey,
  RegionSeasonTone,
} from '../../lib/trekkingRegionsPresets';

export interface RegionsHubSectionEditorBaseProps {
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

export const REGION_HUB_ICON_OPTIONS: Array<{ value: RegionHubIconKey; label: string }> = [
  { value: 'mountain_snow', label: 'Snowy Peaks (Everest)' },
  { value: 'mountain', label: 'Mountain Massif (Annapurna)' },
  { value: 'trees', label: 'Alpine Forest (Langtang)' },
  { value: 'shield', label: 'Restricted Shield (Manaslu)' },
  { value: 'sun', label: 'High Desert Sun (Mustang)' },
  { value: 'tent', label: 'Expedition Camp (Kanchenjunga)' },
  { value: 'leaf', label: 'Biodiversity Leaf (Makalu)' },
  { value: 'compass', label: 'Trans-Himalaya Compass (Dolpo)' },
  { value: 'snowflake', label: 'Glacial Pass (Rolwaling)' },
  { value: 'waves', label: 'Alpine Lake (Rara / Far West)' },
  { value: 'gem', label: 'Ruby Valley Gem (Ganesh Himal)' },
  { value: 'flag', label: 'Summit Flag (Dhaulagiri / Peaks)' },
  { value: 'footprints', label: 'Trail Footprints (First-Timers)' },
  { value: 'landmark', label: 'Cultural Heritage (Monasteries)' },
  { value: 'trending_up', label: 'Highest Point / Altitude' },
  { value: 'shield_check', label: 'Permits Required' },
  { value: 'calendar', label: 'Best Seasons' },
  { value: 'home', label: 'Teahouse Infrastructure' },
  { value: 'plane', label: 'Mountain Flight Access' },
  { value: 'car', label: 'Overland Road Access' },
  { value: 'map', label: 'Landscape / Map' },
  { value: 'map_pin', label: 'Key Landmark' },
  { value: 'star', label: 'Key Highlights' },
];

export function RegionsHubIcon({
  icon,
  size = 16,
  className,
}: {
  icon: RegionHubIconKey | string;
  size?: number;
  className?: string;
}) {
  const props = { size, className, strokeWidth: 2 };
  switch (icon) {
    case 'mountain_snow':
      return <MountainSnow {...props} />;
    case 'mountain':
      return <Mountain {...props} />;
    case 'trees':
      return <Trees {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'sun':
      return <Sun {...props} />;
    case 'tent':
      return <Tent {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'snowflake':
      return <Snowflake {...props} />;
    case 'waves':
      return <Waves {...props} />;
    case 'gem':
      return <Gem {...props} />;
    case 'flag':
      return <Flag {...props} />;
    case 'footprints':
      return <Footprints {...props} />;
    case 'landmark':
      return <Landmark {...props} />;
    case 'trending_up':
      return <TrendingUp {...props} />;
    case 'shield_check':
      return <ShieldCheck {...props} />;
    case 'calendar':
      return <Calendar {...props} />;
    case 'home':
      return <Home {...props} />;
    case 'plane':
      return <Plane {...props} />;
    case 'car':
      return <Car {...props} />;
    case 'map':
      return <Map {...props} />;
    case 'map_pin':
      return <MapPin {...props} />;
    case 'star':
      return <Star {...props} />;
    default:
      return <Mountain {...props} />;
  }
}

export function DifficultyBarsSvg({ level }: { level: RegionDifficultyLevel }) {
  switch (level) {
    case 'easy_challenging':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="13" width="4" height="8" rx="1" fill="#059669" />
          <rect x="10" y="9" width="4" height="12" rx="1" fill="#D97706" />
          <rect x="17" y="4" width="4" height="17" rx="1" fill="#DC2626" fillOpacity="0.35" />
        </svg>
      );
    case 'moderate':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="13" width="4" height="8" rx="1" fill="#D97706" />
          <rect x="10" y="9" width="4" height="12" rx="1" fill="#D97706" />
          <rect x="17" y="4" width="4" height="17" rx="1" fill="#CBD5E1" />
        </svg>
      );
    case 'challenging':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="13" width="4" height="8" rx="1" fill="#DC2626" />
          <rect x="10" y="9" width="4" height="12" rx="1" fill="#DC2626" />
          <rect x="17" y="4" width="4" height="17" rx="1" fill="#DC2626" />
        </svg>
      );
    case 'technical':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="13" width="4" height="8" rx="1" fill="#991B1B" />
          <rect x="10" y="9" width="4" height="12" rx="1" fill="#991B1B" />
          <rect x="17" y="4" width="4" height="17" rx="1" fill="#991B1B" />
        </svg>
      );
    case 'moderate_challenging':
    default:
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="13" width="4" height="8" rx="1" fill="#D97706" />
          <rect x="10" y="9" width="4" height="12" rx="1" fill="#D97706" />
          <rect x="17" y="4" width="4" height="17" rx="1" fill="#DC2626" fillOpacity="0.45" />
        </svg>
      );
  }
}

export function AccessTypeIcon({ type }: { type: RegionAccessType }) {
  return type === 'road' ? <Car size={15} /> : <Plane size={15} />;
}

export function CrowdLevelIcon({ level }: { level: RegionCrowdLevel }) {
  if (level === 'high') return <Users size={12} />;
  if (level === 'moderate') return <UserPlus size={12} />;
  return <User size={12} />;
}

export function SeasonToneIcon({ tone }: { tone: RegionSeasonTone }) {
  switch (tone) {
    case 'spring':
      return <Sprout size={15} style={{ color: '#059669' }} />;
    case 'monsoon':
      return <CloudRain size={15} style={{ color: '#0284C7' }} />;
    case 'autumn':
      return <Sun size={15} style={{ color: '#D97706' }} />;
    case 'winter':
    default:
      return <Snowflake size={15} style={{ color: '#2563EB' }} />;
  }
}
