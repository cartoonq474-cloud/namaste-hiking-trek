import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Code2,
  ExternalLink,
  Layers,
  LayoutTemplate,
  Newspaper,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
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

interface NewsRow {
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

function resolveNewsThumb(post: NewsRow): string {
  const raw =
    post.featuredImage?.secureUrl ||
    (typeof post.contentJson?.coverImageUrl === 'string' && post.contentJson.coverImageUrl) ||
    (typeof post.contentJson?.coverImage === 'string' && post.contentJson.coverImage) ||
    '';
  if (!raw) return '';
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:')) return raw;
  return `${SITE_BASE_URL}/${raw.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '')}`;
}

export function NewsPage() {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const canWriteRenderedHtml =
    Boolean(user?.roles.includes('super_admin')) ||
    hasPermission('blogs:update') ||
    hasPermission('blogs:publish');

  const [rows, setRows] = useState<NewsRow[]>([]);
  const [categories, setCategories] = useState<BlogCategoryOption[]>([]);
  const [tags, setTags] = useState<BlogTagOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  // Studio state
  const [studioMode, setStudioMode] = useState<'create' | 'edit' | null>(null);
  const [studioPost, setStudioPost] = useState<BlogStudioDetail | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Modals
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [newsRes, catsRes, tagsRes] = await Promise.all([
        apiRequest<NewsRow[]>('/api/v1/admin/blogs?postType=news&page=1&limit=100'),
        apiRequest<BlogCategoryOption[]>('/api/v1/admin/blogs/categories'),
        apiRequest<BlogTagOption[]>('/api/v1/admin/blogs/tags'),
      ]);
      setRows(newsRes.data);
      setCategories(catsRes.data);
      setTags(tagsRes.data);
    } catch (err) {
      setError(formatApiError(err, 'Could not load news dispatches.').message);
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
    const emptyDoc = buildEmptyEditorialDocument(user?.fullName, 'news');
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
      toast.error(formatApiError(err, 'Could not open this news dispatch.').message);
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
      toast.error('Please enter a news headline (at least 3 characters).');
      return;
    }

    const bodyWithNewsType = {
      ...payload,
      contentJson: {
        ...(payload.contentJson && typeof payload.contentJson === 'object'
          ? (payload.contentJson as Record<string, unknown>)
          : {}),
        postType: 'news',
      },
    };

    setSaving(true);
    try {
      if (studioMode === 'create') {
        const res = await apiRequest<BlogStudioDetail & { frontendSync?: FrontendSyncPayload }>(
          '/api/v1/admin/blogs',
          { method: 'POST', body: bodyWithNewsType }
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
          { method: 'PATCH', body: bodyWithNewsType }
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
      toast.error(formatApiError(err, 'Could not save this news dispatch.').message);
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
            ? 'News dispatch published and live.'
            : 'News dispatch marked Published in CMS.'
          : 'News dispatch moved back to drafts.';
      const msg = syncNote ? `${base} ${syncNote.text}` : base;
      if (syncNote?.isWarning) toast.info(msg);
      else toast.success(msg);
      await loadData();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update dispatch status.').message);
    }
  }

  async function handleToggleFeatured(post: NewsRow) {
    try {
      await apiRequest(`/api/v1/admin/blogs/${post.id}`, {
        method: 'PATCH',
        body: { isFeatured: !post.isFeatured },
      });
      toast.success(
        !post.isFeatured
          ? `Marked "${post.title}" as Featured on /news.`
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
            .catch(() => toast.error('Could not restore dispatch.'));
        },
      });
    } catch (err) {
      toast.error(formatApiError(err, 'Could not remove this dispatch.').message);
    } finally {
      setDeleting(false);
    }
  }

  const deleteDialog = deleteTarget ? (
    <ConfirmDialog
      title="Delete News Dispatch?"
      description={`Remove "${deleteTarget.title}" (/news/${deleteTarget.slug}) from News & Updates? You can undo right after deleting.`}
      confirmLabel="Delete Dispatch"
      danger
      busy={deleting}
      onConfirm={() => void handleDeleteConfirm()}
      onCancel={() => setDeleteTarget(null)}
    />
  ) : null;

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
          key={studioPost.id || 'new-news'}
          mode={studioMode}
          postType="news"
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
          <h1 className="cms-page-title">News &amp; Trail Updates</h1>
          <p className="cms-page-subtitle">
            Publish official trail advisories, Nepal permit announcements, Lukla flight schedules, seasonal departure news, and community dispatches at <code>/news/&lt;slug&gt;</code>.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {hasPermission('pages:read') && (
            <Link
              to="/pages?open=news"
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Layers size={15} />
              <span>Edit /news Layout</span>
            </Link>
          )}
          <a
            href={`${SITE_BASE_URL}/news`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <ExternalLink size={15} />
            <span>Live /news</span>
          </a>
          {hasPermission('blogs:create') && (
            <button
              type="button"
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={openCreateStudio}
            >
              <Plus size={16} />
              <span>Write News Dispatch</span>
            </button>
          )}
        </div>
      </div>

      {/* /news Hub Page Visual Studio Shortcut */}
      {hasPermission('pages:read') && (
        <div className="blogs-hub-layout-card">
          <div className="blogs-hub-layout-copy">
            <div className="blogs-hub-layout-kicker">
              <Sparkles size={13} />
              <span>/news Landing Page Visual Studio</span>
            </div>
            <h2 className="blogs-hub-layout-title">
              Customize every section of the public /news page
            </h2>
            <div className="blogs-hub-layout-pills">
              <span className="blogs-hub-layout-pill">1. News Editorial Hero</span>
              <span className="blogs-hub-layout-pill">2. Featured News Story Card</span>
              <span className="blogs-hub-layout-pill">3. Filterable Dispatches Grid</span>
              <span className="blogs-hub-layout-pill">4. Trail Updates Newsletter CTA</span>
            </div>
          </div>
          <Link
            to="/pages?open=news"
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}
          >
            <LayoutTemplate size={15} />
            <span>Open /news Page Studio</span>
          </Link>
        </div>
      )}

      {error && <div className="alert-error">{error}</div>}

      {/* KPI Strip */}
      <div className="page-kpi-grid">
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Total News Dispatches</div>
            <div className="page-kpi-value">{kpis.total}</div>
          </div>
          <div className="page-kpi-sub">Published under /news/&lt;slug&gt;</div>
        </div>
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Published Live</div>
            <div className="page-kpi-value">{kpis.published}</div>
          </div>
          <div className="page-kpi-sub">Visible on website &amp; NewsArticle schema</div>
        </div>
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Drafts &amp; Scheduled</div>
            <div className="page-kpi-value">{kpis.draftsOrSched}</div>
          </div>
          <div className="page-kpi-sub">In progress at operations desk</div>
        </div>
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Featured Stories</div>
            <div className="page-kpi-value">{kpis.featured}</div>
          </div>
          <div className="page-kpi-sub">Highlighted at top of /news</div>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="cms-card">
        <div className="page-filter-toolbar">
          <div className="page-search-controls" style={{ width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div className="page-search-box" style={{ flex: 1, minWidth: 220 }}>
              <Search size={15} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news dispatches, categories, or slugs…"
              />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--nht-border)', fontSize: '0.84rem' }}
              >
                <option value="ALL">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="SCHEDULED">Scheduled</option>
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--nht-border)', fontSize: '0.84rem' }}
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={featuredOnly}
                  onChange={(e) => setFeaturedOnly(e.target.checked)}
                />
                Featured only
              </label>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="nht-page-loading">Loading news dispatches…</div>
        ) : filteredRows.length === 0 ? (
          <div className="nht-empty-state">
            {rows.length === 0
              ? 'No news dispatches in the database yet. Run npm run import:news or click "Write News Dispatch".'
              : 'No news dispatches match your current filters.'}
          </div>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Dispatch &amp; URL</th>
                <th>Category</th>
                <th>Published</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((post) => {
                const thumb = resolveNewsThumb(post);
                return (
                  <tr key={post.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={post.title}
                            style={{ width: 56, height: 40, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                          />
                        ) : (
                          <div className="page-row-icon" style={{ background: '#ecfdf5', color: '#047857' }}>
                            <Newspaper size={16} />
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span>{post.title}</span>
                            {post.isFeatured && (
                              <Star size={13} fill="#f59e0b" color="#f59e0b" aria-label="Featured" />
                            )}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
                            <code>/news/{post.slug}</code> · {post.readingTimeMin || 4} min read
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          borderRadius: 999,
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          background: '#ecfdf5',
                          color: '#047857',
                        }}
                      >
                        {post.category?.name || 'News'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.84rem', color: 'var(--nht-muted)' }}>
                      {post.contentJson?.updatedDate ||
                        (post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : 'Draft')}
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
                            disabled={openingId === post.id}
                            onClick={() => void openEditStudio(post.id)}
                          >
                            {openingId === post.id ? 'Opening…' : 'Edit'}
                          </button>
                        )}
                        {hasPermission('blogs:update') && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            title={post.isFeatured ? 'Unmark featured' : 'Mark as featured'}
                            onClick={() => void handleToggleFeatured(post)}
                          >
                            <Star size={13} fill={post.isFeatured ? '#f59e0b' : 'none'} />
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
                            Draft
                          </button>
                        )}
                        {canWriteRenderedHtml && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            title="Preview or write news/<slug>.html"
                            onClick={() =>
                              setRenderTarget({ entityType: 'blog', entityId: post.id, title: post.title })
                            }
                          >
                            <Code2 size={13} /> HTML
                          </button>
                        )}
                        <a
                          href={`${SITE_BASE_URL}/news/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm"
                          title={`Open live /news/${post.slug}`}
                        >
                          <ExternalLink size={13} />
                        </a>
                        {hasPermission('blogs:delete') && (
                          <button
                            type="button"
                            className="nht-icon-btn"
                            title="Delete dispatch"
                            aria-label={`Delete ${post.title}`}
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

      {renderTarget && (
        <RenderHtmlModal
          target={renderTarget}
          canWrite={canWriteRenderedHtml}
          onClose={() => setRenderTarget(null)}
        />
      )}

      {deleteDialog}
    </div>
  );
}
