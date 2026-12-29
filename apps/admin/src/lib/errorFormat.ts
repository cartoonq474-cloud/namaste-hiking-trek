import { ApiError } from './api';

const DEFAULT_FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  slug: 'Web link (URL)',
  shortDescription: 'Short summary',
  fullDescription: 'Full description',
  durationDays: 'Trip length (days)',
  priceAmount: 'Price',
  maxAltitudeM: 'Highest altitude',
  customerName: 'Customer name',
  email: 'Email address',
  phone: 'Phone number',
  travelerCount: 'Number of travelers',
  preferredTravelDate: 'Preferred date',
  preferredStartDate: 'Preferred start date',
  quotedPriceAmount: 'Quoted price',
  sourcePath: 'Old link',
  destinationPath: 'New link',
  metaTitle: 'Google title',
  metaDescription: 'Google description',
  canonicalUrl: 'Preferred web link',
  contentHtml: 'Article content',
};

const CODE_MESSAGES: Record<string, string> = {
  API_UNREACHABLE: 'Cannot reach the server right now. Please check that the service is running and try again.',
  INVALID_JSON: 'Some fields could not be read. Please double-check your entries and try again.',
  INSUFFICIENT_PERMISSIONS: 'Your account does not have permission for this action. Ask an Administrator if you need access.',
  REDIRECT_EXISTS: 'A link redirect from this old address already exists.',
  REDIRECT_LOOP: 'The old link and new link cannot be the same.',
  CONFLICT_STALE_WRITE: 'Someone else updated this item while you were editing. Please refresh before saving again.',
  INQUIRY_NOT_FOUND: 'This inquiry could not be found. It may have been archived.',
  BOOKING_NOT_FOUND: 'This booking request could not be found.',
  SUPER_ADMIN_REQUIRED: 'Only a Super Admin can modify Super Admin accounts, sessions, or roles.',
  LAST_SUPER_ADMIN_PROTECTED: 'At least one active Super Admin must remain in the workspace.',
  SELF_DEACTIVATE_FORBIDDEN: 'You cannot deactivate your own account.',
  SELF_ARCHIVE_FORBIDDEN: 'You cannot archive your own account.',
  EMAIL_EXISTS: 'Another team member is already using this email address.',
  ROLE_EXISTS: 'A role with this identifier already exists.',
  ROLE_IN_USE: 'Reassign staff members away from this custom role before deleting it.',
  SYSTEM_ROLE_LOCKED: 'Built-in system roles cannot be deleted or stripped of core protections.',
  CANNOT_REVOKE_CURRENT_SESSION: 'Use Sign Out in the top bar to end your current session.',
};

export function humanizeFieldPath(path: string, customLabels?: Record<string, string>): string {
  const leaf = path.split('.').pop() || path;
  if (customLabels?.[path]) return customLabels[path];
  if (customLabels?.[leaf]) return customLabels[leaf];
  if (DEFAULT_FIELD_LABELS[path]) return DEFAULT_FIELD_LABELS[path];
  if (DEFAULT_FIELD_LABELS[leaf]) return DEFAULT_FIELD_LABELS[leaf];
  return leaf
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());
}

export function formatApiError(
  err: unknown,
  fallback = 'Something went wrong. Please try again.',
  fieldLabels?: Record<string, string>
): { message: string; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};

  if (err instanceof ApiError) {
    if (err.details && err.details.length > 0) {
      for (const detail of err.details) {
        if (detail.path) {
          fieldErrors[detail.path] = detail.message;
        }
      }
      const first = err.details[0];
      const label = humanizeFieldPath(first.path, fieldLabels);
      const summary =
        err.details.length === 1
          ? `Please check ${label}: ${first.message}`
          : `Please review ${err.details.length} fields — starting with ${label}: ${first.message}`;
      return { message: summary, fieldErrors };
    }

    if (CODE_MESSAGES[err.code]) {
      return { message: CODE_MESSAGES[err.code], fieldErrors };
    }

    return { message: err.message || fallback, fieldErrors };
  }

  if (err instanceof Error && err.message) {
    return { message: err.message, fieldErrors };
  }

  return { message: fallback, fieldErrors };
}

export function humanizeEnum(value: string): string {
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatRelativeTime(isoDate: string): string {
  const time = new Date(isoDate).getTime();
  if (Number.isNaN(time)) return '';
  const diffSec = Math.round((Date.now() - time) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(isoDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
