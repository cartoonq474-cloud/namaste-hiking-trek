import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';

const BLOCK_TYPES = [
  'hero_banner',
  'text_block',
  'feature_grid',
  'team_list',
  'cta_banner',
  'legal_clauses',
  'contact_info',
] as const;

interface PageSectionItem {
  sectionKey: string;
  blockType: string;
  heading: string | null;
  subheading: string | null;
  contentJson: Record<string, unknown>;
  sortOrder: number;
  isVisible: boolean;
}

interface PageRow {
  id: string;
  title: string;
  slug: string;
  templateKey: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  _count?: { sections: number };
  sections?: PageSectionItem[];
}

export function PagesPage() {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState<PageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [saving, setSaving] = useState(false);

  // Edit modal
  const [editing, setEditing] = useState<PageRow | null>(null);
  const [eTitle, setETitle] = useState('');
  const [eSlug, setESlug] = useState('');
  const [eTemplate, setETemplate] = useState('standard');
  const [sectionsJsonText, setSectionsJsonText] = useState('[]');
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);

  const loadPages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<PageRow[]>('/api/v1/admin/pages');
      setRows(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load static pages');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPages();
  }, [loadPages]);

  async function openEdit(id: string) {
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<PageRow>(`/api/v1/admin/pages/${id}`);
      const p = res.data;
      setEditing(p);
      setETitle(p.title);
      setESlug(p.slug);
      setETemplate(p.templateKey || 'standard');
      const cleanedSections = (p.sections || []).map((s) => ({
        sectionKey: s.sectionKey,
        blockType: s.blockType,
        heading: s.heading || '',
        subheading: s.subheading || '',
        contentJson: s.contentJson || {},
        sortOrder: s.sortOrder ?? 0,
        isVisible: s.isVisible ?? true,
      }));
      setSectionsJsonText(JSON.stringify(cleanedSections, null, 2));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load page details');
    }
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      let parsedSections: unknown[];
      try {
        const parsed = JSON.parse(sectionsJsonText);
        if (!Array.isArray(parsed)) throw new Error('Sections must be a JSON array');
        parsedSections = parsed;
      } catch (jsonErr) {
        setError(jsonErr instanceof Error ? jsonErr.message : 'Invalid sections JSON');
        setSaving(false);
        return;
      }

      await apiRequest(`/api/v1/admin/pages/${editing.id}`, {
        method: 'PATCH',
        body: { title: eTitle, slug: eSlug.trim(), templateKey: eTemplate.trim() },
      });
      await apiRequest(`/api/v1/admin/pages/${editing.id}/sections`, {
        method: 'PUT',
        body: { sections: parsedSections },
      });
      setNotice(`Saved page "${eTitle}" and structured sections.`);
      setEditing(null);
      await loadPages();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update page');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await apiRequest('/api/v1/admin/pages', {
        method: 'POST',
        body: { title, slug: slug.trim() || undefined, status: 'DRAFT' },
      });
      setTitle('');
      setSlug('');
      setNotice('Static page created.');
      await loadPages();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create page');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatus(id: string, status: 'DRAFT' | 'PUBLISHED') {
    try {
      await apiRequest(`/api/v1/admin/pages/${id}/status`, { method: 'PATCH', body: { status } });
      await loadPages();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update page status');
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Static Pages</h1>
          <p className="cms-page-subtitle">Structured content blocks for Homepage, About Us, Contact, Team, FAQ, Privacy & Terms (zero raw HTML injection).</p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

      {hasPermission('pages:update') && (
        <div className="cms-card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleCreate} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="form-field" style={{ marginBottom: 0, flex: '1 1 220px' }}>
              <label htmlFor="page-title">Page Title *</label>
              <input id="page-title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="About Us" />
            </div>
            <div className="form-field" style={{ marginBottom: 0, flex: '1 1 200px' }}>
              <label htmlFor="page-slug">Slug</label>
              <input id="page-slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="about-us" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Creating…' : '+ Create Page'}
            </button>
          </form>
        </div>
      )}

      <div className="cms-card">
        {loading ? (
          <div>Loading static pages…</div>
        ) : rows.length === 0 ? (
          <p style={{ color: 'var(--nht-muted)', margin: 0 }}>No static pages configured yet.</p>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>Template</th>
                <th>Sections</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>/{p.slug}</div>
                  </td>
                  <td><code>{p.templateKey}</code></td>
                  <td>{p._count?.sections ?? 0}</td>
                  <td><span className={p.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>{p.status}</span></td>
                  <td>
                    <div className="cms-actions-row">
                      {hasPermission('pages:update') && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void openEdit(p.id)}>
                          Edit
                        </button>
                      )}
                      {hasPermission('pages:read') && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setRenderTarget({ entityType: 'page', entityId: p.id, title: p.title })}
                        >
                          Render HTML
                        </button>
                      )}
                      {hasPermission('pages:publish') && p.status !== 'PUBLISHED' && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleStatus(p.id, 'PUBLISHED')}>
                          Publish
                        </button>
                      )}
                      {hasPermission('pages:publish') && p.status === 'PUBLISHED' && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleStatus(p.id, 'DRAFT')}>
                          Unpublish
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <Modal title={`Edit Page — ${editing.title}`} onClose={() => setEditing(null)}>
          <form onSubmit={handleSaveEdit}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="ep-title">Title *</label>
                <input id="ep-title" required value={eTitle} onChange={(e) => setETitle(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ep-slug">Slug *</label>
                <input id="ep-slug" required value={eSlug} onChange={(e) => setESlug(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ep-tpl">Template Key</label>
                <input id="ep-tpl" required value={eTemplate} onChange={(e) => setETemplate(e.target.value)} />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="ep-sections">
                Structured Sections JSON (Allowed blockType: {BLOCK_TYPES.join(', ')})
              </label>
              <textarea
                id="ep-sections"
                rows={10}
                value={sectionsJsonText}
                onChange={(e) => setSectionsJsonText(e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}
              />
            </div>
            <div className="cms-modal-footer">
              {hasPermission('pages:read') && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRenderTarget({ entityType: 'page', entityId: editing.id, title: editing.title })}
                >
                  Render HTML
                </button>
              )}
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {renderTarget && (
        <RenderHtmlModal
          target={renderTarget}
          canWrite={hasPermission('pages:update') || hasPermission('pages:publish')}
          onClose={() => setRenderTarget(null)}
        />
      )}
    </div>
  );
}
