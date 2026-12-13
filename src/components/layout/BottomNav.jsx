import React from 'react';
import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { BOTTOM_NAV_ITEMS } from '../../constants/navigation';
import { useFinance } from '../../context/FinanceContext';

export function BottomNav() {
  const { openQuickTx } = useFinance();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:hidden">
      {/* Floating quick-add transaction button */}
      <div className="mx-auto flex max-w-lg justify-end px-4 pb-3">
        <button
          type="button"
          onClick={() => openQuickTx({ defaultType: 'expense' })}
          className="pointer-events-auto flex h-13 w-13 items-center justify-center rounded-2xl bg-[#9810e6] text-white shadow-accent transition-transform duration-150 hover:bg-[#a82df0] active:scale-95"
          style={{ width: '52px', height: '52px' }}
          aria-label="Ajouter une transaction"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>

      {/* Fixed Bottom Navigation Bar (PWA safe-area aware) */}
      <nav
        aria-label="Navigation mobile"
        className="pointer-events-auto border-t border-white/10 bg-[#1a1919]/95 shadow-nav backdrop-blur-md safe-bottom-nav"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-2 pt-2">
          {BOTTOM_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `group flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 transition-colors ${
                    isActive ? 'text-white' : 'text-[#817d7d] hover:text-white/80'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`flex h-8 w-12 items-center justify-center rounded-xl transition-all duration-200 ${
                        isActive ? 'bg-[#9810e6]/20 text-[#c084fc]' : 'bg-transparent'
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.8} />
                    </div>
                    <span
                      className={`text-[10px] font-medium tracking-tight ${
                        isActive ? 'text-white' : 'text-[#817d7d]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
