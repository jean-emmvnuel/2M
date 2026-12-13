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
    iconColor: '#a855f7',
    badgeBg: 'rgba(168, 85, 247, 0.14)',
  },
  {
    to: '/analytics',
    title: 'Analytique',
    subtitle: 'Revenus, dépenses, flux',
    icon: PieChart,
    iconColor: '#3b82f6',
    badgeBg: 'rgba(59, 130, 246, 0.14)',
  },
  {
    to: '/budgets',
    title: 'Budgets',
    subtitle: 'Plafonds et alertes',
    icon: Target,
    iconColor: '#f59e0b',
    badgeBg: 'rgba(245, 158, 11, 0.14)',
  },
  {
    to: '/accounts',
    title: 'Comptes',
    subtitle: 'Espèces, Mobile Money...',
    icon: Wallet,
    iconColor: '#06b6d4',
    badgeBg: 'rgba(6, 182, 212, 0.14)',
  },
  {
    to: '/savings',
    title: 'Épargne',
    subtitle: 'Mettre de côté, retirer',
    icon: PiggyBank,
    iconColor: '#22c55e',
    badgeBg: 'rgba(34, 197, 94, 0.14)',
  },
  {
    to: '/subscriptions',
    title: 'Abonnements',
    subtitle: 'Paiements récurrents',
    icon: Repeat,
    iconColor: '#c084fc',
    badgeBg: 'rgba(152, 16, 230, 0.16)',
  },
  {
    to: '/debts',
    title: 'Dettes',
    subtitle: 'Emprunts et échéances',
    icon: HandCoins,
    iconColor: '#f43f5e',
    badgeBg: 'rgba(244, 63, 94, 0.14)',
  },
  {
    to: '/notifications',
    title: 'Rappels',
    subtitle: 'Alertes et notifications',
    icon: Bell,
    iconColor: '#eab308',
    badgeBg: 'rgba(234, 179, 8, 0.14)',
  },
  {
    to: '/profile',
    title: 'Profil',
    subtitle: 'Devise, export, sécurité',
    icon: User,
    iconColor: '#10b981',
    badgeBg: 'rgba(16, 185, 129, 0.14)',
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
        <h2 className="text-2xl font-extrabold tracking-[-0.025em] text-white">Outils</h2>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {TOOLS_GRID.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="pressable group flex min-h-[138px] flex-col justify-between rounded-[22px] border border-white/[0.06] bg-[#222020] p-4 transition-colors hover:border-[#9810e6]/40 hover:bg-[#262424]"
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full"
                style={{ backgroundColor: item.badgeBg, color: item.iconColor }}
              >
                <Icon className="h-5 w-5" strokeWidth={2} />
              </div>

              <div className="mt-5">
                <h3 className="text-[15px] font-bold tracking-[-0.015em] text-white">
                  {item.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-[#817d7d]">{item.subtitle}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </motion.div>
  );
}
