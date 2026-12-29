import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  Monitor,
  Search,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatApiError, formatRelativeTime } from '../../lib/errorFormat';
import { getRoleBadgeClass, parseUserAgent } from '../../lib/teamAccessHelpers';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useToast } from '../ui/ToastContext';

export interface MySessionItem {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  lastActivityAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export interface TeamSessionItem {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  lastActivityAt: string;
  expiresAt: string;
  isCurrent: boolean;
  user: {
    id: string;
    fullName: string;
    email: string;
    avatarUrl: string | null;
    roles: Array<{ name: string; slug: string }>;
  };
}

interface SessionsSecurityTabProps {
  currentUserId?: string;
  mySessions: MySessionItem[];
  teamSessions: TeamSessionItem[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function SessionsSecurityTab({
  currentUserId,
  mySessions,
  teamSessions,
  loading,
  onRefresh,
}: SessionsSecurityTabProps) {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [confirmSignOutOthers, setConfirmSignOutOthers] = useState(false);
  const [confirmRevokeTeam, setConfirmRevokeTeam] = useState<TeamSessionItem | null>(null);
  const [busy, setBusy] = useState(false);

  const otherMySessionsCount = mySessions.filter((s) => !s.isCurrent).length;

  const filteredTeamSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teamSessions;
    return teamSessions.filter((s) => {
      const parsed = parseUserAgent(s.userAgent);
      return (
        s.user.fullName.toLowerCase().includes(q) ||
        s.user.email.toLowerCase().includes(q) ||
        (s.ipAddress || '').toLowerCase().includes(q) ||
        parsed.browser.toLowerCase().includes(q) ||
        parsed.os.toLowerCase().includes(q)
      );
    });
  }, [teamSessions, search]);

  async function handleRevokeOwnSession(sessionId: string) {
    setRevokingId(sessionId);
    try {
      await apiRequest(`/api/v1/admin/auth/sessions/${sessionId}`, { method: 'DELETE' });
      toast.success('Signed out that device.');
      await onRefresh();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not revoke session.').message);
    } finally {
      setRevokingId(null);
    }
  }

  async function handleSignOutOtherDevices() {
    if (!currentUserId) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ revokedCount: number }>(
        `/api/v1/admin/users/${currentUserId}/revoke-sessions`,
        { method: 'POST' }
      );
      toast.success(
        `Signed out ${res.data.revokedCount} other active device${
          res.data.revokedCount === 1 ? '' : 's'
        }.`
      );
      setConfirmSignOutOthers(false);
      await onRefresh();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not sign out other devices.').message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRevokeTeamSession() {
    if (!confirmRevokeTeam) return;
    setBusy(true);
    try {
      await apiRequest(`/api/v1/admin/users/sessions/${confirmRevokeTeam.id}`, {
        method: 'DELETE',
      });
      toast.success(`Signed out ${confirmRevokeTeam.user.fullName}'s session.`);
      setConfirmRevokeTeam(null);
      await onRefresh();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not revoke team session.').message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="nht-sessions-grid">
        {/* Left: Team Active Sessions */}
        <div className="cms-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 14,
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: '1.02rem', color: 'var(--nht-navy)' }}>
                Team Active Sessions ({teamSessions.length})
              </h2>
              <p style={{ margin: '3px 0 0', fontSize: '0.8rem', color: 'var(--nht-muted)' }}>
                Monitor currently signed-in team devices and revoke access immediately if needed.
              </p>
            </div>
          </div>

          <div className="nht-team-search" style={{ marginBottom: 14 }}>
            <Search size={15} className="nht-team-search-icon" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by team member, email, browser, OS, or IP address…"
            />
            {search && (
              <button
                type="button"
                className="nht-team-search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {loading ? (
            <div className="nht-page-loading">Loading active sessions…</div>
          ) : filteredTeamSessions.length === 0 ? (
            <div className="nht-empty-state">No active sessions match your filter.</div>
          ) : (
            <div className="nht-session-list">
              {filteredTeamSessions.map((sess) => {
                const parsed = parseUserAgent(sess.userAgent);
                const DeviceIcon = parsed.deviceType === 'mobile' ? Smartphone : Monitor;
                return (
                  <div
                    key={sess.id}
                    className={`nht-session-card${sess.isCurrent ? ' is-current' : ''}`}
                  >
                    <div className="nht-session-left">
                      <div className="nht-session-device-icon">
                        <DeviceIcon size={18} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="nht-session-title">
                          <span>{sess.user.fullName}</span>
                          {sess.isCurrent && <span className="badge-active">This Device</span>}
                          {sess.user.roles.slice(0, 2).map((r) => (
                            <span
                              key={r.slug}
                              className={`nht-role-badge ${getRoleBadgeClass(r.slug)}`}
                            >
                              {r.name}
                            </span>
                          ))}
                        </div>
                        <div className="nht-session-meta">
                          <strong>
                            {parsed.browser} on {parsed.os}
                          </strong>{' '}
                          · IP {sess.ipAddress || 'Unknown'} · Last active{' '}
                          <span title={new Date(sess.lastActivityAt).toLocaleString()}>
                            {formatRelativeTime(sess.lastActivityAt)}
                          </span>
                          <br />
                          Signed in {formatRelativeTime(sess.createdAt)} · Expires{' '}
                          {new Date(sess.expiresAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {!sess.isCurrent && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#b91c1c' }}
                        onClick={() => setConfirmRevokeTeam(sess)}
                      >
                        <LogOut size={13} />
                        <span>Revoke</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Your Sessions + Workspace Security Protections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="cms-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
                marginBottom: 12,
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: '0.98rem', color: 'var(--nht-navy)' }}>
                  Your Signed-In Devices ({mySessions.length})
                </h2>
                <p style={{ margin: '3px 0 0', fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
                  Manage browsers where your own account is active.
                </p>
              </div>
              {otherMySessionsCount > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmSignOutOthers(true)}
                >
                  <LogOut size={13} />
                  <span>Sign Out Others ({otherMySessionsCount})</span>
                </button>
              )}
            </div>

            {mySessions.length === 0 ? (
              <div style={{ fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                No active sessions found.
              </div>
            ) : (
              <div className="nht-session-list">
                {mySessions.map((sess) => {
                  const parsed = parseUserAgent(sess.userAgent);
                  const DeviceIcon = parsed.deviceType === 'mobile' ? Smartphone : Monitor;
                  return (
                    <div
                      key={sess.id}
                      className={`nht-session-card${sess.isCurrent ? ' is-current' : ''}`}
                    >
                      <div className="nht-session-left">
                        <div className="nht-session-device-icon">
                          <DeviceIcon size={17} />
                        </div>
                        <div>
                          <div className="nht-session-title">
                            <span>
                              {parsed.browser} on {parsed.os}
                            </span>
                            {sess.isCurrent && <span className="badge-active">Current</span>}
                          </div>
                          <div className="nht-session-meta">
                            IP {sess.ipAddress || 'Unknown'} · Active{' '}
                            {formatRelativeTime(sess.lastActivityAt)}
                          </div>
                        </div>
                      </div>
                      {!sess.isCurrent && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={revokingId === sess.id}
                          onClick={() => void handleRevokeOwnSession(sess.id)}
                        >
                          {revokingId === sess.id ? 'Signing out…' : 'Sign out'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="cms-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <ShieldCheck size={18} color="#059669" />
              <h2 style={{ margin: 0, fontSize: '0.98rem', color: 'var(--nht-navy)' }}>
                Active Security Guardrails
              </h2>
            </div>
            <div className="nht-security-policy-list">
              <div className="nht-security-policy-item">
                <CheckCircle2 size={16} color="#059669" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Argon2id Strong Password Policy</strong>
                  <span>
                    All staff passwords require 12+ characters with uppercase, lowercase, and a number,
                    hashed with Argon2id.
                  </span>
                </div>
              </div>
              <div className="nht-security-policy-item">
                <CheckCircle2 size={16} color="#059669" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Brute-Force Lockout Protection</strong>
                  <span>
                    Accounts automatically lock for 15 minutes after 10 consecutive failed sign-ins and
                    can be unlocked by an Administrator.
                  </span>
                </div>
              </div>
              <div className="nht-security-policy-item">
                <CheckCircle2 size={16} color="#059669" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Instant Session Revocation</strong>
                  <span>
                    Changing roles, updating email, resetting a password, or deactivating a member
                    automatically terminates all active sessions.
                  </span>
                </div>
              </div>
              <div className="nht-security-policy-item">
                <CheckCircle2 size={16} color="#059669" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Last Super Admin Protection</strong>
                  <span>
                    The final active Super Admin account cannot be deactivated, archived, or demoted,
                    preventing accidental workspace lockout.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {confirmSignOutOthers && (
        <ConfirmDialog
          title="Sign out all other devices?"
          description={`This will immediately end ${otherMySessionsCount} other active session${
            otherMySessionsCount === 1 ? '' : 's'
          } for your account while keeping this browser signed in.`}
          confirmLabel="Sign Out Other Devices"
          danger
          busy={busy}
          onConfirm={() => void handleSignOutOtherDevices()}
          onCancel={() => setConfirmSignOutOthers(false)}
        />
      )}

      {confirmRevokeTeam && (
        <ConfirmDialog
          title={`Revoke ${confirmRevokeTeam.user.fullName}'s session?`}
          description={`They will be signed out immediately from ${
            parseUserAgent(confirmRevokeTeam.userAgent).browser
          } on ${parseUserAgent(confirmRevokeTeam.userAgent).os} (${
            confirmRevokeTeam.ipAddress || 'unknown IP'
          }) and will need to sign in again.`}
          confirmLabel="Revoke Session"
          danger
          busy={busy}
          onConfirm={() => void handleRevokeTeamSession()}
          onCancel={() => setConfirmRevokeTeam(null)}
        />
      )}
    </>
  );
}
