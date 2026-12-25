import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';

const INQUIRY_STATUSES = ['NEW', 'CONTACTED', 'IN_PROGRESS', 'QUOTED', 'CONFIRMED', 'CLOSED', 'SPAM'] as const;

interface InquiryRow {
  id: string;
  referenceCode: string;
  customerName: string;
  email: string;
  phone: string | null;
  country: string | null;
  packageNameSnapshot: string | null;
  preferredTravelDate?: string | null;
  travelerCount?: number | null;
  message?: string;
  source: string;
  status: string;
  createdAt: string;
  assignedTo?: { id: string; fullName: string } | null;
  _count?: { notes: number };
}

interface InquiryDetail extends InquiryRow {
  message: string;
  notes?: Array<{
    id: string;
    note: string;
    createdAt: string;
    author?: { fullName: string } | null;
  }>;
}

export function InquiriesPage() {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState<InquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  // Edit modal
  const [editing, setEditing] = useState<InquiryDetail | null>(null);
  const [eName, setEName] = useState('');
  const [eEmail, setEEmail] = useState('');
  const [ePhone, setEPhone] = useState('');
  const [eCountry, setECountry] = useState('');
  const [ePkg, setEPkg] = useState('');
  const [eTravelers, setETravelers] = useState('');
  const [eDate, setEDate] = useState('');
  const [eMessage, setEMessage] = useState('');
  const [eStatus, setEStatus] = useState('NEW');
  const [newNote, setNewNote] = useState('');
  const [saving, setSaving] = useState(false);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: '1', limit: '50' });
      if (statusFilter) params.set('status', statusFilter);
      if (search.trim()) params.set('q', search.trim());
      const res = await apiRequest<InquiryRow[]>(`/api/v1/admin/inquiries?${params.toString()}`);
      setRows(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load inquiries');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  async function openEdit(id: string) {
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<InquiryDetail>(`/api/v1/admin/inquiries/${id}`);
      const d = res.data;
      setEditing(d);
      setEName(d.customerName);
      setEEmail(d.email);
      setEPhone(d.phone || '');
      setECountry(d.country || '');
      setEPkg(d.packageNameSnapshot || '');
      setETravelers(d.travelerCount ? String(d.travelerCount) : '');
      setEDate(d.preferredTravelDate ? String(d.preferredTravelDate).slice(0, 10) : '');
      setEMessage(d.message || '');
      setEStatus(d.status);
      setNewNote('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load inquiry details');
    }
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/inquiries/${editing.id}`, {
        method: 'PATCH',
        body: {
          customerName: eName,
          email: eEmail,
          phone: ePhone.trim() || null,
          country: eCountry.trim() || null,
          packageNameSnapshot: ePkg.trim() || null,
          preferredTravelDate: eDate.trim() || null,
          travelerCount: eTravelers ? Number(eTravelers) : null,
          message: eMessage,
          status: eStatus,
        },
      });
      if (newNote.trim()) {
        await apiRequest(`/api/v1/admin/inquiries/${editing.id}/notes`, {
          method: 'POST',
          body: { note: newNote.trim(), isInternal: true },
        });
      }
      setNotice(`Saved updates to inquiry ${editing.referenceCode}.`);
      setEditing(null);
      await loadInquiries();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save inquiry');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: string) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/inquiries/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      await loadInquiries();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update inquiry status');
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Customer Inquiries</h1>
          <p className="cms-page-subtitle">Unified lead pipeline from Contact, Package, Tour, and Custom Trip forms.</p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

      <div className="cms-card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, email, or ref code…"
            style={{ padding: '8px 12px', border: '1px solid var(--nht-border)', borderRadius: 8, minWidth: 260 }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
          >
            <option value="">All Statuses</option>
            {INQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div>Loading inquiries…</div>
        ) : rows.length === 0 ? (
          <p style={{ color: 'var(--nht-muted)', margin: 0 }}>No inquiries match the current filter.</p>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Customer</th>
                <th>Package / Source</th>
                <th>Assigned</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((inq) => (
                <tr key={inq.id}>
                  <td><code>{inq.referenceCode}</code></td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{inq.customerName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>{inq.email}</div>
                  </td>
                  <td>
                    <div>{inq.packageNameSnapshot || 'General Inquiry'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--nht-muted)' }}>{inq.source}</div>
                  </td>
                  <td>{inq.assignedTo?.fullName || 'Unassigned'}</td>
                  <td style={{ color: 'var(--nht-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <select
                      value={inq.status}
                      disabled={!hasPermission('inquiries:update')}
                      onChange={(e) => void handleStatusChange(inq.id, e.target.value)}
                      style={{ padding: '5px 8px', border: '1px solid var(--nht-border)', borderRadius: 6, fontSize: '0.8rem' }}
                    >
                      {INQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>{s.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    {hasPermission('inquiries:update') && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => void openEdit(inq.id)}>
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

      {editing && (
        <Modal title={`Edit Inquiry — ${editing.referenceCode}`} onClose={() => setEditing(null)}>
          <form onSubmit={handleSaveEdit}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="ei-name">Customer Name *</label>
                <input id="ei-name" required value={eName} onChange={(e) => setEName(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ei-email">Email *</label>
                <input id="ei-email" type="email" required value={eEmail} onChange={(e) => setEEmail(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ei-phone">Phone / WhatsApp</label>
                <input id="ei-phone" value={ePhone} onChange={(e) => setEPhone(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ei-country">Country</label>
                <input id="ei-country" value={eCountry} onChange={(e) => setECountry(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ei-pkg">Package</label>
                <input id="ei-pkg" value={ePkg} onChange={(e) => setEPkg(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ei-date">Preferred Date</label>
                <input id="ei-date" type="date" value={eDate} onChange={(e) => setEDate(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ei-pax">Traveler Count</label>
                <input id="ei-pax" type="number" min={1} max={100} value={eTravelers} onChange={(e) => setETravelers(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ei-status">Status</label>
                <select id="ei-status" value={eStatus} onChange={(e) => setEStatus(e.target.value)}>
                  {INQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="ei-msg">Customer Message *</label>
              <textarea id="ei-msg" required rows={3} value={eMessage} onChange={(e) => setEMessage(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="ei-note">Add Internal Staff Note</label>
              <textarea id="ei-note" rows={2} value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Optional follow-up note…" />
            </div>
            {editing.notes && editing.notes.length > 0 && (
              <div style={{ marginBottom: 12, fontSize: '0.82rem', color: 'var(--nht-muted)' }}>
                <strong>Previous Notes:</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                  {editing.notes.map((n) => (
                    <li key={n.id}>
                      {n.note} — <em>{n.author?.fullName || 'Staff'}</em>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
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
