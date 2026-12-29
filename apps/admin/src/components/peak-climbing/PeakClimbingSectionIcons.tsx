import {
  Clock,
  Compass,
  FileCheck2,
  Flag,
  Home,
  LifeBuoy,
  Map as MapIcon,
  Mountain,
  Plane,
  ShieldCheck,
  Snowflake,
  UserCheck,
} from 'lucide-react';
import type {
  PeakCompareIconKey,
  PeakLogisticsIconKey,
  PeakTrustIconKey,
} from '../../lib/peakClimbingPresets';

export interface PeakClimbingSectionEditorBaseProps {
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

export const PEAK_COMPARE_ICON_OPTIONS: Array<{
  value: PeakCompareIconKey;
  label: string;
}> = [
  { value: 'mountain', label: 'Mountain (Alpine Ridge)' },
  { value: 'peaks', label: 'Twin Peaks (Snow Dome)' },
  { value: 'snowflake', label: 'Glacier / Snow' },
  { value: 'flag', label: 'Summit Flag' },
  { value: 'compass', label: 'Expedition Compass' },
  { value: 'clock', label: 'Fast / Short Ascent' },
  { value: 'map', label: 'Circuit Route' },
];

export const PEAK_LOGISTICS_ICON_OPTIONS: Array<{
  value: PeakLogisticsIconKey;
  label: string;
}> = [
  { value: 'permit', label: 'Permits & Regulations' },
  { value: 'lodge', label: 'Accommodation & Food' },
  { value: 'flight', label: 'Getting to the Peaks' },
  { value: 'peak', label: 'Climbing Gear & Safety' },
  { value: 'compass', label: 'Route & Guide Logistics' },
  { value: 'shield', label: 'Insurance & Evacuation' },
];

export const PEAK_TRUST_ICON_OPTIONS: Array<{
  value: PeakTrustIconKey;
  label: string;
}> = [
  { value: 'guides', label: 'Sherpa Guides' },
  { value: 'safe', label: 'Safe Itineraries' },
  { value: 'emergency', label: 'Emergency Support' },
  { value: 'authentic', label: 'Authentic Experience' },
];

export function PeakCompareIcon({
  icon,
  size = 15,
}: {
  icon: PeakCompareIconKey;
  size?: number;
}) {
  switch (icon) {
    case 'snowflake':
      return <Snowflake size={size} />;
    case 'flag':
      return <Flag size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'clock':
      return <Clock size={size} />;
    case 'map':
      return <MapIcon size={size} />;
    case 'peaks':
    case 'mountain':
    default:
      return <Mountain size={size} />;
  }
}

export function PeakLogisticsIcon({
  icon,
  size = 16,
}: {
  icon: PeakLogisticsIconKey;
  size?: number;
}) {
  switch (icon) {
    case 'lodge':
      return <Home size={size} />;
    case 'flight':
      return <Plane size={size} />;
    case 'peak':
      return <Mountain size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'shield':
      return <ShieldCheck size={size} />;
    case 'permit':
    default:
      return <FileCheck2 size={size} />;
  }
}

export function PeakTrustIcon({
  icon,
  size = 18,
}: {
  icon: PeakTrustIconKey;
  size?: number;
}) {
  switch (icon) {
    case 'safe':
      return <ShieldCheck size={size} />;
    case 'emergency':
      return <LifeBuoy size={size} />;
    case 'authentic':
      return <Compass size={size} />;
    case 'guides':
    default:
      return <UserCheck size={size} />;
  }
}
