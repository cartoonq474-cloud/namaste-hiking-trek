import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';

interface BlogRow {
  id: string;
  title: string;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  readingTimeMin: number;
  publishedAt: string | null;
  category?: { id: string; name: string } | null;
  author?: { id: string; fullName: string } | null;
}

interface BlogDetail extends BlogRow {
  categoryId: string | null;
  excerpt: string | null;
  contentHtmlSanitized: string | null;
  isFeatured: boolean;
  seo?: { metaTitle?: string | null; metaDescription?: string | null } | null;
}

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
}

export function BlogsPage() {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState<BlogRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [saving, setSaving] = useState(false);

  // Edit modal
  const [editing, setEditing] = useState<BlogDetail | null>(null);
  const [eTitle, setETitle] = useState('');
  const [eSlug, setESlug] = useState('');
  const [eCategoryId, setECategoryId] = useState('');
  const [eExcerpt, setEExcerpt] = useState('');
  const [eContentHtml, setEContentHtml] = useState('');
  const [eIsFeatured, setEIsFeatured] = useState(false);
  const [eMetaTitle, setEMetaTitle] = useState('');
  const [eMetaDesc, setEMetaDesc] = useState('');
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [blogsRes, catsRes] = await Promise.all([
        apiRequest<BlogRow[]>('/api/v1/admin/blogs?page=1&limit=50'),
        apiRequest<CategoryRow[]>('/api/v1/admin/blogs/categories'),
      ]);
      setRows(blogsRes.data);
      setCategories(catsRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load blog articles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function openEdit(id: string) {
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<BlogDetail>(`/api/v1/admin/blogs/${id}`);
      const post = res.data;
      setEditing(post);
      setETitle(post.title);
      setESlug(post.slug);
      setECategoryId(post.categoryId || '');
      setEExcerpt(post.excerpt || '');
      setEContentHtml(post.contentHtmlSanitized || '');
      setEIsFeatured(Boolean(post.isFeatured));
      setEMetaTitle(post.seo?.metaTitle || '');
      setEMetaDesc(post.seo?.metaDescription || '');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load blog article');
    }
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/blogs/${editing.id}`, {
        method: 'PATCH',
        body: {
          title: eTitle,
          slug: eSlug.trim(),
          categoryId: eCategoryId || null,
          excerpt: eExcerpt.trim() || null,
          contentHtml: eContentHtml,
          isFeatured: eIsFeatured,
          seo: {
            metaTitle: eMetaTitle.trim() || null,
            metaDescription: eMetaDesc.trim() || null,
          },
        },
      });
      setNotice(`Saved changes to "${eTitle}".`);
      setEditing(null);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update article');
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
      await apiRequest('/api/v1/admin/blogs', {
        method: 'POST',
        body: {
          title,
          slug: slug.trim() || undefined,
          categoryId: categoryId || null,
          excerpt: excerpt.trim() || null,
          contentHtml,
          status: 'DRAFT',
          seo:
            metaTitle || metaDescription
              ? { metaTitle: metaTitle || null, metaDescription: metaDescription || null }
              : undefined,
        },
      });
      setShowCreate(false);
      setTitle('');
      setSlug('');
      setExcerpt('');
      setContentHtml('');
      setMetaTitle('');
      setMetaDescription('');
      setNotice('Created draft article.');
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create article');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatus(id: string, status: 'DRAFT' | 'PUBLISHED') {
    try {
      await apiRequest(`/api/v1/admin/blogs/${id}/status`, { method: 'PATCH', body: { status } });
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update status');
    }
  }

  async function handleDelete(id: string, postTitle: string) {
    if (!window.confirm(`Archive and remove "${postTitle}"?`)) return;
    try {
      await apiRequest(`/api/v1/admin/blogs/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete article');
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Blog Articles</h1>
          <p className="cms-page-subtitle">Author, sanitize, schedule, and publish SEO-optimized Himalayan travel guides.</p>
        </div>
        {hasPermission('blogs:create') && (
          <button type="button" className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
            {showCreate ? 'Close Editor' : '+ New Article'}
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

      {showCreate && (
        <div className="cms-card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleCreate}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="blog-title">Article Title *</label>
                <input id="blog-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="blog-slug">Slug (auto-generated if empty)</label>
                <input id="blog-slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="blog-cat">Category</label>
                <select id="blog-cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="blog-excerpt">Excerpt</label>
              <input id="blog-excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="blog-body">Article Content (Sanitized Server-Side) *</label>
              <textarea
                id="blog-body"
                required
                minLength={10}
                rows={7}
                value={contentHtml}
                onChange={(e) => setContentHtml(e.target.value)}
                placeholder="<p>Write your Himalayan travel guide here...</p>"
              />
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="blog-seo-title">SEO Meta Title</label>
                <input id="blog-seo-title" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="blog-seo-desc">SEO Meta Description</label>
                <input id="blog-seo-desc" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Draft Article'}
            </button>
          </form>
        </div>
      )}

      <div className="cms-card">
        {loading ? (
          <div>Loading articles…</div>
        ) : rows.length === 0 ? (
          <p style={{ color: 'var(--nht-muted)', margin: 0 }}>No blog articles yet.</p>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Author</th>
                <th>Read Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((post) => (
                <tr key={post.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{post.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>/blog/{post.slug}/</div>
                  </td>
                  <td>{post.category?.name || '—'}</td>
                  <td>{post.author?.fullName || '—'}</td>
                  <td>{post.readingTimeMin} min</td>
                  <td><span className={post.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>{post.status}</span></td>
                  <td>
                    <div className="cms-actions-row">
                      {hasPermission('blogs:update') && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void openEdit(post.id)}>
                          Edit
                        </button>
                      )}
                      {hasPermission('blogs:read') && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setRenderTarget({ entityType: 'blog', entityId: post.id, title: post.title })}
                        >
                          Render HTML
                        </button>
                      )}
                      {hasPermission('blogs:publish') && post.status !== 'PUBLISHED' && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleStatus(post.id, 'PUBLISHED')}>
                          Publish
                        </button>
                      )}
                      {hasPermission('blogs:update') && post.status === 'PUBLISHED' && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleStatus(post.id, 'DRAFT')}>
                          Unpublish
                        </button>
                      )}
                      {hasPermission('blogs:delete') && (
                        <button type="button" className="btn btn-secondary btn-sm" style={{ color: 'var(--nht-danger)' }} onClick={() => void handleDelete(post.id, post.title)}>
                          Delete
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
        <Modal title={`Edit Article — ${editing.title}`} onClose={() => setEditing(null)}>
          <form onSubmit={handleSaveEdit}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="eb-title">Title *</label>
                <input id="eb-title" required value={eTitle} onChange={(e) => setETitle(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="eb-slug">Slug *</label>
                <input id="eb-slug" required value={eSlug} onChange={(e) => setESlug(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="eb-cat">Category</label>
                <select id="eb-cat" value={eCategoryId} onChange={(e) => setECategoryId(e.target.value)}>
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-field" style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 22 }}>
                <input id="eb-feat" type="checkbox" style={{ width: 'auto' }} checked={eIsFeatured} onChange={(e) => setEIsFeatured(e.target.checked)} />
                <label htmlFor="eb-feat" style={{ margin: 0 }}>Featured Article</label>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="eb-excerpt">Excerpt</label>
              <input id="eb-excerpt" value={eExcerpt} onChange={(e) => setEExcerpt(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="eb-body">Article Content (Sanitized Server-Side) *</label>
              <textarea id="eb-body" required minLength={10} rows={7} value={eContentHtml} onChange={(e) => setEContentHtml(e.target.value)} />
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="eb-mtitle">SEO Meta Title</label>
                <input id="eb-mtitle" value={eMetaTitle} onChange={(e) => setEMetaTitle(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="eb-mdesc">SEO Meta Description</label>
                <input id="eb-mdesc" value={eMetaDesc} onChange={(e) => setEMetaDesc(e.target.value)} />
              </div>
            </div>
            <div className="cms-modal-footer">
              {hasPermission('blogs:read') && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRenderTarget({ entityType: 'blog', entityId: editing.id, title: editing.title })}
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
          canWrite={hasPermission('blogs:update') || hasPermission('blogs:publish')}
          onClose={() => setRenderTarget(null)}
        />
      )}
    </div>
  );
}
