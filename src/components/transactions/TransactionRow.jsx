import React from 'react';
import { ArrowLeftRight, PiggyBank } from 'lucide-react';
import { getCategoryById } from '../../constants/categories';
import { useCurrency } from '../../hooks/useCurrency';
import { formatRelativeDate } from '../../utils/formatters';
import { DynamicIcon } from '../ui/DynamicIcon';

export function TransactionRow({ transaction, accountName, onClick }) {
  const { fmt } = useCurrency();
  const cat = getCategoryById(transaction.category);

  const isIncome = transaction.type === 'income';
  const isTransfer = transaction.type === 'transfer';
  const isAllocation = transaction.type === 'allocation';

  const amountColor = isIncome
    ? 'text-emerald-400'
    : isTransfer || isAllocation
    ? 'text-[#c084fc]'
    : 'text-white';

  const prefix = isIncome ? '+' : isTransfer || isAllocation ? '' : '-';

  return (
    <button
      type="button"
      onClick={() => onClick?.(transaction)}
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-transparent px-3 py-3 text-left transition-colors hover:border-white/[0.06] hover:bg-[#292727]/60 active:bg-[#292727]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/[0.06]"
          style={{
            backgroundColor: isTransfer
              ? 'rgba(152, 16, 230, 0.14)'
              : isAllocation
              ? 'rgba(152, 16, 230, 0.18)'
              : `${cat.color}1a`,
            color: isTransfer || isAllocation ? '#c084fc' : cat.color,
          }}
        >
          {isTransfer ? (
            <ArrowLeftRight className="h-5 w-5" />
          ) : isAllocation ? (
            <PiggyBank className="h-5 w-5" />
          ) : (
            <DynamicIcon name={cat.icon} className="h-5 w-5" />
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{transaction.title}</p>
          <p className="mt-0.5 truncate text-xs text-[#817d7d]">
            {isTransfer
              ? 'Transfert interne'
              : isAllocation
              ? 'Allocation épargne'
              : cat.label}{' '}
            • {accountName || 'Compte'} • {formatRelativeDate(transaction.date)}
          </p>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className={`text-sm font-bold tabular-nums ${amountColor}`}>
          {prefix}
          {fmt(transaction.amount)}
        </p>
        <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[#817d7d]">
          {isIncome ? 'Revenu' : isTransfer ? 'Transfert' : isAllocation ? 'Épargne' : 'Dépense'}
        </p>
      </div>
    </button>
  );
}
