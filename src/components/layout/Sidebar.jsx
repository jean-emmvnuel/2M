import React from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, Eye, EyeOff, Plus } from 'lucide-react';
import { SIDEBAR_NAV_GROUPS } from '../../constants/navigation';
import { useFinance } from '../../context/FinanceContext';
import { useCurrency } from '../../hooks/useCurrency';
import { Logo } from '../ui/Logo';

export function Sidebar() {
  const { totalBalance, unreadNotifications, openQuickTx, toggleHideBalance } = useFinance();
  const { fmt, hideBalance } = useCurrency();

  return (
    <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-[var(--border-subtle)] lg:bg-[var(--bg-primary)]">
      <div className="flex h-full flex-col px-4 py-6">
        <div className="px-2">
          <Logo size="md" showSubtitle />
        </div>

        <div className="surface-card mt-6 p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Solde disponible</span>
            <button
              type="button"
              onClick={toggleHideBalance}
              className="rounded-lg p-1 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              aria-label={hideBalance ? 'Afficher le solde' : 'Masquer le solde'}
            >
              {hideBalance ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
          <div className="mt-1.5 text-lg font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
            {fmt(totalBalance)}
          </div>
          <button
            type="button"
            onClick={() => openQuickTx({ defaultType: 'expense' })}
            className="btn-primary mt-3 w-full py-2.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            Nouvelle opération
          </button>
        </div>

        <nav aria-label="Navigation latérale" className="mt-6 flex-1 space-y-6 overflow-y-auto pr-1">
          {SIDEBAR_NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {group.title}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isNotifications = item.to === '/notifications';
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-[14px] px-3 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] font-semibold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] border border-transparent'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-3">
                            <Icon
                              className={`h-4 w-4 ${
                                isActive ? 'text-[var(--brand-blue)]' : 'text-[var(--text-secondary)]'
                              }`}
                            />
                            {item.label}
                          </span>
                          {isNotifications && unreadNotifications > 0 && (
                            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--brand-blue)] px-1.5 text-[10px] font-bold text-white">
                              {unreadNotifications}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
          <NavLink
            to="/notifications"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          >
            <span className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Alertes &amp; Rappels
            </span>
            {unreadNotifications > 0 && (
              <span className="text-[11px] font-semibold text-[var(--brand-blue)]">
                {unreadNotifications} nouv.
              </span>
            )}
          </NavLink>
        </div>
      </div>
    </aside>
  );
}
