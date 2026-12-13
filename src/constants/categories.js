export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salaire', icon: 'Briefcase', color: '#22c55e' },
  { id: 'freelance', label: 'Freelance', icon: 'Laptop', color: '#10b981' },
  { id: 'business', label: 'Business', icon: 'TrendingUp', color: '#34d399' },
  { id: 'investments', label: 'Investir', icon: 'LineChart', color: '#0a84ff' },
  { id: 'gift', label: 'Prime', icon: 'Gift', color: '#f59e0b' },
  { id: 'refund', label: 'Rembours.', icon: 'RotateCcw', color: '#06b6d4' },
  { id: 'rental', label: 'Loyer perçu', icon: 'Building2', color: '#6366f1' },
  { id: 'other_income', label: 'Autre', icon: 'PlusCircle', color: '#60a5fa' },
];

export const EXPENSE_ESSENTIAL_CATEGORIES = [
  { id: 'housing', label: 'Logement', icon: 'Home', color: '#6366f1', group: 'essential' },
  { id: 'food', label: 'Alimentation', icon: 'Utensils', color: '#f97316', group: 'essential' },
  { id: 'transport', label: 'Transport', icon: 'Car', color: '#3b82f6', group: 'essential' },
  { id: 'health', label: 'Santé', icon: 'HeartPulse', color: '#ec4899', group: 'essential' },
  { id: 'education', label: 'Éducation', icon: 'GraduationCap', color: '#14b8a6', group: 'essential' },
  { id: 'communication', label: 'Télécom', icon: 'Wifi', color: '#6366f1', group: 'essential' },
  { id: 'utilities', label: 'Factures', icon: 'Receipt', color: '#22c55e', group: 'essential' },
  { id: 'family', label: 'Famille', icon: 'Users', color: '#f59e0b', group: 'essential' },
];

export const EXPENSE_DISCRETIONARY_CATEGORIES = [
  { id: 'entertainment', label: 'Loisirs', icon: 'Gamepad2', color: '#ec4899', group: 'discretionary' },
  { id: 'shopping', label: 'Achats', icon: 'ShoppingBag', color: '#f59e0b', group: 'discretionary' },
  { id: 'subscriptions', label: 'Abonnements', icon: 'Repeat', color: '#6366f1', group: 'discretionary' },
  { id: 'restaurant', label: 'Resto & Café', icon: 'Coffee', color: '#ea580c', group: 'discretionary' },
  { id: 'travel', label: 'Voyage', icon: 'Plane', color: '#0ea5e9', group: 'discretionary' },
  { id: 'fitness', label: 'Sport', icon: 'Dumbbell', color: '#10b981', group: 'discretionary' },
  { id: 'gifts', label: 'Cadeaux', icon: 'Gift', color: '#eab308', group: 'discretionary' },
  { id: 'other_expense', label: 'Autres', icon: 'MoreHorizontal', color: '#817d7d', group: 'discretionary' },
];

export const EXPENSE_CATEGORIES = [
  ...EXPENSE_ESSENTIAL_CATEGORIES,
  ...EXPENSE_DISCRETIONARY_CATEGORIES,
  { id: 'debt', label: 'Dettes', icon: 'ArrowDownLeft', color: '#f43f5e' },
];

export const SUBSCRIPTION_CATEGORIES = [
  { id: 'streaming', label: 'Streaming', icon: 'Tv', color: '#ef4444' },
  { id: 'music', label: 'Musique', icon: 'Music', color: '#22c55e' },
  { id: 'cloud', label: 'Cloud & Stockage', icon: 'Cloud', color: '#3b82f6' },
  { id: 'internet', label: 'Internet & Télécom', icon: 'Wifi', color: '#f59e0b' },
  { id: 'hosting', label: 'Hébergement & Outils', icon: 'Server', color: '#0a84ff' },
  { id: 'fitness', label: 'Sport & Santé', icon: 'Dumbbell', color: '#10b981' },
  { id: 'other', label: 'Autre', icon: 'Layers', color: '#817d7d' },
];

export const VAULT_ICONS = [
  { id: 'ShieldCheck', label: 'Sécurité', color: '#22c55e' },
  { id: 'GraduationCap', label: 'Études', color: '#0a84ff' },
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
