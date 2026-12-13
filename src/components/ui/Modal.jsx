import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const handleDragEnd = (_event, info) => {
    if (info.velocity.y > 450 || info.offset.y > 120) {
      onClose?.();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[4px] dark:bg-black/75"
          />
          <motion.div
            initial={{ opacity: 0, y: 48, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 48, scale: 0.98 }}
            transition={{ type: 'spring', damping: 32, stiffness: 380, mass: 0.85 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
            className={`relative z-10 w-full ${maxWidth} max-h-[90dvh] overflow-y-auto rounded-t-[28px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 pb-safe shadow-2xl sm:rounded-[24px] sm:p-6`}
            role="dialog"
            aria-modal="true"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 cursor-grab rounded-full bg-[var(--border-strong)] active:cursor-grabbing sm:hidden" />

            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                {title && (
                  <h2 className="text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                    {title}
                  </h2>
                )}
                {subtitle && <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="pressable rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Fermer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
