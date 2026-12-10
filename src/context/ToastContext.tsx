import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
  confirmAction: (options: ConfirmOptions) => Promise<boolean>;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    options: ConfirmOptions;
    resolve: (ok: boolean) => void;
  } | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 5000);
    },
    [dismissToast]
  );

  const confirmAction = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  const handleConfirmClose = (result: boolean) => {
    if (confirmState) {
      confirmState.resolve(result);
      setConfirmState(null);
    }
  };

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-[#ECFDF5] border-[#34D399] text-[#065F46]',
          icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-[#059669]" />,
        };
      case 'error':
        return {
          bg: 'bg-[#FEF2F2] border-[#F87171] text-[#991B1B]',
          icon: <XCircle className="h-5 w-5 shrink-0 text-[#DC2626]" />,
        };
      case 'warning':
        return {
          bg: 'bg-[#FFFBEB] border-[#FBBF24] text-[#92400E]',
          icon: <AlertTriangle className="h-5 w-5 shrink-0 text-[#D97706]" />,
        };
      default:
        return {
          bg: 'bg-[#F0F9FF] border-[#38BDF8] text-[#075985]',
          icon: <Info className="h-5 w-5 shrink-0 text-[#0284C7]" />,
        };
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, confirmAction }}>
      {children}

      {/* Accessible Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => {
          const st = getToastStyles(t.type);
          return (
            <div
              key={t.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-box transition-all ${st.bg}`}
            >
              {st.icon}
              <p className="flex-1 text-sm font-medium leading-snug">{t.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-0.5 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Confirmation Dialog */}
      {confirmState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="idl-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1614]/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#EADBC6] bg-white p-6 shadow-xl">
            <h3 id="idl-confirm-title" className="text-lg font-bold text-[#2D1614]">
              {confirmState.options.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5C3A35]">
              {confirmState.options.message}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => handleConfirmClose(false)}
                className="rounded-xl border border-[#EADBC6] bg-white px-4 py-2 text-sm font-semibold text-[#5C3A35] hover:bg-[#F6EFE4]"
              >
                {confirmState.options.cancelLabel || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmClose(true)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm ${
                  confirmState.options.danger
                    ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                    : 'bg-[#FF2E7E] hover:bg-[#E01B68]'
                }`}
              >
                {confirmState.options.confirmLabel || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider.');
  }
  return ctx;
}
