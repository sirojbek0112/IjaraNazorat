import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-[110] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const Icon =
            toast.variant === 'success'
              ? CheckCircle2
              : toast.variant === 'warning'
                ? AlertTriangle
                : toast.variant === 'error'
                  ? XCircle
                  : Info;

          const accent =
            toast.variant === 'success'
              ? 'text-emerald-500'
              : toast.variant === 'warning'
                ? 'text-amber-500'
                : toast.variant === 'error'
                  ? 'text-rose-500'
                  : 'text-[#2563EB]';

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.94 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-white/95 p-3.5 shadow-xl shadow-[#101D32]/10 backdrop-blur-md dark:border-slate-700/70 dark:bg-[#101D32]/95"
            >
              <div className="flex items-start gap-3">
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${accent}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#101D32] dark:text-white">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-300">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Yopish"
                  className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 3.6, ease: 'linear' }}
                className="absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-[#2563EB]/70"
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
