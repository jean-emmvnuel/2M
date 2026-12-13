import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Split,
  PieChart,
  Target,
  Wallet,
  PiggyBank,
  Repeat,
  HandCoins,
  Bell,
  User,
} from 'lucide-react';

const TOOLS_GRID = [
  {
    to: '/allocation',
    title: 'Répartir',
    subtitle: 'Planifier depuis le salaire',
    icon: Split,
    iconColor: '#0a84ff',
    badgeBg: 'rgba(10, 132, 255, 0.12)',
  },
  {
    to: '/analytics',
    title: 'Analytique',
    subtitle: 'Revenus, dépenses, flux',
    icon: PieChart,
    iconColor: '#2563eb',
    badgeBg: 'rgba(37, 99, 235, 0.12)',
  },
  {
    to: '/budgets',
    title: 'Budgets',
    subtitle: 'Plafonds et alertes',
    icon: Target,
    iconColor: '#d97706',
    badgeBg: 'rgba(217, 119, 6, 0.12)',
  },
  {
    to: '/accounts',
    title: 'Comptes',
    subtitle: 'Espèces, Mobile Money...',
    icon: Wallet,
    iconColor: '#0891b2',
    badgeBg: 'rgba(8, 145, 178, 0.12)',
  },
  {
    to: '/savings',
    title: 'Épargne',
    subtitle: 'Mettre de côté, retirer',
    icon: PiggyBank,
    iconColor: '#16a34a',
    badgeBg: 'rgba(22, 163, 74, 0.12)',
  },
  {
    to: '/subscriptions',
    title: 'Abonnements',
    subtitle: 'Paiements récurrents',
    icon: Repeat,
    iconColor: '#4f46e5',
    badgeBg: 'rgba(79, 70, 229, 0.12)',
  },
  {
    to: '/debts',
    title: 'Dettes',
    subtitle: 'Emprunts et échéances',
    icon: HandCoins,
    iconColor: '#e11d48',
    badgeBg: 'rgba(225, 29, 72, 0.12)',
  },
  {
    to: '/notifications',
    title: 'Rappels',
    subtitle: 'Alertes et notifications',
    icon: Bell,
    iconColor: '#ca8a04',
    badgeBg: 'rgba(202, 138, 4, 0.12)',
  },
  {
    to: '/profile',
    title: 'Profil',
    subtitle: 'Thème, devise, sécurité',
    icon: User,
    iconColor: '#059669',
    badgeBg: 'rgba(5, 150, 105, 0.12)',
  },
];

export function ToolsPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-4"
    >
      <div className="px-0.5 lg:hidden">
        <h2 className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
          Outils
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {TOOLS_GRID.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="surface-card pressable flex min-h-[138px] flex-col justify-between rounded-[22px] p-4 hover:border-[var(--border-strong)]"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full"
                style={{ backgroundColor: item.badgeBg, color: item.iconColor }}
              >
                <Icon className="h-5 w-5" strokeWidth={2} />
              </div>

              <div className="mt-5">
                <h3 className="text-[15px] font-bold tracking-[-0.015em] text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">{item.subtitle}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </motion.div>
  );
}
