import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, CalendarClock, HandCoins, Plus, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useCurrency } from '../hooks/useCurrency';
import { useToast } from '../context/ToastContext';
import { calculatePercentageInt } from '../utils/finance';
import { daysUntil, formatShortDate, toInputDate } from '../utils/formatters';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

export function DebtsPage() {
  const { debts, accounts, debtSummary, addDebt, recordDebtPayment, deleteDebt } = useFinance();
  const { fmt } = useCurrency();
  const { showToast } = useToast();

  const [tab, setTab] = useState('all');
  const [selectedDebtId, setSelectedDebtId] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [form, setForm] = useState({
    direction: 'borrowed',
    person: '',
    title: '',
    totalAmount: '',
    interestRate: '0',
    dueDate: toInputDate(new Date(Date.now() + 30 * 86400000)),
    schedule: '',
    note: '',
  });

  const [payForm, setPayForm] = useState({
    accountId: accounts[0]?.id || '',
    amount: '',
    note: '',
  });

  const filtered = useMemo(
    () => debts.filter((d) => (tab === 'all' ? true : d.direction === tab)),
    [debts, tab]
  );

  const selectedDebt = useMemo(
    () => debts.find((d) => d.id === selectedDebtId) || null,
    [debts, selectedDebtId]
  );

  const handleAddDebt = (e) => {
    e.preventDefault();
    const res = addDebt(form);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast('Enregistrement ajouté', 'success');
    setForm({
      direction: 'borrowed',
      person: '',
      title: '',
      totalAmount: '',
      interestRate: '0',
      dueDate: toInputDate(new Date(Date.now() + 30 * 86400000)),
      schedule: '',
      note: '',
    });
    setAddOpen(false);
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    if (!payOpen) return;
    const res = recordDebtPayment({
      debtId: payOpen.id,
      accountId: payForm.accountId,
      amount: payForm.amount,
      note: payForm.note,
    });
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast('Paiement enregistré', 'success');
    setPayOpen(null);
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
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)]">Reste à rembourser</span>
            <ArrowUpRight className="h-4 w-4 text-red-400" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {fmt(debtSummary.remainingBorrowed)}
          </p>
        </div>
        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)]">Créances à recevoir</span>
            <ArrowDownLeft className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {fmt(debtSummary.remainingLent)}
          </p>
        </div>
        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)]">Position nette</span>
            <HandCoins className="h-4 w-4 text-[var(--brand-blue)]" />
          </div>
          <p
            className={`mt-2 text-xl font-extrabold tabular-nums ${
              debtSummary.netDebtPosition >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {fmt(debtSummary.netDebtPosition, { signed: true })}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'Tout' },
            { id: 'borrowed', label: 'Emprunts' },
            { id: 'lent', label: 'Prêts accordés' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                tab === item.id
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button type="button" onClick={() => setAddOpen(true)} className="btn-primary py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          Ajouter dette / prêt
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={HandCoins}
          title="Aucune dette ni créance"
          description="Suivez vos emprunts ou l’argent prêté à vos proches."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((debt) => {
            const remaining = Math.max(0, debt.totalAmount - debt.paidAmount);
            const pct = calculatePercentageInt(debt.paidAmount, debt.totalAmount);
            const due = daysUntil(debt.dueDate);
            const isBorrowed = debt.direction === 'borrowed';

            return (
              <div
                key={debt.id}
                onClick={() => setSelectedDebtId(debt.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setSelectedDebtId(debt.id);
                }}
                className="surface-card cursor-pointer p-5 transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        isBorrowed
                          ? 'bg-red-500/15 text-red-400'
                          : 'bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {isBorrowed ? 'Emprunté' : 'Prêté'}
                    </span>
                    <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">{debt.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">{debt.person}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[var(--text-secondary)]">Restant</p>
                    <p className="text-base font-extrabold text-[var(--text-primary)] tabular-nums">
                      {fmt(remaining)}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-[11px] text-[var(--text-secondary)]">
                    <span>
                      Payé {fmt(debt.paidAmount)} sur {fmt(debt.totalAmount)}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">{pct}%</span>
                  </div>
                  <ProgressBar
                    value={pct}
                    color={isBorrowed ? '#0a84ff' : '#22c55e'}
                    height="h-2"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <CalendarClock className="h-3.5 w-3.5 text-[var(--brand-blue)]" />
                    {debt.dueDate
                      ? due !== null && due <= 7 && remaining > 0
                        ? `Échéance dans ${Math.max(0, due)} j`
                        : formatShortDate(debt.dueDate)
                      : 'Sans échéance'}
                  </span>

                  {remaining > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPayForm({
                          accountId: accounts[0]?.id || '',
                          amount: String(Math.min(remaining, 40000)),
                          note: '',
                        });
                        setPayOpen(debt);
                      }}
                      className="rounded-xl bg-[var(--brand-blue)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
                    >
                      {isBorrowed ? 'Rembourser' : 'Encaisser'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selectedDebt)}
        onClose={() => setSelectedDebtId(null)}
        title={selectedDebt?.title || 'Détails'}
        subtitle={selectedDebt ? `${selectedDebt.person} • ${selectedDebt.interestRate || 0} % d’intérêt` : ''}
      >
        {selectedDebt && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Principal</span>
                <span className="font-bold text-[var(--text-primary)] tabular-nums">{fmt(selectedDebt.totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Déjà réglé</span>
                <span className="font-bold text-emerald-400 tabular-nums">{fmt(selectedDebt.paidAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Échéancier</span>
                <span className="text-[var(--text-primary)]">{selectedDebt.schedule || 'Flexible'}</span>
              </div>
              {selectedDebt.note && (
                <div className="border-t border-[var(--border-subtle)] pt-2 text-[var(--text-secondary)]">
                  {selectedDebt.note}
                </div>
              )}
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Historique des paiements
              </h4>
              {!selectedDebt.payments?.length ? (
                <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-center text-xs text-[var(--text-secondary)]">
                  Aucun paiement enregistré.
                </p>
              ) : (
                <div className="max-h-52 space-y-2 overflow-y-auto">
                  {selectedDebt.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{p.note}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">{formatShortDate(p.date)}</p>
                      </div>
                      <span className="font-bold text-[var(--text-primary)] tabular-nums">{fmt(p.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setConfirmDelete(selectedDebt)}
              className="btn-danger w-full text-xs"
            >
              <Trash2 className="h-4 w-4" />
              Supprimer
            </button>
          </div>
        )}
      </Modal>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Nouvelle dette / prêt"
        subtitle="Suivez un emprunt ou un prêt accordé"
      >
        <form onSubmit={handleAddDebt} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, direction: 'borrowed' }))}
              className={`rounded-xl py-2 text-xs font-semibold ${
                form.direction === 'borrowed'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              J’ai emprunté
            </button>
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, direction: 'lent' }))}
              className={`rounded-xl py-2 text-xs font-semibold ${
                form.direction === 'lent'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              J’ai prêté
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Intitulé</label>
              <input
                type="text"
                placeholder="ex. Prêt équipement"
                className="input-field"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">Personne / Organisme</label>
              <input
                type="text"
                placeholder="ex. Kofi Mensah"
                className="input-field"
                value={form.person}
                onChange={(e) => setForm((p) => ({ ...p, person: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Montant (FCFA)</label>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="100000"
                className="input-field tabular-nums"
                value={form.totalAmount}
                onChange={(e) => setForm((p) => ({ ...p, totalAmount: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">Intérêt (%)</label>
              <input
                type="number"
                min="0"
                step="0.1"
                className="input-field tabular-nums"
                value={form.interestRate}
                onChange={(e) => setForm((p) => ({ ...p, interestRate: e.target.value }))}
              />
            </div>
            <div>
              <label className="label-text">Date d’échéance</label>
              <input
                type="date"
                className="input-field"
                value={form.dueDate}
                onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="label-text">Échéancier</label>
            <input
              type="text"
              placeholder="ex. 25 000 FCFA / mois"
              className="input-field"
              value={form.schedule}
              onChange={(e) => setForm((p) => ({ ...p, schedule: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="btn-secondary flex-1">
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1">
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(payOpen)}
        onClose={() => setPayOpen(null)}
        title={payOpen?.direction === 'borrowed' ? 'Enregistrer un remboursement' : 'Enregistrer un encaissement'}
        subtitle={payOpen?.title || ''}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div>
            <label className="label-text">Compte</label>
            <select
              className="input-field"
              value={payForm.accountId}
              onChange={(e) => setPayForm((p) => ({ ...p, accountId: e.target.value }))}
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({fmt(a.balance, { forceVisible: true })})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-text">Montant (FCFA)</label>
            <input
              type="number"
              min="1"
              step="1"
              className="input-field tabular-nums"
              value={payForm.amount}
              onChange={(e) => setPayForm((p) => ({ ...p, amount: e.target.value }))}
              required
            />
          </div>

          <div>
            <label className="label-text">Note (optionnelle)</label>
            <input
              type="text"
              placeholder="Note d’échéance"
              className="input-field"
              value={payForm.note}
              onChange={(e) => setPayForm((p) => ({ ...p, note: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setPayOpen(null)} className="btn-secondary flex-1">
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1">
              Confirmer
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          deleteDebt(confirmDelete.id);
          setSelectedDebtId(null);
          showToast('Enregistrement supprimé', 'success');
        }}
        title="Supprimer l’enregistrement"
        message={`Supprimer « ${confirmDelete?.title} » ?`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
      />
    </motion.div>
  );
}
