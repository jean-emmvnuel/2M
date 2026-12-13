import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Plus, Trash2, Wallet } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useCurrency } from '../hooks/useCurrency';
import { useToast } from '../context/ToastContext';
import { ACCOUNT_TYPES, getAccountTypeMeta } from '../constants/accounts';
import { DynamicIcon } from '../components/ui/DynamicIcon';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { TransactionRow } from '../components/transactions/TransactionRow';

export function AccountsPage() {
  const {
    accounts,
    transactions,
    totalBalance,
    addAccount,
    deleteAccount,
    transferBetweenAccounts,
  } = useFinance();
  const { fmt } = useCurrency();
  const { showToast } = useToast();

  const [selectedAccount, setSelectedAccount] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [newAcc, setNewAcc] = useState({
    name: '',
    type: 'wave',
    balance: '',
    accountNumber: '',
  });

  const [transfer, setTransfer] = useState({
    fromAccountId: accounts[0]?.id || '',
    toAccountId: accounts[1]?.id || accounts[0]?.id || '',
    amount: '',
    note: '',
  });

  const accountTransactions = useMemo(() => {
    if (!selectedAccount) return [];
    return transactions
      .filter((t) => t.accountId === selectedAccount.id || t.toAccountId === selectedAccount.id)
      .slice(0, 15);
  }, [selectedAccount, transactions]);

  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a.name])), [accounts]);

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!newAcc.name.trim()) {
      showToast('Entrez un nom de compte', 'error');
      return;
    }
    const meta = getAccountTypeMeta(newAcc.type);
    addAccount({
      ...newAcc,
      balance: Number(newAcc.balance) || 0,
      color: meta.color,
    });
    showToast('Compte ajouté', 'success');
    setNewAcc({ name: '', type: 'wave', balance: '', accountNumber: '' });
    setAddOpen(false);
  };

  const handleTransfer = (e) => {
    e.preventDefault();
    const res = transferBetweenAccounts(transfer);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast('Transfert effectué', 'success');
    setTransfer((prev) => ({ ...prev, amount: '', note: '' }));
    setTransferOpen(false);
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
          <p className="text-xs font-medium text-[var(--text-secondary)]">Total sur tous les portefeuilles</p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums sm:text-3xl">
            {fmt(totalBalance)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              setTransfer({
                fromAccountId: accounts[0]?.id || '',
                toAccountId: accounts[1]?.id || accounts[0]?.id || '',
                amount: '',
                note: '',
              });
              setTransferOpen(true);
            }}
            className="btn-secondary py-2.5 text-xs sm:text-sm"
          >
            <ArrowLeftRight className="h-4 w-4 text-[var(--brand-blue)]" />
            Transférer
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="btn-primary py-2.5 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Ajouter un compte
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((acc) => {
          const meta = getAccountTypeMeta(acc.type);
          return (
            <button
              key={acc.id}
              type="button"
              onClick={() => setSelectedAccount(acc)}
              className="surface-card flex flex-col justify-between p-5 text-left transition-all hover:border-[var(--border-strong)] active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: `${meta.color}20`, color: meta.color }}
                  >
                    <DynamicIcon name={meta.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{acc.name}</h3>
                    <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badgeBg}`}>
                      {meta.label}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs text-[var(--text-secondary)]">{acc.accountNumber}</p>
                <p className="mt-1 text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
                  {fmt(acc.balance)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <Modal
        open={Boolean(selectedAccount)}
        onClose={() => setSelectedAccount(null)}
        title={selectedAccount?.name || 'Compte'}
        subtitle={selectedAccount ? getAccountTypeMeta(selectedAccount.type).label : ''}
      >
        {selectedAccount && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">Solde actuel</p>
                <p className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                  {fmt(selectedAccount.balance)}
                </p>
              </div>
              {accounts.length > 1 && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(selectedAccount)}
                  className="btn-danger px-3 py-2 text-xs"
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer
                </button>
              )}
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Activité récente
              </h4>
              {accountTransactions.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 text-center text-xs text-[var(--text-secondary)]">
                  <Wallet className="mx-auto mb-2 h-5 w-5 text-[var(--text-primary)]" />
                  Aucune transaction enregistrée sur ce compte.
                </div>
              ) : (
                <div className="max-h-72 divide-y divide-[var(--border-subtle)] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1">
                  {accountTransactions.map((tx) => (
                    <TransactionRow
                      key={tx.id}
                      transaction={tx}
                      accountName={accountMap.get(tx.accountId)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Nouveau compte financier"
        subtitle="Ajoutez un compte bancaire, espèces ou mobile money"
      >
        <form onSubmit={handleAddAccount} className="space-y-4">
          <div>
            <label className="label-text">Nom du compte</label>
            <input
              type="text"
              placeholder="ex. Orange Money Pro"
              className="input-field"
              value={newAcc.name}
              onChange={(e) => setNewAcc((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Type de compte</label>
              <select
                className="input-field"
                value={newAcc.type}
                onChange={(e) => setNewAcc((p) => ({ ...p, type: e.target.value }))}
              >
                {ACCOUNT_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Solde initial (FCFA)</label>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                placeholder="0"
                className="input-field tabular-nums"
                value={newAcc.balance}
                onChange={(e) => setNewAcc((p) => ({ ...p, balance: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="label-text">Référence / Numéro</label>
            <input
              type="text"
              placeholder="Identifiant optionnel"
              className="input-field"
              value={newAcc.accountNumber}
              onChange={(e) => setNewAcc((p) => ({ ...p, accountNumber: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="btn-secondary flex-1">
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1">
              Créer le compte
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="Transfert interne"
        subtitle="Déplacez des fonds entre comptes sans affecter vos revenus/dépenses"
      >
        <form onSubmit={handleTransfer} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Compte source</label>
              <select
                className="input-field"
                value={transfer.fromAccountId}
                onChange={(e) => setTransfer((p) => ({ ...p, fromAccountId: e.target.value }))}
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({fmt(a.balance, { forceVisible: true })})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Compte destinataire</label>
              <select
                className="input-field"
                value={transfer.toAccountId}
                onChange={(e) => setTransfer((p) => ({ ...p, toAccountId: e.target.value }))}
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
            <label className="label-text">Montant (FCFA)</label>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              placeholder="50000"
              className="input-field tabular-nums"
              value={transfer.amount}
              onChange={(e) => setTransfer((p) => ({ ...p, amount: e.target.value }))}
              required
            />
          </div>

          <div>
            <label className="label-text">Note (optionnelle)</label>
            <input
              type="text"
              placeholder="ex. Recharge portefeuille"
              className="input-field"
              value={transfer.note}
              onChange={(e) => setTransfer((p) => ({ ...p, note: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setTransferOpen(false)} className="btn-secondary flex-1">
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1">
              Confirmer le transfert
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          const res = deleteAccount(confirmDelete.id);
          if (res.ok) {
            showToast('Compte supprimé', 'success');
            setSelectedAccount(null);
          } else {
            showToast(res.error, 'error');
          }
        }}
        title="Supprimer le compte"
        message={`Supprimer « ${confirmDelete?.name} » de vos portefeuilles actifs ?`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
      />
    </motion.div>
  );
}
