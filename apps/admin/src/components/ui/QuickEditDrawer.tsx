import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatApiError } from '../../lib/errorFormat';
import { useToast } from './ToastContext';

export interface QuickEditTarget {
  entityKind: 'trek' | 'tour';
  id: string;
  title: string;
  priceAmount: string;
  currency: string;
  durationDays: number;
  bestSeason?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  isFeatured: boolean;
  updatedAt?: string;
}

export function QuickEditDrawer({
  target,
  canPublish,
  onSaved,
  onOpenFullEditor,
  onClose,
}: {
  target: QuickEditTarget;
  canPublish: boolean;
  onSaved: () => void;
  onOpenFullEditor: () => void;
  onClose: () => void;
}) {
  const toast = useToast();
  const [title, setTitle] = useState(target.title);
  const [priceAmount, setPriceAmount] = useState(String(target.priceAmount));
  const [currency, setCurrency] = useState(target.currency || 'USD');
  const [durationDays, setDurationDays] = useState(String(target.durationDays));
  const [bestSeason, setBestSeason] = useState(target.bestSeason || '');
  const [status, setStatus] = useState(target.status);
  const [isFeatured, setIsFeatured] = useState(Boolean(target.isFeatured));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const base = target.entityKind === 'trek' ? '/api/v1/admin/packages' : '/api/v1/admin/tours';
    try {
      await apiRequest(`${base}/${target.id}`, {
        method: 'PATCH',
        body: {
          title: title.trim(),
          priceAmount: priceAmount.trim(),
          currency,
          durationDays: Math.max(1, Number(durationDays) || 1),
          bestSeason: bestSeason.trim() || null,
          status,
          isFeatured,
          ...(target.updatedAt ? { expectedUpdatedAt: target.updatedAt } : {}),
        },
      });
      toast.success(`Saved quick updates for "${title.trim()}".`);
      onSaved();
      onClose();
    } catch (err) {
      setError(formatApiError(err, 'Could not save quick updates.').message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="nht-drawer-backdrop" role="dialog" aria-modal="true" aria-label="Quick edit" onMouseDown={onClose}>
      <form className="nht-drawer-panel" onMouseDown={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="nht-drawer-header">
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#059669' }}>
              Quick Edit
            </div>
            <h2 style={{ margin: '2px 0 0', fontSize: '1.1rem', color: 'var(--nht-navy)' }}>{target.title}</h2>
          </div>
          <button type="button" className="nht-icon-btn" onClick={onClose} aria-label="Close drawer">
            <X size={18} />
          </button>
        </div>

        <div className="nht-drawer-body">
          {error && <div className="alert-error">{error}</div>}

          <div className="form-field">
            <label htmlFor="qe-title">Trip Title</label>
            <input id="qe-title" required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label htmlFor="qe-price">Price per person</label>
              <input id="qe-price" required value={priceAmount} onChange={(e) => setPriceAmount(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="qe-curr">Currency</label>
              <select id="qe-curr" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="NPR">NPR (रू)</option>
              </select>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label htmlFor="qe-days">Duration (days)</label>
              <input id="qe-days" type="number" min={1} max={90} required value={durationDays} onChange={(e) => setDurationDays(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="qe-status">Status</label>
              <select id="qe-status" value={status} onChange={(e) => setStatus(e.target.value as QuickEditTarget['status'])}>
                <option value="DRAFT">Draft (hidden)</option>
                {canPublish && <option value="PUBLISHED">Published (live)</option>}
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="qe-season">Best Season</label>
            <input id="qe-season" value={bestSeason} onChange={(e) => setBestSeason(e.target.value)} placeholder="Autumn (Sep–Nov) & Spring (Mar–May)" />
          </div>

          <div className="form-field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', margin: 0 }}>
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} style={{ width: 'auto' }} />
              Feature this trip on the homepage
            </label>
          </div>

          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--nht-border)' }}>
            <button type="button" className="btn btn-secondary" style={{ width: '100%' }} onClick={onOpenFullEditor}>
              Open Full Editor (Itinerary, Photos, FAQs…)
            </button>
          </div>
        </div>

        <div className="nht-drawer-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save Quick Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
