import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

interface ActivityEntry {
  id: string;
  action: string;
  entityType: string;
  summary: string;
  ipAddress: string | null;
  createdAt: string;
  actor: { fullName: string; email: string } | null;
}

export function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<ActivityEntry[]>('/api/v1/admin/activity-logs?page=1&limit=50')
      .then((res) => {
        if (active) setLogs(res.data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load activity logs');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Audit & Activity Logs</h1>
          <p className="cms-page-subtitle">Immutable security and content audit trail.</p>
        </div>
      </div>
      {error && <div className="alert-error">{error}</div>}
      <div className="cms-card">
        {loading ? (
          <div>Loading audit logs…</div>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((entry) => (
                <tr key={entry.id}>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--nht-muted)' }}>
                    {new Date(entry.createdAt).toLocaleString()}
                  </td>
                  <td>{entry.actor ? entry.actor.fullName : 'System'}</td>
                  <td><code>{entry.action}</code></td>
                  <td>{entry.entityType}</td>
                  <td>{entry.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
