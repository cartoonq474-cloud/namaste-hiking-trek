import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';

interface RedirectRow {
  id: string;
  sourcePath: string;
  destinationPath: string;
  redirectType: 'PERMANENT_301' | 'TEMPORARY_302' | string;
  isActive: boolean;
}

interface SeoMetadataRow {
  id: string;
  entityType: string;
  entityId: string;
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  robotsDirective: string;
  ogTitle: string | null;
  ogDescription: string | null;
  includeInSitemap: boolean;
  sitemapPriority: string | number;
}

const ENTITY_TYPES = ['TREKKING_PACKAGE', 'TOUR_PACKAGE', 'DESTINATION', 'BLOG_POST', 'PAGE'] as const;

export function SeoPage() {
  const { hasPermission } = useAuth();
  const canManageSeo = hasPermission('seo:manage');

  const [tab, setTab] = useState<'redirects' | 'metadata'>('redirects');
  const [redirects, setRedirects] = useState<RedirectRow[]>([]);
  const [seoRecords, setSeoRecords] = useState<SeoMetadataRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [sourcePath, setSourcePath] = useState('');
  const [destinationPath, setDestinationPath] = useState('');
  const [redirectType, setRedirectType] = useState<'PERMANENT_301' | 'TEMPORARY_302'>('PERMANENT_301');

  const [editingRedirect, setEditingRedirect] = useState<{
    id: string;
    sourcePath: string;
    destinationPath: string;
    redirectType: string;
    isActive: boolean;
  } | null>(null);
  const [savingRedirect, setSavingRedirect] = useState(false);

  const [editingSeo, setEditingSeo] = useState<{
    isNew?: boolean;
    entityType: string;
    entityId: string;
    metaTitle: string;
    metaDescription: string;
    canonicalUrl: string;
    robotsDirective: string;
    ogTitle: string;
    ogDescription: string;
    includeInSitemap: boolean;
    sitemapPriority: string;
  } | null>(null);
  const [savingSeo, setSavingSeo] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [redRes, seoRes] = await Promise.all([
        apiRequest<RedirectRow[]>('/api/v1/admin/seo/redirects'),
        apiRequest<SeoMetadataRow[]>('/api/v1/admin/seo'),
      ]);
      setRedirects(redRes.data);
      setSeoRecords(seoRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load SEO configuration');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreateRedirect(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await apiRequest('/api/v1/admin/seo/redirects', {
        method: 'POST',
        body: { sourcePath, destinationPath, redirectType },
      });
      setSourcePath('');
      setDestinationPath('');
      setSuccess('Redirect created.');
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create redirect');
    }
  }

  async function handleSaveRedirect(e: FormEvent) {
    e.preventDefault();
    if (!editingRedirect) return;
    setSavingRedirect(true);
    setError(null);
    setSuccess(null);
    try {
      await apiRequest(`/api/v1/admin/seo/redirects/${editingRedirect.id}`, {
        method: 'PATCH',
        body: {
          sourcePath: editingRedirect.sourcePath,
          destinationPath: editingRedirect.destinationPath,
          redirectType: editingRedirect.redirectType,
          isActive: editingRedirect.isActive,
        },
      });
      setEditingRedirect(null);
      setSuccess('Redirect updated.');
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update redirect');
    } finally {
      setSavingRedirect(false);
    }
  }

  async function handleDeleteRedirect(row: RedirectRow) {
    if (!window.confirm(`Delete redirect from "${row.sourcePath}"?`)) return;
    setError(null);
    setSuccess(null);
    try {
      await apiRequest(`/api/v1/admin/seo/redirects/${row.id}`, { method: 'DELETE' });
      setSuccess('Redirect deleted.');
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete redirect');
    }
  }

  async function handleSaveSeo(e: FormEvent) {
    e.preventDefault();
    if (!editingSeo) return;
    setSavingSeo(true);
    setError(null);
    setSuccess(null);
    try {
      await apiRequest(`/api/v1/admin/seo/${encodeURIComponent(editingSeo.entityType)}/${encodeURIComponent(editingSeo.entityId)}`, {
        method: 'PUT',
        body: {
          metaTitle: editingSeo.metaTitle.trim() || null,
          metaDescription: editingSeo.metaDescription.trim() || null,
          canonicalUrl: editingSeo.canonicalUrl.trim() || null,
          robotsDirective: editingSeo.robotsDirective.trim() || 'index,follow',
          ogTitle: editingSeo.ogTitle.trim() || null,
          ogDescription: editingSeo.ogDescription.trim() || null,
          includeInSitemap: editingSeo.includeInSitemap,
          sitemapPriority: Number(editingSeo.sitemapPriority) || 0.7,
        },
      });
      setEditingSeo(null);
      setSuccess('SEO metadata saved.');
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save SEO metadata');
    } finally {
      setSavingSeo(false);
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">SEO & Redirect Management</h1>
          <p className="cms-page-subtitle">Manage 301/302 URL redirects, canonical rules, and sitemap inclusion without breaking live URLs.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={`btn ${tab === 'redirects' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('redirects')}>
            Redirects ({redirects.length})
          </button>
          <button type="button" className={`btn ${tab === 'metadata' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('metadata')}>
            Entity SEO ({seoRecords.length})
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      {tab === 'redirects' ? (
        <>
          {canManageSeo && (
            <div className="cms-card" style={{ marginBottom: 20 }}>
              <form onSubmit={handleCreateRedirect} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div className="form-field" style={{ marginBottom: 0, flex: '1 1 220px' }}>
                  <label htmlFor="red-src">Source Path *</label>
                  <input id="red-src" required value={sourcePath} onChange={(e) => setSourcePath(e.target.value)} placeholder="/trek/everest-base-camp-trek/" />
                </div>
                <div className="form-field" style={{ marginBottom: 0, flex: '1 1 220px' }}>
                  <label htmlFor="red-dst">Destination Path *</label>
                  <input id="red-dst" required value={destinationPath} onChange={(e) => setDestinationPath(e.target.value)} placeholder="/treks/everest-base-camp-trek/" />
                </div>
                <div className="form-field" style={{ marginBottom: 0, width: 170 }}>
                  <label htmlFor="red-type">Type</label>
                  <select id="red-type" value={redirectType} onChange={(e) => setRedirectType(e.target.value as 'PERMANENT_301' | 'TEMPORARY_302')}>
                    <option value="PERMANENT_301">PERMANENT_301</option>
                    <option value="TEMPORARY_302">TEMPORARY_302</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">+ Add Redirect</button>
              </form>
            </div>
          )}

          <div className="cms-card">
            {loading ? <div>Loading redirects…</div> : (
              <table className="cms-table">
                <thead>
                  <tr><th>Source Path</th><th>Destination Path</th><th>Type</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {redirects.map((r) => (
                    <tr key={r.id}>
                      <td><code>{r.sourcePath}</code></td>
                      <td><code>{r.destinationPath}</code></td>
                      <td>{r.redirectType}</td>
                      <td><span className={r.isActive ? 'badge-active' : 'badge-inactive'}>{r.isActive ? 'Active' : 'Disabled'}</span></td>
                      <td>
                        {canManageSeo ? (
                          <div className="cms-actions-row">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setEditingRedirect({
                                id: r.id,
                                sourcePath: r.sourcePath,
                                destinationPath: r.destinationPath,
                                redirectType: r.redirectType,
                                isActive: r.isActive,
                              })}
                            >
                              Edit
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => void handleDeleteRedirect(r)}>
                              Delete
                            </button>
                          </div>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : (
        <div className="cms-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Custom Entity SEO Overrides</h2>
            {canManageSeo && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setEditingSeo({
                  isNew: true,
                  entityType: 'PAGE',
                  entityId: '',
                  metaTitle: '',
                  metaDescription: '',
                  canonicalUrl: '',
                  robotsDirective: 'index,follow',
                  ogTitle: '',
                  ogDescription: '',
                  includeInSitemap: true,
                  sitemapPriority: '0.8',
                })}
              >
                + Add Entity SEO
              </button>
            )}
          </div>
          {loading ? <div>Loading SEO records…</div> : seoRecords.length === 0 ? (
            <div style={{ color: 'var(--nht-muted)' }}>No custom SEO records saved yet. Use “+ Add Entity SEO” or edit individual packages/blogs/destinations.</div>
          ) : (
            <table className="cms-table">
              <thead>
                <tr><th>Entity Type</th><th>Entity ID</th><th>Meta Title</th><th>Robots</th><th>Sitemap</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {seoRecords.map((row) => (
                  <tr key={row.id}>
                    <td><code>{row.entityType}</code></td>
                    <td><code style={{ fontSize: '0.78rem' }}>{row.entityId}</code></td>
                    <td>{row.metaTitle || '—'}</td>
                    <td><code>{row.robotsDirective}</code></td>
                    <td>{row.includeInSitemap ? `Yes (${row.sitemapPriority})` : 'No'}</td>
                    <td>
                      {canManageSeo ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingSeo({
                            isNew: false,
                            entityType: row.entityType,
                            entityId: row.entityId,
                            metaTitle: row.metaTitle || '',
                            metaDescription: row.metaDescription || '',
                            canonicalUrl: row.canonicalUrl || '',
                            robotsDirective: row.robotsDirective || 'index,follow',
                            ogTitle: row.ogTitle || '',
                            ogDescription: row.ogDescription || '',
                            includeInSitemap: row.includeInSitemap,
                            sitemapPriority: String(row.sitemapPriority ?? 0.7),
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
      )}

      {editingRedirect && (
        <Modal title="Edit Redirect" onClose={() => setEditingRedirect(null)}>
          <form onSubmit={handleSaveRedirect}>
            <div className="form-field">
              <label htmlFor="edit-red-src">Source Path *</label>
              <input
                id="edit-red-src"
                required
                value={editingRedirect.sourcePath}
                onChange={(e) => setEditingRedirect({ ...editingRedirect, sourcePath: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="edit-red-dst">Destination Path *</label>
              <input
                id="edit-red-dst"
                required
                value={editingRedirect.destinationPath}
                onChange={(e) => setEditingRedirect({ ...editingRedirect, destinationPath: e.target.value })}
              />
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="edit-red-type">Redirect Type</label>
                <select
                  id="edit-red-type"
                  value={editingRedirect.redirectType}
                  onChange={(e) => setEditingRedirect({ ...editingRedirect, redirectType: e.target.value })}
                >
                  <option value="PERMANENT_301">PERMANENT_301</option>
                  <option value="TEMPORARY_302">TEMPORARY_302</option>
                </select>
              </div>
              <div className="form-field" style={{ display: 'flex', alignItems: 'center', paddingTop: 22 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={editingRedirect.isActive}
                    onChange={(e) => setEditingRedirect({ ...editingRedirect, isActive: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  Redirect Active
                </label>
              </div>
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditingRedirect(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={savingRedirect}>
                {savingRedirect ? 'Saving…' : 'Save Redirect'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {editingSeo && (
        <Modal title={editingSeo.isNew ? 'Add Entity SEO Metadata' : 'Edit Entity SEO Metadata'} onClose={() => setEditingSeo(null)}>
          <form onSubmit={handleSaveSeo}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="seo-ent-type">Entity Type *</label>
                <select
                  id="seo-ent-type"
                  disabled={!editingSeo.isNew}
                  value={editingSeo.entityType}
                  onChange={(e) => setEditingSeo({ ...editingSeo, entityType: e.target.value })}
                >
                  {ENTITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="seo-ent-id">Entity UUID *</label>
                <input
                  id="seo-ent-id"
                  required
                  disabled={!editingSeo.isNew}
                  value={editingSeo.entityId}
                  onChange={(e) => setEditingSeo({ ...editingSeo, entityId: e.target.value })}
                  placeholder="UUID of package, tour, destination, blog, or page"
                />
              </div>
              <div className="form-field">
                <label htmlFor="seo-meta-title">Meta Title</label>
                <input
                  id="seo-meta-title"
                  maxLength={120}
                  value={editingSeo.metaTitle}
                  onChange={(e) => setEditingSeo({ ...editingSeo, metaTitle: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="seo-robots">Robots Directive</label>
                <input
                  id="seo-robots"
                  value={editingSeo.robotsDirective}
                  onChange={(e) => setEditingSeo({ ...editingSeo, robotsDirective: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="seo-canonical">Canonical URL</label>
                <input
                  id="seo-canonical"
                  value={editingSeo.canonicalUrl}
                  onChange={(e) => setEditingSeo({ ...editingSeo, canonicalUrl: e.target.value })}
                  placeholder="https://www.namastehikingtrek.com/..."
                />
              </div>
              <div className="form-field">
                <label htmlFor="seo-priority">Sitemap Priority (0.0 – 1.0)</label>
                <input
                  id="seo-priority"
                  type="number"
                  step="0.1"
                  min={0}
                  max={1}
                  value={editingSeo.sitemapPriority}
                  onChange={(e) => setEditingSeo({ ...editingSeo, sitemapPriority: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="seo-og-title">Open Graph Title</label>
                <input
                  id="seo-og-title"
                  value={editingSeo.ogTitle}
                  onChange={(e) => setEditingSeo({ ...editingSeo, ogTitle: e.target.value })}
                />
              </div>
              <div className="form-field" style={{ display: 'flex', alignItems: 'center', paddingTop: 22 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={editingSeo.includeInSitemap}
                    onChange={(e) => setEditingSeo({ ...editingSeo, includeInSitemap: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  Include in Sitemap
                </label>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="seo-meta-desc">Meta Description</label>
              <textarea
                id="seo-meta-desc"
                rows={3}
                maxLength={320}
                value={editingSeo.metaDescription}
                onChange={(e) => setEditingSeo({ ...editingSeo, metaDescription: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="seo-og-desc">Open Graph Description</label>
              <textarea
                id="seo-og-desc"
                rows={2}
                value={editingSeo.ogDescription}
                onChange={(e) => setEditingSeo({ ...editingSeo, ogDescription: e.target.value })}
              />
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditingSeo(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={savingSeo}>
                {savingSeo ? 'Saving…' : 'Save SEO Metadata'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
