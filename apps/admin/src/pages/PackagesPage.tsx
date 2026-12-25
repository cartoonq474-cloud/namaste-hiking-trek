import { useCallback, useEffect, useState } from 'react';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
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
import { ApiError, apiRequest } from '../lib/api';

interface TrekPackageRow {
  id: string;
  title: string;
  slug: string;
  durationDays: number;
  priceAmount: string;
  currency: string;
  difficulty: string;
  maxAltitudeM: number | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  isFeatured: boolean;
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
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState<TrekPackageRow[]>([]);
  const [regions, setRegions] = useState<RegionOption[]>([]);
  const [destinations, setDestinations] = useState<DestinationOption[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Studio view mode ('list' | 'create' | 'edit')
  const [studioMode, setStudioMode] = useState<'list' | 'create' | 'edit'>('list');
  const [studioInitial, setStudioInitial] = useState<TrekPackageStudioInitialData>(createEmptyStudioData());
  const [saving, setSaving] = useState(false);
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);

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
    apiRequest<RegionOption[]>('/api/v1/admin/regions')
      .then((res) => setRegions(res.data))
      .catch(() => {});
    apiRequest<DestinationOption[]>('/api/v1/admin/destinations?page=1&limit=100')
      .then((res) => setDestinations(res.data))
      .catch(() => {});
    apiRequest<MediaOption[]>('/api/v1/admin/media?page=1&limit=100')
      .then((res) => setMediaItems(res.data))
      .catch(() => {});
  }, [loadPackages]);

  function openCreateStudio() {
    setError(null);
    setNotice(null);
    setStudioInitial(createEmptyStudioData());
    setStudioMode('create');
  }

  async function openEditStudio(id: string) {
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<TrekDetail>(`/api/v1/admin/packages/${id}`);
      setStudioInitial(toStudioInitialData(res.data));
      setStudioMode('edit');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load package details');
    }
  }

  async function handleStudioSubmit(payload: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (studioMode === 'create') {
        await apiRequest('/api/v1/admin/packages', {
          method: 'POST',
          body: payload,
        });
        setNotice(`Created trekking package "${String(payload.title)}".`);
      } else if (studioInitial.id) {
        await apiRequest(`/api/v1/admin/packages/${studioInitial.id}`, {
          method: 'PATCH',
          body: payload,
        });
        setNotice(`Saved all sections for "${String(payload.title)}".`);
      }
      setStudioMode('list');
      await loadPackages();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save trekking package');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, nextStatus: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED') {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/packages/${id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      await loadPackages();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update status');
    }
  }

  async function handleDelete(id: string, pkgTitle: string) {
    if (!window.confirm(`Archive and remove "${pkgTitle}"?`)) return;
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/packages/${id}`, { method: 'DELETE' });
      await loadPackages();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete package');
    }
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
          availablePackages={rows}
          saving={saving}
          canPublish={hasPermission('packages:publish')}
          onCancel={() => {
            setError(null);
            setStudioMode('list');
          }}
          onRenderHtml={
            studioInitial.id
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
          <h1 className="cms-page-title">Trekking Packages</h1>
          <p className="cms-page-subtitle">
            Section-by-section Trek Studio matching every module on <code>/treks/langtang-valley-trek/</code>.
          </p>
        </div>
        {hasPermission('packages:create') && (
          <button type="button" className="btn btn-primary" onClick={openCreateStudio}>
            + New Trekking Package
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
          <div>Loading trekking packages…</div>
        ) : rows.length === 0 ? (
          <p style={{ color: 'var(--nht-muted)', margin: 0 }}>No trekking packages found.</p>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Region</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((pkg) => (
                <tr key={pkg.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{pkg.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>/treks/{pkg.slug}/</div>
                  </td>
                  <td>{pkg.region?.name || '—'}</td>
                  <td>{pkg.durationDays} days</td>
                  <td>
                    {pkg.currency} {Number(pkg.priceAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td>
                    <span className={pkg.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>
                      {pkg.status}
                    </span>
                  </td>
                  <td>
                    <div className="cms-actions-row">
                      {hasPermission('packages:update') && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void openEditStudio(pkg.id)}>
                          Edit Sections
                        </button>
                      )}
                      {hasPermission('packages:read') && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setRenderTarget({ entityType: 'trek', entityId: pkg.id, title: pkg.title })}
                        >
                          Render HTML
                        </button>
                      )}
                      {hasPermission('packages:publish') && pkg.status !== 'PUBLISHED' && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleStatusChange(pkg.id, 'PUBLISHED')}>
                          Publish
                        </button>
                      )}
                      {hasPermission('packages:update') && pkg.status === 'PUBLISHED' && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleStatusChange(pkg.id, 'DRAFT')}>
                          Unpublish
                        </button>
                      )}
                      {hasPermission('packages:delete') && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ color: 'var(--nht-danger)' }}
                          onClick={() => void handleDelete(pkg.id, pkg.title)}
                        >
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
          canWrite={hasPermission('packages:update') || hasPermission('packages:publish')}
          onClose={() => setRenderTarget(null)}
        />
      )}
    </div>
  );
}
