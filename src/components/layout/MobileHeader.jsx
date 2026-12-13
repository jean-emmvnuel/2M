import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Eye, EyeOff, Plus, User } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { Logo } from '../ui/Logo';

const PAGE_TITLES = {
  '/dashboard': null,
  '/transactions': 'Opérations',
  '/accounts': 'Comptes & Wallets',
  '/savings': 'Coffres d’épargne',
  '/allocation': 'Répartition revenus',
  '/debts': 'Dettes & Prêts',
  '/subscriptions': 'Abonnements',
  '/budgets': 'Budgets mensuels',
  '/notifications': 'Rappels',
  '/analytics': 'Analytique',
  '/tools': 'Outils',
  '/profile': 'Profil & Paramètres',
};

export function MobileHeader() {
  const { pathname } = useLocation();
  const { unreadNotifications, prefs, toggleHideBalance, openQuickTx } = useFinance();
  const hideBalance = Boolean(prefs?.hideBalance);
  const title = PAGE_TITLES[pathname];

  return (
    <header className="apple-chrome sticky top-0 z-30 border-b border-white/[0.08] safe-top-bar">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="lg:hidden">
            {title ? (
              <h1 className="text-lg font-bold tracking-tight text-white">{title}</h1>
            ) : (
              <Logo size="sm" />
            )}
          </div>
          <div className="hidden lg:block">
            <h1 className="text-lg font-bold tracking-tight text-white">
              {title || 'Aperçu financier'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleHideBalance}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#222020] text-[#a8a3a3] transition-colors hover:text-white"
            aria-label={hideBalance ? 'Afficher les montants' : 'Masquer les montants'}
          >
            {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>

          <Link
            to="/notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#222020] text-[#a8a3a3] transition-colors hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadNotifications > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#9810e6] px-1 text-[10px] font-bold text-white">
                {unreadNotifications}
              </span>
            )}
          </Link>

          <Link
            to="/profile"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#222020] text-[#a8a3a3] transition-colors hover:text-white lg:hidden"
            aria-label="Profil"
          >
            <User className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => openQuickTx({ defaultType: 'expense' })}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#9810e6] px-3.5 py-2 text-xs font-semibold text-white shadow-accent transition-colors hover:bg-[#a82df0]"
          >
            <Plus className="h-4 w-4" />
            Ajouter une transaction
          </button>
        </div>
      </div>
    </header>
  );
}
