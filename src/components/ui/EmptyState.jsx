import React from 'react';

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="surface-card flex flex-col items-center justify-center px-6 py-12 text-center">
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#292727] text-[#9810e6]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-white">{title}</h3>
      {description && <p className="mt-1.5 max-w-xs text-sm text-[#817d7d]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
