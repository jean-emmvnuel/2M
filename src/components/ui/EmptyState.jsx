import React from 'react';
import { Mascot2M } from './Mascot2M';

export function EmptyState({ icon: Icon, title, description, action, showMascot = true }) {
  return (
    <div className="surface-card flex flex-col items-center justify-center px-6 py-12 text-center">
      {showMascot ? (
        <Mascot2M mood="happy" className="mb-3 h-20 w-20" />
      ) : (
        Icon && (
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--brand-blue)]">
            <Icon className="h-6 w-6" />
          </div>
        )
      )}
      <h3 className="text-base font-bold text-[var(--text-primary)]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
