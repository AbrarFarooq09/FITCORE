import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useFitCore } from '../context/FitCoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useFitCore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
    >
      {toasts.map((t) => {
        const Icon =
          t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertCircle : Info;
        const borderColor =
          t.type === 'success'
            ? 'border-lime-600/40 dark:border-[#A3E635]/40'
            : t.type === 'error'
            ? 'border-rose-500/40'
            : 'border-slate-300 dark:border-slate-600/50';
        const iconColor =
          t.type === 'success'
            ? 'text-lime-700 dark:text-[#A3E635]'
            : t.type === 'error'
            ? 'text-rose-600 dark:text-rose-400'
            : 'text-sky-600 dark:text-sky-400';

        return (
          <div
            key={t.id}
            className={`flex items-start gap-3 rounded-xl border ${borderColor} bg-white dark:bg-[#121417] p-3.5 shadow-xl`}
          >
            <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${iconColor}`} />
            <p className="flex-1 text-xs leading-relaxed text-slate-900 dark:text-slate-100">{t.text}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
