import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Plus, Target, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useCurrency } from '../hooks/useCurrency';
import { useToast } from '../context/ToastContext';
import { EXPENSE_CATEGORIES, getCategoryById } from '../constants/categories';
import { sumAmounts } from '../utils/finance';
import { DynamicIcon } from '../components/ui/DynamicIcon';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';

export function BudgetsPage() {
  const { budgetUsage, upsertBudget, deleteBudget } = useFinance();
  const { fmt } = useCurrency();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ category: 'food', limit: '' });

  const totalBudget = sumAmounts(budgetUsage, (b) => b.limit);
  const totalSpent = sumAmounts(budgetUsage, (b) => b.spent);

  const handleSave = (e) => {
    e.preventDefault();
    const res = upsertBudget(form);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast('Budget mensuel enregistré', 'success');
    setModalOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="surface-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-xs text-[var(--text-secondary)]">Enveloppe budgétaire mensuelle</p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {fmt(totalSpent)}{' '}
            <span className="text-sm font-medium text-[var(--text-secondary)]">/ {fmt(totalBudget)}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({ category: 'food', limit: '' });
            setModalOpen(true);
          }}
          className="btn-primary py-2.5 text-xs sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          Définir un budget
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {budgetUsage.map((b) => {
          const cat = getCategoryById(b.category);
          const barColor =
            b.status === 'exceeded'
              ? '#ef4444'
              : b.status === 'warning'
              ? '#f59e0b'
              : '#0a84ff';

          return (
            <div key={b.id} className="surface-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                  >
                    <DynamicIcon name={cat.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{cat.label}</h3>
                    <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                      Plafond : {fmt(b.limit)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {b.status !== 'ok' && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        b.status === 'exceeded'
                          ? 'bg-red-500/15 text-red-400'
                          : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      <AlertTriangle className="h-3 w-3" />
                      {b.percentage}%
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      deleteBudget(b.id);
                      showToast('Budget supprimé', 'info');
                    }}
                    className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:text-red-400"
                    aria-label="Supprimer le budget"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <ProgressBar value={b.percentage} color={barColor} height="h-2.5" />
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)] tabular-nums">Dépensé : {fmt(b.spent)}</span>
                  <span
                    className={`font-semibold tabular-nums ${
                      b.remaining < 0 ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {b.remaining < 0
                      ? `Dépassé de ${fmt(Math.abs(b.remaining))}`
                      : `${fmt(b.remaining)} restant(s)`}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Définir un budget mensuel"
        subtitle="Fixez un plafond de dépenses pour une catégorie"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Catégorie</label>
            <select
              className="input-field"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Plafond mensuel (FCFA)</label>
            <input
              type="number"
              min="1"
              step="1"
              placeholder="75000"
              className="input-field tabular-nums"
              value={form.limit}
              onChange={(e) => setForm((p) => ({ ...p, limit: e.target.value }))}
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1">
              <Target className="h-4 w-4" />
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
