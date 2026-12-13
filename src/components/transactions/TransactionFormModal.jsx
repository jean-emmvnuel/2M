import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowDownLeft, ArrowUpRight, Calendar, Sparkles } from 'lucide-react';
import { Modal } from '../ui/Modal';
import {
  EXPENSE_DISCRETIONARY_CATEGORIES,
  EXPENSE_ESSENTIAL_CATEGORIES,
  INCOME_CATEGORIES,
  getCategoryById,
} from '../../constants/categories';
import { getAccountTypeMeta } from '../../constants/accounts';
import { useFinance } from '../../context/FinanceContext';
import { useToast } from '../../context/ToastContext';
import { toInputDate } from '../../utils/formatters';
import { buildDescriptionSuggestions } from '../../utils/finance';
import { useCurrency } from '../../hooks/useCurrency';
import { DynamicIcon } from '../ui/DynamicIcon';

const transactionSchema = z.object({
  amount: z
    .string()
    .min(1, 'Le montant est requis')
    .refine((v) => Number(v) > 0 && Number.isFinite(Number(v)), 'Entrez un montant positif valide'),
  type: z.enum(['income', 'expense']),
  category: z.string().min(1, 'Sélectionnez une catégorie'),
  accountId: z.string().min(1, 'Sélectionnez un compte'),
  date: z.string().min(1, 'Sélectionnez une date'),
  description: z.string().max(160).optional(),
  note: z.string().max(240).optional(),
});

function CategoryTile({ cat, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(cat.id)}
      className={`pressable flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-2 text-center transition-colors ${
        selected
          ? 'border-[var(--brand-blue)] bg-[var(--brand-blue-soft)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
      }`}
    >
      <DynamicIcon name={cat.icon} className="h-5 w-5" style={{ color: cat.color }} />
      <span className="line-clamp-1 w-full text-[11px] font-medium text-[var(--text-primary)]">
        {cat.label}
      </span>
    </button>
  );
}

export function TransactionFormModal({ open, onClose, defaultType = 'expense', editTx = null }) {
  const { accounts, transactions, addTransaction, updateTransaction } = useFinance();
  const { showToast } = useToast();
  const { fmt } = useCurrency();
  const [descFocused, setDescFocused] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      amount: '',
      type: defaultType,
      category: defaultType === 'income' ? 'salary' : 'food',
      accountId: accounts[0]?.id || '',
      date: toInputDate(),
      description: '',
      note: '',
    },
  });

  const currentType = watch('type');
  const currentCategory = watch('category');
  const currentAccountId = watch('accountId');
  const currentDate = watch('date');
  const currentDesc = watch('description') || '';

  useEffect(() => {
    if (!open) return;
    setDescFocused(false);
    if (editTx) {
      reset({
        amount: String(editTx.amount || ''),
        type: editTx.type === 'income' ? 'income' : 'expense',
        category: editTx.category || (editTx.type === 'income' ? 'salary' : 'food'),
        accountId: editTx.accountId || accounts[0]?.id || '',
        date: toInputDate(editTx.date),
        description: editTx.description || editTx.title || '',
        note: editTx.note || '',
      });
    } else {
      reset({
        amount: '',
        type: defaultType,
        category: defaultType === 'income' ? 'salary' : 'food',
        accountId: accounts[0]?.id || '',
        date: toInputDate(),
        description: '',
        note: '',
      });
    }
  }, [open, editTx, defaultType, accounts, reset]);

  const allSuggestions = useMemo(
    () => buildDescriptionSuggestions(transactions, currentType),
    [transactions, currentType]
  );

  const matchingSuggestions = useMemo(() => {
    const q = currentDesc.trim().toLowerCase();
    if (!q) return allSuggestions.slice(0, 5);
    return allSuggestions
      .filter((s) => s.label.toLowerCase().includes(q) && s.label.toLowerCase() !== q)
      .slice(0, 5);
  }, [allSuggestions, currentDesc]);

  const handleTypeSwitch = (nextType) => {
    setValue('type', nextType);
    setValue('category', nextType === 'income' ? 'salary' : 'food');
  };

  const todayStr = toInputDate(new Date());
  const yesterdayStr = toInputDate(new Date(Date.now() - 86400000));

  const onSubmit = (values) => {
    const desc = (values.description || '').trim();
    const catLabel = getCategoryById(values.category).label;
    const payload = {
      ...values,
      title: desc || catLabel,
      description: desc || catLabel,
    };

    const result = editTx
      ? updateTransaction(editTx.id, payload)
      : addTransaction(payload);

    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }

    showToast(
      editTx
        ? 'Opération mise à jour'
        : `${values.type === 'income' ? 'Revenu' : 'Dépense'} enregistré(e)`,
      'success'
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editTx ? 'Modifier l’opération' : undefined}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Sélecteur rapide Dépense / Revenu */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => handleTypeSwitch('expense')}
            className={`pressable flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition-all ${
              currentType === 'expense'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ArrowUpRight className="h-3.5 w-3.5 text-red-500" />
            Dépense
          </button>
          <button
            type="button"
            onClick={() => handleTypeSwitch('income')}
            className={`pressable flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition-all ${
              currentType === 'income'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-500" />
            Revenu
          </button>
        </div>

        {/* Grand champ Montant tactile */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-[var(--text-primary)]">
            {currentType === 'income' ? 'Montant reçu' : 'Montant dépensé'}
          </label>
          <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3.5 focus-within:border-[var(--brand-blue)] focus-within:ring-2 focus-within:ring-[var(--brand-blue-soft)]">
            <input
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              placeholder="Saisissez le montant"
              className="w-full bg-transparent text-xl font-bold text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none tabular-nums"
              {...register('amount')}
            />
            <span className="shrink-0 text-xs font-semibold text-[var(--text-secondary)]">
              FCFA
            </span>
          </div>
          {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount.message}</p>}
        </div>

        {/* Pilules horizontales des comptes */}
        <div>
          <label className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
            {currentType === 'income' ? 'Reçu sur' : 'Payé avec'}
          </label>
          {accounts.length === 0 ? (
            <div className="flex items-center justify-between rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs">
              <span className="text-amber-600 dark:text-amber-400">
                Créez un compte pour enregistrer une opération.
              </span>
              <Link
                to="/accounts"
                onClick={onClose}
                className="font-semibold text-[var(--brand-blue)] hover:underline"
              >
                Créer
              </Link>
            </div>
          ) : (
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {accounts.map((acc) => {
                const meta = getAccountTypeMeta(acc.type);
                const active = currentAccountId === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setValue('accountId', acc.id, { shouldValidate: true })}
                    className={`pressable inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <DynamicIcon name={meta.icon} className="h-3.5 w-3.5" />
                    <span>{acc.name}</span>
                    <span className={`text-[10px] opacity-75 tabular-nums`}>
                      ({fmt(acc.balance, { compact: true, forceVisible: true })})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {errors.accountId && (
            <p className="mt-1 text-xs text-red-500">{errors.accountId.message}</p>
          )}
        </div>

        {/* Grille tactile de catégories (4 colonnes comme le modèle) */}
        {currentType === 'expense' ? (
          <div className="space-y-3">
            <div>
              <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                Besoins · dépenses essentielles
              </p>
              <div className="grid grid-cols-4 gap-2">
                {EXPENSE_ESSENTIAL_CATEGORIES.map((cat) => (
                  <CategoryTile
                    key={cat.id}
                    cat={cat}
                    selected={currentCategory === cat.id}
                    onSelect={(id) => setValue('category', id, { shouldValidate: true })}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                Envies · dépenses non essentielles
              </p>
              <div className="grid grid-cols-4 gap-2">
                {EXPENSE_DISCRETIONARY_CATEGORIES.map((cat) => (
                  <CategoryTile
                    key={cat.id}
                    cat={cat}
                    selected={currentCategory === cat.id}
                    onSelect={(id) => setValue('category', id, { shouldValidate: true })}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
              Sources de revenus
            </p>
            <div className="grid grid-cols-4 gap-2">
              {INCOME_CATEGORIES.map((cat) => (
                <CategoryTile
                  key={cat.id}
                  cat={cat}
                  selected={currentCategory === cat.id}
                  onSelect={(id) => setValue('category', id, { shouldValidate: true })}
                />
              ))}
            </div>
          </div>
        )}

        {/* Description / Libellé avec autocomplétion intelligente */}
        <div className="relative">
          <input
            type="text"
            autoComplete="off"
            placeholder="Description / Libellé (ex. Déjeuner, Transport, Loyer...)"
            className="input-field"
            onFocus={() => setDescFocused(true)}
            onBlur={() => window.setTimeout(() => setDescFocused(false), 160)}
            {...register('description')}
          />

          {descFocused && matchingSuggestions.length > 0 && (
            <div className="mt-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-lg">
              <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <Sparkles className="h-3 w-3 text-[var(--brand-blue)]" />
                Suggestions récentes
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchingSuggestions.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setValue('description', s.label);
                      if (s.category) setValue('category', s.category);
                      setDescFocused(false);
                    }}
                    className="pressable inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-blue)]"
                  >
                    <span>{s.label}</span>
                    <span className="text-[10px] text-[var(--text-secondary)]">×{s.count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sélecteur de date tactile (Aujourd'hui / Hier / Calendrier) */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Date de l’opération
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setValue('date', todayStr, { shouldValidate: true })}
              className={`pressable rounded-xl border px-3 py-2 text-xs font-semibold ${
                currentDate === todayStr
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              Aujourd’hui
            </button>
            <button
              type="button"
              onClick={() => setValue('date', yesterdayStr, { shouldValidate: true })}
              className={`pressable rounded-xl border px-3 py-2 text-xs font-semibold ${
                currentDate === yesterdayStr
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              Hier
            </button>
            <div className="relative flex-1 min-w-[140px]">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="date"
                className="input-field py-2 pl-9 text-xs"
                {...register('date')}
              />
            </div>
          </div>
          {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date.message}</p>}
        </div>

        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting || accounts.length === 0}
            className="btn-primary flex-1"
          >
            {editTx ? 'Enregistrer' : 'Valider'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
