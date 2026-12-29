import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  FileText,
  Layers,
  Search,
  Trash2,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
import { PageStudioDetail, WebsitePageStudio } from '../components/WebsitePageStudio';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PageSectionItem } from '../components/ui/PageSectionBuilder';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, humanizeEnum } from '../lib/errorFormat';
import { formatFrontendSyncNote, FrontendSyncPayload } from '../lib/frontendSync';
import {
  getCleanPagePath,
  getLivePageUrl,
  getPageCategory,
  getTemplateMeta,
  PAGE_CATEGORY_TABS,
  PageCategoryKey,
} from '../lib/pagePresets';

interface PageRow {
  id: string;
  title: string;
  slug: string;
  templateKey: string;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  updatedAt?: string;
  publishedAt?: string | null;
  _count?: { sections: number };
  visibleSectionCount?: number;
  blockTypes?: string[];
  seoSummary?: {
    hasMetaTitle: boolean;
    hasMetaDescription: boolean;
    metaTitle: string | null;
  };
  staticFilePath?: string;
  hasStaticFile?: boolean;
}

export function PagesPage() {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const isSuperAdmin = Boolean(user?.roles.includes('super_admin'));
  const canUpdate = isSuperAdmin || hasPermission('pages:update');
  const canPublish = isSuperAdmin || hasPermission('pages:publish');

  const [rows, setRows] = useState<PageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Filters & search
  const [category, setCategory] = useState<PageCategoryKey>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'PUBLISHED' | 'DRAFT'>('all');
  const [query, setQuery] = useState(searchParams.get('q') || '');

  // Full-screen Website Page Studio
  const [studioPage, setStudioPage] = useState<PageStudioDetail | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PageRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<PageRow[]>('/api/v1/admin/pages');
      setRows(res.data);
    } catch (err) {
      setError(formatApiError(err, 'Could not load website pages.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPages();
  }, [loadPages]);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null && qParam !== query) {
      setQuery(qParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Support deep-linking directly into a WebsitePageStudio via /pages?open=<slug>
  useEffect(() => {
    const openSlug = searchParams.get('open')?.trim().toLowerCase();
    if (!openSlug || loading || rows.length === 0 || studioPage || openingId) return;
    const match = rows.find((r) => r.slug.toLowerCase() === openSlug);
    if (!match) return;
    const next = new URLSearchParams(searchParams);
    next.delete('open');
    setSearchParams(next, { replace: true });
    void openStudio(match.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, loading, searchParams, studioPage, openingId]);

  const categoryCounts = useMemo(() => {
    const counts: Record<PageCategoryKey, number> = {
      all: rows.length,
      core: 0,
      company: 0,
      guide_profiles: 0,
      travel_guide: 0,
      conversion: 0,
      legal: 0,
    };
    for (const r of rows) {
      const cat = getPageCategory(r.templateKey, r.slug);
      counts[cat] += 1;
    }
    return counts;
  }, [rows]);

  const summaryStats = useMemo(() => {
    const published = rows.filter((r) => r.status === 'PUBLISHED').length;
    const drafts = rows.filter((r) => r.status === 'DRAFT').length;
    const totalSections = rows.reduce((sum, r) => sum + (r._count?.sections ?? 0), 0);
    const seoReady = rows.filter((r) => r.seoSummary?.hasMetaTitle && r.seoSummary?.hasMetaDescription).length;
    return { published, drafts, totalSections, seoReady };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (category !== 'all' && getPageCategory(r.templateKey, r.slug) !== category) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.slug.toLowerCase().includes(q) ||
        getTemplateMeta(r.templateKey).label.toLowerCase().includes(q)
      );
    });
  }, [rows, category, statusFilter, query]);

  async function openStudio(id: string) {
    setOpeningId(id);
    try {
      const res = await apiRequest<PageStudioDetail>(`/api/v1/admin/pages/${id}`);
      setStudioPage(res.data);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not open this page.').message);
    } finally {
      setOpeningId(null);
    }
  }

  async function handleSaveStudio(payload: {
    meta: {
      title: string;
      slug: string;
      templateKey: string;
      status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
      seo: Record<string, unknown>;
    };
    sections: PageSectionItem[];
  }) {
    if (!studioPage) return;
    setSaving(true);
    try {
      await apiRequest(`/api/v1/admin/pages/${studioPage.id}/sections?skipSync=true`, {
        method: 'PUT',
        body: { sections: payload.sections },
      });
      const metaRes = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(`/api/v1/admin/pages/${studioPage.id}`, {
        method: 'PATCH',
        body: payload.meta,
      });
      const syncNote = formatFrontendSyncNote(metaRes.data?.frontendSync);
      const base = `Saved "${payload.meta.title}" (${payload.sections.length} sections + SEO).`;
      if (syncNote?.isWarning) toast.info(`${base} ${syncNote.text}`);
      else toast.success(syncNote ? `${base} ${syncNote.text}` : base);

      await loadPages();
      const refreshed = await apiRequest<PageStudioDetail>(`/api/v1/admin/pages/${studioPage.id}`);
      setStudioPage(refreshed.data);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save page changes.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatus(id: string, status: 'DRAFT' | 'PUBLISHED') {
    try {
      const res = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(`/api/v1/admin/pages/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
      const base =
        status === 'PUBLISHED'
          ? syncNote?.written
            ? 'Page published and live.'
            : 'Page marked Published in CMS.'
          : 'Page moved to drafts.';
      const msg = syncNote ? `${base} ${syncNote.text}` : base;
      if (syncNote?.isWarning) toast.info(msg);
      else toast.success(msg);
      await loadPages();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update page status.').message);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    setDeleting(true);
    try {
      await apiRequest(`/api/v1/admin/pages/${removed.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      if (studioPage?.id === removed.id) setStudioPage(null);
      await loadPages();
      toast.success(`Archived page "${removed.title}".`, {
        durationMs: 7000,
        actionLabel: 'Undo',
        onAction: () => {
          void apiRequest(`/api/v1/admin/restore/pages/${removed.id}`, { method: 'POST' })
            .then(() => {
              toast.success(`Restored page "${removed.title}".`);
              return loadPages();
            })
            .catch(() => toast.error('Could not restore page.'));
        },
      });
    } catch (err) {
      toast.error(formatApiError(err, 'Could not archive page.').message);
    } finally {
      setDeleting(false);
    }
  }

  const deleteDialog = deleteTarget ? (
    <ConfirmDialog
      title="Archive Website Page?"
      description={`Remove "${deleteTarget.title}" (${getCleanPagePath(deleteTarget.slug)}) from Website Pages? Existing handcrafted static HTML files are preserved. You can undo right after deleting.`}
      confirmLabel="Archive Page"
      danger
      busy={deleting}
      onConfirm={() => void handleConfirmDelete()}
      onCancel={() => setDeleteTarget(null)}
    />
  ) : null;

  if (studioPage) {
    return (
      <>
        <WebsitePageStudio
          key={studioPage.id}
          page={studioPage}
          saving={saving}
          isSuperAdmin={isSuperAdmin}
          canPublish={canPublish}
          onCancel={() => setStudioPage(null)}
          onSave={handleSaveStudio}
          onRenderHtml={
            canUpdate || canPublish
              ? () => setRenderTarget({ entityType: 'page', entityId: studioPage.id, title: studioPage.title })
              : undefined
          }
          onDelete={
            canPublish
              ? () =>
                  setDeleteTarget({
                    id: studioPage.id,
                    title: studioPage.title,
                    slug: studioPage.slug,
                    templateKey: studioPage.templateKey,
                    status: studioPage.status,
                  })
              : undefined
          }
        />
        {renderTarget && (
          <RenderHtmlModal
            target={renderTarget}
            canWrite={canUpdate || canPublish}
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
          <h1 className="cms-page-title">Website Pages</h1>
          <p className="cms-page-subtitle">
            Manage all frontend landing, company, travel guide, contact, and policy pages with structured sections and Search/SEO controls.
          </p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Summary KPI Strip */}
      <div className="page-kpi-grid">
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Total Website Pages</div>
            <div className="page-kpi-value">{rows.length}</div>
          </div>
          <div className="page-kpi-sub">{summaryStats.published} published · {summaryStats.drafts} draft</div>
        </div>
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Structured Sections</div>
            <div className="page-kpi-value">{summaryStats.totalSections}</div>
          </div>
          <div className="page-kpi-sub">15 frontend block types supported</div>
        </div>
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">SEO Configured</div>
            <div className="page-kpi-value">{summaryStats.seoReady}/{rows.length || 0}</div>
          </div>
          <div className="page-kpi-sub">Meta title + description ready</div>
        </div>
        <div className="page-kpi-card">
          <div className="page-kpi-top">
            <div className="page-kpi-label">Frontend Static Files</div>
            <div className="page-kpi-value">{rows.filter((r) => r.hasStaticFile).length}</div>
          </div>
          <div className="page-kpi-sub">Matched to live HTML pages</div>
        </div>
      </div>

      {/* Category Filter Tabs + Search Bar */}
      <div className="cms-card">
        <div className="page-filter-toolbar">
          <div className="page-category-pills" role="tablist" aria-label="Filter pages by website section">
            {PAGE_CATEGORY_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={category === t.key}
                className={`page-category-pill${category === t.key ? ' active' : ''}`}
                onClick={() => setCategory(t.key)}
              >
                <span>{t.label}</span>
                <span className="page-category-count">{categoryCounts[t.key]}</span>
              </button>
            ))}
          </div>

          <div className="page-search-controls">
            <div className="page-search-box">
              <Search size={15} />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (searchParams.get('q')) setSearchParams({}, { replace: true });
                }}
                placeholder="Search pages or /slug…"
              />
            </div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'PUBLISHED' | 'DRAFT')}
              style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--nht-border)', fontSize: '0.84rem' }}
            >
              <option value="all">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Drafts</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="nht-page-loading">Loading website pages…</div>
        ) : filteredRows.length === 0 ? (
          <div className="nht-empty-state">
            {rows.length === 0
              ? 'No website pages in the database yet. Run npm run import:pages.'
              : 'No pages match your current filter or search.'}
          </div>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Page &amp; URL</th>
                <th>Category</th>
                <th>Structure &amp; SEO</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((p) => {
                const tpl = getTemplateMeta(p.templateKey);
                const secCount = p._count?.sections ?? 0;
                const seoReady = Boolean(p.seoSummary?.hasMetaTitle && p.seoSummary?.hasMetaDescription);
                const cleanPath = getCleanPagePath(p.slug);
                return (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="page-row-icon" style={{ background: tpl.badgeBg, color: tpl.badgeColor }}>
                          <FileText size={16} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{p.title}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)', display: 'flex', gap: 8, alignItems: 'center' }}>
                            <code>{cleanPath}</code>
                            {p.hasStaticFile && p.staticFilePath && (
                              <span title={`Matched to static frontend file ${p.staticFilePath}`} style={{ color: '#059669', fontWeight: 600 }}>
                                • {p.staticFilePath}
                              </span>
                            )}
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
                          background: tpl.badgeBg,
                          color: tpl.badgeColor,
                        }}
                      >
                        {tpl.label}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className={`region-studio-completion-pill${secCount >= 3 ? ' region-studio-completion-pill--ready' : ''}`}>
                          <Layers size={12} /> {secCount} {secCount === 1 ? 'section' : 'sections'}
                        </span>
                        <span
                          className={`region-studio-completion-pill${seoReady ? ' region-studio-completion-pill--ready' : ''}`}
                          title={seoReady ? 'Meta title & description configured' : 'Missing SEO meta title or description'}
                        >
                          <CheckCircle2 size={12} /> {seoReady ? 'SEO Ready' : 'SEO Missing'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`nht-status-pill nht-status-${p.status.toLowerCase()}`}>
                        {humanizeEnum(p.status)}
                      </span>
                    </td>
                    <td>
                      <div className="cms-actions-row">
                        {canUpdate && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={openingId === p.id}
                            onClick={() => void openStudio(p.id)}
                          >
                            {openingId === p.id ? 'Opening…' : 'Edit Page'}
                          </button>
                        )}
                        {canPublish && p.status !== 'PUBLISHED' && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleStatus(p.id, 'PUBLISHED')}>
                            Publish
                          </button>
                        )}
                        {canPublish && p.status === 'PUBLISHED' && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleStatus(p.id, 'DRAFT')}>
                            Draft
                          </button>
                        )}
                        {(canUpdate || canPublish) && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            title="Preview or export rendered HTML"
                            onClick={() => setRenderTarget({ entityType: 'page', entityId: p.id, title: p.title })}
                          >
                            <Code2 size={13} /> HTML
                          </button>
                        )}
                        <a
                          href={getLivePageUrl(p.slug)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm"
                          title={`Open live ${cleanPath}`}
                        >
                          <ExternalLink size={13} />
                        </a>
                        {canPublish && (
                          <button
                            type="button"
                            className="nht-icon-btn"
                            title="Archive page"
                            aria-label={`Archive ${p.title}`}
                            onClick={() => setDeleteTarget(p)}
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
          canWrite={canUpdate || canPublish}
          onClose={() => setRenderTarget(null)}
        />
      )}

      {deleteDialog}
    </div>
  );
}
