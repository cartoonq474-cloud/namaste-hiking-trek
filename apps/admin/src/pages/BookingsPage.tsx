import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiRequest } from '../lib/api';

const BOOKING_STATUSES = ['PENDING', 'REVIEWING', 'QUOTED', 'CONFIRMED', 'CANCELLED'] as const;

interface BookingRow {
  id: string;
  referenceCode: string;
  customerName: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  travelerCount: number;
  preferredStartDate: string | null;
  quotedPriceAmount: string | null;
  currency: string;
  specialRequests?: string | null;
  status: string;
  trekkingPackage?: { title: string } | null;
  tourPackage?: { title: string } | null;
  inquiry?: { referenceCode: string } | null;
}

export function BookingsPage() {
  const { hasPermission } = useAuth();
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');

  // Edit modal
  const [editing, setEditing] = useState<BookingRow | null>(null);
  const [eName, setEName] = useState('');
  const [ePhone, setEPhone] = useState('');
  const [eCountry, setECountry] = useState('');
  const [eStartDate, setEStartDate] = useState('');
  const [ePax, setEPax] = useState('1');
  const [eQuoted, setEQuoted] = useState('');
  const [eCurrency, setECurrency] = useState('USD');
  const [eStatus, setEStatus] = useState('PENDING');
  const [eRequests, setERequests] = useState('');
  const [saving, setSaving] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: '1', limit: '50' });
      if (statusFilter) params.set('status', statusFilter);
      const res = await apiRequest<BookingRow[]>(`/api/v1/admin/bookings?${params.toString()}`);
      setRows(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load booking requests');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  function openEdit(b: BookingRow) {
    setError(null);
    setNotice(null);
    setEditing(b);
    setEName(b.customerName);
    setEPhone(b.phone || '');
    setECountry(b.country || '');
    setEStartDate(b.preferredStartDate ? String(b.preferredStartDate).slice(0, 10) : '');
    setEPax(String(b.travelerCount));
    setEQuoted(b.quotedPriceAmount ? String(b.quotedPriceAmount) : '');
    setECurrency(b.currency || 'USD');
    setEStatus(b.status);
    setERequests(b.specialRequests || '');
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/bookings/${editing.id}`, {
        method: 'PATCH',
        body: {
          customerName: eName,
          phone: ePhone.trim() || null,
          country: eCountry.trim() || null,
          preferredStartDate: eStartDate.trim() || null,
          travelerCount: Number(ePax),
          quotedPriceAmount: eQuoted.trim() ? eQuoted.trim() : null,
          currency: eCurrency,
          status: eStatus,
          specialRequests: eRequests.trim() || null,
        },
      });
      setNotice(`Saved changes to booking ${editing.referenceCode}.`);
      setEditing(null);
      await loadBookings();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update booking request');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: string) {
    setError(null);
    try {
      await apiRequest(`/api/v1/admin/bookings/${id}`, { method: 'PATCH', body: { status } });
      await loadBookings();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update booking request');
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Booking Requests</h1>
          <p className="cms-page-subtitle">Track package booking requests, traveler counts, quotes, and confirmations (no online payment processing).</p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-success">{notice}</div>}

      <div className="cms-card">
        <div style={{ marginBottom: 16 }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
          >
            <option value="">All Statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div>Loading booking requests…</div>
        ) : rows.length === 0 ? (
          <p style={{ color: 'var(--nht-muted)', margin: 0 }}>No booking requests yet.</p>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Traveler</th>
                <th>Package</th>
                <th>Start Date</th>
                <th>Pax</th>
                <th>Quoted</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td><code>{b.referenceCode}</code></td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>{b.email}</div>
                  </td>
                  <td>{b.trekkingPackage?.title || b.tourPackage?.title || 'Custom Package'}</td>
                  <td>{b.preferredStartDate ? new Date(b.preferredStartDate).toLocaleDateString() : 'Flexible'}</td>
                  <td>{b.travelerCount}</td>
                  <td>
                    {b.quotedPriceAmount
                      ? `${b.currency} ${Number(b.quotedPriceAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                      : 'Pending Quote'}
                  </td>
                  <td>
                    <select
                      value={b.status}
                      disabled={!hasPermission('bookings:update')}
                      onChange={(e) => void handleStatusChange(b.id, e.target.value)}
                      style={{ padding: '5px 8px', border: '1px solid var(--nht-border)', borderRadius: 6, fontSize: '0.8rem' }}
                    >
                      {BOOKING_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    {hasPermission('bookings:update') && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(b)}>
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
        <Modal title={`Edit Booking — ${editing.referenceCode}`} onClose={() => setEditing(null)}>
          <form onSubmit={handleSaveEdit}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="ebk-name">Customer Name *</label>
                <input id="ebk-name" required value={eName} onChange={(e) => setEName(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ebk-phone">Phone</label>
                <input id="ebk-phone" value={ePhone} onChange={(e) => setEPhone(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ebk-country">Country</label>
                <input id="ebk-country" value={eCountry} onChange={(e) => setECountry(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ebk-date">Preferred Start Date</label>
                <input id="ebk-date" type="date" value={eStartDate} onChange={(e) => setEStartDate(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ebk-pax">Travelers</label>
                <input id="ebk-pax" type="number" min={1} max={100} value={ePax} onChange={(e) => setEPax(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="ebk-quote">Quoted Price</label>
                <input id="ebk-quote" value={eQuoted} onChange={(e) => setEQuoted(e.target.value)} placeholder="1345.00" />
              </div>
              <div className="form-field">
                <label htmlFor="ebk-curr">Currency</label>
                <input id="ebk-curr" maxLength={3} value={eCurrency} onChange={(e) => setECurrency(e.target.value.toUpperCase())} />
              </div>
              <div className="form-field">
                <label htmlFor="ebk-status">Status</label>
                <select id="ebk-status" value={eStatus} onChange={(e) => setEStatus(e.target.value)}>
                  {BOOKING_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="ebk-req">Special Requests</label>
              <textarea id="ebk-req" rows={3} value={eRequests} onChange={(e) => setERequests(e.target.value)} />
            </div>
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
