import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  KeyRound,
  LockOpen,
  LogOut,
  Monitor,
  Pencil,
  RotateCcw,
  Shield,
  Smartphone,
  X,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatApiError, formatRelativeTime, humanizeEnum } from '../../lib/errorFormat';
import {
  getAvatarTone,
  getInitials,
  getRoleBadgeClass,
  labelForAction,
  labelForModule,
  parseUserAgent,
} from '../../lib/teamAccessHelpers';
import { useToast } from '../ui/ToastContext';

export interface StaffDetailData {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  isActive: boolean;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  isLocked: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  roles: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    isSystem: boolean;
  }>;
  effectivePermissions: string[];
  activeSessions: Array<{
    id: string;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: string;
    lastActivityAt: string;
    expiresAt: string;
  }>;
  workload: {
    assignedInquiries: number;
    assignedBookings: number;
    authoredBlogs: number;
    uploadedMedia: number;
  };
  recentActivity: Array<{
    id: string;
    action: string;
    entityType: string;
    summary: string;
    ipAddress: string | null;
    createdAt: string;
    actor: { id: string; fullName: string; email: string } | null;
  }>;
}

interface StaffProfileDrawerProps {
  userId: string;
  currentUserId?: string;
  canManageRoles: boolean;
  onClose: () => void;
  onEdit: (detail: StaffDetailData) => void;
  onResetPassword: (detail: StaffDetailData) => void;
  onUnlock: (detail: StaffDetailData) => Promise<void>;
  onForceSignOut: (detail: StaffDetailData) => void;
  onArchive: (detail: StaffDetailData) => void;
  onRestore: (detail: StaffDetailData) => Promise<void>;
  onChanged: () => void;
}

export function StaffProfileDrawer({
  userId,
  currentUserId,
  canManageRoles,
  onClose,
  onEdit,
  onResetPassword,
  onUnlock,
  onForceSignOut,
  onArchive,
  onRestore,
  onChanged,
}: StaffProfileDrawerProps) {
  const toast = useToast();
  const [detail, setDetail] = useState<StaffDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revokingSessionId, setRevokingSessionId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<StaffDetailData>(`/api/v1/admin/users/${userId}`);
      setDetail(res.data);
    } catch (err) {
      setError(formatApiError(err, 'Could not load team member profile.').message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const groupedEffectivePerms = useMemo(() => {
    if (!detail) return [];
    const map = new Map<string, string[]>();
    for (const code of detail.effectivePermissions) {
      const [mod, act] = code.split(':');
      const list = map.get(mod) || [];
      list.push(act || code);
      map.set(mod, list);
    }
    return Array.from(map.entries());
  }, [detail]);

  const isSelf = detail?.id === currentUserId;
  const targetIsSuperAdmin = Boolean(detail?.roles.some((r) => r.slug === 'super_admin'));
  const canModifyTarget = !targetIsSuperAdmin || canManageRoles;

  async function handleRevokeOneSession(sessionId: string) {
    setRevokingSessionId(sessionId);
    try {
      await apiRequest(`/api/v1/admin/users/sessions/${sessionId}`, { method: 'DELETE' });
      toast.success('Device session revoked.');
      await loadDetail();
      onChanged();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not revoke session.').message);
    } finally {
      setRevokingSessionId(null);
    }
  }

  const tone = getAvatarTone(detail?.email || userId);

  return (
    <div
      className="nht-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Team member profile"
      onMouseDown={onClose}
    >
      <div
        className="nht-drawer-panel nht-team-drawer-panel"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="nht-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            {detail && (
              <div
                className="nht-team-avatar lg"
                style={{ background: tone.bg, color: tone.fg }}
              >
                {detail.avatarUrl ? (
                  <img src={detail.avatarUrl} alt={detail.fullName} />
                ) : (
                  getInitials(detail.fullName)
                )}
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--nht-navy)' }}>
                  {detail ? detail.fullName : 'Loading profile…'}
                </h2>
                {isSelf && <span className="nht-team-you-tag">You</span>}
              </div>
              {detail && (
                <div style={{ fontSize: '0.8rem', color: 'var(--nht-muted)', marginTop: 2 }}>
                  {detail.email}
                </div>
              )}
            </div>
          </div>
          <button type="button" className="nht-icon-btn" onClick={onClose} aria-label="Close drawer">
            <X size={18} />
          </button>
        </div>

        <div className="nht-drawer-body">
          {loading ? (
            <div className="nht-page-loading">Loading staff profile and access details…</div>
          ) : error ? (
            <div className="alert-error">{error}</div>
          ) : detail ? (
            <>
              {/* Account Status & Quick Security Actions */}
              <div className="nht-drawer-section" style={{ paddingTop: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  {detail.deletedAt ? (
                    <span className="badge-inactive">Archived</span>
                  ) : detail.isActive ? (
                    <span className="badge-active">Active Account</span>
                  ) : (
                    <span className="badge-inactive">Deactivated</span>
                  )}
                  {detail.isLocked && (
                    <span className="nht-team-locked-pill">
                      Locked ({detail.failedLoginAttempts} failed logins)
                    </span>
                  )}
                  <span style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                    Joined {new Date(detail.createdAt).toLocaleDateString()} · Last sign-in:{' '}
                    {detail.lastLoginAt ? formatRelativeTime(detail.lastLoginAt) : 'Never'}
                  </span>
                </div>

                {canModifyTarget && (
                  <div className="nht-drawer-quick-actions">
                    {!detail.deletedAt && (
                      <>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onEdit(detail)}
                        >
                          <Pencil size={13} />
                          <span>Edit Profile &amp; Roles</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onResetPassword(detail)}
                        >
                          <KeyRound size={13} />
                          <span>Reset Password</span>
                        </button>
                        {detail.isLocked && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={busyAction}
                            onClick={async () => {
                              setBusyAction(true);
                              try {
                                await onUnlock(detail);
                                await loadDetail();
                              } finally {
                                setBusyAction(false);
                              }
                            }}
                          >
                            <LockOpen size={13} />
                            <span>Unlock Account</span>
                          </button>
                        )}
                        {detail.activeSessions.length > 0 && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onForceSignOut(detail)}
                          >
                            <LogOut size={13} />
                            <span>{isSelf ? 'Sign Out Other Devices' : 'Force Sign Out'}</span>
                          </button>
                        )}
                        {!isSelf && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ color: '#b91c1c' }}
                            onClick={() => onArchive(detail)}
                          >
                            <Archive size={13} />
                            <span>Archive</span>
                          </button>
                        )}
                      </>
                    )}
                    {detail.deletedAt && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busyAction}
                        onClick={async () => {
                          setBusyAction(true);
                          try {
                            await onRestore(detail);
                            await loadDetail();
                          } finally {
                            setBusyAction(false);
                          }
                        }}
                      >
                        <RotateCcw size={13} />
                        <span>Restore Staff Account</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Workload & Activity Snapshot */}
              <div className="nht-drawer-section">
                <h3 className="nht-drawer-section-title">Workspace Footprint</h3>
                <div className="nht-drawer-workload-grid">
                  <div className="nht-drawer-stat-box">
                    <div className="nht-drawer-stat-num">{detail.workload.assignedInquiries}</div>
                    <div className="nht-drawer-stat-lbl">Inquiries</div>
                  </div>
                  <div className="nht-drawer-stat-box">
                    <div className="nht-drawer-stat-num">{detail.workload.assignedBookings}</div>
                    <div className="nht-drawer-stat-lbl">Bookings</div>
                  </div>
                  <div className="nht-drawer-stat-box">
                    <div className="nht-drawer-stat-num">{detail.workload.authoredBlogs}</div>
                    <div className="nht-drawer-stat-lbl">Articles</div>
                  </div>
                  <div className="nht-drawer-stat-box">
                    <div className="nht-drawer-stat-num">{detail.activeSessions.length}</div>
                    <div className="nht-drawer-stat-lbl">Sessions</div>
                  </div>
                </div>
              </div>

              {/* Assigned Roles & Effective Permissions */}
              <div className="nht-drawer-section">
                <h3 className="nht-drawer-section-title">
                  <span>Assigned Roles &amp; Effective Access</span>
                  <span>{detail.effectivePermissions.length} permissions</span>
                </h3>
                <div className="nht-role-badge-list" style={{ marginBottom: 12 }}>
                  {detail.roles.map((r) => (
                    <span key={r.id} className={`nht-role-badge ${getRoleBadgeClass(r.slug)}`}>
                      <Shield size={11} />
                      {r.name}
                    </span>
                  ))}
                </div>
                {groupedEffectivePerms.length === 0 ? (
                  <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                    No active permissions assigned.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {groupedEffectivePerms.map(([mod, actions]) => (
                      <div
                        key={mod}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '7px 10px',
                          background: '#f8fafc',
                          border: '1px solid var(--nht-border)',
                          borderRadius: 8,
                          fontSize: '0.8rem',
                        }}
                      >
                        <strong style={{ color: 'var(--nht-navy)' }}>{labelForModule(mod)}</strong>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'flex-end' }}>
                          {actions.map((act) => (
                            <span key={`${mod}:${act}`} className="nht-access-chip">
                              {labelForAction(act)}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Active Sessions */}
              <div className="nht-drawer-section">
                <h3 className="nht-drawer-section-title">
                  <span>Active Sessions &amp; Devices</span>
                  <span>{detail.activeSessions.length} active</span>
                </h3>
                {detail.activeSessions.length === 0 ? (
                  <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                    Not currently signed in on any device.
                  </div>
                ) : (
                  <div className="nht-session-list">
                    {detail.activeSessions.map((sess) => {
                      const parsed = parseUserAgent(sess.userAgent);
                      const DeviceIcon = parsed.deviceType === 'mobile' ? Smartphone : Monitor;
                      return (
                        <div key={sess.id} className="nht-session-card">
                          <div className="nht-session-left">
                            <div className="nht-session-device-icon">
                              <DeviceIcon size={17} />
                            </div>
                            <div>
                              <div className="nht-session-title">
                                {parsed.browser} on {parsed.os}
                              </div>
                              <div className="nht-session-meta">
                                IP: {sess.ipAddress || 'Unknown'} · Active{' '}
                                {formatRelativeTime(sess.lastActivityAt)}
                              </div>
                            </div>
                          </div>
                          {canModifyTarget && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={revokingSessionId === sess.id}
                              onClick={() => void handleRevokeOneSession(sess.id)}
                            >
                              {revokingSessionId === sess.id ? 'Revoking…' : 'Revoke'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent Activity */}
              <div className="nht-drawer-section">
                <h3 className="nht-drawer-section-title">
                  <span>Recent Activity</span>
                  <span>Latest {detail.recentActivity.length}</span>
                </h3>
                {detail.recentActivity.length === 0 ? (
                  <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                    No recent audit activity recorded for this member.
                  </div>
                ) : (
                  <div className="nht-timeline">
                    {detail.recentActivity.map((log) => (
                      <div key={log.id} className="nht-timeline-item">
                        <span className="nht-timeline-dot" />
                        <div style={{ flex: 1 }}>
                          <div className="nht-timeline-summary">{log.summary}</div>
                          <div className="nht-timeline-meta">
                            {humanizeEnum(log.entityType)} ·{' '}
                            <span title={new Date(log.createdAt).toLocaleString()}>
                              {formatRelativeTime(log.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        <div className="nht-drawer-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--nht-muted)', marginRight: 'auto' }}>
            <CheckCircle2 size={14} color="#059669" />
            <span>Permissions apply in real time</span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
