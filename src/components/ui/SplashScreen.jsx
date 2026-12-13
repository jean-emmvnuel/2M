import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="2m-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[var(--bg-primary)] px-6 pt-safe pb-safe select-none"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.76, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 360 }}
            className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-[26px] border border-slate-900/10 bg-gradient-to-b from-[#1E293B] to-[#0F172A] shadow-[0_18px_45px_rgba(37,99,235,0.22)] dark:border-white/15"
          >
            <svg viewBox="0 0 64 64" fill="none" className="h-full w-full p-2.5">
              <defs>
                <linearGradient id="splashCobalt" x1="32" y1="16" x2="50" y2="48" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#60A5FA" />
                  <stop offset="100%" stopColor="#2563EB" />
                </linearGradient>
              </defs>
              <motion.path
                d="M12 24.5C12 20.5 15.2 18 19.8 18C24.4 18 27.6 20.6 27.6 24.4C27.6 27.8 25.4 30.2 21.2 33.2L12.5 39.8V46H28.5"
                stroke="#ffffff"
                strokeWidth="5.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: 0.08 }}
              />
              <motion.path
                d="M34.5 46V19.5L43.5 32.5L52.5 19.5V46"
                stroke="url(#splashCobalt)"
                strokeWidth="5.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.55, ease: 'easeOut', delay: 0.2 }}
              />
            </svg>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.32, ease: 'easeOut' }}
            className="relative mt-5 text-center"
          >
            <div className="text-2xl font-extrabold tracking-[-0.03em] text-[var(--text-primary)]">
              2<span className="text-[var(--brand-blue)]">M</span>
            </div>
            <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--text-secondary)]">
              Money Management
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
