import { useCallback, useEffect, useState } from 'react';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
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
import { ApiError, apiRequest } from '../lib/api';

interface TourRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  durationDays: number;
  durationLabel?: string | null;
  priceAmount: string;
  currency: string;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  isFeatured: boolean;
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
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState<TourRow[]>([]);
  const [regions, setRegions] = useState<RegionOption[]>([]);
  const [destinations, setDestinations] = useState<DestinationOption[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Studio view mode ('list' | 'create' | 'edit')
  const [studioMode, setStudioMode] = useState<'list' | 'create' | 'edit'>('list');
  const [studioInitial, setStudioInitial] = useState<TrekPackageStudioInitialData>(createEmptyTourStudioData());
  const [saving, setSaving] = useState(false);
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);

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
    apiRequest<RegionOption[]>('/api/v1/admin/regions')
      .then((res) => setRegions(res.data))
      .catch(() => {});
    apiRequest<DestinationOption[]>('/api/v1/admin/destinations?page=1&limit=100')
      .then((res) => setDestinations(res.data))
      .catch(() => {});
    apiRequest<MediaOption[]>('/api/v1/admin/media?page=1&limit=100')
      .then((res) => setMediaItems(res.data))
      .catch(() => {});
  }, [loadTours]);

  function openCreateStudio() {
    setError(null);
    setNotice(null);
    setStudioInitial(createEmptyTourStudioData());
    setStudioMode('create');
  }

  async function openEditStudio(id: string) {
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<TourDetail>(`/api/v1/admin/tours/${id}`);
      setStudioInitial(toTourStudioInitialData(res.data));
      setStudioMode('edit');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load tour details');
    }
  }

  async function handleStudioSubmit(payload: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (studioMode === 'create') {
        await apiRequest('/api/v1/admin/tours', {
          method: 'POST',
          body: payload,
        });
        setNotice(`Created tour package "${String(payload.title)}".`);
      } else if (studioInitial.id) {
        await apiRequest(`/api/v1/admin/tours/${studioInitial.id}`, {
          method: 'PATCH',
          body: payload,
        });
        setNotice(`Saved all sections for "${String(payload.title)}".`);
      }
      setStudioMode('list');
      await loadTours();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save tour package');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatus(id: string, nextStatus: 'DRAFT' | 'PUBLISHED') {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/tours/${id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      await loadTours();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update tour status');
    }
  }

  async function handleDelete(id: string, tourTitle: string) {
    if (!window.confirm(`Archive and remove "${tourTitle}"?`)) return;
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/tours/${id}`, { method: 'DELETE' });
      await loadTours();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete tour');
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
          availablePackages={rows}
          saving={saving}
          canPublish={hasPermission('tours:publish')}
          onCancel={() => {
            setError(null);
            setStudioMode('list');
          }}
          onRenderHtml={
            studioInitial.id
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
          <h1 className="cms-page-title">Tour Packages</h1>
          <p className="cms-page-subtitle">
            Section-by-section Tour Studio for Cultural, Heritage, Wildlife, Nature, Helicopter, Jeep, Day &amp; Custom Tours.
          </p>
        </div>
        {hasPermission('tours:create') && (
          <button type="button" className="btn btn-primary" onClick={openCreateStudio}>
            + New Tour Package
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

      <div className="cms-card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or slug…"
            style={{ padding: '8px 12px', border: '1px solid var(--nht-border)', borderRadius: 8, minWidth: 260 }}
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
          >
            <option value="">All Categories</option>
            {TOUR_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.replace('_', ' ')}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
          >
            <option value="">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        {loading ? (
          <div>Loading tours…</div>
        ) : rows.length === 0 ? (
          <p style={{ color: 'var(--nht-muted)', margin: 0 }}>No tour packages found.</p>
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
                  <td><span className="cms-role-pill">{tour.category.replace('_', ' ')}</span></td>
                  <td>{tour.durationLabel || `${tour.durationDays} days`}</td>
                  <td>{tour.currency} {Number(tour.priceAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td><span className={tour.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>{tour.status}</span></td>
                  <td>
                    <div className="cms-actions-row">
                      {hasPermission('tours:update') && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void openEditStudio(tour.id)}>
                          Edit Sections
                        </button>
                      )}
                      {hasPermission('tours:read') && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setRenderTarget({ entityType: 'tour', entityId: tour.id, title: tour.title })}
                        >
                          Render HTML
                        </button>
                      )}
                      {hasPermission('tours:publish') && tour.status !== 'PUBLISHED' && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleStatus(tour.id, 'PUBLISHED')}>
                          Publish
                        </button>
                      )}
                      {hasPermission('tours:update') && tour.status === 'PUBLISHED' && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleStatus(tour.id, 'DRAFT')}>
                          Unpublish
                        </button>
                      )}
                      {hasPermission('tours:delete') && (
                        <button type="button" className="btn btn-secondary btn-sm" style={{ color: 'var(--nht-danger)' }} onClick={() => void handleDelete(tour.id, tour.title)}>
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
