import React from 'react';

export function Logo({ size = 'md', showSubtitle = false }) {
  const sizes = {
    sm: 'h-8 w-8 rounded-[10px]',
    md: 'h-10 w-10 rounded-[13px]',
    lg: 'h-14 w-14 rounded-[18px]',
  };

  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-slate-900/10 bg-gradient-to-b from-[#1E293B] to-[#0F172A] shadow-sm dark:border-white/15 ${sizes[size] || sizes.md}`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full p-1.5" aria-hidden="true">
          <defs>
            <linearGradient id="logoCobalt" x1="32" y1="16" x2="50" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          <path
            d="M12 24.5C12 20.5 15.2 18 19.8 18C24.4 18 27.6 20.6 27.6 24.4C27.6 27.8 25.4 30.2 21.2 33.2L12.5 39.8V46H28.5"
            stroke="#ffffff"
            strokeWidth="5.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M34.5 46V19.5L43.5 32.5L52.5 19.5V46"
            stroke="url(#logoCobalt)"
            strokeWidth="5.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div>
        <div className="text-base font-bold tracking-[-0.02em] text-[var(--text-primary)] leading-none">
          2M <span className="font-medium text-[var(--text-secondary)]">Finance</span>
        </div>
        {showSubtitle && (
          <div className="mt-1 text-[11px] font-medium tracking-[0.01em] text-[var(--text-secondary)]">
            Money Management
          </div>
        )}
      </div>
    </div>
  );
}
