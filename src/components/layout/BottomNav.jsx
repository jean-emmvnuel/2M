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
          isActive ? 'text-[#c084fc]' : 'text-[#817d7d] hover:text-white/85'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.3 : 1.8} />
          <span className={`text-[10px] font-semibold tracking-[0.01em] ${isActive ? 'text-[#c084fc]' : 'text-[#817d7d]'}`}>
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
      style={{ paddingBottom: 'max(0.65rem, env(safe-area-inset-bottom))' }}
    >
      <nav
        aria-label="Navigation mobile"
        className="apple-chrome pointer-events-auto mx-auto grid max-w-md grid-cols-5 items-center rounded-[28px] border border-white/[0.11] px-2 py-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.6)]"
      >
        {LEFT_ITEMS.map((item) => (
          <NavItem key={item.to} item={item} />
        ))}

        {/* Bouton central surélevé pour ajout rapide */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => openQuickTx({ defaultType: 'expense' })}
            className="pressable -mt-5 flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-[#9810e6] text-white shadow-accent hover:bg-[#a82df0]"
            aria-label="Ajouter une opération"
          >
            <Plus className="h-7 w-7" strokeWidth={2.4} />
          </button>
        </div>

        {RIGHT_ITEMS.map((item) => (
          <NavItem key={item.to} item={item} />
        ))}
      </nav>
    </div>
  );
}
