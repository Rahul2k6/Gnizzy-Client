import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-[calc(100vw-2rem)] w-[360px] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const toneStyles =
          t.tone === 'success'
            ? 'bg-[#172824] text-[#F5F4F0] border-[#D5AF76]/45'
            : t.tone === 'error'
            ? 'bg-[#4C1D1D] text-[#FAFAFA] border-[#994545]'
            : t.tone === 'warning'
            ? 'bg-[#3D311E] text-[#FAFAFA] border-[#D5AF76]'
            : 'bg-[#20372F] text-[#F5F4F0] border-white/15';

        const Icon =
          t.tone === 'success'
            ? CheckCircle2
            : t.tone === 'error' || t.tone === 'warning'
            ? AlertTriangle
            : Info;

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 border shadow-[0_12px_30px_rgba(23,40,36,0.22)] rounded-lg text-sm transition-all ${toneStyles}`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0 text-[#D5AF76]" strokeWidth={1.7} />
            <p className="flex-1 leading-snug">{t.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-[#F5F4F0]/60 hover:text-[#F5F4F0] shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
