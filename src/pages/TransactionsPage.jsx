import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Edit3, Plus, Search, Trash2, Calendar, Filter } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useCurrency } from '../hooks/useCurrency';
import { useToast } from '../context/ToastContext';
import { ALL_CATEGORIES, getCategoryById } from '../constants/categories';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { formatShortDate } from '../utils/formatters';
import { sumAmounts } from '../utils/finance';

const TYPE_LABELS = {
  all: 'Tout',
  income: 'Revenus',
  expense: 'Dépenses',
  transfer: 'Transferts',
  allocation: 'Épargne',
};

export function TransactionsPage() {
  const { transactions, accounts, openQuickTx, deleteTransaction } = useFinance();
  const { fmt } = useCurrency();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedTx, setSelectedTx] = useState(null);
  const [confirmDeleteTx, setConfirmDeleteTx] = useState(null);

  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a.name])), [accounts]);

  const filtered = useMemo(() => {
    const now = new Date();
    return transactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;

        if (dateFilter !== 'all') {
          const txDate = new Date(tx.date);
          if (dateFilter === 'this_month') {
            if (
              txDate.getFullYear() !== now.getFullYear() ||
              txDate.getMonth() !== now.getMonth()
            ) {
              return false;
            }
          } else if (dateFilter === 'last_7') {
            const diff = (now - txDate) / (1000 * 60 * 60 * 24);
            if (diff > 7) return false;
          } else if (dateFilter === 'last_30') {
            const diff = (now - txDate) / (1000 * 60 * 60 * 24);
            if (diff > 30) return false;
          }
        }

        if (search.trim()) {
          const q = search.toLowerCase();
          const matchTitle = tx.title?.toLowerCase().includes(q);
          const matchDesc = tx.description?.toLowerCase().includes(q);
          const matchCat = getCategoryById(tx.category).label.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchCat) return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, typeFilter, categoryFilter, dateFilter, search]);

  const summary = useMemo(() => {
    const income = sumAmounts(
      filtered.filter((t) => t.type === 'income'),
      (t) => t.amount
    );
    const expenses = sumAmounts(
      filtered.filter((t) => t.type === 'expense'),
      (t) => t.amount
    );
    return { income, expenses, net: income - expenses };
  }, [filtered]);

  const handleConfirmDelete = () => {
    if (!confirmDeleteTx) return;
    const res = deleteTransaction(confirmDeleteTx.id);
    if (res.ok) {
      showToast('Transaction supprimée et solde ajusté', 'success');
      if (selectedTx?.id === confirmDeleteTx.id) setSelectedTx(null);
    } else {
      showToast(res.error || 'Impossible de supprimer la transaction', 'error');
    }
    setConfirmDeleteTx(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Historique des transactions</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {filtered.length} opération(s) correspondant aux filtres
          </p>
        </div>
        <button
          type="button"
          onClick={() => openQuickTx({ defaultType: 'expense' })}
          className="btn-primary py-2.5 text-xs sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          Nouvelle transaction
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="surface-card p-3.5">
          <p className="text-[11px] text-[var(--text-secondary)]">Revenus</p>
          <p className="mt-1 text-sm font-bold text-emerald-400 tabular-nums sm:text-base">
            +{fmt(summary.income)}
          </p>
        </div>
        <div className="surface-card p-3.5">
          <p className="text-[11px] text-[var(--text-secondary)]">Dépenses</p>
          <p className="mt-1 text-sm font-bold text-[var(--text-primary)] tabular-nums sm:text-base">
            -{fmt(summary.expenses)}
          </p>
        </div>
        <div className="surface-card p-3.5">
          <p className="text-[11px] text-[var(--text-secondary)]">Flux net</p>
          <p
            className={`mt-1 text-sm font-bold tabular-nums sm:text-base ${
              summary.net >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {fmt(summary.net, { signed: true })}
          </p>
        </div>
      </div>

      <div className="surface-card space-y-3 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par titre, catégorie ou description..."
            className="input-field pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['all', 'income', 'expense', 'transfer', 'allocation'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                typeFilter === t
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-field pl-9 text-xs"
            >
              <option value="all">Toutes les catégories</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input-field pl-9 text-xs"
            >
              <option value="all">Toutes les dates</option>
              <option value="this_month">Ce mois-ci</option>
              <option value="last_7">7 derniers jours</option>
              <option value="last_30">30 derniers jours</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Aucune transaction trouvée"
          description="Réinitialisez vos filtres ou ajoutez une nouvelle opération."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('all');
                setCategoryFilter('all');
                setDateFilter('all');
              }}
              className="btn-secondary text-xs"
            >
              Réinitialiser les filtres
            </button>
          }
        />
      ) : (
        <div className="surface-card divide-y divide-[var(--border-subtle)] p-2">
          {filtered.map((tx) => (
            <TransactionRow
              key={tx.id}
              transaction={tx}
              accountName={accountMap.get(tx.accountId)}
              onClick={setSelectedTx}
            />
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        title="Détails de la transaction"
        subtitle={selectedTx ? formatShortDate(selectedTx.date) : ''}
      >
        {selectedTx && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-center">
              <p className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                {TYPE_LABELS[selectedTx.type] || selectedTx.type}
              </p>
              <p
                className={`mt-1 text-3xl font-extrabold tabular-nums ${
                  selectedTx.type === 'income' ? 'text-emerald-400' : 'text-[var(--text-primary)]'
                }`}
              >
                {selectedTx.type === 'income' ? '+' : selectedTx.type === 'expense' ? '-' : ''}
                {fmt(selectedTx.amount)}
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{selectedTx.title}</p>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Catégorie</span>
                <span className="font-medium text-[var(--text-primary)]">
                  {getCategoryById(selectedTx.category).label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Compte</span>
                <span className="font-medium text-[var(--text-primary)]">
                  {accountMap.get(selectedTx.accountId) || 'Compte'}
                </span>
              </div>
              {selectedTx.toAccountId && (
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Destination</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {accountMap.get(selectedTx.toAccountId) || 'Compte'}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Date</span>
                <span className="font-medium text-[var(--text-primary)]">{formatShortDate(selectedTx.date)}</span>
              </div>
              {selectedTx.description && (
                <div className="border-t border-[var(--border-subtle)] pt-2.5">
                  <span className="block text-[var(--text-secondary)]">Description</span>
                  <span className="mt-1 block text-[var(--text-primary)]">{selectedTx.description}</span>
                </div>
              )}
              {selectedTx.note && (
                <div className="border-t border-[var(--border-subtle)] pt-2.5">
                  <span className="block text-[var(--text-secondary)]">Note</span>
                  <span className="mt-1 block text-[var(--text-primary)]">{selectedTx.note}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              {(selectedTx.type === 'income' || selectedTx.type === 'expense') && (
                <button
                  type="button"
                  onClick={() => {
                    const tx = selectedTx;
                    setSelectedTx(null);
                    openQuickTx({ editTx: tx });
                  }}
                  className="btn-secondary flex-1"
                >
                  <Edit3 className="h-4 w-4" />
                  Modifier
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmDeleteTx(selectedTx)}
                className="btn-danger flex-1"
              >
                <Trash2 className="h-4 w-4" />
                Supprimer
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDeleteTx)}
        onClose={() => setConfirmDeleteTx(null)}
        onConfirm={handleConfirmDelete}
        title="Supprimer la transaction"
        message="La suppression annulera automatiquement son impact sur le solde du compte lié. Continuer ?"
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
      />
    </motion.div>
  );
}
