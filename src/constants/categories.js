export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salaire', icon: 'Briefcase', color: '#22c55e' },
  { id: 'freelance', label: 'Freelance', icon: 'Laptop', color: '#10b981' },
  { id: 'business', label: 'Business', icon: 'TrendingUp', color: '#34d399' },
  { id: 'investments', label: 'Investissements', icon: 'LineChart', color: '#9810e6' },
  { id: 'gift', label: 'Prime & Cadeau', icon: 'Gift', color: '#f59e0b' },
  { id: 'other_income', label: 'Autre revenu', icon: 'PlusCircle', color: '#60a5fa' },
];

export const EXPENSE_CATEGORIES = [
  { id: 'food', label: 'Alimentation', icon: 'Utensils', color: '#f97316' },
  { id: 'transport', label: 'Transport', icon: 'Car', color: '#3b82f6' },
  { id: 'housing', label: 'Logement', icon: 'Home', color: '#8b5cf6' },
  { id: 'entertainment', label: 'Loisirs', icon: 'Film', color: '#ec4899' },
  { id: 'health', label: 'Santé', icon: 'HeartPulse', color: '#ef4444' },
  { id: 'shopping', label: 'Shopping', icon: 'ShoppingBag', color: '#eab308' },
  { id: 'utilities', label: 'Factures & Énergie', icon: 'Zap', color: '#06b6d4' },
  { id: 'education', label: 'Éducation', icon: 'GraduationCap', color: '#a855f7' },
  { id: 'subscriptions', label: 'Abonnements', icon: 'Repeat', color: '#9810e6' },
  { id: 'debt', label: 'Remboursement dette', icon: 'ArrowDownLeft', color: '#f43f5e' },
  { id: 'other_expense', label: 'Autre dépense', icon: 'MoreHorizontal', color: '#817d7d' },
];

export const SUBSCRIPTION_CATEGORIES = [
  { id: 'streaming', label: 'Streaming', icon: 'Tv', color: '#ef4444' },
  { id: 'music', label: 'Musique', icon: 'Music', color: '#22c55e' },
  { id: 'cloud', label: 'Cloud & Stockage', icon: 'Cloud', color: '#3b82f6' },
  { id: 'internet', label: 'Internet & Télécom', icon: 'Wifi', color: '#f59e0b' },
  { id: 'hosting', label: 'Hébergement & Outils', icon: 'Server', color: '#9810e6' },
  { id: 'fitness', label: 'Sport & Santé', icon: 'Dumbbell', color: '#10b981' },
  { id: 'other', label: 'Autre', icon: 'Layers', color: '#817d7d' },
];

export const VAULT_ICONS = [
  { id: 'ShieldCheck', label: 'Sécurité', color: '#22c55e' },
  { id: 'GraduationCap', label: 'Études', color: '#9810e6' },
  { id: 'Car', label: 'Véhicule', color: '#3b82f6' },
  { id: 'Plane', label: 'Voyage', color: '#f59e0b' },
  { id: 'Laptop', label: 'Tech', color: '#a855f7' },
  { id: 'Home', label: 'Logement', color: '#10b981' },
  { id: 'Heart', label: 'Famille', color: '#ec4899' },
  { id: 'TrendingUp', label: 'Projet', color: '#06b6d4' },
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export function getCategoryById(id) {
  return (
    ALL_CATEGORIES.find((c) => c.id === id) ||
    SUBSCRIPTION_CATEGORIES.find((c) => c.id === id) || {
      id: id || 'other',
      label: id ? id.replace(/_/g, ' ') : 'Général',
      icon: 'Tag',
      color: '#817d7d',
    }
  );
}
