import {
  Home,
  ArrowLeftRight,
  PiggyBank,
  Repeat,
  User,
  Wallet,
  PieChart,
  HandCoins,
  Target,
  Split,
  Bell,
} from 'lucide-react';

// 5 destinations principales pour la barre de navigation mobile (PWA)
export const BOTTOM_NAV_ITEMS = [
  { to: '/dashboard', label: 'Accueil', icon: Home },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/savings', label: 'Épargne', icon: PiggyBank },
  { to: '/subscriptions', label: 'Abonnements', icon: Repeat },
  { to: '/profile', label: 'Profil', icon: User },
];

// Navigation complète dans la barre latérale desktop
export const SIDEBAR_NAV_GROUPS = [
  {
    title: 'Vue d’ensemble',
    items: [
      { to: '/dashboard', label: 'Tableau de bord', icon: Home },
      { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
      { to: '/accounts', label: 'Comptes & Wallets', icon: Wallet },
      { to: '/analytics', label: 'Analytique', icon: PieChart },
    ],
  },
  {
    title: 'Planification',
    items: [
      { to: '/savings', label: 'Coffres d’épargne', icon: PiggyBank },
      { to: '/allocation', label: 'Répartition revenus', icon: Split },
      { to: '/budgets', label: 'Budgets', icon: Target },
    ],
  },
  {
    title: 'Engagements',
    items: [
      { to: '/subscriptions', label: 'Abonnements', icon: Repeat },
      { to: '/debts', label: 'Dettes & Prêts', icon: HandCoins },
      { to: '/notifications', label: 'Rappels', icon: Bell },
    ],
  },
  {
    title: 'Compte',
    items: [{ to: '/profile', label: 'Profil & Paramètres', icon: User }],
  },
];
