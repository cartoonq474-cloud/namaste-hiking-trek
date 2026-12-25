import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';

interface SettingRow {
  id: string;
  key: string;
  group: string;
  isPublic: boolean;
  valueJson: unknown;
}

export function SettingsPage() {
  const { hasPermission } = useAuth();
  const canManageSettings = hasPermission('settings:manage');

  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [editing, setEditing] = useState<{
    isNew?: boolean;
    key: string;
    group: string;
    isPublic: boolean;
    valueText: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<SettingRow[]>('/api/v1/admin/settings');
      setSettings(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    setSuccess(null);

    let parsedValue: unknown;
    try {
      parsedValue = JSON.parse(editing.valueText);
    } catch {
      setError('Setting value must be valid JSON (e.g. {"phone": "+977-1-..." } or "Namaste Hiking Trek").');
      return;
    }

    setSaving(true);
    try {
      await apiRequest(`/api/v1/admin/settings/${encodeURIComponent(editing.key.trim())}`, {
        method: 'PUT',
        body: {
          group: editing.group.trim() || 'general',
          isPublic: editing.isPublic,
          valueJson: parsedValue,
        },
      });
      setEditing(null);
      setSuccess(`Setting "${editing.key.trim()}" saved.`);
      await loadSettings();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save setting');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Site Settings</h1>
          <p className="cms-page-subtitle">Global brand contact details, social links, and public website configuration.</p>
        </div>
        {canManageSettings && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setEditing({
              isNew: true,
              key: '',
              group: 'general',
              isPublic: true,
              valueText: '{}',
            })}
          >
            + Add Setting
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="cms-card">
        {loading ? <div>Loading settings…</div> : (
          <table className="cms-table">
            <thead>
              <tr><th>Key</th><th>Group</th><th>Visibility</th><th>Value</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {settings.map((s) => (
                <tr key={s.id}>
                  <td><code>{s.key}</code></td>
                  <td>{s.group}</td>
                  <td><span className="cms-role-pill">{s.isPublic ? 'Public' : 'Private'}</span></td>
                  <td><code style={{ fontSize: '0.78rem' }}>{JSON.stringify(s.valueJson)}</code></td>
                  <td>
                    {canManageSettings ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditing({
                          isNew: false,
                          key: s.key,
                          group: s.group,
                          isPublic: s.isPublic,
                          valueText: JSON.stringify(s.valueJson, null, 2),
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

      {editing && (
        <Modal title={editing.isNew ? 'Add Site Setting' : `Edit Setting: ${editing.key}`} onClose={() => setEditing(null)}>
          <form onSubmit={handleSave}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="set-key">Setting Key *</label>
                <input
                  id="set-key"
                  required
                  pattern="[a-z0-9._-]+"
                  disabled={!editing.isNew}
                  value={editing.key}
                  onChange={(e) => setEditing({ ...editing, key: e.target.value })}
                  placeholder="company.contact"
                />
              </div>
              <div className="form-field">
                <label htmlFor="set-group">Group *</label>
                <input
                  id="set-group"
                  required
                  value={editing.group}
                  onChange={(e) => setEditing({ ...editing, group: e.target.value })}
                  placeholder="general"
                />
              </div>
            </div>
            <div className="form-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  checked={editing.isPublic}
                  onChange={(e) => setEditing({ ...editing, isPublic: e.target.checked })}
                  style={{ width: 'auto' }}
                />
                Expose via public settings endpoint
              </label>
            </div>
            <div className="form-field">
              <label htmlFor="set-json">JSON Value *</label>
              <textarea
                id="set-json"
                required
                rows={8}
                value={editing.valueText}
                onChange={(e) => setEditing({ ...editing, valueText: e.target.value })}
                style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
              />
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Setting'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
