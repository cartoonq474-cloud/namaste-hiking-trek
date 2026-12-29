import {
  Building2,
  Calendar,
  Clock,
  CloudSun,
  Compass,
  CreditCard,
  FileCheck,
  FileText,
  Flag,
  Headphones,
  Heart,
  Home,
  Landmark,
  Leaf,
  LifeBuoy,
  Map,
  MapPin,
  MessageCircle,
  Mountain,
  Plane,
  RefreshCw,
  ShieldCheck,
  Sun,
  Sunrise,
  User,
  Users,
  Waves,
} from 'lucide-react';
import type { AboutAccentTone, AboutIconKey } from '../../lib/aboutUsPresets';

export const ABOUT_ICON_OPTIONS: Array<{ value: AboutIconKey; label: string }> = [
  { value: 'user', label: 'Person / Founder' },
  { value: 'users', label: 'Team / Guides' },
  { value: 'calendar', label: 'Calendar / Date' },
  { value: 'clock', label: 'Clock / Years' },
  { value: 'map_pin', label: 'Location Pin' },
  { value: 'message', label: 'Chat / Direct Talk' },
  { value: 'compass', label: 'Compass / Route' },
  { value: 'file_text', label: 'Document / Clarity' },
  { value: 'file_check', label: 'Verified Permit' },
  { value: 'heart', label: 'Care & Welfare' },
  { value: 'sunrise', label: 'Sunrise / Foothills' },
  { value: 'mountain', label: 'Mountain / High Pass' },
  { value: 'flag', label: 'Summit Flag' },
  { value: 'landmark', label: 'Monastery / Heritage' },
  { value: 'waves', label: 'Alpine Lakes' },
  { value: 'sun', label: 'Arid Mustang Sun' },
  { value: 'map', label: 'Trail Map' },
  { value: 'home', label: 'Teahouse / Local Lodge' },
  { value: 'leaf', label: 'Eco / Waste Reduction' },
  { value: 'lifebuoy', label: 'Culture & Respect' },
  { value: 'plane', label: 'Flights & Transport' },
  { value: 'shield', label: 'Safety & Shield' },
  { value: 'headphones', label: '24/7 Support Desk' },
  { value: 'credit_card', label: 'Payment / Bank' },
  { value: 'refresh', label: 'Flexible Changes' },
  { value: 'cloud_sun', label: 'Mountain Weather' },
  { value: 'building', label: 'City / Office' },
];

export const ABOUT_TONE_STYLES: Record<
  AboutAccentTone,
  { bg: string; color: string; border: string }
> = {
  emerald: { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' },
  alpine: { bg: '#e0f2fe', color: '#2c82c9', border: '#bae6fd' },
  amber: { bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
  navy: { bg: '#f1f5f9', color: '#0c2b4e', border: '#cbd5e1' },
};

export function AboutIcon({
  name,
  size = 18,
}: {
  name: AboutIconKey;
  size?: number;
}) {
  switch (name) {
    case 'user':
      return <User size={size} />;
    case 'users':
      return <Users size={size} />;
    case 'calendar':
      return <Calendar size={size} />;
    case 'clock':
      return <Clock size={size} />;
    case 'map_pin':
      return <MapPin size={size} />;
    case 'message':
      return <MessageCircle size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'file_text':
      return <FileText size={size} />;
    case 'file_check':
      return <FileCheck size={size} />;
    case 'heart':
      return <Heart size={size} />;
    case 'sunrise':
      return <Sunrise size={size} />;
    case 'mountain':
      return <Mountain size={size} />;
    case 'flag':
      return <Flag size={size} />;
    case 'landmark':
      return <Landmark size={size} />;
    case 'waves':
      return <Waves size={size} />;
    case 'sun':
      return <Sun size={size} />;
    case 'map':
      return <Map size={size} />;
    case 'home':
      return <Home size={size} />;
    case 'leaf':
      return <Leaf size={size} />;
    case 'lifebuoy':
      return <LifeBuoy size={size} />;
    case 'plane':
      return <Plane size={size} />;
    case 'shield':
      return <ShieldCheck size={size} />;
    case 'headphones':
      return <Headphones size={size} />;
    case 'credit_card':
      return <CreditCard size={size} />;
    case 'refresh':
      return <RefreshCw size={size} />;
    case 'cloud_sun':
      return <CloudSun size={size} />;
    case 'building':
      return <Building2 size={size} />;
    default:
      return <ShieldCheck size={size} />;
  }
}

export interface AboutSectionEditorBaseProps {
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
