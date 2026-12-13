import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Eye, EyeOff, Moon, Plus, Sun, User } from 'lucide-react';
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
  const { unreadNotifications, prefs, toggleHideBalance, updatePrefs, openQuickTx } = useFinance();
  const hideBalance = Boolean(prefs?.hideBalance);
  const isDark = prefs?.theme === 'dark';
  const title = PAGE_TITLES[pathname];

  const toggleTheme = () => {
    updatePrefs({ theme: isDark ? 'light' : 'dark' });
  };

  return (
    <header className="apple-chrome sticky top-0 z-30 border-b border-[var(--border-subtle)] safe-top-bar">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="lg:hidden">
            {title ? (
              <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">{title}</h1>
            ) : (
              <Logo size="sm" />
            )}
          </div>
          <div className="hidden lg:block">
            <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
              {title || 'Aperçu financier'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="pressable flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            title={isDark ? 'Mode clair' : 'Mode sombre'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleHideBalance}
            className="pressable flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label={hideBalance ? 'Afficher les montants' : 'Masquer les montants'}
          >
            {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>

          <Link
            to="/notifications"
            className="pressable relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadNotifications > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--brand-blue)] px-1 text-[10px] font-bold text-white">
                {unreadNotifications}
              </span>
            )}
          </Link>

          <Link
            to="/profile"
            className="pressable flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
            aria-label="Profil"
          >
            <User className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => openQuickTx({ defaultType: 'expense' })}
            className="btn-primary hidden sm:inline-flex px-3.5 py-2 text-xs"
          >
            <Plus className="h-4 w-4" />
            Ajouter une opération
          </button>
        </div>
      </div>
    </header>
  );
}
