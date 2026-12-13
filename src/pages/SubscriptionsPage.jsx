import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Edit3, Pause, Play, Plus, Repeat, Trash2, Zap } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useCurrency } from '../hooks/useCurrency';
import { useToast } from '../context/ToastContext';
import { SUBSCRIPTION_CATEGORIES, getCategoryById } from '../constants/categories';
import { daysUntil, formatShortDate, toInputDate } from '../utils/formatters';
import { DynamicIcon } from '../components/ui/DynamicIcon';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

const FILTER_LABELS = { all: 'Tous', active: 'Actifs', paused: 'En pause' };
const FREQ_LABELS = {
  weekly: 'Hebdomadaire',
  monthly: 'Mensuel',
  quarterly: 'Trimestriel',
  yearly: 'Annuel',
};

export function SubscriptionsPage() {
  const {
    subscriptions,
    accounts,
    subscriptionCosts,
    addSubscription,
    updateSubscription,
    toggleSubscriptionStatus,
    deleteSubscription,
    paySubscriptionNow,
  } = useFinance();
  const { fmt } = useCurrency();
  const { showToast } = useToast();

  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [form, setForm] = useState({
    name: '',
    amount: '',
    category: 'streaming',
    frequency: 'monthly',
    nextPaymentDate: toInputDate(new Date(Date.now() + 7 * 86400000)),
    accountId: accounts[0]?.id || '',
    status: 'active',
    note: '',
  });

  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a.name])), [accounts]);

  const filtered = useMemo(
    () =>
      subscriptions
        .filter((s) => (filter === 'all' ? true : s.status === filter))
        .sort((a, b) => new Date(a.nextPaymentDate) - new Date(b.nextPaymentDate)),
    [subscriptions, filter]
  );

  const openCreate = () => {
    setEditingSub(null);
    setForm({
      name: '',
      amount: '',
      category: 'streaming',
      frequency: 'monthly',
      nextPaymentDate: toInputDate(new Date(Date.now() + 7 * 86400000)),
      accountId: accounts[0]?.id || '',
      status: 'active',
      note: '',
    });
    setModalOpen(true);
  };

  const openEdit = (sub) => {
    setEditingSub(sub);
    setForm({
      name: sub.name,
      amount: String(sub.amount),
      category: sub.category || 'other',
      frequency: sub.frequency || 'monthly',
      nextPaymentDate: toInputDate(sub.nextPaymentDate),
      accountId: sub.accountId || accounts[0]?.id || '',
      status: sub.status || 'active',
      note: sub.note || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || Number(form.amount) <= 0) {
      showToast('Entrez un nom et un montant valide', 'error');
      return;
    }
    if (editingSub) {
      updateSubscription(editingSub.id, form);
      showToast('Abonnement mis à jour', 'success');
    } else {
      addSubscription(form);
      showToast('Abonnement ajouté', 'success');
    }
    setModalOpen(false);
  };

  const handlePayNow = (sub) => {
    const res = paySubscriptionNow(sub.id);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`Paiement ${sub.name} enregistré en dépense`, 'success');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="surface-card p-4">
          <p className="text-xs text-[var(--text-secondary)]">Coût mensuel</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {fmt(subscriptionCosts.monthlyTotal)}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--brand-blue)]">
            {subscriptionCosts.activeCount} service(s) actif(s)
          </p>
        </div>

        <div className="surface-card p-4">
          <p className="text-xs text-[var(--text-secondary)]">Estimation annuelle</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {fmt(subscriptionCosts.annualTotal)}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">Projection sur 12 mois</p>
        </div>

        <div className="surface-card flex flex-col justify-between p-4">
          <p className="text-xs text-[var(--text-secondary)]">Services en pause</p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {subscriptions.filter((s) => s.status === 'paused').length}
          </p>
          <button type="button" onClick={openCreate} className="btn-primary mt-2 py-2 text-xs">
            <Plus className="h-4 w-4" />
            Ajouter un abonnement
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        {['all', 'active', 'paused'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filter === status
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {FILTER_LABELS[status]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Repeat}
          title="Aucun abonnement"
          description="Ajoutez vos paiements récurrents (Netflix, Spotify, Fibre Internet...)."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filtered.map((sub) => {
            const cat = getCategoryById(sub.category);
            const due = daysUntil(sub.nextPaymentDate);
            const isPaused = sub.status === 'paused';

            return (
              <div
                key={sub.id}
                className={`surface-card p-5 transition-opacity ${isPaused ? 'opacity-65' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                    >
                      <DynamicIcon name={cat.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-[var(--text-primary)]">{sub.name}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            isPaused
                              ? 'bg-[var(--bg-hover)] text-[var(--text-secondary)]'
                              : 'bg-emerald-500/15 text-emerald-400'
                          }`}
                        >
                          {isPaused ? 'En pause' : 'Actif'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {accountMap.get(sub.accountId) || 'Compte'} •{' '}
                        {FREQ_LABELS[sub.frequency] || sub.frequency}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-extrabold text-[var(--text-primary)] tabular-nums">
                      {fmt(sub.amount)}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {due !== null && due <= 3 && !isPaused
                        ? `Dans ${Math.max(0, due)} j`
                        : formatShortDate(sub.nextPaymentDate)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(sub)}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      aria-label="Modifier l’abonnement"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleSubscriptionStatus(sub.id);
                        showToast(
                          sub.status === 'active' ? `${sub.name} mis en pause` : `${sub.name} réactivé`,
                          'info'
                        );
                      }}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      aria-label={isPaused ? 'Reprendre' : 'Mettre en pause'}
                    >
                      {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(sub)}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] hover:text-red-400"
                      aria-label="Supprimer l’abonnement"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {!isPaused && (
                    <button
                      type="button"
                      onClick={() => handlePayNow(sub)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-blue-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-blue)] transition-colors hover:bg-[var(--brand-blue)] hover:text-[var(--text-primary)]"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      Simuler le paiement
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSub ? 'Modifier l’abonnement' : 'Nouvel abonnement'}
        subtitle="Configurez votre échéance récurrente"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Nom du service</label>
              <input
                type="text"
                placeholder="ex. Netflix"
                className="input-field"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">Montant (FCFA)</label>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="7500"
                className="input-field tabular-nums"
                value={form.amount}
                onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Catégorie</label>
              <select
                className="input-field"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {SUBSCRIPTION_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Fréquence</label>
              <select
                className="input-field"
                value={form.frequency}
                onChange={(e) => setForm((p) => ({ ...p, frequency: e.target.value }))}
              >
                <option value="weekly">Hebdomadaire</option>
                <option value="monthly">Mensuel</option>
                <option value="quarterly">Trimestriel</option>
                <option value="yearly">Annuel</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Prochain prélèvement</label>
              <input
                type="date"
                className="input-field"
                value={form.nextPaymentDate}
                onChange={(e) => setForm((p) => ({ ...p, nextPaymentDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="label-text">Compte de paiement</label>
              <select
                className="input-field"
                value={form.accountId}
                onChange={(e) => setForm((p) => ({ ...p, accountId: e.target.value }))}
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Note (optionnelle)</label>
            <input
              type="text"
              placeholder="Détails de l’offre"
              className="input-field"
              value={form.note}
              onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1">
              {editingSub ? 'Enregistrer' : 'Créer l’abonnement'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          deleteSubscription(confirmDelete.id);
          showToast('Abonnement supprimé', 'success');
        }}
        title="Supprimer l’abonnement"
        message={`Retirer « ${confirmDelete?.name} » de vos paiements récurrents ?`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
      />
    </motion.div>
  );
}
