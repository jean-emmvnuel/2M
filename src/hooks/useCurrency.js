import { useCallback } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';

export function useCurrency() {
  const { prefs } = useFinance();
  const currency = prefs?.currency || 'XOF';
  const hideBalance = Boolean(prefs?.hideBalance);

  const fmt = useCallback(
    (amount, options = {}) => {
      const respectHidden = options.forceVisible ? false : options.hidden ?? hideBalance;
      return formatCurrency(amount, currency, { ...options, hidden: respectHidden });
    },
    [currency, hideBalance]
  );

  return { currency, hideBalance, fmt };
}
