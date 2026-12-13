import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1350);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="2m-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#1a1919] px-6 select-none"
          aria-hidden="true"
        >
          {/* Ambient purple aura */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 0.45, scale: 1.1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, #9810e6 0%, transparent 70%)' }}
          />

          {/* Apple-style squircle emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.72, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 320 }}
            className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-[26px] border border-white/15 bg-gradient-to-b from-[#272426] to-[#161515] shadow-[0_20px_50px_rgba(152,16,230,0.35)]"
          >
            <svg viewBox="0 0 64 64" fill="none" className="h-full w-full p-2.5">
              <defs>
                <linearGradient id="splashPurple" x1="32" y1="16" x2="50" y2="48" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#c084fc" />
                  <stop offset="60%" stopColor="#9810e6" />
                  <stop offset="100%" stopColor="#7a0cb8" />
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
                transition={{ duration: 0.55, ease: 'easeOut', delay: 0.1 }}
              />
              <motion.path
                d="M34.5 46V19.5L43.5 32.5L52.5 19.5V46"
                stroke="url(#splashPurple)"
                strokeWidth="5.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.22 }}
              />
            </svg>
          </motion.div>

          {/* Animated Brand Wordmark */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35, ease: 'easeOut' }}
            className="relative mt-5 text-center"
          >
            <div className="text-2xl font-extrabold tracking-[-0.03em] text-white">
              2<span className="text-[#c084fc]">M</span>
            </div>
            <div className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#817d7d]">
              Money Management
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
