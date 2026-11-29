import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useStudio();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] safe-bottom"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
            ? AlertCircle
            : Info;
        const iconColor =
          toast.type === 'success'
            ? 'text-[#2D6A4F] dark:text-[#74C69D]'
            : toast.type === 'error'
            ? 'text-[#A4243B] dark:text-[#F28482]'
            : 'text-[#8C6A34] dark:text-[#C8A468]';

        return (
          <div
            key={toast.id}
            className="flex items-start gap-3 p-4 bg-white dark:bg-[#151515] border border-[#DDD7CC] dark:border-[#2A2A2A] shadow-lg text-[#141311] dark:text-[#F3F1EC]"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#615B52] dark:text-[#A49D92] mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 text-[#6B655B] hover:text-[#141311] dark:text-[#9A9388] dark:hover:text-[#F3F1EC] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
