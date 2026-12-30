import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Info,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatApiError } from '../../lib/errorFormat';
import {
  getRoleBadgeClass,
  groupPermissionsByModule,
  labelForAction,
  labelForModule,
  PermissionItem,
  RoleSummary,
} from '../../lib/teamAccessHelpers';
import { Modal } from '../Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useToast } from '../ui/ToastContext';
import { RichTextarea } from '../ui/RichTextEditor';

interface RolesPermissionsTabProps {
  roles: RoleSummary[];
  permissions: PermissionItem[];
  canManageRoles: boolean;
  onRefresh: () => Promise<void>;
}

export function RolesPermissionsTab({
  roles,
  permissions,
  canManageRoles,
  onRefresh,
}: RolesPermissionsTabProps) {
  const toast = useToast();
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [draftPerms, setDraftPerms] = useState<string[]>([]);
  const [permSearch, setPermSearch] = useState('');
  const [savingPerms, setSavingPerms] = useState(false);

  const [creatingRole, setCreatingRole] = useState<{
    name: string;
    slug: string;
    description: string;
    cloneFromSlug: string;
    permissionCodes: string[];
  } | null>(null);
  const [editingRoleMeta, setEditingRoleMeta] = useState<{
    id: string;
    name: string;
    description: string;
    isSystem: boolean;
  } | null>(null);
  const [deletingRole, setDeletingRole] = useState<RoleSummary | null>(null);
  const [savingRoleModal, setSavingRoleModal] = useState(false);

  useEffect(() => {
    if (roles.length === 0) return;
    if (!selectedRoleId || !roles.some((r) => r.id === selectedRoleId)) {
      setSelectedRoleId(roles[0].id);
    }
  }, [roles, selectedRoleId]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) || null,
    [roles, selectedRoleId]
  );

  useEffect(() => {
    if (selectedRole) {
      setDraftPerms([...(selectedRole.permissions || [])]);
    }
  }, [selectedRole]);

  const isSuperAdminRole = selectedRole?.slug === 'super_admin';
  const isEditable = canManageRoles && Boolean(selectedRole) && !isSuperAdminRole;

  const isDirty = useMemo(() => {
    if (!selectedRole) return false;
    const saved = new Set(selectedRole.permissions || []);
    if (saved.size !== draftPerms.length) return true;
    return draftPerms.some((code) => !saved.has(code));
  }, [selectedRole, draftPerms]);

  const groupedModules = useMemo(() => {
    const q = permSearch.trim().toLowerCase();
    const filtered = q
      ? permissions.filter(
          (p) =>
            p.code.toLowerCase().includes(q) ||
            labelForModule(p.module).toLowerCase().includes(q) ||
            labelForAction(p.action).toLowerCase().includes(q)
        )
      : permissions;
    return groupPermissionsByModule(filtered);
  }, [permissions, permSearch]);

  function togglePermission(code: string) {
    if (!isEditable) return;
    setDraftPerms((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  }

  function toggleModuleAll(modulePerms: PermissionItem[]) {
    if (!isEditable) return;
    const codes = modulePerms.map((p) => p.code);
    const allSelected = codes.every((c) => draftPerms.includes(c));
    if (allSelected) {
      setDraftPerms((prev) => prev.filter((c) => !codes.includes(c)));
    } else {
      setDraftPerms((prev) => Array.from(new Set([...prev, ...codes])));
    }
  }

  async function handleSavePermissions() {
    if (!selectedRole || !isEditable) return;
    if (draftPerms.length === 0) {
      toast.error('A role must have at least one permission.');
      return;
    }
    setSavingPerms(true);
    try {
      await apiRequest(`/api/v1/admin/roles/${selectedRole.id}/permissions`, {
        method: 'PATCH',
        body: { permissionCodes: draftPerms },
      });
      toast.success(`Saved permissions for ${selectedRole.name}.`);
      await onRefresh();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update role permissions.').message);
    } finally {
      setSavingPerms(false);
    }
  }

  async function handleCreateRole(e: FormEvent) {
    e.preventDefault();
    if (!creatingRole) return;
    if (creatingRole.permissionCodes.length === 0) {
      toast.error('Select a starting preset or at least one permission.');
      return;
    }
    setSavingRoleModal(true);
    try {
      const res = await apiRequest<RoleSummary>('/api/v1/admin/roles', {
        method: 'POST',
        body: {
          name: creatingRole.name.trim(),
          ...(creatingRole.slug.trim() ? { slug: creatingRole.slug.trim() } : {}),
          description: creatingRole.description.trim(),
          permissionCodes: creatingRole.permissionCodes,
        },
      });
      toast.success(`Created custom role "${res.data.name}".`);
      setCreatingRole(null);
      await onRefresh();
      setSelectedRoleId(res.data.id);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not create custom role.').message);
    } finally {
      setSavingRoleModal(false);
    }
  }

  async function handleUpdateRoleMeta(e: FormEvent) {
    e.preventDefault();
    if (!editingRoleMeta) return;
    setSavingRoleModal(true);
    try {
      await apiRequest(`/api/v1/admin/roles/${editingRoleMeta.id}`, {
        method: 'PATCH',
        body: {
          ...(editingRoleMeta.isSystem ? {} : { name: editingRoleMeta.name.trim() }),
          description: editingRoleMeta.description.trim(),
        },
      });
      toast.success('Role details updated.');
      setEditingRoleMeta(null);
      await onRefresh();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update role details.').message);
    } finally {
      setSavingRoleModal(false);
    }
  }

  async function handleDeleteRole() {
    if (!deletingRole) return;
    setSavingRoleModal(true);
    try {
      await apiRequest(`/api/v1/admin/roles/${deletingRole.id}`, { method: 'DELETE' });
      toast.success(`Deleted custom role "${deletingRole.name}".`);
      setDeletingRole(null);
      setSelectedRoleId('');
      await onRefresh();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not delete role.').message);
    } finally {
      setSavingRoleModal(false);
    }
  }

  function applyCloneTemplate(slug: string) {
    if (!creatingRole) return;
    const match = roles.find((r) => r.slug === slug);
    setCreatingRole({
      ...creatingRole,
      cloneFromSlug: slug,
      permissionCodes: match?.permissions ? [...match.permissions] : ['dashboard:read'],
    });
  }

  return (
    <>
      <div className="nht-roles-layout">
        {/* Left Role Selector */}
        <div className="nht-roles-sidebar">
          <div className="nht-roles-sidebar-head">
            <strong style={{ fontSize: '0.86rem', color: 'var(--nht-navy)' }}>
              Access Roles ({roles.length})
            </strong>
            {canManageRoles && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  const defaultPreset = roles.find((r) => r.slug === 'editor');
                  setCreatingRole({
                    name: '',
                    slug: '',
                    description: '',
                    cloneFromSlug: defaultPreset?.slug || '',
                    permissionCodes: defaultPreset?.permissions
                      ? [...defaultPreset.permissions]
                      : ['dashboard:read'],
                  });
                }}
              >
                <Plus size={13} />
                <span>Custom Role</span>
              </button>
            )}
          </div>

          {roles.map((role) => (
            <button
              key={role.id}
              type="button"
              className={`nht-role-nav-item${role.id === selectedRoleId ? ' active' : ''}`}
              onClick={() => setSelectedRoleId(role.id)}
            >
              <div className="nht-role-nav-top">
                <span className="nht-role-nav-name">{role.name}</span>
                <span className={`nht-role-nav-kind${role.isSystem ? '' : ' custom'}`}>
                  {role.isSystem ? 'System' : 'Custom'}
                </span>
              </div>
              <div className="nht-role-nav-meta">
                <span>
                  {role.userCount ?? 0} {role.userCount === 1 ? 'member' : 'members'}
                </span>
                <span>
                  {role.permissions?.length ?? 0}/{permissions.length} perms
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Right Role Permission Matrix */}
        <div className="nht-roles-panel">
          {!selectedRole ? (
            <div className="nht-empty-state">Select a role to view its permissions.</div>
          ) : (
            <>
              <div className="nht-roles-panel-head">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className={`nht-role-badge ${getRoleBadgeClass(selectedRole.slug)}`}>
                      <Shield size={12} />
                      {selectedRole.name}
                    </span>
                    <code style={{ fontSize: '0.74rem', color: 'var(--nht-muted)' }}>
                      {selectedRole.slug}
                    </code>
                    <span style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                      · {selectedRole.userCount ?? 0} assigned · {draftPerms.length} of{' '}
                      {permissions.length} permissions enabled
                    </span>
                  </div>
                  <p style={{ margin: '7px 0 0', fontSize: '0.84rem', color: 'var(--nht-muted)' }}>
                    {selectedRole.description || 'No description added yet.'}
                  </p>
                </div>

                {canManageRoles && !isSuperAdminRole && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        setEditingRoleMeta({
                          id: selectedRole.id,
                          name: selectedRole.name,
                          description: selectedRole.description || '',
                          isSystem: selectedRole.isSystem,
                        })
                      }
                    >
                      <Pencil size={13} />
                      <span>Edit Info</span>
                    </button>
                    {!selectedRole.isSystem && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#b91c1c' }}
                        onClick={() => setDeletingRole(selectedRole)}
                      >
                        <Trash2 size={13} />
                        <span>Delete Role</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {isSuperAdminRole && (
                <div className="nht-roles-banner info">
                  <Lock size={16} />
                  <span>
                    <strong>Super Admin is protected.</strong> It always holds full unrestricted access
                    across every module so the workspace can never be locked out.
                  </span>
                </div>
              )}

              {!canManageRoles && !isSuperAdminRole && (
                <div className="nht-roles-banner warn">
                  <Info size={16} />
                  <span>
                    <strong>Read-only permission guide.</strong> Only a Super Admin can customize role
                    permissions or create custom roles.
                  </span>
                </div>
              )}

              {isEditable && isDirty && (
                <div className="nht-roles-save-bar">
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#92400e' }}>
                    You have unsaved permission changes for <strong>{selectedRole.name}</strong>.
                    Updates take effect immediately for all assigned staff.
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={savingPerms}
                      onClick={() => setDraftPerms([...(selectedRole.permissions || [])])}
                    >
                      <RotateCcw size={13} />
                      <span>Revert</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={savingPerms}
                      onClick={() => void handleSavePermissions()}
                    >
                      <Save size={13} />
                      <span>{savingPerms ? 'Saving…' : 'Save Permissions'}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="nht-team-toolbar-row" style={{ marginBottom: 14 }}>
                <div className="nht-team-search" style={{ maxWidth: 380 }}>
                  <Search size={15} className="nht-team-search-icon" />
                  <input
                    type="text"
                    value={permSearch}
                    onChange={(e) => setPermSearch(e.target.value)}
                    placeholder="Filter modules or permissions (e.g. publish, bookings, seo)…"
                  />
                  {permSearch && (
                    <button
                      type="button"
                      className="nht-team-search-clear"
                      onClick={() => setPermSearch('')}
                      aria-label="Clear filter"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              {groupedModules.length === 0 ? (
                <div className="nht-empty-state">No permissions match "{permSearch}".</div>
              ) : (
                <div className="nht-perm-grid">
                  {groupedModules.map(([moduleKey, modPerms]) => {
                    const enabledInModule = modPerms.filter((p) => draftPerms.includes(p.code)).length;
                    const allEnabled = enabledInModule === modPerms.length;
                    return (
                      <div key={moduleKey} className="nht-perm-module-card">
                        <div className="nht-perm-module-head">
                          <div>
                            <div className="nht-perm-module-title">{labelForModule(moduleKey)}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--nht-muted)' }}>
                              {enabledInModule}/{modPerms.length} enabled
                            </div>
                          </div>
                          {isEditable && (
                            <button
                              type="button"
                              className="nht-perm-toggle-all"
                              onClick={() => toggleModuleAll(modPerms)}
                            >
                              {allEnabled ? 'Clear all' : 'Select all'}
                            </button>
                          )}
                        </div>
                        <div className="nht-perm-list">
                          {modPerms.map((perm) => {
                            const checked = draftPerms.includes(perm.code);
                            return (
                              <label
                                key={perm.code}
                                className={`nht-perm-item${checked ? ' is-checked' : ''}${
                                  !isEditable ? ' is-readonly' : ''
                                }`}
                              >
                                <span className="nht-perm-item-left">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    disabled={!isEditable}
                                    onChange={() => togglePermission(perm.code)}
                                    style={{ width: 'auto', margin: 0 }}
                                  />
                                  <span>{labelForAction(perm.action)}</span>
                                </span>
                                <span className="nht-perm-code">{perm.code}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Create Custom Role Modal */}
      {creatingRole && (
        <Modal title="Create Custom Role" maxWidth={560} onClose={() => setCreatingRole(null)}>
          <form onSubmit={handleCreateRole}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="new-role-name">Role Name *</label>
                <input
                  id="new-role-name"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="e.g. SEO Specialist, Trek Guide Coordinator"
                  value={creatingRole.name}
                  onChange={(e) => setCreatingRole({ ...creatingRole, name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="new-role-slug">Identifier (optional)</label>
                <input
                  id="new-role-slug"
                  placeholder="Auto-generated from name"
                  value={creatingRole.slug}
                  onChange={(e) =>
                    setCreatingRole({
                      ...creatingRole,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''),
                    })
                  }
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="new-role-desc">Description</label>
              <RichTextarea
                id="new-role-desc"
                rows={2}
                placeholder="Explain what this role is responsible for in the team…"
                value={creatingRole.description}
                onChange={(e) => setCreatingRole({ ...creatingRole, description: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="new-role-preset">Starting Permission Preset</label>
              <select
                id="new-role-preset"
                value={creatingRole.cloneFromSlug}
                onChange={(e) => applyCloneTemplate(e.target.value)}
              >
                <option value="">Minimal (Dashboard view only)</option>
                {roles
                  .filter((r) => r.slug !== 'super_admin')
                  .map((r) => (
                    <option key={r.id} value={r.slug}>
                      Copy from {r.name} ({r.permissions?.length ?? 0} permissions)
                    </option>
                  ))}
              </select>
              <p style={{ margin: '6px 0 0', fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                Starts with {creatingRole.permissionCodes.length} permissions. You can fine-tune every
                module immediately after creating the role.
              </p>
            </div>
            <div className="cms-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setCreatingRole(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={savingRoleModal}>
                {savingRoleModal ? 'Creating…' : 'Create Custom Role'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Role Details Modal */}
      {editingRoleMeta && (
        <Modal
          title={`Edit Role Details: ${editingRoleMeta.name}`}
          maxWidth={500}
          onClose={() => setEditingRoleMeta(null)}
        >
          <form onSubmit={handleUpdateRoleMeta}>
            {!editingRoleMeta.isSystem && (
              <div className="form-field">
                <label htmlFor="edit-role-name">Role Name *</label>
                <input
                  id="edit-role-name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={editingRoleMeta.name}
                  onChange={(e) =>
                    setEditingRoleMeta({ ...editingRoleMeta, name: e.target.value })
                  }
                />
              </div>
            )}
            <div className="form-field">
              <label htmlFor="edit-role-desc">Role Summary / Description</label>
              <RichTextarea
                id="edit-role-desc"
                rows={3}
                value={editingRoleMeta.description}
                onChange={(e) =>
                  setEditingRoleMeta({ ...editingRoleMeta, description: e.target.value })
                }
              />
            </div>
            <div className="cms-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditingRoleMeta(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={savingRoleModal}>
                {savingRoleModal ? 'Saving…' : 'Save Details'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Custom Role Confirmation */}
      {deletingRole && (
        <ConfirmDialog
          title={`Delete "${deletingRole.name}"?`}
          description="This permanently removes the custom role. Only unused custom roles with 0 assigned staff members can be deleted."
          confirmLabel="Delete Role"
          danger
          busy={savingRoleModal}
          onConfirm={() => void handleDeleteRole()}
          onCancel={() => setDeletingRole(null)}
        />
      )}
    </>
  );
}
