import {
  Compass,
  FileCheck2,
  Flag,
  Home,
  Landmark,
  LifeBuoy,
  Map as MapIcon,
  Mountain,
  MountainSnow,
  Plane,
  ShieldCheck,
  Trees,
  UserCheck,
  Waves,
} from 'lucide-react';
import {
  RESTRICTED_CHALLENGE_COLORS,
  RestrictedCompareIconKey,
  RestrictedLogisticsIconKey,
  RestrictedTrustIconKey,
} from '../../lib/restrictedAreaPresets';

export interface RestrictedAreaSectionEditorBaseProps {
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

export function renderRestrictedCompareIcon(icon: RestrictedCompareIconKey) {
  switch (icon) {
    case 'landmark':
      return <Landmark size={15} />;
    case 'peaks':
      return <Mountain size={15} />;
    case 'waves':
      return <Waves size={15} />;
    case 'map':
      return <MapIcon size={15} />;
    case 'trees':
      return <Trees size={15} />;
    case 'compass':
      return <Compass size={15} />;
    case 'flag':
      return <Flag size={15} />;
    case 'mountain':
    default:
      return <MountainSnow size={15} />;
  }
}

export function renderRestrictedLogisticsIcon(icon: RestrictedLogisticsIconKey) {
  switch (icon) {
    case 'lodge':
      return <Home size={16} />;
    case 'flight':
      return <Plane size={16} />;
    case 'peak':
      return <MountainSnow size={16} />;
    case 'compass':
      return <Compass size={16} />;
    case 'shield':
      return <ShieldCheck size={16} />;
    case 'permit':
    default:
      return <FileCheck2 size={16} />;
  }
}

export function renderRestrictedTrustIcon(icon: RestrictedTrustIconKey) {
  switch (icon) {
    case 'safe':
      return <ShieldCheck size={18} />;
    case 'emergency':
      return <LifeBuoy size={18} />;
    case 'authentic':
      return <Compass size={18} />;
    case 'guides':
    default:
      return <UserCheck size={18} />;
  }
}

export function RestrictedChallengeLevelBars({ level }: { level: 1 | 2 | 3 | 4 }) {
  const color = RESTRICTED_CHALLENGE_COLORS[level] || '#D97706';
  const heights = [6, 9, 12, 16];
  return (
    <span className="ra-level-bars" aria-label={`Difficulty level ${level} of 4`}>
      {heights.map((h, i) => (
        <span
          key={h}
          className="ra-level-bar"
          style={{
            height: h,
            background: i < level ? color : '#CBD5E1',
          }}
        />
      ))}
    </span>
  );
}

export function moveArrayItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = arr.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}
