import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  tone: ToastTone;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  pushToast: (opts: Omit<ToastItem, 'id'> & { durationMs?: number }) => void;
  success: (message: string, opts?: { actionLabel?: string; onAction?: () => void; durationMs?: number }) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ durationMs = 4500, ...item }: Omit<ToastItem, 'id'> & { durationMs?: number }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...item, id }]);
      if (durationMs > 0) {
        window.setTimeout(() => dismiss(id), durationMs);
      }
    },
    [dismiss]
  );

  const success = useCallback(
    (message: string, opts?: { actionLabel?: string; onAction?: () => void; durationMs?: number }) => {
      pushToast({ tone: 'success', message, ...opts });
    },
    [pushToast]
  );

  const error = useCallback(
    (message: string) => {
      pushToast({ tone: 'error', message, durationMs: 7000 });
    },
    [pushToast]
  );

  const info = useCallback(
    (message: string) => {
      pushToast({ tone: 'info', message });
    },
    [pushToast]
  );

  return (
    <ToastContext.Provider value={{ pushToast, success, error, info }}>
      {children}
      <div className="nht-toast-stack" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`nht-toast nht-toast-${toast.tone}`}>
            <span className="nht-toast-icon">
              {toast.tone === 'success' && <CheckCircle2 size={18} />}
              {toast.tone === 'error' && <AlertCircle size={18} />}
              {toast.tone === 'info' && <Info size={18} />}
            </span>
            <span className="nht-toast-message">{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                className="nht-toast-action"
                onClick={() => {
                  toast.onAction?.();
                  dismiss(toast.id);
                }}
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              className="nht-toast-close"
              aria-label="Dismiss notification"
              onClick={() => dismiss(toast.id)}
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
