import React from 'react';

export function Logo({ size = 'md', showSubtitle = false }) {
  const sizes = {
    sm: 'h-8 w-8 rounded-xl text-sm',
    md: 'h-10 w-10 rounded-[14px] text-base',
    lg: 'h-14 w-14 rounded-2xl text-2xl',
  };

  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`flex items-center justify-center border border-[#9810e6]/40 bg-[#222020] font-extrabold tracking-tight text-white shadow-accent ${sizes[size] || sizes.md}`}
      >
        <span>2</span>
        <span className="text-[#9810e6]">M</span>
      </div>
      <div>
        <div className="text-base font-bold tracking-tight text-white leading-none">
          2M <span className="font-medium text-[#817d7d]">Finance</span>
        </div>
        {showSubtitle && (
          <div className="mt-1 text-[11px] font-medium text-[#817d7d]">Money Management</div>
        )}
      </div>
    </div>
  );
}
