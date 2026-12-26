import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed right-4 bottom-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const tone =
          toast.type === 'error'
            ? 'border-[#DC2626]/25 bg-white text-[#54352F]'
            : toast.type === 'info'
              ? 'border-[#EBD8C3] bg-white text-[#54352F]'
              : 'border-[#75DCCB]/70 bg-white text-[#54352F]';

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg shadow-[#54352F]/10 transition-all duration-200 ${tone}`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
            ) : toast.type === 'info' ? (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7C5B54]" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
            )}
            <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-[#7C5B54] transition-colors hover:bg-[#FFF5E9] hover:text-[#54352F]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
