export interface RoleSummary {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isSystem: boolean;
  userCount?: number;
  permissions?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PermissionItem {
  id: string;
  code: string;
  module: string;
  action: string;
  description?: string | null;
}

export const MODULE_META: Record<string, { label: string; order: number; area: string }> = {
  dashboard: { label: 'Dashboard Overview', order: 1, area: 'Home' },
  inquiries: { label: 'Customer Inquiries', order: 2, area: 'Daily Operations' },
  bookings: { label: 'Bookings & Quotes', order: 3, area: 'Daily Operations' },
  packages: { label: 'Trekking Packages', order: 4, area: 'Trips & Places' },
  tours: { label: 'Tour Packages', order: 5, area: 'Trips & Places' },
  destinations: { label: 'Regions & Destinations', order: 6, area: 'Trips & Places' },
  blogs: { label: 'Blog & Guides', order: 7, area: 'Website Content' },
  pages: { label: 'Website Pages', order: 8, area: 'Website Content' },
  faqs: { label: 'FAQs', order: 9, area: 'Website Content' },
  testimonials: { label: 'Customer Reviews', order: 10, area: 'Website Content' },
  media: { label: 'Photos & Media', order: 11, area: 'Website Content' },
  seo: { label: 'Search & Links (SEO)', order: 12, area: 'Business & Team' },
  settings: { label: 'Business Settings', order: 13, area: 'Business & Team' },
  users: { label: 'Team Accounts', order: 14, area: 'Business & Team' },
  roles: { label: 'Roles & Permissions', order: 15, area: 'Business & Team' },
  activity_logs: { label: 'Recent Changes (Audit)', order: 16, area: 'Business & Team' },
};

const ACTION_LABELS: Record<string, string> = {
  read: 'View',
  create: 'Create new',
  update: 'Edit existing',
  publish: 'Publish live',
  delete: 'Delete / archive',
  assign: 'Assign to staff',
  upload: 'Upload files',
  manage: 'Full management',
};

export function labelForModule(moduleKey: string): string {
  return (
    MODULE_META[moduleKey]?.label ||
    moduleKey
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

export function labelForAction(action: string): string {
  return ACTION_LABELS[action] || action.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getRoleBadgeClass(slug: string): string {
  switch (slug) {
    case 'super_admin':
    case 'administrator':
    case 'content_manager':
    case 'editor':
    case 'inquiry_manager':
      return slug;
    default:
      return 'custom';
  }
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_PALETTE = [
  { bg: '#ecfdf5', fg: '#065f46' },
  { bg: '#eff6ff', fg: '#1d4ed8' },
  { bg: '#eef2ff', fg: '#4338ca' },
  { bg: '#fffbeb', fg: '#b45309' },
  { bg: '#f0fdfa', fg: '#0f766e' },
  { bg: '#fdf2f8', fg: '#be185d' },
  { bg: '#f5f3ff', fg: '#6d28d9' },
];

export function getAvatarTone(seed: string): { bg: string; fg: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export function evaluatePassword(password: string) {
  const hasLength = password.length >= 12;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  const rulesMet = [hasLength, hasUpper, hasLower, hasDigit].filter(Boolean).length;
  const bonus = password.length >= 16 && hasSymbol ? 1 : 0;
  const score = rulesMet + bonus;

  let tone: 'weak' | 'fair' | 'good' | 'strong' = 'weak';
  let label = 'Too weak';
  let pct = 18;

  if (password.length === 0) {
    pct = 0;
    label = 'Enter a password';
  } else if (score <= 2) {
    tone = 'weak';
    label = 'Weak';
    pct = 30;
  } else if (score === 3) {
    tone = 'fair';
    label = 'Almost there';
    pct = 58;
  } else if (score === 4) {
    tone = 'good';
    label = 'Good';
    pct = 82;
  } else {
    tone = 'strong';
    label = 'Strong';
    pct = 100;
  }

  return {
    hasLength,
    hasUpper,
    hasLower,
    hasDigit,
    hasSymbol,
    isValid: hasLength && hasUpper && hasLower && hasDigit,
    tone,
    label,
    pct,
  };
}

export function generateStrongPassword(length = 16): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*?';
  const all = upper + lower + digits + symbols;

  const pick = (charset: string) => {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return charset[arr[0] % charset.length];
  };

  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < length) {
    chars.push(pick(all));
  }

  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    const j = arr[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

export function parseUserAgent(userAgent: string | null | undefined): {
  browser: string;
  os: string;
  deviceType: 'desktop' | 'mobile';
} {
  const ua = userAgent || '';
  if (!ua) {
    return { browser: 'Unknown Browser', os: 'Unknown OS', deviceType: 'desktop' };
  }

  const isMobile = /Mobile|Android|iPhone|iPad|iPod/i.test(ua);

  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = 'Opera';
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
  else if (/curl|node|supertest/i.test(ua)) browser = 'API Client';

  let os = 'Unknown OS';
  if (/Windows NT/i.test(ua)) os = 'Windows';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return { browser, os, deviceType: isMobile ? 'mobile' : 'desktop' };
}

export function groupPermissionsByModule(permissions: PermissionItem[]) {
  const map = new Map<string, PermissionItem[]>();
  for (const perm of permissions) {
    const list = map.get(perm.module) || [];
    list.push(perm);
    map.set(perm.module, list);
  }
  return Array.from(map.entries()).sort(([a], [b]) => {
    const oa = MODULE_META[a]?.order ?? 99;
    const ob = MODULE_META[b]?.order ?? 99;
    return oa - ob || a.localeCompare(b);
  });
}

function escapeCsvCell(value: unknown): string {
  const s = String(value ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function downloadTeamCsv(
  rows: Array<{
    fullName: string;
    email: string;
    roles: Array<{ name: string }>;
    isActive: boolean;
    isLocked?: boolean;
    deletedAt?: string | null;
    lastLoginAt: string | null;
    activeSessionCount?: number;
    workload?: { assignedInquiries: number; assignedBookings: number; authoredBlogs: number };
  }>
) {
  const headers = [
    'Full Name',
    'Email',
    'Roles',
    'Status',
    'Locked',
    'Last Login',
    'Active Sessions',
    'Assigned Inquiries',
    'Assigned Bookings',
    'Authored Blogs',
  ];
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((u) =>
      [
        u.fullName,
        u.email,
        u.roles.map((r) => r.name).join(' | '),
        u.deletedAt ? 'Archived' : u.isActive ? 'Active' : 'Deactivated',
        u.isLocked ? 'Yes' : 'No',
        u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : 'Never',
        u.activeSessionCount ?? 0,
        u.workload?.assignedInquiries ?? 0,
        u.workload?.assignedBookings ?? 0,
        u.workload?.authoredBlogs ?? 0,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `namaste-hiking-team-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
