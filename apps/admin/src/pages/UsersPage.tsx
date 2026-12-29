import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  History,
  ImagePlus,
  KeyRound,
  Lock,
  LockOpen,
  LogOut,
  MonitorSmartphone,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Modal } from '../components/Modal';
import { RolesPermissionsTab } from '../components/team-access/RolesPermissionsTab';
import {
  MySessionItem,
  SessionsSecurityTab,
  TeamSessionItem,
} from '../components/team-access/SessionsSecurityTab';
import { StaffDetailData, StaffProfileDrawer } from '../components/team-access/StaffProfileDrawer';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { MediaPickerModal, PickableMedia } from '../components/ui/MediaPickerModal';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, formatRelativeTime, humanizeEnum } from '../lib/errorFormat';
import {
  downloadTeamCsv,
  evaluatePassword,
  generateStrongPassword,
  getAvatarTone,
  getInitials,
  getRoleBadgeClass,
  labelForModule,
  PermissionItem,
  RoleSummary,
} from '../lib/teamAccessHelpers';

interface StaffUser {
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
  roles: Array<{ id: string; name: string; slug: string; isSystem?: boolean }>;
  activeSessionCount: number;
  workload: {
    assignedInquiries: number;
    assignedBookings: number;
    authoredBlogs: number;
  };
}

interface TeamOverview {
  totalStaff: number;
  activeStaff: number;
  inactiveStaff: number;
  lockedStaff: number;
  neverSignedIn: number;
  archivedStaff: number;
  activeSessionsCount: number;
  totalRoles: number;
  customRolesCount: number;
  roleBreakdown: Array<{
    id: string;
    slug: string;
    name: string;
    isSystem: boolean;
    userCount: number;
    permissionCount: number;
  }>;
}

interface AuditEntry {
  id: string;
  action: string;
  entityType: string;
  summary: string;
  ipAddress: string | null;
  createdAt: string;
  actor: { id: string; fullName: string; email: string } | null;
}

type TeamTab = 'directory' | 'roles' | 'sessions' | 'audit';
type StatusFilter = 'all' | 'active' | 'inactive' | 'locked' | 'never_logged_in' | 'archived';
type SortOption = 'newest' | 'name_asc' | 'last_login';

export function UsersPage() {
  const { user: currentUser, hasPermission } = useAuth();
  const toast = useToast();
  const canManageUsers = hasPermission('users:manage');
  const canManageRoles = hasPermission('roles:manage');
  const canReadLogs = hasPermission('activity_logs:read');

  const [activeTab, setActiveTab] = useState<TeamTab>('directory');
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [overview, setOverview] = useState<TeamOverview | null>(null);
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [mySessions, setMySessions] = useState<MySessionItem[]>([]);
  const [teamSessions, setTeamSessions] = useState<TeamSessionItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [auditLoading, setAuditLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Directory filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  // Audit tab filters
  const [auditEntityFilter, setAuditEntityFilter] = useState<'all' | 'user' | 'role' | 'session'>('all');
  const [auditSearch, setAuditSearch] = useState('');

  // Drawer & Modals
  const [inspectingUserId, setInspectingUserId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [creating, setCreating] = useState<{
    email: string;
    fullName: string;
    avatarUrl: string;
    password: string;
    showPassword: boolean;
    isActive: boolean;
    roleSlugs: string[];
  } | null>(null);

  const [editing, setEditing] = useState<{
    id: string;
    email: string;
    originalEmail: string;
    fullName: string;
    avatarUrl: string;
    isActive: boolean;
    roleSlugs: string[];
  } | null>(null);

  const [resettingPassword, setResettingPassword] = useState<{
    id: string;
    fullName: string;
    email: string;
    newPassword: string;
    showPassword: boolean;
  } | null>(null);

  const [avatarPickerTarget, setAvatarPickerTarget] = useState<'create' | 'edit' | null>(null);
  const [confirmArchive, setConfirmArchive] = useState<{ id: string; fullName: string; email: string } | null>(null);
  const [confirmSignOut, setConfirmSignOut] = useState<{ id: string; fullName: string; isSelf: boolean } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadDirectory = useCallback(async () => {
    const params = new URLSearchParams({
      page: '1',
      limit: '100',
      status: statusFilter,
      sort: sortBy,
    });
    if (roleFilter) params.set('role', roleFilter);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    const res = await apiRequest<StaffUser[]>(`/api/v1/admin/users?${params.toString()}`);
    setUsers(res.data || []);
  }, [statusFilter, roleFilter, sortBy, searchQuery]);

  const loadMetaAndSessions = useCallback(async () => {
    setSessionsLoading(true);
    try {
      const [overviewRes, catalogRes, mySessRes, teamSessRes] = await Promise.all([
        apiRequest<TeamOverview>('/api/v1/admin/users/overview'),
        apiRequest<{ roles: RoleSummary[]; permissions: PermissionItem[] }>(
          '/api/v1/admin/users/roles-catalog'
        ),
        apiRequest<MySessionItem[]>('/api/v1/admin/auth/sessions'),
        apiRequest<TeamSessionItem[]>('/api/v1/admin/users/sessions/active'),
      ]);
      setOverview(overviewRes.data);
      setRoles(catalogRes.data.roles || []);
      setPermissions(catalogRes.data.permissions || []);
      setMySessions(mySessRes.data || []);
      setTeamSessions(teamSessRes.data || []);
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  const loadAuditLogs = useCallback(async () => {
    if (!canReadLogs) return;
    setAuditLoading(true);
    try {
      if (auditEntityFilter === 'all') {
        const [uLogs, rLogs, sLogs] = await Promise.all([
          apiRequest<AuditEntry[]>('/api/v1/admin/activity-logs?page=1&limit=35&entityType=user'),
          apiRequest<AuditEntry[]>('/api/v1/admin/activity-logs?page=1&limit=25&entityType=role'),
          apiRequest<AuditEntry[]>('/api/v1/admin/activity-logs?page=1&limit=35&entityType=session'),
        ]);
        const merged = [...(uLogs.data || []), ...(rLogs.data || []), ...(sLogs.data || [])].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setAuditLogs(merged.slice(0, 75));
      } else {
        const res = await apiRequest<AuditEntry[]>(
          `/api/v1/admin/activity-logs?page=1&limit=60&entityType=${auditEntityFilter}`
        );
        setAuditLogs(res.data || []);
      }
    } catch (err) {
      toast.error(formatApiError(err, 'Could not load access audit log.').message);
    } finally {
      setAuditLoading(false);
    }
  }, [canReadLogs, auditEntityFilter, toast]);

  const loadAll = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        await Promise.all([loadDirectory(), loadMetaAndSessions()]);
      } catch (err) {
        setError(formatApiError(err, 'Could not load Team & Access workspace.').message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [loadDirectory, loadMetaAndSessions]
  );

  // Initial load + directory filter updates (debounced slightly for search)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDirectory().catch((err) => {
        setError(formatApiError(err, 'Could not load staff directory.').message);
      });
    }, searchQuery ? 200 : 0);
    return () => window.clearTimeout(timer);
  }, [loadDirectory, searchQuery]);

  useEffect(() => {
    setLoading(true);
    void Promise.all([loadMetaAndSessions()])
      .catch((err) => {
        setError(formatApiError(err, 'Could not load Team & Access data.').message);
      })
      .finally(() => setLoading(false));
  }, [loadMetaAndSessions]);

  useEffect(() => {
    if (activeTab === 'audit' && canReadLogs) {
      void loadAuditLogs();
    }
  }, [activeTab, canReadLogs, loadAuditLogs]);

  function toggleRole(currentRoles: string[], slug: string): string[] {
    if (currentRoles.includes(slug)) {
      return currentRoles.filter((r) => r !== slug);
    }
    return [...currentRoles, slug];
  }

  function computeEffectiveAccess(roleSlugs: string[]) {
    const permSet = new Set<string>();
    const modules = new Set<string>();
    for (const slug of roleSlugs) {
      const role = roles.find((r) => r.slug === slug);
      if (!role?.permissions) continue;
      for (const code of role.permissions) {
        permSet.add(code);
        modules.add(code.split(':')[0]);
      }
    }
    return {
      permissionCount: permSet.size,
      modules: Array.from(modules).map((m) => labelForModule(m)),
    };
  }

  async function copyText(text: string, id: string, label: string) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success(`Copied ${label}.`);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      toast.error('Could not copy to clipboard.');
    }
  }

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    if (!creating) return;
    if (creating.roleSlugs.length === 0) {
      toast.error('Select at least one role for the team member.');
      return;
    }
    const pw = evaluatePassword(creating.password);
    if (!pw.isValid) {
      toast.error('Password must be 12+ characters with uppercase, lowercase, and a number.');
      return;
    }
    setSaving(true);
    try {
      await apiRequest('/api/v1/admin/users', {
        method: 'POST',
        body: {
          email: creating.email.trim(),
          fullName: creating.fullName.trim(),
          avatarUrl: creating.avatarUrl.trim() || null,
          password: creating.password,
          isActive: creating.isActive,
          roleSlugs: creating.roleSlugs,
        },
      });
      toast.success(`Created account for ${creating.fullName.trim()}.`);
      setCreating(null);
      await loadAll(true);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not create team member account.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveUser(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (editing.roleSlugs.length === 0) {
      toast.error('Select at least one role for the team member.');
      return;
    }
    setSaving(true);
    try {
      await apiRequest(`/api/v1/admin/users/${editing.id}`, {
        method: 'PATCH',
        body: {
          email: editing.email.trim(),
          fullName: editing.fullName.trim(),
          avatarUrl: editing.avatarUrl.trim() || null,
          isActive: editing.isActive,
          roleSlugs: editing.roleSlugs,
        },
      });
      toast.success(`Updated ${editing.fullName.trim()}.`);
      setEditing(null);
      await loadAll(true);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update team member account.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!resettingPassword) return;
    const pw = evaluatePassword(resettingPassword.newPassword);
    if (!pw.isValid) {
      toast.error('Password must be 12+ characters with uppercase, lowercase, and a number.');
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest<{ revokedSessions: number }>(
        `/api/v1/admin/users/${resettingPassword.id}/reset-password`,
        {
          method: 'POST',
          body: { newPassword: resettingPassword.newPassword },
        }
      );
      toast.success(
        `Password updated for ${resettingPassword.fullName} (${res.data.revokedSessions} active session${
          res.data.revokedSessions === 1 ? '' : 's'
        } signed out).`
      );
      setResettingPassword(null);
      await loadAll(true);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not reset password.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleUnlockUser(target: { id: string; fullName: string }) {
    try {
      await apiRequest(`/api/v1/admin/users/${target.id}/unlock`, { method: 'POST' });
      toast.success(`Unlocked ${target.fullName}'s account.`);
      await loadAll(true);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not unlock account.').message);
    }
  }

  async function handleForceSignOut() {
    if (!confirmSignOut) return;
    setSaving(true);
    try {
      const res = await apiRequest<{ revokedCount: number }>(
        `/api/v1/admin/users/${confirmSignOut.id}/revoke-sessions`,
        { method: 'POST' }
      );
      toast.success(
        `Signed out ${res.data.revokedCount} active session${
          res.data.revokedCount === 1 ? '' : 's'
        } for ${confirmSignOut.fullName}.`
      );
      setConfirmSignOut(null);
      await loadAll(true);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not revoke sessions.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleArchiveUser() {
    if (!confirmArchive) return;
    setSaving(true);
    try {
      await apiRequest(`/api/v1/admin/users/${confirmArchive.id}`, { method: 'DELETE' });
      toast.success(`Archived ${confirmArchive.fullName}. You can restore them anytime from the Archived filter.`);
      setConfirmArchive(null);
      if (inspectingUserId === confirmArchive.id) {
        setInspectingUserId(null);
      }
      await loadAll(true);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not archive staff account.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRestoreUser(target: { id: string; fullName: string }) {
    try {
      await apiRequest(`/api/v1/admin/users/${target.id}/restore`, { method: 'POST' });
      toast.success(`Restored ${target.fullName} to active team.`);
      await loadAll(true);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not restore staff account.').message);
    }
  }

  function openEditFromDetail(detail: StaffDetailData) {
    setInspectingUserId(null);
    setEditing({
      id: detail.id,
      email: detail.email,
      originalEmail: detail.email,
      fullName: detail.fullName,
      avatarUrl: detail.avatarUrl || '',
      isActive: detail.isActive,
      roleSlugs: detail.roles.map((r) => r.slug),
    });
  }

  function openResetFromDetail(detail: StaffDetailData) {
    setResettingPassword({
      id: detail.id,
      fullName: detail.fullName,
      email: detail.email,
      newPassword: '',
      showPassword: true,
    });
  }

  const createAccessPreview = useMemo(
    () => (creating ? computeEffectiveAccess(creating.roleSlugs) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [creating?.roleSlugs, roles]
  );

  const editAccessPreview = useMemo(
    () => (editing ? computeEffectiveAccess(editing.roleSlugs) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editing?.roleSlugs, roles]
  );

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (l) =>
        l.summary.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        (l.actor?.fullName || '').toLowerCase().includes(q) ||
        (l.actor?.email || '').toLowerCase().includes(q)
    );
  }, [auditLogs, auditSearch]);

  const securityAttentionCount = (overview?.lockedStaff ?? 0) + (overview?.neverSignedIn ?? 0);
  const createPwEval = creating ? evaluatePassword(creating.password) : null;
  const resetPwEval = resettingPassword ? evaluatePassword(resettingPassword.newPassword) : null;

  return (
    <div className="nht-team-page">
      {/* Page Header */}
      <div className="cms-page-header nht-team-header">
        <div>
          <h1 className="cms-page-title">Team &amp; Access</h1>
          <p className="cms-page-subtitle">
            Manage staff accounts, granular roles &amp; permissions, live device sessions, and team security.
          </p>
        </div>
        <div className="nht-team-header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={refreshing || loading}
            onClick={() => {
              void loadAll(true);
              if (activeTab === 'audit' && canReadLogs) void loadAuditLogs();
            }}
            title="Refresh team directory, roles, and active sessions"
          >
            <RefreshCw size={14} className={refreshing ? 'nht-spin' : ''} />
            <span>{refreshing ? 'Syncing…' : 'Sync'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={users.length === 0}
            onClick={() => {
              downloadTeamCsv(users);
              toast.success(`Exported ${users.length} staff record${users.length === 1 ? '' : 's'} to CSV.`);
            }}
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          {canManageUsers && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                setCreating({
                  email: '',
                  fullName: '',
                  avatarUrl: '',
                  password: generateStrongPassword(16),
                  showPassword: true,
                  isActive: true,
                  roleSlugs: ['editor'],
                })
              }
            >
              <UserPlus size={15} />
              <span>Add Team Member</span>
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Top KPI / Security Health Strip */}
      <div className="nht-team-kpi-grid">
        <button
          type="button"
          className="nht-team-kpi-card"
          onClick={() => {
            setActiveTab('directory');
            setStatusFilter('active');
          }}
        >
          <div className="nht-team-kpi-icon emerald">
            <Users size={20} />
          </div>
          <div className="nht-team-kpi-body">
            <div className="nht-team-kpi-label">Active Team</div>
            <div className="nht-team-kpi-value">{overview ? overview.activeStaff : '—'}</div>
            <div className="nht-team-kpi-sub">
              {overview
                ? `${overview.totalStaff} total · ${overview.inactiveStaff} deactivated${
                    overview.archivedStaff > 0 ? ` · ${overview.archivedStaff} archived` : ''
                  }`
                : 'Loading staff metrics…'}
            </div>
          </div>
        </button>

        <button
          type="button"
          className="nht-team-kpi-card"
          onClick={() => setActiveTab('roles')}
        >
          <div className="nht-team-kpi-icon indigo">
            <Shield size={20} />
          </div>
          <div className="nht-team-kpi-body">
            <div className="nht-team-kpi-label">Roles &amp; Tiers</div>
            <div className="nht-team-kpi-value">{overview ? overview.totalRoles : roles.length || '—'}</div>
            <div className="nht-team-kpi-sub">
              {overview
                ? `${overview.totalRoles - overview.customRolesCount} system · ${overview.customRolesCount} custom · ${permissions.length} perms`
                : 'Role-based access control'}
            </div>
          </div>
        </button>

        <button
          type="button"
          className="nht-team-kpi-card"
          onClick={() => setActiveTab('sessions')}
        >
          <div className="nht-team-kpi-icon navy">
            <MonitorSmartphone size={20} />
          </div>
          <div className="nht-team-kpi-body">
            <div className="nht-team-kpi-label">Active Sessions</div>
            <div className="nht-team-kpi-value">
              {overview ? overview.activeSessionsCount : teamSessions.length}
            </div>
            <div className="nht-team-kpi-sub">
              {mySessions.length} on your account · Click to inspect devices
            </div>
          </div>
        </button>

        <button
          type="button"
          className={`nht-team-kpi-card${(overview?.lockedStaff ?? 0) > 0 ? ' is-alert' : ''}`}
          onClick={() => {
            setActiveTab('directory');
            if ((overview?.lockedStaff ?? 0) > 0) setStatusFilter('locked');
            else if ((overview?.neverSignedIn ?? 0) > 0) setStatusFilter('never_logged_in');
            else setStatusFilter('all');
          }}
        >
          <div
            className={`nht-team-kpi-icon ${
              (overview?.lockedStaff ?? 0) > 0
                ? 'danger'
                : (overview?.neverSignedIn ?? 0) > 0
                  ? 'amber'
                  : 'emerald'
            }`}
          >
            {(overview?.lockedStaff ?? 0) > 0 ? (
              <ShieldAlert size={20} />
            ) : (
              <ShieldCheck size={20} />
            )}
          </div>
          <div className="nht-team-kpi-body">
            <div className="nht-team-kpi-label">Security Status</div>
            <div className="nht-team-kpi-value">
              {overview
                ? overview.lockedStaff > 0
                  ? `${overview.lockedStaff} Locked`
                  : securityAttentionCount === 0
                    ? 'Healthy'
                    : `${overview.neverSignedIn} Pending`
                : '—'}
            </div>
            <div className="nht-team-kpi-sub">
              {overview
                ? overview.lockedStaff > 0
                  ? `${overview.lockedStaff} locked out · ${overview.neverSignedIn} never signed in`
                  : overview.neverSignedIn > 0
                    ? `0 locked · ${overview.neverSignedIn} awaiting first sign-in`
                    : 'All staff accounts unlocked & active'
                : 'Checking account lockouts…'}
            </div>
          </div>
        </button>
      </div>

      {/* Workspace Navigation Tabs */}
      <div className="nht-team-tabs" role="tablist" aria-label="Team and Access sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'directory'}
          className={`nht-team-tab${activeTab === 'directory' ? ' active' : ''}`}
          onClick={() => setActiveTab('directory')}
        >
          <Users size={15} />
          <span>Team Directory</span>
          <span className="nht-team-tab-count">{overview?.totalStaff ?? users.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'roles'}
          className={`nht-team-tab${activeTab === 'roles' ? ' active' : ''}`}
          onClick={() => setActiveTab('roles')}
        >
          <Shield size={15} />
          <span>Roles &amp; Permissions</span>
          <span className="nht-team-tab-count">{roles.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'sessions'}
          className={`nht-team-tab${activeTab === 'sessions' ? ' active' : ''}`}
          onClick={() => setActiveTab('sessions')}
        >
          <MonitorSmartphone size={15} />
          <span>Sessions &amp; Security</span>
          <span className="nht-team-tab-count">{teamSessions.length}</span>
        </button>

        {canReadLogs && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'audit'}
            className={`nht-team-tab${activeTab === 'audit' ? ' active' : ''}`}
            onClick={() => setActiveTab('audit')}
          >
            <History size={15} />
            <span>Access Audit Log</span>
          </button>
        )}
      </div>

      {/* TAB 1: TEAM DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="cms-card">
          <div className="nht-team-toolbar">
            <div className="nht-team-toolbar-row">
              <div className="nht-team-search">
                <Search size={15} className="nht-team-search-icon" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search team members by name or email…"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="nht-team-search-clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <select
                aria-label="Filter by role"
                className="nht-team-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="">All Roles</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.slug}>
                    {r.name} ({r.userCount ?? 0})
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort team members"
                className="nht-team-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="newest">Sort: Newest Added</option>
                <option value="name_asc">Sort: Name (A–Z)</option>
                <option value="last_login">Sort: Most Recent Login</option>
              </select>
            </div>

            <div className="nht-team-filter-pills">
              <button
                type="button"
                className={`nht-team-pill${statusFilter === 'all' ? ' active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                <span>All Staff</span>
                {overview && <span className="nht-team-pill-badge">{overview.totalStaff}</span>}
              </button>
              <button
                type="button"
                className={`nht-team-pill${statusFilter === 'active' ? ' active' : ''}`}
                onClick={() => setStatusFilter('active')}
              >
                <span>Active</span>
                {overview && <span className="nht-team-pill-badge">{overview.activeStaff}</span>}
              </button>
              <button
                type="button"
                className={`nht-team-pill${statusFilter === 'inactive' ? ' active' : ''}`}
                onClick={() => setStatusFilter('inactive')}
              >
                <span>Deactivated</span>
                {overview && <span className="nht-team-pill-badge">{overview.inactiveStaff}</span>}
              </button>
              <button
                type="button"
                className={`nht-team-pill${
                  (overview?.lockedStaff ?? 0) > 0 ? ' danger-pill' : ''
                }${statusFilter === 'locked' ? ' active' : ''}`}
                onClick={() => setStatusFilter('locked')}
              >
                <AlertTriangle size={12} />
                <span>Locked Out</span>
                {overview && <span className="nht-team-pill-badge">{overview.lockedStaff}</span>}
              </button>
              <button
                type="button"
                className={`nht-team-pill${statusFilter === 'never_logged_in' ? ' active' : ''}`}
                onClick={() => setStatusFilter('never_logged_in')}
              >
                <span>Never Signed In</span>
                {overview && <span className="nht-team-pill-badge">{overview.neverSignedIn}</span>}
              </button>
              <button
                type="button"
                className={`nht-team-pill${statusFilter === 'archived' ? ' active' : ''}`}
                onClick={() => setStatusFilter('archived')}
              >
                <Archive size={12} />
                <span>Archived</span>
                {overview && <span className="nht-team-pill-badge">{overview.archivedStaff}</span>}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="nht-page-loading">Loading team directory…</div>
          ) : users.length === 0 ? (
            <div className="nht-empty-state">
              <Users size={30} style={{ opacity: 0.35 }} />
              <h3>No matching team members</h3>
              <p style={{ margin: '4px 0 14px' }}>
                {statusFilter !== 'all' || roleFilter || searchQuery
                  ? 'Try clearing your search or status filter to view all staff accounts.'
                  : 'Add your first team member to collaborate across inquiries, bookings, and content.'}
              </p>
              {(statusFilter !== 'all' || roleFilter || searchQuery) && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setRoleFilter('');
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="nht-team-table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Team Member</th>
                    <th>Roles</th>
                    <th>Status &amp; Security</th>
                    <th>Activity &amp; Workload</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const tone = getAvatarTone(u.email);
                    const isSelf = currentUser?.id === u.id;
                    const targetIsSuperAdmin = u.roles.some((r) => r.slug === 'super_admin');
                    const canModifyTarget = canManageUsers && (!targetIsSuperAdmin || canManageRoles);
                    const workloadParts: string[] = [];
                    if (u.workload?.assignedInquiries) {
                      workloadParts.push(`${u.workload.assignedInquiries} inquiries`);
                    }
                    if (u.workload?.assignedBookings) {
                      workloadParts.push(`${u.workload.assignedBookings} bookings`);
                    }
                    if (u.workload?.authoredBlogs) {
                      workloadParts.push(`${u.workload.authoredBlogs} blogs`);
                    }

                    return (
                      <tr key={u.id}>
                        <td>
                          <div className="nht-team-member-cell">
                            <div
                              className="nht-team-avatar"
                              style={{ background: tone.bg, color: tone.fg }}
                            >
                              {u.avatarUrl ? (
                                <img src={u.avatarUrl} alt={u.fullName} />
                              ) : (
                                getInitials(u.fullName)
                              )}
                            </div>
                            <div className="nht-team-member-info">
                              <div className="nht-team-member-name">
                                <button
                                  type="button"
                                  onClick={() => setInspectingUserId(u.id)}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    padding: 0,
                                    font: 'inherit',
                                    color: 'inherit',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  {u.fullName}
                                </button>
                                {isSelf && <span className="nht-team-you-tag">You</span>}
                              </div>
                              <div className="nht-team-member-email">
                                <span>{u.email}</span>
                                <button
                                  type="button"
                                  className="nht-team-copy-inline"
                                  title="Copy email"
                                  onClick={() => void copyText(u.email, `email-${u.id}`, 'email address')}
                                >
                                  {copiedId === `email-${u.id}` ? <Check size={12} color="#059669" /> : <Copy size={12} />}
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="nht-role-badge-list">
                            {u.roles.map((r) => (
                              <span
                                key={r.id}
                                className={`nht-role-badge ${getRoleBadgeClass(r.slug)}`}
                              >
                                {r.name}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td>
                          <div className="nht-team-status-stack">
                            {u.deletedAt ? (
                              <span className="badge-inactive" style={{ background: '#f1f5f9', color: '#475569' }}>
                                <span className="nht-team-status-dot archived" />
                                Archived
                              </span>
                            ) : u.isActive ? (
                              <span className="badge-active">
                                <span className="nht-team-status-dot active" />
                                Active
                              </span>
                            ) : (
                              <span className="badge-inactive">
                                <span className="nht-team-status-dot inactive" />
                                Deactivated
                              </span>
                            )}
                            {u.isLocked && (
                              <span className="nht-team-locked-pill">
                                <Lock size={11} />
                                Locked ({u.failedLoginAttempts} failed)
                              </span>
                            )}
                          </div>
                        </td>

                        <td>
                          <div className="nht-team-activity-cell">
                            <span
                              style={{ color: u.lastLoginAt ? 'var(--nht-text)' : 'var(--nht-muted)' }}
                              title={u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : undefined}
                            >
                              {u.lastLoginAt
                                ? `Signed in ${formatRelativeTime(u.lastLoginAt)}`
                                : 'Never signed in'}
                            </span>
                            {u.activeSessionCount > 0 && (
                              <span className="nht-team-online-pill">
                                <span className="nht-team-status-dot active" style={{ marginRight: 0 }} />
                                {u.activeSessionCount} active session{u.activeSessionCount === 1 ? '' : 's'}
                              </span>
                            )}
                            {workloadParts.length > 0 && (
                              <span className="nht-team-workload-line">
                                {workloadParts.join(' · ')}
                              </span>
                            )}
                          </div>
                        </td>

                        <td>
                          <div className="nht-team-row-actions" style={{ justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setInspectingUserId(u.id)}
                            >
                              View
                            </button>

                            {canModifyTarget && !u.deletedAt && (
                              <>
                                {u.isLocked && (
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    title="Unlock account"
                                    onClick={() => void handleUnlockUser(u)}
                                  >
                                    <LockOpen size={13} />
                                    <span>Unlock</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  title="Edit member profile and roles"
                                  onClick={() =>
                                    setEditing({
                                      id: u.id,
                                      email: u.email,
                                      originalEmail: u.email,
                                      fullName: u.fullName,
                                      avatarUrl: u.avatarUrl || '',
                                      isActive: u.isActive,
                                      roleSlugs: u.roles.map((r) => r.slug),
                                    })
                                  }
                                >
                                  <Pencil size={13} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="nht-icon-btn"
                                  title="Reset password"
                                  aria-label={`Reset password for ${u.fullName}`}
                                  onClick={() =>
                                    setResettingPassword({
                                      id: u.id,
                                      fullName: u.fullName,
                                      email: u.email,
                                      newPassword: '',
                                      showPassword: true,
                                    })
                                  }
                                >
                                  <KeyRound size={15} />
                                </button>
                                {u.activeSessionCount > 0 && (
                                  <button
                                    type="button"
                                    className="nht-icon-btn"
                                    title={isSelf ? 'Sign out other devices' : 'Force sign out all devices'}
                                    aria-label={`Sign out devices for ${u.fullName}`}
                                    onClick={() =>
                                      setConfirmSignOut({
                                        id: u.id,
                                        fullName: u.fullName,
                                        isSelf,
                                      })
                                    }
                                  >
                                    <LogOut size={15} />
                                  </button>
                                )}
                              </>
                            )}

                            {canModifyTarget && u.deletedAt && (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => void handleRestoreUser(u)}
                              >
                                <RotateCcw size={13} />
                                <span>Restore</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ROLES & PERMISSIONS STUDIO */}
      {activeTab === 'roles' && (
        <RolesPermissionsTab
          roles={roles}
          permissions={permissions}
          canManageRoles={canManageRoles}
          onRefresh={() => loadAll(true)}
        />
      )}

      {/* TAB 3: ACTIVE SESSIONS & SECURITY */}
      {activeTab === 'sessions' && (
        <SessionsSecurityTab
          currentUserId={currentUser?.id}
          mySessions={mySessions}
          teamSessions={teamSessions}
          loading={sessionsLoading}
          onRefresh={() => loadAll(true)}
        />
      )}

      {/* TAB 4: ACCESS AUDIT LOG */}
      {activeTab === 'audit' && canReadLogs && (
        <div className="cms-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 14,
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: '1.02rem', color: 'var(--nht-navy)' }}>
                Team &amp; Security Audit History
              </h2>
              <p style={{ margin: '3px 0 0', fontSize: '0.8rem', color: 'var(--nht-muted)' }}>
                Track account changes, password resets, role permission updates, and login activity.
              </p>
            </div>
            <Link to="/activity-logs" className="btn btn-secondary btn-sm">
              Open Full Recent Changes
            </Link>
          </div>

          <div className="nht-team-toolbar">
            <div className="nht-team-toolbar-row">
              <div className="nht-team-search" style={{ maxWidth: 420 }}>
                <Search size={15} className="nht-team-search-icon" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Filter by team member, email, or security event…"
                />
                {auditSearch && (
                  <button
                    type="button"
                    className="nht-team-search-clear"
                    onClick={() => setAuditSearch('')}
                    aria-label="Clear filter"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="nht-team-filter-pills">
                {(
                  [
                    { key: 'all', label: 'All Security Events' },
                    { key: 'user', label: 'Team Accounts' },
                    { key: 'role', label: 'Roles & Permissions' },
                    { key: 'session', label: 'Sign-Ins & Sessions' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`nht-team-pill${auditEntityFilter === item.key ? ' active' : ''}`}
                    onClick={() => setAuditEntityFilter(item.key)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {auditLoading ? (
            <div className="nht-page-loading">Loading access audit log…</div>
          ) : filteredAuditLogs.length === 0 ? (
            <div className="nht-empty-state">No security or team access events match your filter.</div>
          ) : (
            <div className="nht-timeline">
              {filteredAuditLogs.map((entry) => (
                <div key={entry.id} className="nht-timeline-item">
                  <span
                    className="nht-timeline-dot"
                    style={{
                      background: entry.action.includes('failed') || entry.action.includes('archive')
                        ? '#dc2626'
                        : entry.action.includes('reset') || entry.action.includes('revoke')
                          ? '#d97706'
                          : '#059669',
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div className="nht-timeline-summary">{entry.summary}</div>
                    <div className="nht-timeline-meta">
                      <strong>{entry.actor ? entry.actor.fullName : 'System'}</strong> ·{' '}
                      {humanizeEnum(entry.entityType)} ·{' '}
                      <code style={{ fontSize: '0.72rem' }}>{entry.action}</code>
                      {entry.ipAddress ? ` · IP ${entry.ipAddress}` : ''} ·{' '}
                      <span title={new Date(entry.createdAt).toLocaleString()}>
                        {formatRelativeTime(entry.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SLIDE-OVER STAFF PROFILE DRAWER */}
      {inspectingUserId && (
        <StaffProfileDrawer
          userId={inspectingUserId}
          currentUserId={currentUser?.id}
          canManageRoles={canManageRoles}
          onClose={() => setInspectingUserId(null)}
          onEdit={openEditFromDetail}
          onResetPassword={openResetFromDetail}
          onUnlock={handleUnlockUser}
          onForceSignOut={(detail) =>
            setConfirmSignOut({
              id: detail.id,
              fullName: detail.fullName,
              isSelf: detail.id === currentUser?.id,
            })
          }
          onArchive={(detail) =>
            setConfirmArchive({ id: detail.id, fullName: detail.fullName, email: detail.email })
          }
          onRestore={handleRestoreUser}
          onChanged={() => void loadAll(true)}
        />
      )}

      {/* CREATE STAFF MODAL */}
      {creating && createPwEval && (
        <Modal title="Add Team Member" maxWidth={680} onClose={() => setCreating(null)}>
          <form onSubmit={handleCreateUser}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="new-u-name">Full Name *</label>
                <input
                  id="new-u-name"
                  required
                  minLength={2}
                  placeholder="e.g. Pemba Sherpa"
                  value={creating.fullName}
                  onChange={(e) => setCreating({ ...creating, fullName: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="new-u-email">Work Email *</label>
                <input
                  id="new-u-email"
                  type="email"
                  required
                  placeholder="name@namastehikingtrek.com"
                  value={creating.email}
                  onChange={(e) => setCreating({ ...creating, email: e.target.value })}
                />
              </div>
            </div>

            <div className="form-field">
              <label>Profile Photo (Optional)</label>
              <div className="nht-avatar-editor">
                <div
                  className="nht-team-avatar"
                  style={(() => {
                    const t = getAvatarTone(creating.email || creating.fullName || 'new');
                    return { background: t.bg, color: t.fg };
                  })()}
                >
                  {creating.avatarUrl ? (
                    <img src={creating.avatarUrl} alt="Avatar preview" />
                  ) : (
                    getInitials(creating.fullName || 'TM')
                  )}
                </div>
                <input
                  type="text"
                  placeholder="https://... or choose from Media Library"
                  value={creating.avatarUrl}
                  onChange={(e) => setCreating({ ...creating, avatarUrl: e.target.value })}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setAvatarPickerTarget('create')}
                >
                  <ImagePlus size={14} />
                  <span>Library</span>
                </button>
                {creating.avatarUrl && (
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove photo"
                    onClick={() => setCreating({ ...creating, avatarUrl: '' })}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="new-u-pass">Temporary Password *</label>
              <div className="nht-password-wrap">
                <div className="nht-password-input-box">
                  <input
                    id="new-u-pass"
                    type={creating.showPassword ? 'text' : 'password'}
                    required
                    minLength={12}
                    value={creating.password}
                    onChange={(e) => setCreating({ ...creating, password: e.target.value })}
                  />
                  <button
                    type="button"
                    className="nht-password-eye"
                    onClick={() =>
                      setCreating({ ...creating, showPassword: !creating.showPassword })
                    }
                    aria-label={creating.showPassword ? 'Hide password' : 'Show password'}
                  >
                    {creating.showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setCreating({
                      ...creating,
                      password: generateStrongPassword(16),
                      showPassword: true,
                    })
                  }
                >
                  <Sparkles size={13} />
                  <span>Generate</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={!creating.password}
                  onClick={() => void copyText(creating.password, 'create-pw', 'temporary password')}
                >
                  {copiedId === 'create-pw' ? <Check size={13} /> : <Copy size={13} />}
                  <span>Copy</span>
                </button>
              </div>
              <div className="nht-password-meter">
                <div className="nht-password-bar-track">
                  <div
                    className={`nht-password-bar-fill ${createPwEval.tone}`}
                    style={{ width: `${createPwEval.pct}%` }}
                  />
                </div>
                <div className="nht-password-rules">
                  <span className={`nht-password-rule${createPwEval.hasLength ? ' ok' : ''}`}>
                    <CheckCircle2 size={12} /> 12+ characters
                  </span>
                  <span className={`nht-password-rule${createPwEval.hasUpper ? ' ok' : ''}`}>
                    <CheckCircle2 size={12} /> Uppercase
                  </span>
                  <span className={`nht-password-rule${createPwEval.hasLower ? ' ok' : ''}`}>
                    <CheckCircle2 size={12} /> Lowercase
                  </span>
                  <span className={`nht-password-rule${createPwEval.hasDigit ? ' ok' : ''}`}>
                    <CheckCircle2 size={12} /> Number
                  </span>
                  <span style={{ marginLeft: 'auto', fontWeight: 700, color: 'var(--nht-navy)' }}>
                    {createPwEval.label}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-field">
              <label>Assign Roles &amp; Workspace Access *</label>
              <div className="nht-role-option-grid">
                {roles.map((role) => {
                  const locked = role.slug === 'super_admin' && !canManageRoles;
                  const checked = creating.roleSlugs.includes(role.slug);
                  return (
                    <label
                      key={role.id}
                      className={`nht-role-option${checked ? ' is-selected' : ''}${
                        locked ? ' is-locked' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={locked}
                        checked={checked}
                        onChange={() =>
                          setCreating({
                            ...creating,
                            roleSlugs: toggleRole(creating.roleSlugs, role.slug),
                          })
                        }
                        style={{ width: 'auto', marginTop: 3 }}
                      />
                      <div style={{ flex: 1 }}>
                        <div className="nht-role-option-head">
                          <strong style={{ fontSize: '0.88rem', color: 'var(--nht-navy)' }}>
                            {role.name}
                            {!role.isSystem && (
                              <span className="nht-role-nav-kind custom" style={{ marginLeft: 6 }}>
                                Custom
                              </span>
                            )}
                          </strong>
                          <span className="nht-role-option-meta">
                            {locked ? 'Super Admin only' : `${role.permissions?.length ?? 0} perms`}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
                          {role.description || 'Custom access profile.'}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>

              {createAccessPreview && (
                <div className="nht-access-preview-box">
                  <div className="nht-access-preview-title">
                    <span>Effective Access Preview</span>
                    <span>
                      {createAccessPreview.permissionCount} permissions across{' '}
                      {createAccessPreview.modules.length} areas
                    </span>
                  </div>
                  <div className="nht-access-chip-row">
                    {createAccessPreview.modules.length === 0 ? (
                      <span style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                        Select a role above to preview access.
                      </span>
                    ) : (
                      createAccessPreview.modules.map((m) => (
                        <span key={m} className="nht-access-chip">
                          {m}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={creating.isActive}
                  onChange={(e) => setCreating({ ...creating, isActive: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                <span>Account Active (can sign in immediately)</span>
              </label>
            </div>

            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setCreating(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Creating…' : 'Create Team Member'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* EDIT STAFF MODAL */}
      {editing && (
        <Modal title={`Edit Team Member: ${editing.fullName}`} maxWidth={680} onClose={() => setEditing(null)}>
          <form onSubmit={handleSaveUser}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="edit-u-name">Full Name *</label>
                <input
                  id="edit-u-name"
                  required
                  minLength={2}
                  value={editing.fullName}
                  onChange={(e) => setEditing({ ...editing, fullName: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="edit-u-email">Work Email *</label>
                <input
                  id="edit-u-email"
                  type="email"
                  required
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                />
                {editing.email.trim().toLowerCase() !== editing.originalEmail.toLowerCase() && (
                  <p style={{ margin: '4px 0 0', fontSize: '0.74rem', color: '#b45309' }}>
                    Changing email will sign this member out of active sessions.
                  </p>
                )}
              </div>
            </div>

            <div className="form-field">
              <label>Profile Photo</label>
              <div className="nht-avatar-editor">
                <div
                  className="nht-team-avatar"
                  style={(() => {
                    const t = getAvatarTone(editing.email || editing.fullName);
                    return { background: t.bg, color: t.fg };
                  })()}
                >
                  {editing.avatarUrl ? (
                    <img src={editing.avatarUrl} alt={editing.fullName} />
                  ) : (
                    getInitials(editing.fullName)
                  )}
                </div>
                <input
                  type="text"
                  placeholder="https://... or choose from Media Library"
                  value={editing.avatarUrl}
                  onChange={(e) => setEditing({ ...editing, avatarUrl: e.target.value })}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setAvatarPickerTarget('edit')}
                >
                  <ImagePlus size={14} />
                  <span>Library</span>
                </button>
                {editing.avatarUrl && (
                  <button
                    type="button"
                    className="nht-icon-btn"
                    title="Remove photo"
                    onClick={() => setEditing({ ...editing, avatarUrl: '' })}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className="form-field">
              <label>Assigned Roles *</label>
              <div className="nht-role-option-grid">
                {roles.map((role) => {
                  const locked = role.slug === 'super_admin' && !canManageRoles;
                  const checked = editing.roleSlugs.includes(role.slug);
                  return (
                    <label
                      key={role.id}
                      className={`nht-role-option${checked ? ' is-selected' : ''}${
                        locked ? ' is-locked' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={locked}
                        checked={checked}
                        onChange={() =>
                          setEditing({
                            ...editing,
                            roleSlugs: toggleRole(editing.roleSlugs, role.slug),
                          })
                        }
                        style={{ width: 'auto', marginTop: 3 }}
                      />
                      <div style={{ flex: 1 }}>
                        <div className="nht-role-option-head">
                          <strong style={{ fontSize: '0.88rem', color: 'var(--nht-navy)' }}>
                            {role.name}
                            {!role.isSystem && (
                              <span className="nht-role-nav-kind custom" style={{ marginLeft: 6 }}>
                                Custom
                              </span>
                            )}
                          </strong>
                          <span className="nht-role-option-meta">
                            {locked ? 'Super Admin only' : `${role.permissions?.length ?? 0} perms`}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
                          {role.description || 'Custom access profile.'}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>

              {editAccessPreview && (
                <div className="nht-access-preview-box">
                  <div className="nht-access-preview-title">
                    <span>Effective Access Preview</span>
                    <span>
                      {editAccessPreview.permissionCount} permissions across{' '}
                      {editAccessPreview.modules.length} areas
                    </span>
                  </div>
                  <div className="nht-access-chip-row">
                    {editAccessPreview.modules.map((m) => (
                      <span key={m} className="nht-access-chip">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  disabled={currentUser?.id === editing.id}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                <span>
                  Account Active{' '}
                  {currentUser?.id === editing.id ? '(cannot deactivate your own account)' : ''}
                </span>
              </label>
            </div>

            <div className="cms-modal-footer">
              {currentUser?.id !== editing.id && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ color: '#b91c1c', marginRight: 'auto' }}
                  onClick={() => {
                    const target = {
                      id: editing.id,
                      fullName: editing.fullName,
                      email: editing.email,
                    };
                    setEditing(null);
                    setConfirmArchive(target);
                  }}
                >
                  <Archive size={14} />
                  <span>Archive Member</span>
                </button>
              )}
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* RESET PASSWORD MODAL */}
      {resettingPassword && resetPwEval && (
        <Modal
          title={`Reset Password: ${resettingPassword.fullName}`}
          maxWidth={520}
          onClose={() => setResettingPassword(null)}
        >
          <form onSubmit={handleResetPassword}>
            <div className="nht-roles-banner warn" style={{ marginBottom: 14 }}>
              <KeyRound size={16} />
              <span>
                Setting a new temporary password for <strong>{resettingPassword.email}</strong> will
                immediately unlock the account and sign out all active sessions.
              </span>
            </div>

            <div className="form-field">
              <label htmlFor="reset-u-pass">New Temporary Password *</label>
              <div className="nht-password-wrap">
                <div className="nht-password-input-box">
                  <input
                    id="reset-u-pass"
                    type={resettingPassword.showPassword ? 'text' : 'password'}
                    required
                    minLength={12}
                    placeholder="Enter or generate a strong password"
                    value={resettingPassword.newPassword}
                    onChange={(e) =>
                      setResettingPassword({ ...resettingPassword, newPassword: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    className="nht-password-eye"
                    onClick={() =>
                      setResettingPassword({
                        ...resettingPassword,
                        showPassword: !resettingPassword.showPassword,
                      })
                    }
                    aria-label={resettingPassword.showPassword ? 'Hide password' : 'Show password'}
                  >
                    {resettingPassword.showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setResettingPassword({
                      ...resettingPassword,
                      newPassword: generateStrongPassword(16),
                      showPassword: true,
                    })
                  }
                >
                  <Sparkles size={13} />
                  <span>Generate</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={!resettingPassword.newPassword}
                  onClick={() =>
                    void copyText(resettingPassword.newPassword, 'reset-pw', 'new password')
                  }
                >
                  {copiedId === 'reset-pw' ? <Check size={13} /> : <Copy size={13} />}
                  <span>Copy</span>
                </button>
              </div>

              <div className="nht-password-meter">
                <div className="nht-password-bar-track">
                  <div
                    className={`nht-password-bar-fill ${resetPwEval.tone}`}
                    style={{ width: `${resetPwEval.pct}%` }}
                  />
                </div>
                <div className="nht-password-rules">
                  <span className={`nht-password-rule${resetPwEval.hasLength ? ' ok' : ''}`}>
                    <CheckCircle2 size={12} /> 12+ chars
                  </span>
                  <span className={`nht-password-rule${resetPwEval.hasUpper ? ' ok' : ''}`}>
                    <CheckCircle2 size={12} /> Uppercase
                  </span>
                  <span className={`nht-password-rule${resetPwEval.hasLower ? ' ok' : ''}`}>
                    <CheckCircle2 size={12} /> Lowercase
                  </span>
                  <span className={`nht-password-rule${resetPwEval.hasDigit ? ' ok' : ''}`}>
                    <CheckCircle2 size={12} /> Number
                  </span>
                  <span style={{ marginLeft: 'auto', fontWeight: 700, color: 'var(--nht-navy)' }}>
                    {resetPwEval.label}
                  </span>
                </div>
              </div>
            </div>

            <div className="cms-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setResettingPassword(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Updating…' : 'Set New Password'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MEDIA PICKER FOR AVATAR */}
      {avatarPickerTarget && (
        <MediaPickerModal
          title="Choose Staff Profile Photo"
          onSelect={(media: PickableMedia) => {
            if (avatarPickerTarget === 'create' && creating) {
              setCreating({ ...creating, avatarUrl: media.secureUrl });
            } else if (avatarPickerTarget === 'edit' && editing) {
              setEditing({ ...editing, avatarUrl: media.secureUrl });
            }
            setAvatarPickerTarget(null);
          }}
          onClose={() => setAvatarPickerTarget(null)}
        />
      )}

      {/* CONFIRM ARCHIVE DIALOG */}
      {confirmArchive && (
        <ConfirmDialog
          title={`Archive ${confirmArchive.fullName}?`}
          description={`${confirmArchive.email} will be deactivated and signed out immediately. Their historical inquiries, bookings, and audit trail stay intact, and you can restore the account anytime from the Archived tab.`}
          confirmLabel="Archive Account"
          danger
          busy={saving}
          onConfirm={() => void handleArchiveUser()}
          onCancel={() => setConfirmArchive(null)}
        />
      )}

      {/* CONFIRM FORCE SIGN OUT DIALOG */}
      {confirmSignOut && (
        <ConfirmDialog
          title={
            confirmSignOut.isSelf
              ? 'Sign out all other devices?'
              : `Force sign out ${confirmSignOut.fullName}?`
          }
          description={
            confirmSignOut.isSelf
              ? 'All other active browser sessions for your account will be ended immediately while keeping this device signed in.'
              : `Every active browser session for ${confirmSignOut.fullName} will be revoked immediately and they will need to sign in again.`
          }
          confirmLabel={confirmSignOut.isSelf ? 'Sign Out Other Devices' : 'Force Sign Out'}
          danger
          busy={saving}
          onConfirm={() => void handleForceSignOut()}
          onCancel={() => setConfirmSignOut(null)}
        />
      )}
    </div>
  );
}
