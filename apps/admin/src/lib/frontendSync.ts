export interface FrontendSyncPayload {
  written: boolean;
  removed: boolean;
  path: string | null;
  reason?:
    | 'created'
    | 'updated'
    | 'live_cms_synced'
    | 'unpublished_removed'
    | 'existing_custom_html'
    | 'not_published'
    | 'workspace_unavailable'
    | 'error';
  message?: string;
}

export function formatFrontendSyncNote(sync?: FrontendSyncPayload | null): {
  text: string;
  isWarning: boolean;
  written: boolean;
} | null {
  if (!sync) return null;
  if (sync.written && sync.path) {
    return {
      text: sync.message || `Live page synced (${sync.path}).`,
      isWarning: false,
      written: true,
    };
  }
  if (sync.removed && sync.path) {
    return {
      text: `Removed generated live page (${sync.path}).`,
      isWarning: false,
      written: false,
    };
  }
  if (sync.reason === 'existing_custom_html' && sync.path) {
    return {
      text:
        sync.message ||
        `Saved in CMS only — ${sync.path} was preserved. Click "Render HTML → Write" to overwrite it.`,
      isWarning: true,
      written: false,
    };
  }
  if (sync.reason === 'not_published' && sync.path) {
    return {
      text: `Saved as draft — publish to sync ${sync.path}.`,
      isWarning: true,
      written: false,
    };
  }
  if (sync.reason === 'workspace_unavailable') {
    return {
      text: 'Saved in CMS database. Static HTML workspace is not mounted on this server.',
      isWarning: true,
      written: false,
    };
  }
  if (sync.reason === 'error') {
    return {
      text: `Saved in CMS, but static HTML sync failed: ${sync.message || 'Unknown error'}`,
      isWarning: true,
      written: false,
    };
  }
  return null;
}
