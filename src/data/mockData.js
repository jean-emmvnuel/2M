export const INITIAL_USER = {
  id: 'usr_2m_local',
  fullName: 'Mon Profil 2M',
  firstName: 'Bienvenue',
  email: '',
  phone: '',
  country: 'Côte d’Ivoire',
  memberSince: new Date().toISOString(),
};

export const INITIAL_ACCOUNTS = [];

export const INITIAL_TRANSACTIONS = [];

export const INITIAL_VAULTS = [];

export const INITIAL_ALLOCATION_RULES = [
  { id: 'rule_daily', name: 'Dépenses quotidiennes', mode: 'percentage', value: 50, targetType: 'envelope', color: '#0a84ff' },
  { id: 'rule_savings', name: 'Épargne', mode: 'percentage', value: 20, targetType: 'envelope', color: '#22c55e' },
  { id: 'rule_projects', name: 'Projets & Loisirs', mode: 'percentage', value: 30, targetType: 'envelope', color: '#f59e0b' },
];

export const INITIAL_DEBTS = [];

export const INITIAL_SUBSCRIPTIONS = [];

export const INITIAL_BUDGETS = [];

export const INITIAL_NOTIFICATIONS = [];

export const INITIAL_PREFS = {
  currency: 'XOF',
  hideBalance: false,
  theme: 'light',
  notifications: {
    subscriptions: true,
    debts: true,
    savings: true,
    budgets: true,
    milestones: true,
  },
  security: {
    pinEnabled: false,
    biometricPrompt: false,
    autoHideOnLaunch: false,
  },
};

export function createInitialFinanceState() {
  return {
    user: INITIAL_USER,
    accounts: INITIAL_ACCOUNTS,
    transactions: INITIAL_TRANSACTIONS,
    vaults: INITIAL_VAULTS,
    allocationRules: INITIAL_ALLOCATION_RULES,
    debts: INITIAL_DEBTS,
    subscriptions: INITIAL_SUBSCRIPTIONS,
    budgets: INITIAL_BUDGETS,
    notifications: INITIAL_NOTIFICATIONS,
    prefs: INITIAL_PREFS,
  };
}
