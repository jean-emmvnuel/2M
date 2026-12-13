export const ACCOUNT_TYPES = [
  { id: 'cash', label: 'Espèces', icon: 'Banknote', color: '#22c55e', badgeBg: 'bg-emerald-500/15 text-emerald-400' },
  { id: 'bank', label: 'Compte bancaire', icon: 'Landmark', color: '#3b82f6', badgeBg: 'bg-blue-500/15 text-blue-400' },
  { id: 'orange_money', label: 'Orange Money', icon: 'Smartphone', color: '#f97316', badgeBg: 'bg-orange-500/15 text-orange-400' },
  { id: 'wave', label: 'Wave', icon: 'Waves', color: '#06b6d4', badgeBg: 'bg-cyan-500/15 text-cyan-400' },
  { id: 'mtn_momo', label: 'MTN Mobile Money', icon: 'Smartphone', color: '#eab308', badgeBg: 'bg-yellow-500/15 text-yellow-400' },
  { id: 'custom', label: 'Autre compte', icon: 'Wallet', color: '#6e6e73', badgeBg: 'bg-zinc-500/15 text-zinc-500 dark:text-zinc-300' },
];

export function getAccountTypeMeta(typeId) {
  return ACCOUNT_TYPES.find((t) => t.id === typeId) || ACCOUNT_TYPES[ACCOUNT_TYPES.length - 1];
}
