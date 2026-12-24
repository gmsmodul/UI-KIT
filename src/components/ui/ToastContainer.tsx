import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-4 inset-x-4 sm:inset-x-auto sm:right-4 z-[9999] flex flex-col items-end gap-2 pointer-events-none no-print"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout={!prefersReduced}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.95, filter: 'blur(3px)' }
            }
            animate={
              prefersReduced
                ? { opacity: 1, transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] } }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: 'blur(0px)',
                    transition: { type: 'spring', stiffness: 440, damping: 28, mass: 0.78 },
                  }
            }
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0.12, ease: [0.23, 1, 0.32, 1] } }
                : {
                    opacity: 0,
                    y: 8,
                    scale: 0.96,
                    filter: 'blur(2px)',
                    transition: { duration: 0.13, ease: [0.23, 1, 0.32, 1] },
                  }
            }
            className="pointer-events-auto w-full sm:w-auto sm:min-w-[260px] bg-[#1C1D21]/95 dark:bg-[#252A34]/95 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-layered-float border border-white/10 dark:border-white/[0.15] flex items-center gap-3 text-[12.5px]"
          >
            {t.type === 'error' ? (
              <XCircle className="w-4 h-4 text-[#EF4444] shrink-0 animate-ui-check" />
            ) : t.type === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 animate-ui-check" />
            ) : t.type === 'info' ? (
              <Info className="w-4 h-4 text-[#ee2e65] shrink-0 animate-ui-check" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 animate-ui-check" />
            )}
            <div>
              <div className="font-semibold">{t.title}</div>
              <div className="text-white/75 text-[11.5px] leading-[1.45]">{t.message}</div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
