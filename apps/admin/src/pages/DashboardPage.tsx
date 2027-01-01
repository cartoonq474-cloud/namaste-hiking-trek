import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Clock,
  Compass,
  FileEdit,
  Image,
  Mail,
  Mountain,
  Newspaper,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatRelativeTime } from '../lib/errorFormat';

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

interface ActionQueueResponse {
  overdueInquiries: number;
  unassignedInquiries: number;
  pendingBookings: number;
  draftTreks: number;
  draftTours: number;
  draftBlogs: number;
}

export function DashboardPage() {
  const { user, hasPermission } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [queue, setQueue] = useState<ActionQueueResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<DashboardStatsResponse>('/api/v1/admin/dashboard/stats'),
      apiRequest<ActionQueueResponse>('/api/v1/admin/dashboard/action-queue').catch(() => null),
    ])
      .then(([statsRes, queueRes]) => {
        if (!active) return;
        setData(statsRes.data);
        if (queueRes?.data) setQueue(queueRes.data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load your workspace overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="cms-card nht-page-loading">Loading today&apos;s updates…</div>;
  }

  if (error || !data) {
    return <div className="alert-error">{error || 'Unable to load your workspace overview.'}</div>;
  }

  const { counts, recentActivity } = data;
  const firstName = user?.fullName.split(' ')[0] || 'there';

  const actionItems = [
    queue && queue.overdueInquiries > 0 && hasPermission('inquiries:read')
      ? {
          id: 'overdue',
          title: 'Customer messages waiting over 24 hours',
          sub: 'Reply quickly to keep travelers engaged',
          count: queue.overdueInquiries,
          urgent: true,
          Icon: Clock,
          to: '/inquiries?status=NEW',
        }
      : null,
    counts.newInquiries > 0 && hasPermission('inquiries:read')
      ? {
          id: 'new-inquiries',
          title: 'New customer inquiries',
          sub: `${counts.pendingInquiries} total conversations in progress`,
          count: counts.newInquiries,
          urgent: false,
          Icon: Mail,
          to: '/inquiries?status=NEW',
        }
      : null,
    queue && queue.unassignedInquiries > 0 && hasPermission('inquiries:assign')
      ? {
          id: 'unassigned',
          title: 'Open inquiries without an owner',
          sub: 'Assign a team member so nothing is missed',
          count: queue.unassignedInquiries,
          urgent: true,
          Icon: UserX,
          to: '/inquiries',
        }
      : null,
    counts.pendingBookingRequests > 0 && hasPermission('bookings:read')
      ? {
          id: 'bookings',
          title: 'Booking requests awaiting quote or reply',
          sub: 'Review dates, group size, and send quote',
          count: counts.pendingBookingRequests,
          urgent: false,
          Icon: CalendarCheck,
          to: '/bookings?status=PENDING',
        }
      : null,
    counts.draftPackages + counts.draftBlogs > 0 && hasPermission('packages:read')
      ? {
          id: 'drafts',
          title: 'Unpublished drafts ready to finish',
          sub: `${counts.draftTrekPackages} treks · ${counts.draftTourPackages} tours · ${counts.draftBlogs} blog articles`,
          count: counts.draftPackages + counts.draftBlogs,
          urgent: false,
          Icon: FileEdit,
          to: counts.draftTrekPackages > 0 ? '/packages' : counts.draftTourPackages > 0 ? '/tours' : '/blogs',
        }
      : null,
  ].filter(Boolean) as Array<{
    id: string;
    title: string;
    sub: string;
    count: number;
    urgent: boolean;
    Icon: React.ComponentType<{ size?: number }>;
    to: string;
  }>;

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Hello, {firstName}</h1>
          <p className="cms-page-subtitle">Here is what needs your attention today at Namaste Hiking Trek.</p>
        </div>
      </div>

      <div className="nht-quick-actions">
        {hasPermission('inquiries:read') && (
          <button type="button" className="nht-quick-action-btn" onClick={() => navigate('/inquiries')}>
            <Mail size={16} />
            <span>View Inquiries</span>
          </button>
        )}
        {(hasPermission('packages:read') || hasPermission('tours:read')) && (
          <button type="button" className="nht-quick-action-btn" onClick={() => navigate('/departures')}>
            <CalendarDays size={16} />
            <span>Manage Departures</span>
          </button>
        )}
        {hasPermission('packages:create') && (
          <button type="button" className="nht-quick-action-btn" onClick={() => navigate('/packages')}>
            <Mountain size={16} />
            <span>Manage Treks</span>
          </button>
        )}
        {hasPermission('tours:create') && (
          <button type="button" className="nht-quick-action-btn" onClick={() => navigate('/tours')}>
            <Compass size={16} />
            <span>Manage Tours</span>
          </button>
        )}
        {hasPermission('blogs:create') && (
          <button type="button" className="nht-quick-action-btn" onClick={() => navigate('/blogs')}>
            <BookOpen size={16} />
            <span>Write Blog Post</span>
          </button>
        )}
        {hasPermission('blogs:create') && (
          <button type="button" className="nht-quick-action-btn" onClick={() => navigate('/news')}>
            <Newspaper size={16} />
            <span>News &amp; Updates</span>
          </button>
        )}
        {hasPermission('pages:read') && (
          <button type="button" className="nht-quick-action-btn" onClick={() => navigate('/guides')}>
            <UserCheck size={16} />
            <span>Leaders &amp; Guides</span>
          </button>
        )}
        {hasPermission('media:upload') && (
          <button type="button" className="nht-quick-action-btn" onClick={() => navigate('/media')}>
            <Image size={16} />
            <span>Upload Photos</span>
          </button>
        )}
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">New Inquiries</div>
          <div className="kpi-value" style={{ color: '#059669' }}>{counts.newInquiries}</div>
          <div className="kpi-sub">{counts.pendingInquiries} open conversations</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending Bookings</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>{counts.pendingBookingRequests}</div>
          <div className="kpi-sub">Waiting for quote or confirmation</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Live Trips</div>
          <div className="kpi-value">{counts.publishedPackages}</div>
          <div className="kpi-sub">
            {counts.publishedTrekPackages} treks · {counts.publishedTourPackages} tours
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Published Guides</div>
          <div className="kpi-value">{counts.publishedBlogs}</div>
          <div className="kpi-sub">
            {counts.totalDestinations} destinations across {counts.totalRegions} regions
          </div>
        </div>
      </div>

      <div className="nht-dashboard-grid">
        <div className="cms-card">
          <h2 style={{ margin: '0 0 14px', fontSize: '1.05rem', color: 'var(--nht-navy)' }}>
            Needs Your Attention
          </h2>
          {actionItems.length === 0 ? (
            <div className="nht-empty-state" style={{ padding: '24px 12px' }}>
              <AlertCircle size={24} style={{ color: '#059669' }} />
              <h3>You&apos;re all caught up!</h3>
              <p style={{ margin: 0 }}>No urgent customer messages or pending bookings right now.</p>
            </div>
          ) : (
            <div className="nht-action-list">
              {actionItems.map((item) => {
                const Icon = item.Icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nht-action-row${item.urgent ? ' urgent' : ''}`}
                    onClick={() => navigate(item.to)}
                  >
                    <span className="nht-action-icon">
                      <Icon size={18} />
                    </span>
                    <div className="nht-action-content">
                      <div className="nht-action-title">{item.title}</div>
                      <div className="nht-action-sub">{item.sub}</div>
                    </div>
                    <span className="nht-action-count">{item.count}</span>
                    <ArrowRight size={16} style={{ color: 'var(--nht-muted)' }} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="cms-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--nht-navy)' }}>Recent Changes</h2>
            {hasPermission('activity_logs:read') && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/activity-logs')}>
                See all
              </button>
            )}
          </div>
          {recentActivity.length === 0 ? (
            <p style={{ color: 'var(--nht-muted)', margin: 0 }}>No recent team activity yet.</p>
          ) : (
            <div className="nht-timeline">
              {recentActivity.slice(0, 7).map((item) => (
                <div key={item.id} className="nht-timeline-item">
                  <span className="nht-timeline-dot" />
                  <div>
                    <div className="nht-timeline-summary">{item.summary}</div>
                    <div className="nht-timeline-meta">
                      {item.actor ? item.actor.fullName : 'System'} · {formatRelativeTime(item.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
