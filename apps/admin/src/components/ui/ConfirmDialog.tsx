import { AlertTriangle } from 'lucide-react';
import { Modal } from '../Modal';

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal title={title} maxWidth={460} onClose={onCancel}>
      <div className="nht-confirm-body">
        {danger && (
          <div className="nht-confirm-icon">
            <AlertTriangle size={22} />
          </div>
        )}
        <p style={{ margin: 0, lineHeight: 1.55, color: 'var(--nht-text)' }}>{description}</p>
      </div>
      <div className="cms-modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
