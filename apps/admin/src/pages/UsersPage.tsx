import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';

interface StaffUser {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  lastLoginAt: string | null;
  roles: Array<{ id: string; name: string; slug: string }>;
}

const SYSTEM_ROLES = [
  { slug: 'super_admin', label: 'Super Admin' },
  { slug: 'administrator', label: 'Administrator' },
  { slug: 'content_manager', label: 'Content Manager' },
  { slug: 'editor', label: 'Editor' },
  { slug: 'inquiry_manager', label: 'Inquiry Manager' },
] as const;

export function UsersPage() {
  const { user: currentUser, hasPermission } = useAuth();
  const canManageUsers = hasPermission('users:manage');
  const canManageRoles = hasPermission('roles:manage');

  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [creating, setCreating] = useState<{
    email: string;
    fullName: string;
    password: string;
    isActive: boolean;
    roleSlugs: string[];
  } | null>(null);

  const [editing, setEditing] = useState<{
    id: string;
    email: string;
    fullName: string;
    isActive: boolean;
    roleSlugs: string[];
  } | null>(null);

  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<StaffUser[]>('/api/v1/admin/users?page=1&limit=50');
      setUsers(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load staff users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  function toggleRole(currentRoles: string[], slug: string): string[] {
    if (currentRoles.includes(slug)) {
      return currentRoles.filter((r) => r !== slug);
    }
    return [...currentRoles, slug];
  }

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    if (!creating) return;
    if (creating.roleSlugs.length === 0) {
      setError('Select at least one role for the staff member.');
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await apiRequest('/api/v1/admin/users', {
        method: 'POST',
        body: {
          email: creating.email.trim(),
          fullName: creating.fullName.trim(),
          password: creating.password,
          isActive: creating.isActive,
          roleSlugs: creating.roleSlugs,
        },
      });
      setCreating(null);
      setSuccess('Staff account created.');
      await loadUsers();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create staff user');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveUser(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (editing.roleSlugs.length === 0) {
      setError('Select at least one role for the staff member.');
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await apiRequest(`/api/v1/admin/users/${editing.id}`, {
        method: 'PATCH',
        body: {
          fullName: editing.fullName.trim(),
          isActive: editing.isActive,
          roleSlugs: editing.roleSlugs,
        },
      });
      setEditing(null);
      setSuccess(`Updated ${editing.email}.`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update staff user');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Staff Users & Roles</h1>
          <p className="cms-page-subtitle">Manage CMS accounts, RBAC role assignments, and active status.</p>
        </div>
        {canManageUsers && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCreating({
              email: '',
              fullName: '',
              password: '',
              isActive: true,
              roleSlugs: ['editor'],
            })}
          >
            + New Staff User
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="cms-card">
        {loading ? (
          <div>Loading staff directory…</div>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Roles</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>
                    {u.fullName}
                    {currentUser?.id === u.id && <span className="cms-role-pill" style={{ marginLeft: 6 }}>You</span>}
                  </td>
                  <td>{u.email}</td>
                  <td>
                    {u.roles.map((r) => (
                      <span key={r.id} className="cms-role-pill" style={{ marginRight: 6 }}>
                        {r.name}
                      </span>
                    ))}
                  </td>
                  <td>
                    <span className={u.isActive ? 'badge-active' : 'badge-inactive'}>
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td style={{ color: 'var(--nht-muted)' }}>
                    {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                  </td>
                  <td>
                    {canManageUsers ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditing({
                          id: u.id,
                          email: u.email,
                          fullName: u.fullName,
                          isActive: u.isActive,
                          roleSlugs: u.roles.map((r) => r.slug),
                        })}
                      >
                        Edit
                      </button>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {creating && (
        <Modal title="Create Staff Account" onClose={() => setCreating(null)}>
          <form onSubmit={handleCreateUser}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="new-u-name">Full Name *</label>
                <input
                  id="new-u-name"
                  required
                  minLength={2}
                  value={creating.fullName}
                  onChange={(e) => setCreating({ ...creating, fullName: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="new-u-email">Email *</label>
                <input
                  id="new-u-email"
                  type="email"
                  required
                  value={creating.email}
                  onChange={(e) => setCreating({ ...creating, email: e.target.value })}
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="new-u-pass">Password (min 12 chars, upper + lower + digit) *</label>
              <input
                id="new-u-pass"
                type="password"
                required
                minLength={12}
                value={creating.password}
                onChange={(e) => setCreating({ ...creating, password: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Assigned Roles *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 6 }}>
                {SYSTEM_ROLES.map((role) => {
                  const locked = role.slug === 'super_admin' && !canManageRoles;
                  return (
                    <label key={role.slug} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 400, margin: 0 }}>
                      <input
                        type="checkbox"
                        disabled={locked}
                        checked={creating.roleSlugs.includes(role.slug)}
                        onChange={() => setCreating({ ...creating, roleSlugs: toggleRole(creating.roleSlugs, role.slug) })}
                        style={{ width: 'auto' }}
                      />
                      {role.label}
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={creating.isActive}
                  onChange={(e) => setCreating({ ...creating, isActive: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                Account Active
              </label>
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setCreating(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Creating…' : 'Create Staff User'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {editing && (
        <Modal title={`Edit Staff User: ${editing.email}`} onClose={() => setEditing(null)}>
          <form onSubmit={handleSaveUser}>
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
              <label>Assigned Roles *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 6 }}>
                {SYSTEM_ROLES.map((role) => {
                  const locked = role.slug === 'super_admin' && !canManageRoles;
                  return (
                    <label key={role.slug} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 400, margin: 0 }}>
                      <input
                        type="checkbox"
                        disabled={locked}
                        checked={editing.roleSlugs.includes(role.slug)}
                        onChange={() => setEditing({ ...editing, roleSlugs: toggleRole(editing.roleSlugs, role.slug) })}
                        style={{ width: 'auto' }}
                      />
                      {role.label}
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  disabled={currentUser?.id === editing.id}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                Account Active {currentUser?.id === editing.id ? '(cannot deactivate own account)' : ''}
              </label>
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
