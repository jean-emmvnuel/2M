import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants/categories';
import { useFinance } from '../../context/FinanceContext';
import { useToast } from '../../context/ToastContext';
import { toInputDate } from '../../utils/formatters';
import { useCurrency } from '../../hooks/useCurrency';

const transactionSchema = z.object({
  title: z.string().min(2, 'Le titre doit contenir au moins 2 caractères').max(80),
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

export function TransactionFormModal({ open, onClose, defaultType = 'expense', editTx = null }) {
  const { accounts, addTransaction, updateTransaction } = useFinance();
  const { showToast } = useToast();
  const { fmt } = useCurrency();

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
      title: '',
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

  useEffect(() => {
    if (!open) return;
    if (editTx) {
      reset({
        title: editTx.title || '',
        amount: String(editTx.amount || ''),
        type: editTx.type === 'income' ? 'income' : 'expense',
        category: editTx.category || (editTx.type === 'income' ? 'salary' : 'food'),
        accountId: editTx.accountId || accounts[0]?.id || '',
        date: toInputDate(editTx.date),
        description: editTx.description || '',
        note: editTx.note || '',
      });
    } else {
      reset({
        title: '',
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

  const categories = currentType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType) => {
    setValue('type', nextType);
    const list = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setValue('category', list[0].id);
  };

  const onSubmit = (values) => {
    const result = editTx
      ? updateTransaction(editTx.id, values)
      : addTransaction(values);

    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }

    showToast(
      editTx
        ? 'Transaction mise à jour'
        : `${values.type === 'income' ? 'Revenu' : 'Dépense'} enregistré(e)`,
      'success'
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editTx ? 'Modifier la transaction' : 'Nouvelle transaction'}
      subtitle={
        editTx
          ? 'Mettre à jour les détails de l’opération'
          : 'Enregistrez un revenu ou une dépense dans votre journal'
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
          <button
            type="button"
            onClick={() => handleTypeSwitch('expense')}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
              currentType === 'expense'
                ? 'bg-red-500/15 text-red-500 border border-red-500/30'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ArrowUpRight className="h-4 w-4" />
            Dépense
          </button>
          <button
            type="button"
            onClick={() => handleTypeSwitch('income')}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${
              currentType === 'income'
                ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ArrowDownLeft className="h-4 w-4" />
            Revenu
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Titre</label>
            <input
              type="text"
              placeholder={currentType === 'income' ? 'ex. Salaire mensuel' : 'ex. Courses'}
              className="input-field"
              {...register('title')}
            />
            {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
          </div>

          <div>
            <label className="label-text">Montant (FCFA)</label>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              placeholder="25000"
              className="input-field tabular-nums"
              {...register('amount')}
            />
            {errors.amount && <p className="mt-1 text-xs text-red-400">{errors.amount.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Catégorie</label>
            <select className="input-field" {...register('category')}>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-red-400">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label className="label-text">Compte</label>
            {accounts.length === 0 ? (
              <div className="flex items-center justify-between rounded-[14px] border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs">
                <span className="text-amber-600 dark:text-amber-400">Aucun compte créé</span>
                <Link
                  to="/accounts"
                  onClick={onClose}
                  className="font-semibold text-[var(--brand-blue)] hover:underline"
                >
                  Créer un compte
                </Link>
              </div>
            ) : (
              <select className="input-field" {...register('accountId')}>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({fmt(acc.balance, { forceVisible: true })})
                  </option>
                ))}
              </select>
            )}
            {errors.accountId && (
              <p className="mt-1 text-xs text-red-400">{errors.accountId.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="label-text">Date</label>
          <input type="date" className="input-field" {...register('date')} />
          {errors.date && <p className="mt-1 text-xs text-red-400">{errors.date.message}</p>}
        </div>

        <div>
          <label className="label-text">Description</label>
          <input
            type="text"
            placeholder="Brève description"
            className="input-field"
            {...register('description')}
          />
        </div>

        <div>
          <label className="label-text">Note (optionnelle)</label>
          <textarea
            rows={2}
            placeholder="Ajouter un commentaire..."
            className="input-field resize-none"
            {...register('note')}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">
            Annuler
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
            {editTx ? 'Enregistrer' : 'Valider'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
