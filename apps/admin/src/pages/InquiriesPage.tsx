import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ArrowRightCircle, Clock, Mail, MessageCircle, Phone } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Modal } from '../components/Modal';
import { useToast } from '../components/ui/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError, formatRelativeTime, humanizeEnum } from '../lib/errorFormat';

const INQUIRY_STATUSES = ['NEW', 'CONTACTED', 'IN_PROGRESS', 'QUOTED', 'CONFIRMED', 'CLOSED', 'SPAM'] as const;

interface StaffOption {
  id: string;
  fullName: string;
  roles: string[];
}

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

function isOverdue(row: InquiryRow): boolean {
  if (row.status !== 'NEW') return false;
  return Date.now() - new Date(row.createdAt).getTime() > 24 * 60 * 60 * 1000;
}

function toWhatsAppHref(phone: string, customerName: string, refCode: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const text = encodeURIComponent(`Namaste ${customerName}, thank you for contacting Namaste Hiking Trek (Ref: ${refCode}).`);
  return `https://wa.me/${digits}?text=${text}`;
}

export function InquiriesPage() {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const canUpdate = hasPermission('inquiries:update');
  const canAssign = hasPermission('inquiries:assign');
  const canConvert = canUpdate && hasPermission('bookings:update');

  const [rows, setRows] = useState<InquiryRow[]>([]);
  const [staff, setStaff] = useState<StaffOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [search, setSearch] = useState(searchParams.get('q') || '');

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
  const [eAssignedToId, setEAssignedToId] = useState('');
  const [newNote, setNewNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);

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
      setError(formatApiError(err, 'Could not load customer inquiries.').message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  useEffect(() => {
    apiRequest<StaffOption[]>('/api/v1/admin/users/assignable')
      .then((res) => setStaff(res.data || []))
      .catch(() => {});
  }, []);

  async function openEdit(id: string) {
    setError(null);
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
      setEAssignedToId(d.assignedTo?.id || '');
      setNewNote('');
    } catch (err) {
      toast.error(formatApiError(err, 'Could not open this inquiry.').message);
    }
  }

  async function handleQuickStatus(id: string, status: string) {
    try {
      await apiRequest(`/api/v1/admin/inquiries/${id}/status`, { method: 'PATCH', body: { status } });
      toast.success(`Status updated to ${humanizeEnum(status)}.`);
      await loadInquiries();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not update status.').message);
    }
  }

  async function handleQuickAssign(id: string, assignedToId: string) {
    try {
      await apiRequest(`/api/v1/admin/inquiries/${id}/assign`, {
        method: 'PATCH',
        body: { assignedToId: assignedToId || null },
      });
      toast.success(assignedToId ? 'Team member assigned.' : 'Owner cleared.');
      await loadInquiries();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not assign team member.').message);
    }
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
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
      if (canAssign && eAssignedToId !== (editing.assignedTo?.id || '')) {
        await apiRequest(`/api/v1/admin/inquiries/${editing.id}/assign`, {
          method: 'PATCH',
          body: { assignedToId: eAssignedToId || null },
        });
      }
      if (newNote.trim()) {
        await apiRequest(`/api/v1/admin/inquiries/${editing.id}/notes`, {
          method: 'POST',
          body: { note: newNote.trim(), isInternal: true },
        });
      }
      toast.success(`Saved updates for ${editing.customerName}.`);
      setEditing(null);
      await loadInquiries();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not save changes.').message);
    } finally {
      setSaving(false);
    }
  }

  async function handleConvertToBooking() {
    if (!editing) return;
    setConverting(true);
    try {
      const res = await apiRequest<{ referenceCode: string }>(`/api/v1/admin/inquiries/${editing.id}/convert-to-booking`, {
        method: 'POST',
      });
      toast.success(`Created booking ${res.data.referenceCode} from this inquiry.`, {
        actionLabel: 'Open Bookings',
        onAction: () => navigate('/bookings'),
        durationMs: 7000,
      });
      setEditing(null);
      await loadInquiries();
    } catch (err) {
      toast.error(formatApiError(err, 'Could not convert this inquiry to a booking.').message);
    } finally {
      setConverting(false);
    }
  }

  return (
    <div>
      <div className="cms-page-header">
        <div>
          <h1 className="cms-page-title">Customer Inquiries</h1>
          <p className="cms-page-subtitle">Respond quickly, assign an owner, add team notes, and turn ready leads into bookings in one click.</p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="nht-pill-bar">
        <button type="button" className={`nht-pill-btn${statusFilter === '' ? ' active' : ''}`} onClick={() => setStatusFilter('')}>
          All
        </button>
        {INQUIRY_STATUSES.map((s) => (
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
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <input
            type="search"
            placeholder="Search by customer name, email, or reference code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: '1 1 280px', padding: '9px 12px', border: '1px solid var(--nht-border)', borderRadius: 8 }}
          />
        </div>

        {loading ? (
          <div className="nht-page-loading">Loading customer messages…</div>
        ) : rows.length === 0 ? (
          <div className="nht-empty-state">
            <h3>No inquiries found</h3>
            <p style={{ margin: 0 }}>Try clearing the status filter or search text.</p>
          </div>
        ) : (
          <table className="cms-table">
            <thead>
              <tr>
                <th>Traveler</th>
                <th>Trip Interest</th>
                <th>Received</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {row.customerName}
                      {isOverdue(row) && (
                        <span className="nht-overdue-tag">
                          <Clock size={11} /> 24h+
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)' }}>
                      {row.referenceCode} · {row.email}
                    </div>
                  </td>
                  <td>
                    <div>{row.packageNameSnapshot || 'General inquiry'}</div>
                    {(row.travelerCount || row.preferredTravelDate) && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--nht-muted)' }}>
                        {row.travelerCount ? `${row.travelerCount} travelers` : ''}
                        {row.travelerCount && row.preferredTravelDate ? ' · ' : ''}
                        {row.preferredTravelDate ? String(row.preferredTravelDate).slice(0, 10) : ''}
                      </div>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--nht-muted)', fontSize: '0.84rem' }}>
                    {formatRelativeTime(row.createdAt)}
                  </td>
                  <td>
                    {canAssign ? (
                      <select
                        value={row.assignedTo?.id || ''}
                        onChange={(e) => void handleQuickAssign(row.id, e.target.value)}
                        style={{ padding: '5px 8px', border: '1px solid var(--nht-border)', borderRadius: 6, fontSize: '0.82rem' }}
                      >
                        <option value="">Unassigned</option>
                        {staff.map((m) => (
                          <option key={m.id} value={m.id}>{m.fullName}</option>
                        ))}
                      </select>
                    ) : (
                      <span>{row.assignedTo?.fullName || 'Unassigned'}</span>
                    )}
                  </td>
                  <td>
                    {canUpdate ? (
                      <select
                        value={row.status}
                        onChange={(e) => void handleQuickStatus(row.id, e.target.value)}
                        className={`nht-status-pill nht-status-${row.status.toLowerCase()}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        {INQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>{humanizeEnum(s)}</option>
                        ))}
                      </select>
                    ) : (
                      <span className={`nht-status-pill nht-status-${row.status.toLowerCase()}`}>
                        {humanizeEnum(row.status)}
                      </span>
                    )}
                  </td>
                  <td>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => void openEdit(row.id)}>
                      Open{row._count?.notes ? ` (${row._count.notes})` : ''}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <Modal title={`${editing.customerName} — ${editing.referenceCode}`} maxWidth={720} onClose={() => setEditing(null)}>
          <div className="nht-contact-actions">
            <a className="nht-contact-btn" href={`mailto:${editing.email}?subject=${encodeURIComponent(`Namaste Hiking Trek — Ref ${editing.referenceCode}`)}`}>
              <Mail size={15} />
              <span>Reply by Email</span>
            </a>
            {editing.phone && (
              <>
                <a className="nht-contact-btn whatsapp" href={toWhatsAppHref(editing.phone, editing.customerName, editing.referenceCode)} target="_blank" rel="noreferrer">
                  <MessageCircle size={15} />
                  <span>Chat on WhatsApp</span>
                </a>
                <a className="nht-contact-btn" href={`tel:${editing.phone}`}>
                  <Phone size={15} />
                  <span>Call</span>
                </a>
              </>
            )}
            {canConvert && editing.status !== 'CONFIRMED' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                disabled={converting}
                onClick={() => void handleConvertToBooking()}
              >
                <ArrowRightCircle size={15} />
                <span>{converting ? 'Converting…' : 'Convert to Booking'}</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSaveEdit}>
            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="inq-name">Customer Name</label>
                <input id="inq-name" required value={eName} onChange={(e) => setEName(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="inq-email">Email</label>
                <input id="inq-email" type="email" required value={eEmail} onChange={(e) => setEEmail(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="inq-phone">Phone / WhatsApp</label>
                <input id="inq-phone" value={ePhone} onChange={(e) => setEPhone(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="inq-country">Country</label>
                <input id="inq-country" value={eCountry} onChange={(e) => setECountry(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="inq-pkg">Interested Trip</label>
                <input id="inq-pkg" value={ePkg} onChange={(e) => setEPkg(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="inq-pax">Travelers</label>
                <input id="inq-pax" type="number" min={1} max={100} value={eTravelers} onChange={(e) => setETravelers(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="inq-date">Preferred Date</label>
                <input id="inq-date" type="date" value={eDate} onChange={(e) => setEDate(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="inq-status">Status</label>
                <select id="inq-status" value={eStatus} onChange={(e) => setEStatus(e.target.value)}>
                  {INQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>{humanizeEnum(s)}</option>
                  ))}
                </select>
              </div>
              {canAssign && (
                <div className="form-field">
                  <label htmlFor="inq-owner">Assigned Team Member</label>
                  <select id="inq-owner" value={eAssignedToId} onChange={(e) => setEAssignedToId(e.target.value)}>
                    <option value="">Unassigned</option>
                    {staff.map((m) => (
                      <option key={m.id} value={m.id}>{m.fullName}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="inq-msg">Customer Message</label>
              <textarea id="inq-msg" rows={4} value={eMessage} onChange={(e) => setEMessage(e.target.value)} />
            </div>

            {editing.notes && editing.notes.length > 0 && (
              <div style={{ marginBottom: 14, padding: 12, background: 'var(--nht-bg)', borderRadius: 8 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--nht-navy)', marginBottom: 8 }}>
                  Team Notes (Private)
                </div>
                {editing.notes.map((n) => (
                  <div key={n.id} style={{ fontSize: '0.84rem', marginBottom: 8, paddingBottom: 8, borderBottom: '1px solid var(--nht-border)' }}>
                    <div>{n.note}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--nht-muted)', marginTop: 2 }}>
                      {n.author?.fullName || 'Team'} · {formatRelativeTime(n.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="inq-note">Add a Private Team Note (optional)</label>
              <textarea
                id="inq-note"
                rows={2}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="e.g. Sent October EBC quote by email, waiting for flight confirmation."
              />
            </div>

            <div className="cms-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Close</button>
              {canUpdate && (
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Updates'}
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
