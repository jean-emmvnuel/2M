import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { BOTTOM_NAV_ITEMS } from '../../constants/navigation';
import { useFinance } from '../../context/FinanceContext';

export function BottomNav() {
  const { openQuickTx } = useFinance();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:hidden">
      {/* Bouton d'action rapide flottant */}
      <div className="mx-auto flex max-w-lg justify-end px-4 pb-3">
        <button
          type="button"
          onClick={() => openQuickTx({ defaultType: 'expense' })}
          className="pressable pointer-events-auto flex items-center justify-center rounded-2xl border border-white/20 bg-[#9810e6] text-white shadow-accent hover:bg-[#a82df0]"
          style={{ width: '52px', height: '52px' }}
          aria-label="Ajouter une transaction"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>

      {/* Barre de navigation inférieure fixe (PWA safe-area + matériau translucide Apple) */}
      <nav
        aria-label="Navigation mobile"
        className="apple-chrome pointer-events-auto border-t border-white/[0.12] shadow-nav safe-bottom-nav"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-2 pt-2">
          {BOTTOM_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `pressable group relative flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 transition-colors ${
                    isActive ? 'text-white' : 'text-[#817d7d] hover:text-white/85'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="relative flex h-8 w-12 items-center justify-center rounded-xl">
                      {isActive && (
                        <motion.span
                          layoutId="bottomNavPill"
                          transition={{ type: 'spring', damping: 30, stiffness: 380 }}
                          className="absolute inset-0 rounded-xl border border-[#9810e6]/30 bg-[#9810e6]/20"
                        />
                      )}
                      <Icon
                        className={`relative z-10 h-5 w-5 ${isActive ? 'text-[#c084fc]' : ''}`}
                        strokeWidth={isActive ? 2.25 : 1.8}
                      />
                    </div>
                    <span
                      className={`text-[10px] font-medium tracking-[0.01em] ${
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
