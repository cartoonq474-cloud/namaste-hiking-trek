import { useCallback, useEffect, useState } from 'react';
import { CheckSquare, Copy, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { QuickEditDrawer, QuickEditTarget } from '../components/ui/QuickEditDrawer';
import { ReadinessModal } from '../components/ui/ReadinessModal';
import { useToast } from '../components/ui/ToastContext';
import {
  createEmptyTourStudioData,
  DestinationOption,
  ItineraryDayItem,
  MediaOption,
  RegionOption,
  TOUR_CATEGORIES,
  TrekFaqItem,
  TrekPackageStudio,
  TrekPackageStudioInitialData,
  TrekSectionsData,
} from '../components/TrekPackageStudio';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, humanizeEnum } from '../lib/errorFormat';
import { formatFrontendSyncNote, FrontendSyncPayload } from '../lib/frontendSync';

interface TourRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  durationDays: number;
  durationLabel?: string | null;
  priceAmount: string;
  currency: string;
  bestSeason?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  isFeatured: boolean;
  updatedAt?: string;
  region?: { id: string; name: string; slug: string } | null;
}

interface TourDetail extends TourRow {
  regionId: string | null;
  difficulty: string;
  maxAltitudeM: number | null;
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
  shortDescription: string;
  fullDescription: string;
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

function toTourStudioInitialData(d: TourDetail): TrekPackageStudioInitialData {
  const empty = createEmptyTourStudioData();
  const s = d.sectionsData || {};
  return {
    id: d.id,
    title: d.title,
    slug: d.slug,
    category: d.category || 'CULTURAL',
    durationLabel: d.durationLabel || s.sidebar?.durationLabel || `${d.durationDays} days`,
    regionId: d.regionId || '',
    durationDays: d.durationDays,
    priceAmount: String(d.priceAmount),
    currency: d.currency || 'USD',
    difficulty: d.difficulty || 'EASY',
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
      sidebar: {
        ...empty.sectionsData.sidebar,
        ...(s.sidebar || {}),
        durationLabel: s.sidebar?.durationLabel || d.durationLabel || `${d.durationDays} days`,
      },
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
      sitemapPriority:
        d.seo?.sitemapPriority !== undefined && d.seo?.sitemapPriority !== null ? Number(d.seo.sitemapPriority) : 0.8,
    },
  };
}

export function ToursPage() {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const isSuperAdmin = Boolean(user?.roles.includes('super_admin'));

  const [rows, setRows] = useState<TourRow[]>([]);
  const [regions, setRegions] = useState<RegionOption[]>([]);
  const [destinations, setDestinations] = useState<DestinationOption[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Studio view mode ('list' | 'create' | 'edit')
  const [studioMode, setStudioMode] = useState<'list' | 'create' | 'edit'>('list');
  const [studioInitial, setStudioInitial] = useState<TrekPackageStudioInitialData>(createEmptyTourStudioData());
  const [studioUpdatedAt, setStudioUpdatedAt] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);
  const [quickEditTarget, setQuickEditTarget] = useState<QuickEditTarget | null>(null);
  const [readinessTarget, setReadinessTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TourRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadTours = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: '1', limit: '100' });
      if (search.trim()) params.set('q', search.trim());
      if (categoryFilter) params.set('category', categoryFilter);
      if (statusFilter) params.set('status', statusFilter);
      const res = await apiRequest<TourRow[]>(`/api/v1/admin/tours?${params.toString()}`);
      setRows(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tours');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    void loadTours();
  }, [loadTours]);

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
    setStudioInitial(createEmptyTourStudioData());
    setStudioUpdatedAt(undefined);
    setStudioMode('create');
  }

  async function openEditStudio(id: string) {
    setError(null);
    try {
      const res = await apiRequest<TourDetail>(`/api/v1/admin/tours/${id}`);
      setStudioInitial(toTourStudioInitialData(res.data));
      setStudioUpdatedAt(res.data.updatedAt);
      setStudioMode('edit');
    } catch (err) {
      toast.error(formatApiError(err, 'Could not load tour details.').message);
    }
  }

  async function handleStudioSubmit(payload: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    try {
      if (studioMode === 'create') {
        const res = await apiRequest<{ frontendSync?: FrontendSyncPayload }>('/api/v1/admin/tours', {
          method: 'POST',
          body: payload,
        });
        const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
        const msg = `Created "${String(payload.title)}".${syncNote ? ` ${syncNote.text}` : ''}`;
        if (syncNote?.isWarning) toast.info(msg);
        else toast.success(msg);
      } else if (studioInitial.id) {
        const res = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(`/api/v1/admin/tours/${studioInitial.id}`, {
          method: 'PATCH',
          body: studioUpdatedAt ? { ...payload, expectedUpdatedAt: studioUpdatedAt } : payload,
        });
        const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
        const msg = `Saved all changes for "${String(payload.title)}".${syncNote ? ` ${syncNote.text}` : ''}`;
        if (syncNote?.isWarning) toast.info(msg);
        else toast.success(msg);
      }
      setStudioMode('list');
      await loadTours();
    } catch (err) {
      const msg = formatApiError(err, 'Could not save this tour.').message;
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatus(id: string, nextStatus: 'DRAFT' | 'PUBLISHED') {
    try {
      const res = await apiRequest<{ frontendSync?: FrontendSyncPayload }>(`/api/v1/admin/tours/${id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
      const base =
        nextStatus === 'PUBLISHED'
          ? syncNote?.written
            ? 'Tour published and live on your website.'
            : 'Tour marked Published in CMS.'
          : 'Tour moved to drafts.';
      const msg = syncNote ? `${base} ${syncNote.text}` : base;
      if (syncNote?.isWarning) toast.info(msg);
      else toast.success(msg);
      await loadTours();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update tour status.').message);
    }
  }

  async function handleDuplicate(tour: TourRow) {
    try {
      const res = await apiRequest<{ title: string }>(`/api/v1/admin/tours/${tour.id}/duplicate`, { method: 'POST' });
      toast.success(`Duplicated as draft "${res.data.title}".`);
      await loadTours();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not duplicate this tour.').message);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const removed = deleteTarget;
    setDeleting(true);
    try {
      await apiRequest(`/api/v1/admin/tours/${removed.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await loadTours();
      toast.success(`Archived "${removed.title}".`, {
        durationMs: 7000,
        actionLabel: 'Undo',
        onAction: () => {
          void apiRequest(`/api/v1/admin/restore/tours/${removed.id}`, { method: 'POST' })
            .then(() => {
              toast.success(`Restored "${removed.title}".`);
              return loadTours();
            })
            .catch(() => toast.error('Could not restore tour.'));
        },
      });
    } catch (err) {
      toast.error(formatApiError(err, 'Could not archive tour.').message);
    } finally {
      setDeleting(false);
    }
  }

  if (studioMode !== 'list') {
    return (
      <div>
        {error && <div className="alert-error">{error}</div>}
        <TrekPackageStudio
          key={studioInitial.id || 'new-tour'}
          entityKind="tour"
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
          canPublish={hasPermission('tours:publish')}
          onCancel={() => {
            setError(null);
            setStudioMode('list');
          }}
          onRenderHtml={
            isSuperAdmin && studioInitial.id
              ? () => setRenderTarget({ entityType: 'tour', entityId: studioInitial.id!, title: studioInitial.title })
              : undefined
          }
          onSubmit={handleStudioSubmit}
        />
        {renderTarget && (
          <RenderHtmlModal
            target={renderTarget}
            canWrite={hasPermission('tours:update') || hasPermission('tours:publish')}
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
          <h1 className="cms-page-title">Tours</h1>
          <p className="cms-page-subtitle">
            Manage cultural, wildlife, heritage, helicopter, jeep, and day tours.
          </p>
        </div>
        {hasPermission('tours:create') && (
          <button type="button" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={openCreateStudio}>
            <Plus size={16} />
            <span>New Tour</span>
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
            onClick={() => setStatusFilter(s)}
          >
            {s === '' ? 'All' : humanizeEnum(s)}
          </button>
        ))}
      </div>

      <div className="cms-card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tours by name or link…"
            style={{ padding: '9px 12px', border: '1px solid var(--nht-border)', borderRadius: 8, flex: '1 1 260px', maxWidth: 420 }}
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
          >
            <option value="">All Categories</option>
            {TOUR_CATEGORIES.map((c) => (
              <option key={c} value={c}>{humanizeEnum(c)}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="nht-page-loading">Loading tours…</div>
        ) : rows.length === 0 ? (
          <div className="nht-empty-state">
            <h3>No tours found</h3>
            <p style={{ margin: 0 }}>Try clearing the search or category filter.</p>
          </div>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Tour</th>
                <th>Category</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((tour) => (
                <tr key={tour.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{tour.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>/tour/{tour.slug}/</div>
                  </td>
                  <td><span className="cms-role-pill">{humanizeEnum(tour.category)}</span></td>
                  <td>{tour.durationLabel || `${tour.durationDays} days`}</td>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                    {tour.currency} {Number(tour.priceAmount).toLocaleString()}
                  </td>
                  <td>
                    <span className={`nht-status-pill nht-status-${tour.status.toLowerCase()}`}>
                      {humanizeEnum(tour.status)}
                    </span>
                  </td>
                  <td>
                    <div className="cms-actions-row">
                      {hasPermission('tours:update') && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                          onClick={() =>
                            setQuickEditTarget({
                              entityKind: 'tour',
                              id: tour.id,
                              title: tour.title,
                              priceAmount: String(tour.priceAmount),
                              currency: tour.currency,
                              durationDays: tour.durationDays,
                              bestSeason: tour.bestSeason,
                              status: tour.status,
                              isFeatured: tour.isFeatured,
                              updatedAt: tour.updatedAt,
                            })
                          }
                        >
                          <SlidersHorizontal size={13} /> Quick Edit
                        </button>
                      )}
                      {hasPermission('tours:update') && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void openEditStudio(tour.id)}>
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        className="nht-icon-btn"
                        title="Check publish readiness"
                        onClick={() => setReadinessTarget({ id: tour.id, title: tour.title })}
                      >
                        <CheckSquare size={15} />
                      </button>
                      {hasPermission('tours:create') && (
                        <button
                          type="button"
                          className="nht-icon-btn"
                          title="Duplicate tour as draft"
                          onClick={() => void handleDuplicate(tour)}
                        >
                          <Copy size={15} />
                        </button>
                      )}
                      {isSuperAdmin && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setRenderTarget({ entityType: 'tour', entityId: tour.id, title: tour.title })}
                        >
                          Export HTML
                        </button>
                      )}
                      {hasPermission('tours:delete') && (
                        <button
                          type="button"
                          className="nht-icon-btn"
                          title="Archive tour"
                          onClick={() => setDeleteTarget(tour)}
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
          canPublish={hasPermission('tours:publish')}
          onSaved={() => void loadTours()}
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
          entityKind="tour"
          entityId={readinessTarget.id}
          title={readinessTarget.title}
          canPublish={hasPermission('tours:publish')}
          onPublish={() => {
            const id = readinessTarget.id;
            setReadinessTarget(null);
            void handleStatus(id, 'PUBLISHED');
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
          title="Archive Tour?"
          description={`Hide "${deleteTarget.title}" from your website? You can undo right after archiving.`}
          confirmLabel="Archive Tour"
          danger
          busy={deleting}
          onConfirm={() => void handleConfirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {renderTarget && (
        <RenderHtmlModal
          target={renderTarget}
          canWrite={hasPermission('tours:update') || hasPermission('tours:publish')}
          onClose={() => setRenderTarget(null)}
        />
      )}
    </div>
  );
}
