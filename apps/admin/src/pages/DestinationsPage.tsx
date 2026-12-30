import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Code2, ExternalLink, ImagePlus, LayoutTemplate, Plus, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Modal } from '../components/Modal';
import { RegionHubStudio, RegionStudioDetail } from '../components/RegionHubStudio';
import { RenderHtmlModal, RenderHtmlTarget } from '../components/RenderHtmlModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { MediaPickerModal, PickableMedia } from '../components/ui/MediaPickerModal';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, humanizeEnum, slugifyText } from '../lib/errorFormat';
import { formatFrontendSyncNote, FrontendSyncPayload } from '../lib/frontendSync';
import type { RegionSectionsData } from '../lib/regionPresets';
import { RichTextarea } from '../components/ui/RichTextEditor';

const SITE_BASE_URL = 'https://www.namastehikingtrek.com';

interface RegionRow {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  sectionsData?: RegionSectionsData | null;
  featuredImageId?: string | null;
  featuredImage?: { id: string; secureUrl: string; title?: string | null; altText?: string | null } | null;
  displayOrder?: number;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  _count?: { destinations: number; trekkingPackages: number; tourPackages: number };
}

function countConfiguredSections(r: RegionRow): number {
  const s = r.sectionsData;
  if (!s || typeof s !== 'object') return r.featuredImageId || r.shortDescription ? 1 : 0;
  let count = 0;
  if (s.hero?.title || s.hero?.description || s.hero?.backgroundImageUrl || r.featuredImageId) count++;
  if ((s.bestTreks?.cards?.length ?? 0) > 0) count++;
  if ((s.comparison?.rows?.length ?? 0) > 0) count++;
  if ((s.experiences?.cards?.length ?? 0) > 0) count++;
  if ((s.guide?.whyItems?.length ?? 0) > 0 || (s.guide?.seasons?.length ?? 0) > 0 || (s.guide?.altitudeItems?.length ?? 0) > 0) count++;
  if ((s.logistics?.cards?.length ?? 0) > 0) count++;
  if ((s.trustBand?.pillars?.length ?? 0) > 0 || s.trustBand?.title) count++;
  if ((s.faq?.items?.length ?? 0) > 0) count++;
  return count;
}

function resolveRegionThumb(r: RegionRow): string {
  const raw = r.featuredImage?.secureUrl || r.sectionsData?.hero?.backgroundImageUrl || '';
  if (!raw) return '';
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:')) return raw;
  return `${SITE_BASE_URL}/${raw.replace(/^\/+/, '')}`;
}

interface DestinationRow {
  id: string;
  name: string;
  slug: string;
  regionId?: string | null;
  country: string;
  altitudeMaxM: number | null;
  bestSeason?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  featuredImageId?: string | null;
  featuredImage?: { id: string; secureUrl: string; title?: string | null; altText?: string | null } | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  region?: { id: string; name: string } | null;
  _count?: { packageDestinations: number };
}

export function DestinationsPage() {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'destinations' ? 'destinations' : 'regions';
  const [tab, setTab] = useState<'destinations' | 'regions'>(initialTab);
  const [destinations, setDestinations] = useState<DestinationRow[]>([]);
  const [regions, setRegions] = useState<RegionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mediaPickerFor, setMediaPickerFor] = useState<'destination' | null>(null);
  const [renderTarget, setRenderTarget] = useState<RenderHtmlTarget | null>(null);
  const canWriteRenderedHtml =
    Boolean(user?.roles.includes('super_admin')) ||
    hasPermission('destinations:update') ||
    hasPermission('destinations:publish');

  const [name, setName] = useState('');
  const [regionId, setRegionId] = useState('');
  const [altitudeMaxM, setAltitudeMaxM] = useState('');
  const [newRegionName, setNewRegionName] = useState('');
  const [saving, setSaving] = useState(false);

  // Edit destination modal
  const [editDest, setEditDest] = useState<DestinationRow | null>(null);
  const [dName, setDName] = useState('');
  const [dSlug, setDSlug] = useState('');
  const [dShowSlug, setDShowSlug] = useState(false);
  const [dRegionId, setDRegionId] = useState('');
  const [dCountry, setDCountry] = useState('Nepal');
  const [dAlt, setDAlt] = useState('');
  const [dSeason, setDSeason] = useState('');
  const [dShort, setDShort] = useState('');
  const [dDesc, setDDesc] = useState('');
  const [dImage, setDImage] = useState<PickableMedia | null>(null);

  // Region Hub Studio (full-page section-by-section editor matching /everest-region-treks)
  const [studioRegion, setStudioRegion] = useState<RegionStudioDetail | null>(null);
  const [openingRegionId, setOpeningRegionId] = useState<string | null>(null);
  const [deleteRegionTarget, setDeleteRegionTarget] = useState<{
    id: string;
    name: string;
    _count?: { destinations: number; trekkingPackages: number; tourPackages: number };
  } | null>(null);
  const [deletingRegion, setDeletingRegion] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [destRes, regRes] = await Promise.all([
        apiRequest<DestinationRow[]>('/api/v1/admin/destinations?page=1&limit=100'),
        apiRequest<RegionRow[]>('/api/v1/admin/regions'),
      ]);
      setDestinations(destRes.data);
      setRegions(regRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load destinations and regions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function openEditDestination(id: string) {
    try {
      const res = await apiRequest<DestinationRow>(`/api/v1/admin/destinations/${id}`);
      const d = res.data;
      setEditDest(d);
      setDName(d.name);
      setDSlug(d.slug);
      setDShowSlug(false);
      setDRegionId(d.regionId || '');
      setDCountry(d.country || 'Nepal');
      setDAlt(d.altitudeMaxM !== null ? String(d.altitudeMaxM) : '');
      setDSeason(d.bestSeason || '');
      setDShort(d.shortDescription || '');
      setDDesc(d.description || '');
      setDImage(
        d.featuredImage
          ? {
              id: d.featuredImage.id,
              secureUrl: d.featuredImage.secureUrl,
              title: d.featuredImage.title ?? null,
              altText: d.featuredImage.altText ?? null,
            }
          : null
      );
    } catch (err) {
      toast.error(formatApiError(err, 'Could not open this destination.').message);
    }
  }

  async function handleSaveDestination(e: FormEvent) {
    e.preventDefault();
    if (!editDest) return;
    setSaving(true);
    try {
      await apiRequest(`/api/v1/admin/destinations/${editDest.id}`, {
        method: 'PATCH',
        body: {
          name: dName,
          slug: dSlug.trim(),
          regionId: dRegionId || null,
          country: dCountry,
          altitudeMaxM: dAlt ? Number(dAlt) : null,
          bestSeason: dSeason.trim() || null,
          shortDescription: dShort.trim() || null,
          description: dDesc.trim() || null,
          featuredImageId: dImage?.id || null,
        },
      });
      toast.success(`Saved "${dName}".`);
      setEditDest(null);
      await loadData();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save destination changes.').message);
    } finally {
      setSaving(false);
    }
  }

  async function openRegionStudio(r: RegionRow) {
    setOpeningRegionId(r.id);
    try {
      const res = await apiRequest<RegionStudioDetail>(`/api/v1/admin/regions/${r.id}`);
      setStudioRegion(res.data);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not open this region studio.').message);
    } finally {
      setOpeningRegionId(null);
    }
  }

  async function handleSaveRegionStudio(payload: Record<string, unknown>) {
    if (!studioRegion) return;
    setSaving(true);
    try {
      const res = await apiRequest<RegionStudioDetail & { frontendSync?: FrontendSyncPayload }>(
        `/api/v1/admin/regions/${studioRegion.id}`,
        {
          method: 'PATCH',
          body: payload,
        }
      );
      const syncNote = formatFrontendSyncNote(res.data?.frontendSync);
      const baseMsg = `Saved region hub "${String(payload.name || studioRegion.name)}".`;
      if (syncNote?.isWarning) {
        toast.info(`${baseMsg} ${syncNote.text}`);
      } else {
        toast.success(syncNote ? `${baseMsg} ${syncNote.text}` : baseMsg);
      }
      await loadData();
      // Reload fresh region data into studio so user can immediately Render HTML or keep editing
      const refreshed = await apiRequest<RegionStudioDetail>(`/api/v1/admin/regions/${studioRegion.id}`);
      setStudioRegion(refreshed.data);
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save region changes.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateRegion(e: FormEvent) {
    e.preventDefault();
    if (!newRegionName.trim()) return;
    setSaving(true);
    try {
      const slug = slugifyText(newRegionName) || undefined;
      const created = await apiRequest<RegionRow>('/api/v1/admin/regions', {
        method: 'POST',
        body: {
          name: newRegionName.trim(),
          slug,
          status: 'DRAFT',
        },
      });
      toast.success(`Created region "${newRegionName.trim()}". Opening Region Hub Studio…`);
      setNewRegionName('');
      await loadData();
      if (created.data?.id) {
        await openRegionStudio(created.data);
      }
    } catch (err) {
      toast.error(formatApiError(err, 'Could not create region.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateDestination(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/v1/admin/destinations', {
        method: 'POST',
        body: {
          name,
          regionId: regionId || null,
          altitudeMaxM: altitudeMaxM ? Number(altitudeMaxM) : null,
          status: 'DRAFT',
        },
      });
      toast.success(`Added destination "${name}".`);
      setName('');
      setAltitudeMaxM('');
      await loadData();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not add destination.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatus(id: string, status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED') {
    try {
      await apiRequest(`/api/v1/admin/destinations/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      toast.success(`Marked as ${humanizeEnum(status)}.`);
      await loadData();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update status.').message);
    }
  }

  function buildDeleteRegionDescription(target: {
    name: string;
    _count?: { destinations: number; trekkingPackages: number; tourPackages: number };
  }): string {
    const parts: string[] = [];
    const destCount = target._count?.destinations ?? 0;
    const trekCount = target._count?.trekkingPackages ?? 0;
    const tourCount = target._count?.tourPackages ?? 0;
    if (destCount > 0) parts.push(`${destCount} destination${destCount === 1 ? '' : 's'}`);
    if (trekCount > 0) parts.push(`${trekCount} trek${trekCount === 1 ? '' : 's'}`);
    if (tourCount > 0) parts.push(`${tourCount} tour${tourCount === 1 ? '' : 's'}`);
    const linkedNote = parts.length > 0 ? ` Its linked ${parts.join(', ')} will remain intact.` : '';
    return `Remove the "${target.name}" region hub from your website and dashboard?${linkedNote} You can undo right after deleting.`;
  }

  async function handleConfirmDeleteRegion() {
    if (!deleteRegionTarget) return;
    const removed = deleteRegionTarget;
    setDeletingRegion(true);
    try {
      await apiRequest(`/api/v1/admin/regions/${removed.id}`, { method: 'DELETE' });
      setDeleteRegionTarget(null);
      if (studioRegion?.id === removed.id) {
        setStudioRegion(null);
      }
      await loadData();
      toast.success(`Deleted region hub "${removed.name}".`, {
        durationMs: 7000,
        actionLabel: 'Undo',
        onAction: () => {
          void apiRequest(`/api/v1/admin/restore/regions/${removed.id}`, { method: 'POST' })
            .then(() => {
              toast.success(`Restored region hub "${removed.name}".`);
              return loadData();
            })
            .catch(() => toast.error('Could not restore region hub.'));
        },
      });
    } catch (err) {
      toast.error(formatApiError(err, 'Could not delete region hub.').message);
    } finally {
      setDeletingRegion(false);
    }
  }

  const deleteRegionDialog = deleteRegionTarget ? (
    <ConfirmDialog
      title="Delete Region Hub?"
      description={buildDeleteRegionDescription(deleteRegionTarget)}
      confirmLabel="Delete Region Hub"
      danger
      busy={deletingRegion}
      onConfirm={() => void handleConfirmDeleteRegion()}
      onCancel={() => setDeleteRegionTarget(null)}
    />
  ) : null;

  if (studioRegion) {
    return (
      <>
        <RegionHubStudio
          key={studioRegion.id}
          region={studioRegion}
          saving={saving}
          onCancel={() => setStudioRegion(null)}
          onSave={handleSaveRegionStudio}
          onRenderHtml={() =>
            setRenderTarget({
              entityType: 'region',
              entityId: studioRegion.id,
              title: studioRegion.name,
            })
          }
          onDelete={
            hasPermission('destinations:delete')
              ? () =>
                  setDeleteRegionTarget({
                    id: studioRegion.id,
                    name: studioRegion.name,
                    _count: studioRegion._count,
                  })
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
        {deleteRegionDialog}
      </>
    );
  }

  function switchTab(next: 'regions' | 'destinations') {
    setTab(next);
    setSearchParams(next === 'destinations' ? { tab: 'destinations' } : {}, { replace: true });
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Destinations & Regions</h1>
          <p className="cms-page-subtitle">Edit every section of regional hub pages (like /everest-region-treks), destination entries, and linked packages.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn ${tab === 'regions' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => switchTab('regions')}
          >
            Region Hubs ({regions.length})
          </button>
          <button
            type="button"
            className={`btn ${tab === 'destinations' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => switchTab('destinations')}
          >
            Destinations ({destinations.length})
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {tab === 'regions' && hasPermission('destinations:create') && (
        <div className="cms-card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleCreateRegion} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="form-field" style={{ marginBottom: 0, flex: '1 1 280px' }}>
              <label htmlFor="new-region-name">Create New Region Hub Page</label>
              <input
                id="new-region-name"
                required
                value={newRegionName}
                onChange={(e) => setNewRegionName(e.target.value)}
                placeholder="e.g. Api Saipal Region"
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={14} /> {saving ? 'Creating…' : 'Add Region Hub'}
            </button>
          </form>
        </div>
      )}

      {tab === 'destinations' && hasPermission('destinations:create') && (
        <div className="cms-card" style={{ marginBottom: 20 }}>
          <form onSubmit={handleCreateDestination} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="form-field" style={{ marginBottom: 0, flex: '1 1 220px' }}>
              <label htmlFor="dest-name">New Destination Name *</label>
              <input id="dest-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Namche Bazaar" />
            </div>
            <div className="form-field" style={{ marginBottom: 0, flex: '1 1 200px' }}>
              <label htmlFor="dest-region">Region</label>
              <select id="dest-region" value={regionId} onChange={(e) => setRegionId(e.target.value)}>
                <option value="">No Region</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <div className="form-field" style={{ marginBottom: 0, width: 150 }}>
              <label htmlFor="dest-alt">Max Altitude (m)</label>
              <input id="dest-alt" type="number" value={altitudeMaxM} onChange={(e) => setAltitudeMaxM(e.target.value)} placeholder="3440" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Adding…' : '+ Add Destination'}
            </button>
          </form>
        </div>
      )}

      <div className="cms-card">
        {loading ? (
          <div>Loading geography data…</div>
        ) : tab === 'destinations' ? (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Destination</th>
                <th>Region</th>
                <th>Max Altitude</th>
                <th>Linked Packages</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {destinations.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{d.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>/{d.slug}/</div>
                  </td>
                  <td>{d.region?.name || '—'}</td>
                  <td>{d.altitudeMaxM ? `${d.altitudeMaxM.toLocaleString()} m` : '—'}</td>
                  <td>{d._count?.packageDestinations ?? 0}</td>
                  <td><span className={d.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>{d.status}</span></td>
                  <td>
                    <div className="cms-actions-row">
                      {hasPermission('destinations:update') && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void openEditDestination(d.id)}>
                          Edit
                        </button>
                      )}
                      {hasPermission('destinations:publish') && d.status !== 'PUBLISHED' && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleStatus(d.id, 'PUBLISHED')}>
                          Publish
                        </button>
                      )}
                      {hasPermission('destinations:update') && d.status === 'PUBLISHED' && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleStatus(d.id, 'ARCHIVED')}>
                          Archive
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Region</th>
                <th>Hub Layout</th>
                <th>Destinations</th>
                <th>Treks</th>
                <th>Tours</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {regions.map((r) => {
                const thumb = resolveRegionThumb(r);
                const readyCount = countConfiguredSections(r);
                return (
                  <tr key={r.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {thumb ? (
                          <img src={thumb} alt={r.name} className="region-studio-table-thumb" loading="lazy" />
                        ) : (
                          <div className="region-studio-table-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--nht-muted)', fontSize: '0.68rem' }}>
                            No img
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 600 }}>{r.name}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                            <code>/{r.slug}/</code>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`region-studio-completion-pill${readyCount >= 6 ? ' region-studio-completion-pill--ready' : ''}`}>
                        <LayoutTemplate size={12} /> {readyCount}/8 sections
                      </span>
                    </td>
                    <td>{r._count?.destinations ?? 0}</td>
                    <td>{r._count?.trekkingPackages ?? 0}</td>
                    <td>{r._count?.tourPackages ?? 0}</td>
                    <td><span className={r.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>{r.status}</span></td>
                    <td>
                      <div className="cms-actions-row">
                        {hasPermission('destinations:update') && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={openingRegionId === r.id}
                            onClick={() => void openRegionStudio(r)}
                          >
                            {openingRegionId === r.id ? 'Opening…' : 'Edit Hub'}
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          title="Render & sync static HTML"
                          onClick={() =>
                            setRenderTarget({
                              entityType: 'region',
                              entityId: r.id,
                              title: r.name,
                            })
                          }
                        >
                          <Code2 size={13} /> HTML
                        </button>
                        <a
                          href={`${SITE_BASE_URL}/${r.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm"
                          title="Open live page"
                        >
                          <ExternalLink size={13} />
                        </a>
                        {hasPermission('destinations:delete') && (
                          <button
                            type="button"
                            className="nht-icon-btn"
                            title="Delete region hub"
                            aria-label={`Delete ${r.name}`}
                            onClick={() => setDeleteRegionTarget(r)}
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

      {editDest && (
        <Modal title={`Edit Destination — ${editDest.name}`} onClose={() => setEditDest(null)}>
          <form onSubmit={handleSaveDestination}>
            <div className="form-field">
              <label htmlFor="ed-name">Destination Name *</label>
              <input id="ed-name" required value={dName} onChange={(e) => setDName(e.target.value)} />
              <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)', marginTop: 4 }}>
                Link: <code>/{dSlug}/</code>{' '}
                <button type="button" style={{ background: 'none', border: 'none', color: '#059669', cursor: 'pointer', padding: 0, fontWeight: 600 }} onClick={() => setDShowSlug((v) => !v)}>
                  {dShowSlug ? 'Hide' : 'Edit link'}
                </button>
              </div>
            </div>
            {dShowSlug && (
              <div className="form-field">
                <label htmlFor="ed-slug">Custom Web Link</label>
                <input id="ed-slug" required value={dSlug} onChange={(e) => setDSlug(slugifyText(e.target.value))} />
              </div>
            )}
            <div className="form-field">
              <label>Cover Photo</label>
              <div className="nht-img-field-row">
                {dImage && <img src={dImage.secureUrl} alt={dImage.altText || dName} className="nht-img-preview" />}
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMediaPickerFor('destination')}>
                  <ImagePlus size={14} /> {dImage ? 'Change Photo' : 'Choose Cover Photo'}
                </button>
                {dImage && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDImage(null)}>Remove</button>}
              </div>
            </div>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="ed-reg">Region</label>
                <select id="ed-reg" value={dRegionId} onChange={(e) => setDRegionId(e.target.value)}>
                  <option value="">No Region</option>
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="ed-country">Country</label>
                <input id="ed-country" value={dCountry} onChange={(e) => setDCountry(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ed-alt">Max Altitude (m)</label>
                <input id="ed-alt" type="number" value={dAlt} onChange={(e) => setDAlt(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ed-season">Best Season</label>
                <input id="ed-season" value={dSeason} onChange={(e) => setDSeason(e.target.value)} />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="ed-short">Short Summary</label>
              <RichTextarea id="ed-short" rows={2} value={dShort} onChange={(e) => setDShort(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="ed-desc">Full Description</label>
              <RichTextarea id="ed-desc" rows={4} value={dDesc} onChange={(e) => setDDesc(e.target.value)} />
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditDest(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {mediaPickerFor && (
        <MediaPickerModal
          title="Choose Destination Photo"
          selectedId={dImage?.id}
          onSelect={(item) => {
            setDImage(item);
            setMediaPickerFor(null);
          }}
          onClose={() => setMediaPickerFor(null)}
        />
      )}

      {renderTarget && (
        <RenderHtmlModal
          target={renderTarget}
          canWrite={canWriteRenderedHtml}
          onClose={() => setRenderTarget(null)}
        />
      )}

      {deleteRegionDialog}
    </div>
  );
}
