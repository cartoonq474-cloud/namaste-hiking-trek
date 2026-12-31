import { useCallback, useEffect, useState } from 'react';
import { CheckSquare, Copy, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { QuickEditDrawer, QuickEditTarget } from '../components/ui/QuickEditDrawer';
import { ReadinessModal } from '../components/ui/ReadinessModal';
import { useToast } from '../components/ui/ToastContext';
import {
  createEmptyStudioData,
  DestinationOption,
  ItineraryDayItem,
  MediaOption,
  RegionOption,
  TrekFaqItem,
  TrekPackageStudio,
  TrekPackageStudioInitialData,
  TrekSectionsData,
} from '../components/TrekPackageStudio';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, humanizeEnum } from '../lib/errorFormat';
import { formatFrontendSyncNote, FrontendSyncPayload } from '../lib/frontendSync';

interface TrekPackageRow {
  id: string;
  title: string;
  slug: string;
  durationDays: number;
  priceAmount: string;
  currency: string;
  difficulty: string;
  maxAltitudeM: number | null;
  bestSeason?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  isFeatured: boolean;
  updatedAt?: string;
  region?: { id: string; name: string; slug: string } | null;
}

interface TrekDetail extends TrekPackageRow {
  regionId: string | null;
  shortDescription: string;
  fullDescription: string;
  bestSeason: string | null;
  groupSize: string | null;
  accommodation: string | null;
  transportation: string | null;
  meals: string | null;
  startPoint: string | null;
  endPoint: string | null;
  altitudeKey: string | null;
  weatherKey: string | null;
  displayOrder: number;
  publishedAt?: string | null;
  scheduledAt?: string | null;
  sectionsData?: TrekSectionsData | null;
  highlights?: Array<{ content: string }>;
  inclusions?: Array<{ content: string }>;
  exclusions?: Array<{ content: string }>;
  itineraries?: ItineraryDayItem[];
  faqs?: TrekFaqItem[];
  packageDestinations?: Array<{ destinationId: string }>;
  seo?: {
    metaTitle?: string | null;
    metaDescription?: string | null;
    canonicalUrl?: string | null;
    robotsDirective?: string | null;
    ogTitle?: string | null;
    ogDescription?: string | null;
    ogImageId?: string | null;
    ogImage?: { id: string; secureUrl: string; altText?: string | null; title?: string | null } | null;
    ogType?: string | null;
    structuredDataJson?: Record<string, unknown> | null;
    includeInSitemap?: boolean;
    sitemapPriority?: string | number | null;
  } | null;
}

function toStudioInitialData(d: TrekDetail): TrekPackageStudioInitialData {
  const empty = createEmptyStudioData();
  const s = d.sectionsData || {};
  return {
    id: d.id,
    title: d.title,
    slug: d.slug,
    regionId: d.regionId || '',
    durationDays: d.durationDays,
    priceAmount: String(d.priceAmount),
    currency: d.currency || 'USD',
    difficulty: d.difficulty || 'MODERATE',
    maxAltitudeM: d.maxAltitudeM,
    bestSeason: d.bestSeason || '',
    groupSize: d.groupSize || '',
    accommodation: d.accommodation || '',
    transportation: d.transportation || '',
    meals: d.meals || '',
    startPoint: d.startPoint || '',
    endPoint: d.endPoint || '',
    altitudeKey: d.altitudeKey || '',
    weatherKey: d.weatherKey || '',
    isFeatured: Boolean(d.isFeatured),
    displayOrder: d.displayOrder ?? 0,
    status: d.status,
    publishedAt: d.publishedAt ?? null,
    scheduledAt: d.scheduledAt ?? null,
    shortDescription: d.shortDescription || '',
    fullDescription: d.fullDescription || '',
    highlights: (d.highlights || []).map((h) => h.content),
    inclusions: (d.inclusions || []).map((i) => i.content),
    exclusions: (d.exclusions || []).map((x) => x.content),
    itineraries: (d.itineraries || []).map((day) => {
      const extra = s.itinerary?.dayExtras?.[String(day.dayNumber)];
      return {
        dayNumber: day.dayNumber,
        title: day.title,
        description: day.description,
        maxAltitudeM: day.maxAltitudeM ?? null,
        walkingHours: day.walkingHours ?? null,
        accommodation: day.accommodation ?? null,
        meals: day.meals ?? null,
        overnight: extra?.overnight || '',
        elevationChange: extra?.elevationChange || '',
        routeHighlight: extra?.routeHighlight || '',
        photos: Array.isArray(extra?.photos) ? extra.photos : [],
      };
    }),
    destinationIds: (d.packageDestinations || []).map((pd) => pd.destinationId),
    faqs: (d.faqs || []).map((f) => ({
      id: f.id,
      question: f.question || '',
      answer: f.answer || '',
      category: f.category || 'general',
      isFeatured: Boolean(f.isFeatured),
      status: f.status || 'PUBLISHED',
    })),
    sectionsData: {
      hero: { ...empty.sectionsData.hero, ...(s.hero || {}) },
      tripFactsExtra: {
        ...empty.sectionsData.tripFactsExtra,
        ...(s.tripFactsExtra || {}),
        trekRegion: s.tripFactsExtra?.trekRegion || d.region?.name || '',
      },
      sidebar: { ...empty.sectionsData.sidebar, ...(s.sidebar || {}) },
      overview: { ...empty.sectionsData.overview, ...(s.overview || {}) },
      itinerary: { ...empty.sectionsData.itinerary, ...(s.itinerary || {}) },
      bookingDates: { ...empty.sectionsData.bookingDates, ...(s.bookingDates || {}) },
      packingList: { ...empty.sectionsData.packingList, ...(s.packingList || {}) },
      practicalDetails: { ...empty.sectionsData.practicalDetails, ...(s.practicalDetails || {}) },
      mapAndVisuals: { ...empty.sectionsData.mapAndVisuals, ...(s.mapAndVisuals || {}) },
      reviews: { ...empty.sectionsData.reviews, ...(s.reviews || {}) },
      includesExcludes: { ...empty.sectionsData.includesExcludes, ...(s.includesExcludes || {}) },
      faqs: { ...empty.sectionsData.faqs, ...(s.faqs || {}) },
    },
    seo: {
      metaTitle: d.seo?.metaTitle || '',
      metaDescription: d.seo?.metaDescription || '',
      canonicalUrl: d.seo?.canonicalUrl || '',
      robotsDirective: d.seo?.robotsDirective || 'index,follow',
      ogTitle: d.seo?.ogTitle || '',
      ogDescription: d.seo?.ogDescription || '',
      ogImageId: d.seo?.ogImageId || null,
      ogImageUrl: d.seo?.ogImage?.secureUrl || '',
      ogType: d.seo?.ogType || 'article',
      structuredDataJson: d.seo?.structuredDataJson ?? null,
      includeInSitemap: d.seo?.includeInSitemap ?? true,
      sitemapPriority: d.seo?.sitemapPriority !== undefined && d.seo?.sitemapPriority !== null ? Number(d.seo.sitemapPriority) : 0.8,
    },
  };
}

export function PackagesPage() {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const isSuperAdmin = Boolean(user?.roles.includes('super_admin'));

  const [rows, setRows] = useState<TrekPackageRow[]>([]);
  const [regions, setRegions] = useState<RegionOption[]>([]);
  const [destinations, setDestinations] = useState<DestinationOption[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('');

  // Studio view mode ('list' | 'create' | 'edit')
  const [studioMode, setStudioMode] = useState<'list' | 'create' | 'edit'>('list');
  const [studioInitial, setStudioInitial] = useState<TrekPackageStudioInitialData>(createEmptyStudioData());
  const [studioUpdatedAt, setStudioUpdatedAt] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);
  const [quickEditTarget, setQuickEditTarget] = useState<QuickEditTarget | null>(null);
  const [readinessTarget, setReadinessTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TrekPackageRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkBusy, setBulkBusy] = useState(false);

  const loadPackages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: '1', limit: '100' });
      if (search.trim()) params.set('q', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      const res = await apiRequest<TrekPackageRow[]>(`/api/v1/admin/packages?${params.toString()}`);
      setRows(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trekking packages');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

  useEffect(() => {
    apiRequest<RegionOption[]>('/api/v1/admin/regions')
      .then((res) => setRegions(res.data))
      .catch(() => {});
    apiRequest<DestinationOption[]>('/api/v1/admin/destinations?page=1&limit=100')
      .then((res) => setDestinations(res.data))
      .catch(() => {});
    apiRequest<MediaOption[]>('/api/v1/admin/media?page=1&limit=100&resourceType=image')
      .then((res) => setMediaItems(res.data))
      .catch(() => {});
  }, []);

  function openCreateStudio() {
    setError(null);
    setStudioInitial(createEmptyStudioData());
    setStudioUpdatedAt(undefined);
    setStudioMode('create');
  }

  async function openEditStudio(id: string) {
    setError(null);
    try {
      const res = await apiRequest<TrekDetail>(`/api/v1/admin/packages/${id}`);
      setStudioInitial(toStudioInitialData(res.data));
      setStudioUpdatedAt(res.data.updatedAt);
      setStudioMode('edit');
    } catch (err) {
      toast.error(formatApiError(err, 'Could not load trek details.').message);
    }
  }

  async function handleStudioSubmit(payload: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    try {
      let syncNote: ReturnType<typeof formatFrontendSyncNote> = null;
      if (studioMode === 'create') {
        const res = await apiRequest<{ frontendSync?: FrontendSyncPayload }>('/api/v1/admin/packages', {
          method: 'POST',
          body: payload,
        });
        syncNote = formatFrontendSyncNote(res.data?.frontendSync);
        const msg = `Created "${String(payload.title)}".${syncNote ? ` ${syncNote.text}` : ''}`;
        if (syncNote?.isWarning) toast.info(msg);
        else toast.success(msg);
      } else if (studioInitial.id) {
        const res = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(`/api/v1/admin/packages/${studioInitial.id}`, {
          method: 'PATCH',
          body: studioUpdatedAt ? { ...payload, expectedUpdatedAt: studioUpdatedAt } : payload,
        });
        syncNote = formatFrontendSyncNote(res.data?.frontendSync);
        const msg = `Saved all changes for "${String(payload.title)}".${syncNote ? ` ${syncNote.text}` : ''}`;
        if (syncNote?.isWarning) toast.info(msg);
        else toast.success(msg);
      }
      setStudioMode('list');
      await loadPackages();
    } catch (err) {
      const msg = formatApiError(err, 'Could not save this trek.').message;
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, nextStatus: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED') {
    try {
      const res = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(`/api/v1/admin/packages/${id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
      const base =
        nextStatus === 'PUBLISHED'
          ? syncNote?.written
            ? 'Trek published and live on your website.'
            : 'Trek marked Published in CMS.'
          : `Moved to ${humanizeEnum(nextStatus)}.`;
      const msg = syncNote ? `${base} ${syncNote.text}` : base;
      if (syncNote?.isWarning) toast.info(msg);
      else toast.success(msg);
      await loadPackages();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update status.').message);
    }
  }

  async function handleDuplicate(pkg: TrekPackageRow) {
    try {
      const res = await apiRequest<{ title: string }>(`/api/v1/admin/packages/${pkg.id}/duplicate`, { method: 'POST' });
      toast.success(`Duplicated as draft "${res.data.title}".`);
      await loadPackages();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not duplicate this trek.').message);
    }
  }

  async function handleBulkStatus(status: 'PUBLISHED' | 'DRAFT') {
    if (selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await apiRequest<{ updatedCount: number }>('/api/v1/admin/packages/bulk-status', {
        method: 'POST',
        body: { ids: selectedIds, status },
      });
      toast.success(`Updated ${res.data.updatedCount} trek(s) to ${humanizeEnum(status)}.`);
      setSelectedIds([]);
      await loadPackages();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update selected treks.').message);
    } finally {
      setBulkBusy(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    setDeleting(true);
    try {
      await apiRequest(`/api/v1/admin/packages/${removed.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await loadPackages();
      toast.success(`Archived "${removed.title}".`, {
        durationMs: 7000,
        actionLabel: 'Undo',
        onAction: () => {
          void apiRequest(`/api/v1/admin/restore/packages/${removed.id}`, { method: 'POST' })
            .then(() => {
              toast.success(`Restored "${removed.title}".`);
              return loadPackages();
            })
            .catch(() => toast.error('Could not restore trek.'));
        },
      });
    } catch (err) {
      toast.error(formatApiError(err, 'Could not archive trek.').message);
    } finally {
      setDeleting(false);
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleSelectAll() {
    if (selectedIds.length === rows.length) setSelectedIds([]);
    else setSelectedIds(rows.map((r) => r.id));
  }

  if (studioMode !== 'list') {
    return (
      <div>
        {error && <div className="alert-error">{error}</div>}
        <TrekPackageStudio
          key={studioInitial.id || 'new'}
          mode={studioMode}
          initial={studioInitial}
          regions={regions}
          destinations={destinations}
          mediaItems={mediaItems}
          onMediaUploaded={(asset) =>
            setMediaItems((prev) => [asset, ...prev.filter((m) => m.id !== asset.id)])
          }
          availablePackages={rows}
          saving={saving}
          canPublish={hasPermission('packages:publish')}
          onCancel={() => {
            setError(null);
            setStudioMode('list');
          }}
          onRenderHtml={
            isSuperAdmin && studioInitial.id
              ? () => setRenderTarget({ entityType: 'trek', entityId: studioInitial.id!, title: studioInitial.title })
              : undefined
          }
          onSubmit={handleStudioSubmit}
        />
        {renderTarget && (
          <RenderHtmlModal
            target={renderTarget}
            canWrite={hasPermission('packages:update') || hasPermission('packages:publish')}
            onClose={() => setRenderTarget(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Treks</h1>
          <p className="cms-page-subtitle">
            Use <strong>Quick Edit</strong> to change prices or status in seconds, or open the full step-by-step editor for itineraries and photos.
          </p>
        </div>
        {hasPermission('packages:create') && (
          <button type="button" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={openCreateStudio}>
            <Plus size={16} />
            <span>New Trek</span>
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="nht-pill-bar">
        {(['', 'PUBLISHED', 'DRAFT', 'ARCHIVED'] as const).map((s) => (
          <button
            key={s || 'all'}
            type="button"
            className={`nht-pill-btn${statusFilter === s ? ' active' : ''}`}
            onClick={() => {
              setStatusFilter(s);
              setSelectedIds([]);
            }}
          >
            {s === '' ? 'All' : humanizeEnum(s)}
          </button>
        ))}
      </div>

      {selectedIds.length > 0 && (
        <div className="nht-bulk-bar">
          <span><strong>{selectedIds.length}</strong> trek(s) selected</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {hasPermission('packages:publish') && (
              <button type="button" className="btn btn-primary btn-sm" disabled={bulkBusy} onClick={() => void handleBulkStatus('PUBLISHED')}>
                Publish Selected
              </button>
            )}
            {hasPermission('packages:update') && (
              <button type="button" className="btn btn-secondary btn-sm" disabled={bulkBusy} onClick={() => void handleBulkStatus('DRAFT')}>
                Move to Draft
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedIds([])}>
              Clear
            </button>
          </div>
        </div>
      )}

      <div className="cms-card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search treks by name or link…"
            style={{ padding: '9px 12px', border: '1px solid var(--nht-border)', borderRadius: 8, flex: '1 1 260px', maxWidth: 420 }}
          />
        </div>

        {loading ? (
          <div className="nht-page-loading">Loading treks…</div>
        ) : rows.length === 0 ? (
          <div className="nht-empty-state">
            <h3>No treks found</h3>
            <p style={{ margin: 0 }}>Try clearing the search or status filter.</p>
          </div>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th style={{ width: 34 }}>
                  <input
                    type="checkbox"
                    checked={rows.length > 0 && selectedIds.length === rows.length}
                    onChange={toggleSelectAll}
                    aria-label="Select all treks"
                    style={{ width: 'auto' }}
                  />
                </th>
                <th>Trek</th>
                <th>Region</th>
                <th>Days</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((pkg) => (
                <tr key={pkg.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(pkg.id)}
                      onChange={() => toggleSelect(pkg.id)}
                      aria-label={`Select ${pkg.title}`}
                      style={{ width: 'auto' }}
                    />
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{pkg.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>/treks/{pkg.slug}/</div>
                  </td>
                  <td>{pkg.region?.name || '—'}</td>
                  <td>{pkg.durationDays}d</td>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                    {pkg.currency} {Number(pkg.priceAmount).toLocaleString()}
                  </td>
                  <td>
                    <span className={`nht-status-pill nht-status-${pkg.status.toLowerCase()}`}>
                      {humanizeEnum(pkg.status)}
                    </span>
                  </td>
                  <td>
                    <div className="cms-actions-row">
                      {hasPermission('packages:update') && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                          onClick={() =>
                            setQuickEditTarget({
                              entityKind: 'trek',
                              id: pkg.id,
                              title: pkg.title,
                              priceAmount: String(pkg.priceAmount),
                              currency: pkg.currency,
                              durationDays: pkg.durationDays,
                              bestSeason: pkg.bestSeason,
                              status: pkg.status,
                              isFeatured: pkg.isFeatured,
                              updatedAt: pkg.updatedAt,
                            })
                          }
                        >
                          <SlidersHorizontal size={13} /> Quick Edit
                        </button>
                      )}
                      {hasPermission('packages:update') && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void openEditStudio(pkg.id)}>
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Check publish readiness"
                        onClick={() => setReadinessTarget({ id: pkg.id, title: pkg.title })}
                      >
                        <CheckSquare size={15} />
                      </button>
                      {hasPermission('packages:create') && (
                        <button
                          type="button"
                          className="nht-icon-btn"
                          title="Duplicate trek as draft"
                          onClick={() => void handleDuplicate(pkg)}
                        >
                          <Copy size={15} />
                        </button>
                      )}
                      {isSuperAdmin && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setRenderTarget({ entityType: 'trek', entityId: pkg.id, title: pkg.title })}
                        >
                          Export HTML
                        </button>
                      )}
                      {hasPermission('packages:delete') && (
                        <button
                          type="button"
                          className="nht-icon-btn"
                          title="Archive trek"
                          onClick={() => setDeleteTarget(pkg)}
                        >
                          <Trash2 size={15} />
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

      {quickEditTarget && (
        <QuickEditDrawer
          target={quickEditTarget}
          canPublish={hasPermission('packages:publish')}
          onSaved={() => void loadPackages()}
          onOpenFullEditor={() => {
            const id = quickEditTarget.id;
            setQuickEditTarget(null);
            void openEditStudio(id);
          }}
          onClose={() => setQuickEditTarget(null)}
        />
      )}

      {readinessTarget && (
        <ReadinessModal
          entityKind="trek"
          entityId={readinessTarget.id}
          title={readinessTarget.title}
          canPublish={hasPermission('packages:publish')}
          onPublish={() => {
            const id = readinessTarget.id;
            setReadinessTarget(null);
            void handleStatusChange(id, 'PUBLISHED');
          }}
          onOpenEditor={() => {
            const id = readinessTarget.id;
            setReadinessTarget(null);
            void openEditStudio(id);
          }}
          onClose={() => setReadinessTarget(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Archive Trek?"
          description={`Hide "${deleteTarget.title}" from your website? You can undo right after archiving.`}
          confirmLabel="Archive Trek"
          danger
          busy={deleting}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {renderTarget && (
        <RenderHtmlModal
          target={renderTarget}
          canWrite={hasPermission('packages:update') || hasPermission('packages:publish')}
          onClose={() => setRenderTarget(null)}
        />
      )}
    </div>
  );
}
