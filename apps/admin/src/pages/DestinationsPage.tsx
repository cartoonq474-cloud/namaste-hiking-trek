import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';

interface RegionRow {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  displayOrder?: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  _count?: { destinations: number; trekkingPackages: number; tourPackages: number };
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
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  region?: { id: string; name: string } | null;
  _count?: { packageDestinations: number };
}

export function DestinationsPage() {
  const { hasPermission } = useAuth();
  const [tab, setTab] = useState<'destinations' | 'regions'>('destinations');
  const [destinations, setDestinations] = useState<DestinationRow[]>([]);
  const [regions, setRegions] = useState<RegionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [regionId, setRegionId] = useState('');
  const [altitudeMaxM, setAltitudeMaxM] = useState('');
  const [saving, setSaving] = useState(false);

  // Edit destination modal
  const [editDest, setEditDest] = useState<DestinationRow | null>(null);
  const [dName, setDName] = useState('');
  const [dSlug, setDSlug] = useState('');
  const [dRegionId, setDRegionId] = useState('');
  const [dCountry, setDCountry] = useState('Nepal');
  const [dAlt, setDAlt] = useState('');
  const [dSeason, setDSeason] = useState('');
  const [dShort, setDShort] = useState('');
  const [dDesc, setDDesc] = useState('');

  // Edit region modal
  const [editReg, setEditReg] = useState<RegionRow | null>(null);
  const [rName, setRName] = useState('');
  const [rSlug, setRSlug] = useState('');
  const [rShort, setRShort] = useState('');
  const [rDesc, setRDesc] = useState('');
  const [rStatus, setRStatus] = useState<'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>('PUBLISHED');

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
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<DestinationRow>(`/api/v1/admin/destinations/${id}`);
      const d = res.data;
      setEditDest(d);
      setDName(d.name);
      setDSlug(d.slug);
      setDRegionId(d.regionId || '');
      setDCountry(d.country || 'Nepal');
      setDAlt(d.altitudeMaxM !== null ? String(d.altitudeMaxM) : '');
      setDSeason(d.bestSeason || '');
      setDShort(d.shortDescription || '');
      setDDesc(d.description || '');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load destination');
    }
  }

  async function handleSaveDestination(e: FormEvent) {
    e.preventDefault();
    if (!editDest) return;
    setSaving(true);
    setError(null);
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
        },
      });
      setNotice(`Updated destination "${dName}".`);
      setEditDest(null);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update destination');
    } finally {
      setSaving(false);
    }
  }

  function openEditRegion(r: RegionRow) {
    setError(null);
    setNotice(null);
    setEditReg(r);
    setRName(r.name);
    setRSlug(r.slug);
    setRShort(r.shortDescription || '');
    setRDesc(r.description || '');
    setRStatus(r.status);
  }

  async function handleSaveRegion(e: FormEvent) {
    e.preventDefault();
    if (!editReg) return;
    setSaving(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/regions/${editReg.id}`, {
        method: 'PATCH',
        body: {
          name: rName,
          slug: rSlug.trim(),
          shortDescription: rShort.trim() || null,
          description: rDesc.trim() || null,
          status: rStatus,
        },
      });
      setNotice(`Updated region "${rName}".`);
      setEditReg(null);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update region');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateDestination(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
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
      setName('');
      setAltitudeMaxM('');
      setNotice('Destination created.');
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create destination');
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
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update status');
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Destinations & Regions</h1>
          <p className="cms-page-subtitle">Manage Nepal trekking regions, destination hubs, and linked packages.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn ${tab === 'destinations' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('destinations')}
          >
            Destinations ({destinations.length})
          </button>
          <button
            type="button"
            className={`btn ${tab === 'regions' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('regions')}
          >
            Regions ({regions.length})
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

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
                <th>Slug</th>
                <th>Destinations</th>
                <th>Treks</th>
                <th>Tours</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {regions.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>{r.name}</td>
                  <td><code>/{r.slug}/</code></td>
                  <td>{r._count?.destinations ?? 0}</td>
                  <td>{r._count?.trekkingPackages ?? 0}</td>
                  <td>{r._count?.tourPackages ?? 0}</td>
                  <td><span className={r.status === 'PUBLISHED' ? 'badge-active' : 'cms-role-pill'}>{r.status}</span></td>
                  <td>
                    {hasPermission('destinations:update') && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditRegion(r)}>
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editDest && (
        <Modal title={`Edit Destination — ${editDest.name}`} onClose={() => setEditDest(null)}>
          <form onSubmit={handleSaveDestination}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="ed-name">Name *</label>
                <input id="ed-name" required value={dName} onChange={(e) => setDName(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ed-slug">Slug *</label>
                <input id="ed-slug" required value={dSlug} onChange={(e) => setDSlug(e.target.value)} />
              </div>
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
              <label htmlFor="ed-short">Short Description</label>
              <textarea id="ed-short" rows={2} value={dShort} onChange={(e) => setDShort(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="ed-desc">Description</label>
              <textarea id="ed-desc" rows={4} value={dDesc} onChange={(e) => setDDesc(e.target.value)} />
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

      {editReg && (
        <Modal title={`Edit Region — ${editReg.name}`} onClose={() => setEditReg(null)}>
          <form onSubmit={handleSaveRegion}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="er-name">Region Name *</label>
                <input id="er-name" required value={rName} onChange={(e) => setRName(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="er-slug">Slug *</label>
                <input id="er-slug" required value={rSlug} onChange={(e) => setRSlug(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="er-status">Status</label>
                <select id="er-status" value={rStatus} onChange={(e) => setRStatus(e.target.value as any)}>
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="er-short">Short Description</label>
              <textarea id="er-short" rows={2} value={rShort} onChange={(e) => setRShort(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="er-desc">Description</label>
              <textarea id="er-desc" rows={4} value={rDesc} onChange={(e) => setRDesc(e.target.value)} />
            </div>
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditReg(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
