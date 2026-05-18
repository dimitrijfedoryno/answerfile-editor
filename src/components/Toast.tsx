'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function Toasts() {
  const { state, dispatch } = useApp();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm">
      <AnimatePresence mode="popLayout">
        {state.toasts.map((toast) => {
          const icons = {
            success: <CheckCircle size={20} className="text-success" />,
            error: <XCircle size={20} className="text-danger" />,
            info: <Info size={20} className="text-accent" />,
          };
          const borderColors = {
            success: 'border-success/30',
            error: 'border-danger/30',
            info: 'border-accent/30',
          };

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              layout
              className={`flex items-start gap-3 p-4 rounded-xl border ${borderColors[toast.type]} bg-surface/95 backdrop-blur-sm shadow-xl shadow-black/30`}
            >
              <span className="mt-0.5 shrink-0">{icons[toast.type]}</span>
              <p className="text-sm text-text flex-1">{toast.message}</p>
              <button
                onClick={() =>
                  dispatch({ type: 'REMOVE_TOAST', payload: toast.id })
                }
                className="shrink-0 text-text-dim hover:text-text transition-colors"
              >
                <X size={16} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
