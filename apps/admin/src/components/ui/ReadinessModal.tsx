import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Modal } from '../Modal';

interface ReadinessCheck {
  key: string;
  label: string;
  passed: boolean;
  hint: string;
}

interface ReadinessResponse {
  id: string;
  title: string;
  status: string;
  ready: boolean;
  score: number;
  passedCount: number;
  totalChecks: number;
  checks: ReadinessCheck[];
}

export function ReadinessModal({
  entityKind,
  entityId,
  title,
  canPublish,
  onPublish,
  onOpenEditor,
  onClose,
}: {
  entityKind: 'trek' | 'tour';
  entityId: string;
  title: string;
  canPublish: boolean;
  onPublish: () => void;
  onOpenEditor: () => void;
  onClose: () => void;
}) {
  const [data, setData] = useState<ReadinessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const base = entityKind === 'trek' ? '/api/v1/admin/packages' : '/api/v1/admin/tours';
    apiRequest<ReadinessResponse>(`${base}/${entityId}/readiness`)
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch(() => {
        if (active) setError('Could not run the readiness check right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [entityId, entityKind]);

  return (
    <Modal title={`Ready to Publish? — ${title}`} maxWidth={560} onClose={onClose}>
      {loading ? (
        <div className="nht-page-loading">Checking trip details…</div>
      ) : error || !data ? (
        <div className="alert-error">{error || 'Unable to check readiness.'}</div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--nht-navy)' }}>
              {data.passedCount} of {data.totalChecks} checks complete
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: data.score >= 75 ? '#059669' : '#d97706' }}>
              {data.score}%
            </div>
          </div>

          <div className="nht-ready-meter">
            <div className={`nht-ready-fill${data.score < 75 ? ' warn' : ''}`} style={{ width: `${data.score}%` }} />
          </div>

          <div className="nht-ready-list">
            {data.checks.map((chk) => (
              <div key={chk.key} className={`nht-ready-item${chk.passed ? ' pass' : ' fail'}`}>
                <span style={{ color: chk.passed ? '#059669' : '#d97706', flexShrink: 0, marginTop: 1 }}>
                  {chk.passed ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                </span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--nht-navy)' }}>{chk.label}</div>
                  {!chk.passed && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--nht-muted)', marginTop: 2 }}>{chk.hint}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="cms-modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onOpenEditor}>
              Edit Trip
            </button>
            {canPublish && data.status !== 'PUBLISHED' && (
              <button type="button" className="btn btn-primary" onClick={onPublish}>
                {data.ready ? 'Publish Live Now' : 'Publish Anyway'}
              </button>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
