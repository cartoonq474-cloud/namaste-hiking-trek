import {
  Backpack,
  BatteryCharging,
  CheckSquare,
  Compass,
  Footprints,
  Home,
  Info,
  Layers,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Tag,
  Tent,
  Cross,
} from 'lucide-react';
import type {
  EquipmentBadgeType,
  EquipmentCalloutTone,
  EquipmentIconKey,
  EquipmentRecommendationKind,
  EquipmentRentalTone,
} from '../../lib/equipmentChecklistPresets';

export interface EquipmentSectionEditorBaseProps {
  sectionKey?: string;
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

export const EQUIPMENT_ICON_OPTIONS: Array<{ value: EquipmentIconKey; label: string }> = [
  { value: 'layers', label: 'Layers (Clothing)' },
  { value: 'footprints', label: 'Footprints (Footwear)' },
  { value: 'tent', label: 'Tent (Packs & Sleeping)' },
  { value: 'sun', label: 'Sun (Headwear & UV)' },
  { value: 'battery_charging', label: 'Battery (Accessories & Tech)' },
  { value: 'tag', label: 'Price Tag (Thamel Rental)' },
  { value: 'check_square', label: 'Check Square (Progress)' },
  { value: 'sleeping_bag', label: 'Sleeping Bag' },
  { value: 'jacket', label: 'Down Jacket' },
  { value: 'poles', label: 'Trekking Poles' },
  { value: 'boots', label: 'Hiking Boots' },
  { value: 'backpack', label: 'Backpack / Duffle' },
  { value: 'shield', label: 'Safety / Shield' },
  { value: 'compass', label: 'Compass / Navigation' },
  { value: 'first_aid', label: 'Medical / First Aid' },
  { value: 'info', label: 'Info Circle' },
];

export const EQUIPMENT_BADGE_OPTIONS: Array<{
  value: EquipmentBadgeType;
  label: string;
  defaultText: string;
}> = [
  { value: 'essential', label: 'Essential (Red)', defaultText: 'Essential' },
  { value: 'recommended', label: 'Recommended (Blue)', defaultText: 'Recommended' },
  { value: 'optional', label: 'Optional (Slate)', defaultText: 'Optional' },
  { value: 'included', label: 'Provided by Us! (Emerald)', defaultText: 'Provided by Us!' },
];

export const EQUIPMENT_RENTAL_TONE_STYLES: Record<
  EquipmentRentalTone,
  { bg: string; border: string; color: string }
> = {
  emerald: { bg: '#ECFDF5', border: '#A7F3D0', color: '#047857' },
  blue: { bg: '#EFF6FF', border: '#BFDBFE', color: '#1D4ED8' },
  red: { bg: '#FEF2F2', border: '#FECACA', color: '#DC2626' },
  amber: { bg: '#FFFBEB', border: '#FDE68A', color: '#B45309' },
};

export const EQUIPMENT_CALLOUT_TONE_STYLES: Record<
  EquipmentCalloutTone,
  { bg: string; border: string; iconColor: string; textColor: string; label: string }
> = {
  info: {
    bg: '#EEF6FC',
    border: '#BFDBFE',
    iconColor: '#1E40AF',
    textColor: '#1E3A8A',
    label: 'Info Blue (Thamel Tip)',
  },
  success: {
    bg: '#ECFDF5',
    border: '#A7F3D0',
    iconColor: '#059669',
    textColor: '#065F46',
    label: 'Success Emerald',
  },
  warning: {
    bg: '#FFFBEB',
    border: '#FDE68A',
    iconColor: '#D97706',
    textColor: '#92400E',
    label: 'Warning Amber',
  },
  emergency: {
    bg: '#FEF2F2',
    border: '#FECACA',
    iconColor: '#DC2626',
    textColor: '#991B1B',
    label: 'Alert Red',
  },
};

export function EquipmentRecommendationIcon({
  kind,
  size = 13,
}: {
  kind: EquipmentRecommendationKind;
  size?: number;
}) {
  switch (kind) {
    case 'rent':
      return <Repeat size={size} />;
    case 'buy_or_rent':
      return <ShoppingBag size={size} />;
    case 'buy_at_home':
      return <Home size={size} />;
    case 'provided':
      return <ShieldCheck size={size} />;
  }
}

export function EquipmentIcon({
  name,
  size = 18,
}: {
  name: EquipmentIconKey;
  size?: number;
}) {
  switch (name) {
    case 'layers':
      return <Layers size={size} />;
    case 'footprints':
      return <Footprints size={size} />;
    case 'tent':
      return <Tent size={size} />;
    case 'sun':
      return <Sun size={size} />;
    case 'battery_charging':
      return <BatteryCharging size={size} />;
    case 'tag':
      return <Tag size={size} />;
    case 'check_square':
      return <CheckSquare size={size} />;
    case 'sleeping_bag':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="6" y="3" width="12" height="18" rx="5" />
          <path d="M8.5 7.5a3.5 3.5 0 0 0 7 0" />
          <line x1="6.5" y1="12" x2="17.5" y2="12" />
          <line x1="6.5" y1="16" x2="17.5" y2="16" />
        </svg>
      );
    case 'jacket':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 3.5a3 2.5 0 0 0 6 0l2 2L21 8.5l-2.2 4.5-2-1V20.5H7.2V12l-2 1L3 8.5l4-3 2-2z" />
          <line x1="12" y1="6" x2="12" y2="20.5" />
          <line x1="7.2" y1="12.5" x2="16.8" y2="12.5" />
          <line x1="7.2" y1="16.5" x2="16.8" y2="16.5" />
        </svg>
      );
    case 'poles':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="6" y1="3" x2="17" y2="21" />
          <line x1="18" y1="3" x2="7" y2="21" />
          <path d="M5 4l3-1.5" />
          <path d="M19 4l-3-1.5" />
          <line x1="13.2" y1="18.4" x2="16.8" y2="16.2" />
          <line x1="10.8" y1="18.4" x2="7.2" y2="16.2" />
        </svg>
      );
    case 'boots':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 5h6l1 6.5c1.5.8 3.5 1.5 6 2 1.2.2 2 1.3 2 2.5V19H4v-3.5L6 5z" />
          <line x1="4" y1="16.5" x2="21" y2="16.5" />
          <line x1="9.8" y1="8.2" x2="12.5" y2="7.7" />
          <line x1="10.4" y1="10.8" x2="13" y2="10.3" />
        </svg>
      );
    case 'backpack':
      return <Backpack size={size} />;
    case 'shield':
      return <ShieldCheck size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'first_aid':
      return <Cross size={size} />;
    case 'info':
      return <Info size={size} />;
    default:
      return <Layers size={size} />;
  }
}
