import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ReceiptText, PiggyBank, LayoutGrid, Plus } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

const LEFT_ITEMS = [
  { to: '/dashboard', label: 'Accueil', icon: Home },
  { to: '/transactions', label: 'Opérations', icon: ReceiptText },
];

const RIGHT_ITEMS = [
  { to: '/savings', label: 'Épargne', icon: PiggyBank },
  { to: '/tools', label: 'Outils', icon: LayoutGrid },
];

function NavItem({ item }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `pressable flex flex-col items-center justify-center gap-1 py-1.5 transition-colors ${
          isActive
            ? 'text-[var(--brand-blue)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className="h-[22px] w-[22px] transition-transform duration-150"
            strokeWidth={1.9}
            fill={isActive ? 'currentColor' : 'none'}
            fillOpacity={isActive ? 0.16 : 0}
          />
          <span
            className={`text-[10px] font-semibold tracking-[0.01em] ${
              isActive ? 'text-[var(--brand-blue)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            {item.label}
          </span>
        </>
      )}
    </NavLink>
  );
}

export function BottomNav() {
  const { openQuickTx } = useFinance();

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 lg:hidden"
      style={{
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
        background: 'linear-gradient(to top, var(--bg-primary) 28%, transparent 100%)',
      }}
    >
      <nav
        aria-label="Navigation mobile"
        className="apple-chrome pointer-events-auto mx-auto grid max-w-md grid-cols-5 items-center rounded-[28px] border border-[var(--border-subtle)] px-2 py-1.5"
        style={{ boxShadow: 'var(--shadow-nav)' }}
      >
        {LEFT_ITEMS.map((item) => (
          <NavItem key={item.to} item={item} />
        ))}

        {/* Bouton central surélevé sobre et pro */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => openQuickTx({ defaultType: 'expense' })}
            className="pressable -mt-4 flex h-13 w-13 items-center justify-center rounded-full border border-white/15 bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_4px_14px_rgba(0,0,0,0.18)]"
            style={{ width: '52px', height: '52px' }}
            aria-label="Ajouter une opération"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} />
          </button>
        </div>

        {RIGHT_ITEMS.map((item) => (
          <NavItem key={item.to} item={item} />
        ))}
      </nav>
    </div>
  );
}
