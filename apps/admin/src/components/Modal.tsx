import React, { useEffect } from 'react';

export function Modal({
  title,
  onClose,
  maxWidth,
  children,
}: {
  title: string;
  onClose: () => void;
  maxWidth?: number;
  children: React.ReactNode;
}) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="cms-modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="cms-modal" style={maxWidth ? { maxWidth } : undefined}>
        <div className="cms-modal-header">
          <h2 className="cms-modal-title">{title}</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            ✕ Close
          </button>
        </div>
        <div className="cms-modal-body">{children}</div>
      </div>
    </div>
  );
}
