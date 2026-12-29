import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { formatApiError, formatRelativeTime, humanizeEnum } from '../lib/errorFormat';

interface ActivityEntry {
  id: string;
  action: string;
  entityType: string;
  summary: string;
  ipAddress: string | null;
  createdAt: string;
  actor: { fullName: string; email: string } | null;
}

const AREA_FILTERS = [
  { value: '', label: 'All Areas' },
  { value: 'trekking_package', label: 'Treks' },
  { value: 'tour_package', label: 'Tours' },
  { value: 'inquiry', label: 'Customer Inquiries' },
  { value: 'booking_request', label: 'Bookings' },
  { value: 'blog_post', label: 'Blog & Guides' },
  { value: 'page', label: 'Website Pages' },
  { value: 'site_setting', label: 'Business Settings' },
  { value: 'redirect', label: 'Forwarded Links' },
  { value: 'user', label: 'Team & Access' },
] as const;

export function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [entityType, setEntityType] = useState('');
  const [filter, setFilter] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({ page: '1', limit: '60' });
    if (entityType) params.set('entityType', entityType);
    apiRequest<ActivityEntry[]>(`/api/v1/admin/activity-logs?${params.toString()}`)
      .then((res) => {
        if (active) setLogs(res.data);
      })
      .catch((err) => {
        if (active) setError(formatApiError(err, 'Could not load recent changes.').message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [entityType]);

  const visible = filter.trim()
    ? logs.filter(
        (l) =>
          l.summary.toLowerCase().includes(filter.toLowerCase()) ||
          (l.actor?.fullName || '').toLowerCase().includes(filter.toLowerCase())
      )
    : logs;

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Recent Changes</h1>
          <p className="cms-page-subtitle">A clear history of who updated trips, inquiries, bookings, and website settings.</p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="cms-card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <select
            aria-label="Filter by area"
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            style={{ padding: '9px 12px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
          >
            {AREA_FILTERS.map((a) => (
              <option key={a.value || 'all'} value={a.value}>{a.label}</option>
            ))}
          </select>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by team member or description…"
            style={{ flex: '1 1 260px', maxWidth: 420, padding: '9px 12px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
          />
        </div>

        {loading ? (
          <div className="nht-page-loading">Loading history…</div>
        ) : visible.length === 0 ? (
          <div className="nht-empty-state">No matching changes found.</div>
        ) : (
          <div className="nht-timeline">
            {visible.map((entry) => (
              <div key={entry.id} className="nht-timeline-item">
                <span className="nht-timeline-dot" />
                <div style={{ flex: 1 }}>
                  <div className="nht-timeline-summary">{entry.summary}</div>
                  <div className="nht-timeline-meta">
                    <strong>{entry.actor ? entry.actor.fullName : 'System'}</strong> · {humanizeEnum(entry.entityType)} ·{' '}
                    <span title={new Date(entry.createdAt).toLocaleString()}>{formatRelativeTime(entry.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
