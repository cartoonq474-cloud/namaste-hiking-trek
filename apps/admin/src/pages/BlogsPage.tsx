import { useCallback, useEffect, useMemo, useState } from 'react';
import { Code2, ExternalLink, Layers, LayoutTemplate, Plus, Search, Sparkles, Star, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  BlogCategoryOption,
  BlogGuideStudio,
  BlogStudioDetail,
  BlogTagOption,
} from '../components/BlogGuideStudio';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, humanizeEnum } from '../lib/errorFormat';
import { formatFrontendSyncNote, FrontendSyncPayload } from '../lib/frontendSync';
import { buildEmptyEditorialDocument } from '../lib/blogPresets';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

interface BlogRow {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  readingTimeMin: number;
  isFeatured: boolean;
  publishedAt: string | null;
  scheduledAt?: string | null;
  updatedAt?: string | null;
  contentHtmlSanitized?: string | null;
  contentJson?: Record<string, any> | null;
  category?: { id: string; name: string; slug: string } | null;
  author?: { id: string; fullName: string } | null;
  featuredImage?: { id: string; secureUrl: string; title?: string | null; altText?: string | null } | null;
  postTags?: Array<{ blogTag: { id: string; name: string; slug: string } }>;
}

function resolveBlogThumb(post: BlogRow): string {
  const raw =
    post.featuredImage?.secureUrl ||
    (typeof post.contentJson?.coverImageUrl === 'string' && post.contentJson.coverImageUrl) ||
    (typeof post.contentJson?.coverImage === 'string' && post.contentJson.coverImage) ||
    '';
  if (!raw) return '';
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:')) return raw;
  return `${SITE_BASE_URL}/${raw.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

function summarizeStructure(post: BlogRow): { label: string; isEditorial: boolean } {
  const json = post.contentJson;
  if (json && typeof json === 'object' && json.editorMode !== 'richtext' && Array.isArray(json.sections) && json.sections.length > 0) {
    const secCount = json.sections.length;
    return { label: `${secCount} ${secCount === 1 ? 'section' : 'sections'}`, isEditorial: true };
  }
  const h2Count = (post.contentHtmlSanitized || '').match(/<h2\b/gi)?.length || 0;
  if (h2Count > 0) {
    return { label: `${h2Count} ${h2Count === 1 ? 'section' : 'sections'} · Rich Text`, isEditorial: true };
  }
  return { label: 'Rich Text', isEditorial: false };
}

export function BlogsPage() {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const canWriteRenderedHtml =
    Boolean(user?.roles.includes('super_admin')) ||
    hasPermission('blogs:update') ||
    hasPermission('blogs:publish');

  const [rows, setRows] = useState<BlogRow[]>([]);
  const [categories, setCategories] = useState<BlogCategoryOption[]>([]);
  const [tags, setTags] = useState<BlogTagOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  // Studio view state
  const [studioMode, setStudioMode] = useState<'create' | 'edit' | null>(null);
  const [studioPost, setStudioPost] = useState<BlogStudioDetail | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Modals
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [blogsRes, catsRes, tagsRes] = await Promise.all([
        apiRequest<BlogRow[]>('/api/v1/admin/blogs?postType=blog&page=1&limit=100'),
        apiRequest<BlogCategoryOption[]>('/api/v1/admin/blogs/categories'),
        apiRequest<BlogTagOption[]>('/api/v1/admin/blogs/tags'),
      ]);
      setRows(blogsRes.data);
      setCategories(catsRes.data);
      setTags(tagsRes.data);
    } catch (err) {
      setError(formatApiError(err, 'Could not load blog articles.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const kpis = useMemo(() => {
    const published = rows.filter((r) => r.status === 'PUBLISHED').length;
    const draftsOrSched = rows.filter((r) => r.status === 'DRAFT' || r.status === 'SCHEDULED').length;
    const featured = rows.filter((r) => r.isFeatured).length;
    return { total: rows.length, published, draftsOrSched, featured };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((post) => {
      if (statusFilter !== 'ALL' && post.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && (post.category?.id || '') !== categoryFilter) return false;
      if (featuredOnly && !post.isFeatured) return false;
      if (q) {
        const hay = `${post.title} ${post.slug} ${post.excerpt || ''} ${post.category?.name || ''} ${
          post.contentJson?.author?.name || post.author?.fullName || ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, searchQuery, statusFilter, categoryFilter, featuredOnly]);

  function openCreateStudio() {
    const emptyDoc = buildEmptyEditorialDocument(user?.fullName);
    setStudioMode('create');
    setStudioPost({
      title: '',
      slug: '',
      status: 'DRAFT',
      categoryId: null,
      excerpt: '',
      contentJson: emptyDoc,
      contentHtmlSanitized: '',
      isFeatured: false,
      featuredImage: null,
      postTags: [],
      seo: null,
    });
  }

  async function openEditStudio(id: string) {
    setOpeningId(id);
    try {
      const res = await apiRequest<BlogStudioDetail>(`/api/v1/admin/blogs/${id}`);
      setStudioMode('edit');
      setStudioPost(res.data);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not open this article in the studio.').message);
    } finally {
      setOpeningId(null);
    }
  }

  async function handleCreateCategory(name: string): Promise<BlogCategoryOption | null> {
    try {
      const res = await apiRequest<BlogCategoryOption>('/api/v1/admin/blogs/categories', {
        method: 'POST',
        body: { name },
      });
      setCategories((prev) => [...prev, res.data]);
      toast.success(`Added category "${res.data.name}".`);
      return res.data;
    } catch (err) {
      toast.error(formatApiError(err, 'Could not create category.').message);
      return null;
    }
  }

  async function handleCreateTag(name: string): Promise<BlogTagOption | null> {
    try {
      const res = await apiRequest<BlogTagOption>('/api/v1/admin/blogs/tags', {
        method: 'POST',
        body: { name },
      });
      setTags((prev) => [...prev, res.data]);
      toast.success(`Added tag "${res.data.name}".`);
      return res.data;
    } catch (err) {
      toast.error(formatApiError(err, 'Could not create tag.').message);
      return null;
    }
  }

  async function handleSaveStudio(payload: Record<string, unknown>, publishImmediately: boolean) {
    const titleStr = String(payload.title || '').trim();
    if (titleStr.length < 3) {
      toast.error('Please enter an article headline (at least 3 characters).');
      return;
    }

    setSaving(true);
    try {
      if (studioMode === 'create') {
        const res = await apiRequest<BlogStudioDetail & { frontendSync?: FrontendSyncPayload }>(
          '/api/v1/admin/blogs',
          { method: 'POST', body: payload }
        );
        const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
        const base = publishImmediately ? `"${titleStr}" published.` : `"${titleStr}" saved as a draft.`;
        const msg = syncNote ? `${base} ${syncNote.text}` : base;
        if (syncNote?.isWarning) toast.info(msg);
        else toast.success(msg);

        await loadData();
        if (res.data?.id) {
          const fresh = await apiRequest<BlogStudioDetail>(`/api/v1/admin/blogs/${res.data.id}`);
          setStudioMode('edit');
          setStudioPost(fresh.data);
        } else {
          setStudioMode(null);
          setStudioPost(null);
        }
      } else if (studioPost?.id) {
        const patchRes = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(
          `/api/v1/admin/blogs/${studioPost.id}`,
          { method: 'PATCH', body: payload }
        );
        let finalSync = patchRes.data?.frontendSync;
        if (publishImmediately && hasPermission('blogs:publish')) {
          const statusRes = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(
            `/api/v1/admin/blogs/${studioPost.id}/status`,
            { method: 'PATCH', body: { status: 'PUBLISHED' } }
          );
          finalSync = statusRes.data?.frontendSync ?? finalSync;
        }
        const syncNote = formatFrontendSyncNote(finalSync);
        const base = publishImmediately
          ? `"${titleStr}" updated and published.`
          : `Saved changes to "${titleStr}".`;
        const msg = syncNote ? `${base} ${syncNote.text}` : base;
        if (syncNote?.isWarning) toast.info(msg);
        else toast.success(msg);

        await loadData();
        const refreshed = await apiRequest<BlogStudioDetail>(`/api/v1/admin/blogs/${studioPost.id}`);
        setStudioPost(refreshed.data);
      }
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save this blog article.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatus(id: string, status: 'DRAFT' | 'PUBLISHED') {
    try {
      const res = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(
        `/api/v1/admin/blogs/${id}/status`,
        { method: 'PATCH', body: { status } }
      );
      const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
      const base =
        status === 'PUBLISHED'
          ? syncNote?.written
            ? 'Article published and live on the website.'
            : 'Article marked Published in CMS.'
          : 'Article moved back to drafts.';
      const msg = syncNote ? `${base} ${syncNote.text}` : base;
      if (syncNote?.isWarning) toast.info(msg);
      else toast.success(msg);
      await loadData();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update article status.').message);
    }
  }

  async function handleToggleFeatured(post: BlogRow) {
    try {
      await apiRequest(`/api/v1/admin/blogs/${post.id}`, {
        method: 'PATCH',
        body: { isFeatured: !post.isFeatured },
      });
      toast.success(
        !post.isFeatured
          ? `Marked "${post.title}" as Featured on /blogs.`
          : `Removed "${post.title}" from Featured.`
      );
      await loadData();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update featured status.').message);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    setDeleting(true);
    try {
      await apiRequest(`/api/v1/admin/blogs/${removed.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      if (studioPost?.id === removed.id) {
        setStudioMode(null);
        setStudioPost(null);
      }
      await loadData();
      toast.success(`Removed "${removed.title}".`, {
        durationMs: 7000,
        actionLabel: 'Undo',
        onAction: () => {
          void apiRequest(`/api/v1/admin/restore/blogs/${removed.id}`, { method: 'POST' })
            .then(() => {
              toast.success(`Restored "${removed.title}".`);
              return loadData();
            })
            .catch(() => toast.error('Could not restore article.'));
        },
      });
    } catch (err) {
      toast.error(formatApiError(err, 'Could not remove this article.').message);
    } finally {
      setDeleting(false);
    }
  }

  const deleteDialog = deleteTarget ? (
    <ConfirmDialog
      title="Delete Article?"
      description={`Are you sure you want to remove "${deleteTarget.title}" from your website? You can undo right after deleting.`}
      confirmLabel="Delete Article"
      danger
      busy={deleting}
      onConfirm={() => void handleDeleteConfirm()}
      onCancel={() => setDeleteTarget(null)}
    />
  ) : null;

  // Full-Page Blog & Guide Studio View
  if (studioMode && studioPost) {
    const otherPosts = rows
      .filter((r) => r.id !== studioPost.id)
      .map((r) => ({
        id: r.id,
        title: r.title,
        slug: r.slug,
        excerpt: r.excerpt,
        category: r.category,
        featuredImage: r.featuredImage,
      }));

    return (
      <>
        <BlogGuideStudio
          key={studioPost.id || 'new-blog'}
          mode={studioMode}
          post={studioPost}
          categories={categories}
          tags={tags}
          otherPosts={otherPosts}
          canPublish={hasPermission('blogs:publish')}
          saving={saving}
          onCancel={() => {
            setStudioMode(null);
            setStudioPost(null);
          }}
          onSave={handleSaveStudio}
          onCreateCategory={handleCreateCategory}
          onCreateTag={handleCreateTag}
          onRenderHtml={
            studioPost.id
              ? () =>
                  setRenderTarget({
                    entityType: 'blog',
                    entityId: studioPost.id!,
                    title: studioPost.title,
                  })
              : undefined
          }
          onDelete={
            studioPost.id && hasPermission('blogs:delete')
              ? () => {
                  const matched = rows.find((r) => r.id === studioPost.id);
                  if (matched) setDeleteTarget(matched);
                }
              : undefined
          }
        />
        {renderTarget && (
          <RenderHtmlModal
            target={renderTarget}
            canWrite={canWriteRenderedHtml}
            onClose={() => setRenderTarget(null)}
          />
        )}
        {deleteDialog}
      </>
    );
  }

  return (
    <div>
      <div className="cms-page-header cms-page-header--compact">
        <div>
          <h1 className="cms-page-title">Blog &amp; Guides</h1>
          <p className="cms-page-subtitle">
            Build 3-column editorial trail guides with Key Takeaways, comparison tables, verified guide bylines, FAQ schema, and related guides.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {hasPermission('pages:read') && (
            <Link
              to="/pages?open=blogs"
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Layers size={15} />
              <span>Edit /blogs Layout</span>
            </Link>
          )}
          <a
            href={`${SITE_BASE_URL}/blogs`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <ExternalLink size={15} />
            <span>Live /blogs</span>
          </a>
          {hasPermission('blogs:create') && (
            <button
              type="button"
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={openCreateStudio}
            >
              <Plus size={16} />
              <span>Write New Guide</span>
            </button>
          )}
        </div>
      </div>

      {/* /blogs Hub Page Visual Studio Shortcut */}
      {hasPermission('pages:read') && (
        <div className="blogs-hub-layout-card">
          <div className="blogs-hub-layout-copy">
            <div className="blogs-hub-layout-kicker">
              <Sparkles size={13} />
              <span>/blogs Landing Page Visual Studio</span>
            </div>
            <h2 className="blogs-hub-layout-title">
              Customize every section of the public /blogs page
            </h2>
            <div className="blogs-hub-layout-pills">
              <span className="blogs-hub-layout-pill">1. Blogs Editorial Hero</span>
              <span className="blogs-hub-layout-pill">2. Featured Guide Split Card</span>
              <span className="blogs-hub-layout-pill">3. Latest Travel Articles Grid</span>
              <span className="blogs-hub-layout-pill">4. Newsletter CTA Banner</span>
            </div>
          </div>
          <Link
            to="/pages?open=blogs"
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}
          >
            <LayoutTemplate size={15} />
            <span>Open /blogs Page Studio</span>
          </Link>
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="blogs-kpi-grid">
        <div className="blogs-kpi-card">
          <div className="blogs-kpi-label">Total Guides</div>
          <div className="blogs-kpi-value">{kpis.total}</div>
        </div>
        <div className="blogs-kpi-card">
          <div className="blogs-kpi-label">Published Live</div>
          <div className="blogs-kpi-value" style={{ color: '#059669' }}>{kpis.published}</div>
        </div>
        <div className="blogs-kpi-card">
          <div className="blogs-kpi-label">Drafts &amp; Scheduled</div>
          <div className="blogs-kpi-value" style={{ color: '#b45309' }}>{kpis.draftsOrSched}</div>
        </div>
        <div className="blogs-kpi-card">
          <div className="blogs-kpi-label">Featured on /blogs</div>
          <div className="blogs-kpi-value" style={{ color: '#0284c7' }}>{kpis.featured}</div>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Search & Filter Toolbar */}
      <div className="blogs-filter-bar">
        <div className="blogs-search-input">
          <Search size={15} color="#64748b" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guides by title, slug, category, or author…"
          />
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 'auto', minWidth: 135 }}
            aria-label="Filter by status"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ width: 'auto', minWidth: 155 }}
            aria-label="Filter by category"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <button
            type="button"
            className={`btn btn-sm ${featuredOnly ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFeaturedOnly((v) => !v)}
          >
            <Star size={13} /> Featured Only
          </button>
        </div>
      </div>

      <div className="cms-card">
        {loading ? (
          <div className="nht-page-loading">Loading articles…</div>
        ) : filteredRows.length === 0 ? (
          <div className="nht-empty-state">
            <h3>{rows.length === 0 ? 'No blog guides yet' : 'No guides match these filters'}</h3>
            <p style={{ margin: 0 }}>
              {rows.length === 0 ? (
                <>
                  Click <strong>Write New Guide</strong> to create your first structured Himalayan trail guide, or run{' '}
                  <code>npm run import:blogs</code> to sync existing frontend guides.
                </>
              ) : (
                'Try clearing your search or status filter.'
              )}
            </p>
          </div>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Category</th>
                <th>Author</th>
                <th>Editorial Format</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((post) => {
                const thumb = resolveBlogThumb(post);
                const struct = summarizeStructure(post);
                const authorLabel =
                  (typeof post.contentJson?.author?.name === 'string' && post.contentJson.author.name) ||
                  post.author?.fullName ||
                  'Team';
                return (
                  <tr key={post.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {thumb ? (
                          <img src={thumb} alt={post.title} className="region-studio-table-thumb" />
                        ) : (
                          <div className="region-studio-table-thumb" />
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 700, color: 'var(--nht-navy)' }}>{post.title}</span>
                            {post.isFeatured && (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 3,
                                  padding: '2px 7px',
                                  borderRadius: 999,
                                  background: '#fef3c7',
                                  color: '#92400e',
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                }}
                              >
                                <Star size={10} fill="#d97706" /> Featured
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                            /blog/{post.slug} · {post.readingTimeMin} min read
                          </div>
                          {post.postTags && post.postTags.length > 0 && (
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                              {post.postTags.slice(0, 4).map((pt) => (
                                <span
                                  key={pt.blogTag.id}
                                  style={{
                                    fontSize: '0.68rem',
                                    padding: '1px 6px',
                                    borderRadius: 999,
                                    background: '#f1f5f9',
                                    color: '#475569',
                                  }}
                                >
                                  #{pt.blogTag.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{post.category?.name || 'Uncategorized'}</td>
                    <td>{authorLabel}</td>
                    <td>
                      <span
                        className={`region-studio-completion-pill${
                          struct.isEditorial ? ' region-studio-completion-pill--ready' : ''
                        }`}
                      >
                        {struct.label}
                      </span>
                    </td>
                    <td>
                      <span className={`nht-status-pill nht-status-${post.status.toLowerCase()}`}>
                        {humanizeEnum(post.status)}
                      </span>
                    </td>
                    <td>
                      <div className="cms-actions-row">
                        {hasPermission('blogs:update') && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                            disabled={openingId === post.id}
                            onClick={() => void openEditStudio(post.id)}
                          >
                            <LayoutTemplate size={13} />
                            <span>{openingId === post.id ? 'Opening…' : 'Edit Studio'}</span>
                          </button>
                        )}
                        {hasPermission('blogs:update') && (
                          <button
                            type="button"
                            className="nht-icon-btn"
                            title={post.isFeatured ? 'Remove from Featured' : 'Feature on /blogs'}
                            onClick={() => void handleToggleFeatured(post)}
                          >
                            <Star
                              size={14}
                              fill={post.isFeatured ? '#f59e0b' : 'none'}
                              color={post.isFeatured ? '#d97706' : 'currentColor'}
                            />
                          </button>
                        )}
                        {hasPermission('blogs:publish') && post.status !== 'PUBLISHED' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void handleStatus(post.id, 'PUBLISHED')}
                          >
                            Publish
                          </button>
                        )}
                        {hasPermission('blogs:publish') && post.status === 'PUBLISHED' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void handleStatus(post.id, 'DRAFT')}
                          >
                            Unpublish
                          </button>
                        )}
                        {canWriteRenderedHtml && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            title="Preview or export editorial HTML"
                            onClick={() =>
                              setRenderTarget({ entityType: 'blog', entityId: post.id, title: post.title })
                            }
                          >
                            <Code2 size={13} /> HTML
                          </button>
                        )}
                        <a
                          href={`${SITE_BASE_URL}/blog/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nht-icon-btn"
                          title="Open live article"
                        >
                          <ExternalLink size={14} />
                        </a>
                        {hasPermission('blogs:delete') && (
                          <button
                            type="button"
                            className="nht-icon-btn"
                            title="Delete article"
                            onClick={() => setDeleteTarget(post)}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {deleteDialog}

      {renderTarget && (
        <RenderHtmlModal
          target={renderTarget}
          canWrite={canWriteRenderedHtml}
          onClose={() => setRenderTarget(null)}
        />
      )}
    </div>
  );
}
