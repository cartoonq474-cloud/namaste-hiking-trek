import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Modal } from '../components/Modal';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, humanizeEnum } from '../lib/errorFormat';

const BOOKING_STATUSES = ['PENDING', 'REVIEWING', 'QUOTED', 'CONFIRMED', 'CANCELLED'] as const;

interface StaffOption {
  id: string;
  fullName: string;
}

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
  assignedTo?: { id: string; fullName: string } | null;
  trekkingPackage?: { title: string } | null;
  tourPackage?: { title: string } | null;
  inquiry?: { referenceCode: string } | null;
}

export function BookingsPage() {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const canUpdate = hasPermission('bookings:update');

  const [rows, setRows] = useState<BookingRow[]>([]);
  const [staff, setStaff] = useState<StaffOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');

  const [editing, setEditing] = useState<BookingRow | null>(null);
  const [eName, setEName] = useState('');
  const [ePhone, setEPhone] = useState('');
  const [eCountry, setECountry] = useState('');
  const [eStartDate, setEStartDate] = useState('');
  const [ePax, setEPax] = useState('1');
  const [eQuoted, setEQuoted] = useState('');
  const [eCurrency, setECurrency] = useState('USD');
  const [eStatus, setEStatus] = useState('PENDING');
  const [eAssignedToId, setEAssignedToId] = useState('');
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
      setError(formatApiError(err, 'Could not load booking requests.').message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    apiRequest<StaffOption[]>('/api/v1/admin/users/assignable')
      .then((res) => setStaff(res.data || []))
      .catch(() => {});
  }, []);

  function openEdit(b: BookingRow) {
    setEditing(b);
    setEName(b.customerName);
    setEPhone(b.phone || '');
    setECountry(b.country || '');
    setEStartDate(b.preferredStartDate ? String(b.preferredStartDate).slice(0, 10) : '');
    setEPax(String(b.travelerCount));
    setEQuoted(b.quotedPriceAmount ? String(b.quotedPriceAmount) : '');
    setECurrency(b.currency || 'USD');
    setEStatus(b.status);
    setEAssignedToId(b.assignedTo?.id || '');
    setERequests(b.specialRequests || '');
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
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
          assignedToId: eAssignedToId || null,
          specialRequests: eRequests.trim() || null,
        },
      });
      toast.success(`Saved updates for booking ${editing.referenceCode}.`);
      setEditing(null);
      await loadBookings();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save booking updates.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: string) {
    try {
      await apiRequest(`/api/v1/admin/bookings/${id}`, { method: 'PATCH', body: { status } });
      toast.success(`Booking marked as ${humanizeEnum(status)}.`);
      await loadBookings();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update booking status.').message);
    }
  }

  const paxNum = Math.max(1, Number(ePax) || 1);
  const quotedNum = Number(eQuoted);
  const showCalc = eQuoted.trim() !== '' && Number.isFinite(quotedNum) && quotedNum > 0;

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Bookings</h1>
          <p className="cms-page-subtitle">Manage trip requests, group quotes, and confirmations with your travelers.</p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="nht-pill-bar">
        <button type="button" className={`nht-pill-btn${statusFilter === '' ? ' active' : ''}`} onClick={() => setStatusFilter('')}>
          All
        </button>
        {BOOKING_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            className={`nht-pill-btn${statusFilter === s ? ' active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {humanizeEnum(s)}
          </button>
        ))}
      </div>

      <div className="cms-card">
        {loading ? (
          <div className="nht-page-loading">Loading bookings…</div>
        ) : rows.length === 0 ? (
          <div className="nht-empty-state">
            <h3>No bookings in this view</h3>
            <p style={{ margin: 0 }}>New website requests and converted inquiries will appear here.</p>
          </div>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Traveler</th>
                <th>Trip</th>
                <th>Start Date</th>
                <th>Group</th>
                <th>Quote</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
                      {b.referenceCode}
                      {b.inquiry ? ` · from ${b.inquiry.referenceCode}` : ''}
                    </div>
                  </td>
                  <td>{b.trekkingPackage?.title || b.tourPackage?.title || 'Custom trip'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {b.preferredStartDate ? String(b.preferredStartDate).slice(0, 10) : 'Flexible'}
                  </td>
                  <td>{b.travelerCount}</td>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                    {b.quotedPriceAmount ? `${b.currency} ${Number(b.quotedPriceAmount).toLocaleString()}` : 'Not quoted'}
                  </td>
                  <td>{b.assignedTo?.fullName || 'Unassigned'}</td>
                  <td>
                    {canUpdate ? (
                      <select
                        value={b.status}
                        onChange={(e) => void handleStatusChange(b.id, e.target.value)}
                        className={`nht-status-pill nht-status-${b.status.toLowerCase()}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        {BOOKING_STATUSES.map((s) => (
                          <option key={s} value={s}>{humanizeEnum(s)}</option>
                        ))}
                      </select>
                    ) : (
                      <span className={`nht-status-pill nht-status-${b.status.toLowerCase()}`}>
                        {humanizeEnum(b.status)}
                      </span>
                    )}
                  </td>
                  <td>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(b)}>
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <Modal title={`Booking ${editing.referenceCode} — ${editing.customerName}`} maxWidth={680} onClose={() => setEditing(null)}>
          <div className="nht-contact-actions">
            <a className="nht-contact-btn" href={`mailto:${editing.email}?subject=${encodeURIComponent(`Your Namaste Hiking Trek Booking (${editing.referenceCode})`)}`}>
              <Mail size={15} />
              <span>Email Traveler</span>
            </a>
            {editing.phone && (
              <a
                className="nht-contact-btn whatsapp"
                href={`https://wa.me/${editing.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(`Namaste ${editing.customerName}, regarding your booking ${editing.referenceCode}.`)}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={15} />
                <span>WhatsApp</span>
              </a>
            )}
          </div>

          <form onSubmit={handleSaveEdit}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="bk-name">Traveler Name</label>
                <input id="bk-name" required value={eName} onChange={(e) => setEName(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="bk-phone">Phone / WhatsApp</label>
                <input id="bk-phone" value={ePhone} onChange={(e) => setEPhone(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="bk-country">Country</label>
                <input id="bk-country" value={eCountry} onChange={(e) => setECountry(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="bk-date">Preferred Start Date</label>
                <input id="bk-date" type="date" value={eStartDate} onChange={(e) => setEStartDate(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="bk-pax">Number of Travelers</label>
                <input id="bk-pax" type="number" min={1} max={100} value={ePax} onChange={(e) => setEPax(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="bk-status">Booking Status</label>
                <select id="bk-status" value={eStatus} onChange={(e) => setEStatus(e.target.value)}>
                  {BOOKING_STATUSES.map((s) => (
                    <option key={s} value={s}>{humanizeEnum(s)}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="bk-quote">Total Quoted Price</label>
                <input id="bk-quote" value={eQuoted} onChange={(e) => setEQuoted(e.target.value)} placeholder="e.g. 2900" />
              </div>
              <div className="form-field">
                <label htmlFor="bk-curr">Currency</label>
                <select id="bk-curr" value={eCurrency} onChange={(e) => setECurrency(e.target.value)}>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="NPR">NPR (रू)</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="bk-owner">Assigned Team Member</label>
                <select id="bk-owner" value={eAssignedToId} onChange={(e) => setEAssignedToId(e.target.value)}>
                  <option value="">Unassigned</option>
                  {staff.map((m) => (
                    <option key={m.id} value={m.id}>{m.fullName}</option>
                  ))}
                </select>
              </div>
            </div>

            {showCalc && (
              <div className="nht-calc-box">
                Estimated per person: <strong>{eCurrency} {(quotedNum / paxNum).toFixed(2)}</strong> ({paxNum} {paxNum === 1 ? 'traveler' : 'travelers'})
              </div>
            )}

            <div className="form-field">
              <label htmlFor="bk-req">Special Requests / Notes</label>
              <textarea id="bk-req" rows={3} value={eRequests} onChange={(e) => setERequests(e.target.value)} />
            </div>

            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Close</button>
              {canUpdate && (
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Booking'}
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
