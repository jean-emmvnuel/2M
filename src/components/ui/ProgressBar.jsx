import React from 'react';

export function ProgressBar({ value = 0, color = 'var(--brand-blue)', height = 'h-2', className = '' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={`w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/10 ${height} ${className}`}>
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  );
}
