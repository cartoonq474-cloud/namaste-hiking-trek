import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

interface DashboardStatsResponse {
  counts: {
    publishedPackages: number;
    draftPackages: number;
    publishedTrekPackages: number;
    draftTrekPackages: number;
    publishedTourPackages: number;
    draftTourPackages: number;
    publishedBlogs: number;
    draftBlogs: number;
    totalDestinations: number;
    totalRegions: number;
    newInquiries: number;
    pendingInquiries: number;
    pendingBookingRequests: number;
  };
  recentActivity: Array<{
    id: string;
    action: string;
    entityType: string;
    summary: string;
    createdAt: string;
    actor: { fullName: string; email: string } | null;
  }>;
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<DashboardStatsResponse>('/api/v1/admin/dashboard/stats')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load dashboard statistics');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="cms-card">Loading live database statistics…</div>;
  }

  if (error || !data) {
    return <div className="alert-error">{error || 'Unable to load dashboard statistics.'}</div>;
  }

  const { counts, recentActivity } = data;

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">CMS Overview</h1>
          <p className="cms-page-subtitle">Live production metrics pulled directly from PostgreSQL.</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Published Packages</div>
          <div className="kpi-value">{counts.publishedPackages}</div>
          <div className="kpi-sub">
            {counts.publishedTrekPackages} treks · {counts.publishedTourPackages} tours
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Draft Packages</div>
          <div className="kpi-value">{counts.draftPackages}</div>
          <div className="kpi-sub">
            {counts.draftTrekPackages} treks · {counts.draftTourPackages} tours
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Published Blogs</div>
          <div className="kpi-value">{counts.publishedBlogs}</div>
          <div className="kpi-sub">{counts.draftBlogs} drafts in progress</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Destinations & Regions</div>
          <div className="kpi-value">{counts.totalDestinations}</div>
          <div className="kpi-sub">Across {counts.totalRegions} Himalayan regions</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">New Inquiries</div>
          <div className="kpi-value" style={{ color: '#059669' }}>{counts.newInquiries}</div>
          <div className="kpi-sub">{counts.pendingInquiries} total open inquiries</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending Bookings</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{counts.pendingBookingRequests}</div>
          <div className="kpi-sub">Awaiting staff quote / confirmation</div>
        </div>
      </div>

      <div className="cms-card">
        <h2 style={{ margin: '0 0 14px', fontSize: '1.05rem', color: 'var(--nht-navy)' }}>
          Recent Administrative Activity
        </h2>
        {recentActivity.length === 0 ? (
          <p style={{ color: 'var(--nht-muted)', margin: 0 }}>No administrative activity recorded yet.</p>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.map((item) => (
                <tr key={item.id}>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--nht-muted)' }}>
                    {new Date(item.createdAt).toLocaleString()}
                  </td>
                  <td>{item.actor ? item.actor.fullName : 'System'}</td>
                  <td><code>{item.action}</code></td>
                  <td>{item.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
