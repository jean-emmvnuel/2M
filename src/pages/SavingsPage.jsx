import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Archive, ArrowDownLeft, ArrowUpRight, Edit3, PiggyBank, Plus } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useCurrency } from '../hooks/useCurrency';
import { useToast } from '../context/ToastContext';
import { VAULT_ICONS } from '../constants/categories';
import { calculateEstimatedCompletion, calculatePercentageInt } from '../utils/finance';
import { formatShortDate, toInputDate } from '../utils/formatters';
import { DynamicIcon } from '../components/ui/DynamicIcon';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';

export function SavingsPage() {
  const {
    vaults,
    accounts,
    totalSavings,
    totalSavingsTarget,
    addVault,
    updateVault,
    toggleArchiveVault,
    contributeToVault,
    withdrawFromVault,
  } = useFinance();
  const { fmt } = useCurrency();
  const { showToast } = useToast();

  const [showArchived, setShowArchived] = useState(false);
  const [selectedVaultId, setSelectedVaultId] = useState(null);
  const [vaultFormOpen, setVaultFormOpen] = useState(false);
  const [editingVault, setEditingVault] = useState(null);
  const [moveModal, setMoveModal] = useState({ open: false, mode: 'deposit', vault: null });

  const [formState, setFormState] = useState({
    name: '',
    description: '',
    category: 'Personnel',
    targetAmount: '',
    targetDate: toInputDate(new Date(Date.now() + 90 * 86400000)),
    icon: 'ShieldCheck',
    color: '#0a84ff',
  });

  const [moveForm, setMoveForm] = useState({
    accountId: accounts[0]?.id || '',
    amount: '',
    note: '',
  });

  const displayedVaults = useMemo(
    () => vaults.filter((v) => (showArchived ? v.archived : !v.archived)),
    [vaults, showArchived]
  );

  const achievedCount = useMemo(
    () => vaults.filter((v) => !v.archived && v.currentAmount >= v.targetAmount).length,
    [vaults]
  );

  const selectedVault = useMemo(
    () => vaults.find((v) => v.id === selectedVaultId) || null,
    [vaults, selectedVaultId]
  );

  const openCreateVault = () => {
    setEditingVault(null);
    setFormState({
      name: '',
      description: '',
      category: 'Personnel',
      targetAmount: '',
      targetDate: toInputDate(new Date(Date.now() + 90 * 86400000)),
      icon: 'ShieldCheck',
      color: '#0a84ff',
    });
    setVaultFormOpen(true);
  };

  const openEditVault = (vault) => {
    setEditingVault(vault);
    setFormState({
      name: vault.name,
      description: vault.description || '',
      category: vault.category || 'Personnel',
      targetAmount: String(vault.targetAmount),
      targetDate: vault.targetDate ? toInputDate(vault.targetDate) : toInputDate(),
      icon: vault.icon || 'ShieldCheck',
      color: vault.color || '#0a84ff',
    });
    setVaultFormOpen(true);
  };

  const handleSaveVault = (e) => {
    e.preventDefault();
    if (!formState.name.trim() || Number(formState.targetAmount) <= 0) {
      showToast('Entrez un nom de coffre et un objectif valide', 'error');
      return;
    }
    if (editingVault) {
      updateVault(editingVault.id, formState);
      showToast('Coffre d’épargne mis à jour', 'success');
    } else {
      addVault(formState);
      showToast('Coffre d’épargne créé', 'success');
    }
    setVaultFormOpen(false);
  };

  const openMove = (vault, mode) => {
    setMoveForm({
      accountId: accounts[0]?.id || '',
      amount: '',
      note: '',
    });
    setMoveModal({ open: true, mode, vault });
  };

  const handleMoveSubmit = (e) => {
    e.preventDefault();
    if (!moveModal.vault) return;
    const action = moveModal.mode === 'deposit' ? contributeToVault : withdrawFromVault;
    const res = action({
      vaultId: moveModal.vault.id,
      accountId: moveForm.accountId,
      amount: moveForm.amount,
      note: moveForm.note,
    });
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(
      moveModal.mode === 'deposit'
        ? `Ajouté à ${moveModal.vault.name}`
        : `Retiré de ${moveModal.vault.name}`,
      'success'
    );
    setMoveModal({ open: false, mode: 'deposit', vault: null });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">Épargne totale</p>
            <p className="mt-1 text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
              {fmt(totalSavings)}
            </p>
          </div>

          <button type="button" onClick={openCreateVault} className="btn-primary py-2.5 text-xs sm:text-sm">
            <Plus className="h-4 w-4" />
            Créer un coffre
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[var(--border-subtle)] pt-4">
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Objectifs actifs</p>
            <p className="mt-0.5 text-base font-bold text-[var(--text-primary)] tabular-nums">
              {vaults.filter((v) => !v.archived).length}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Atteints</p>
            <p className="mt-0.5 text-base font-bold text-emerald-400 tabular-nums">
              {achievedCount}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Cible totale</p>
            <p className="mt-0.5 text-base font-bold text-[var(--text-primary)] tabular-nums">
              {fmt(totalSavingsTarget)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowArchived(false)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              !showArchived
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Coffres actifs
          </button>
          <button
            type="button"
            onClick={() => setShowArchived(true)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              showArchived
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Archivés
          </button>
        </div>
      </div>

      {displayedVaults.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title={showArchived ? 'Aucun coffre archivé' : 'Aucun coffre d’épargne'}
          description={
            showArchived
              ? 'Les objectifs archivés apparaîtront ici.'
              : 'Créez votre premier coffre d’épargne pour concrétiser vos projets.'
          }
          action={
            !showArchived && (
              <button type="button" onClick={openCreateVault} className="btn-primary text-xs">
                <Plus className="h-4 w-4" />
                Créer un coffre
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {displayedVaults.map((vault) => {
            const pct = calculatePercentageInt(vault.currentAmount, vault.targetAmount);
            const estimate = calculateEstimatedCompletion(
              vault.currentAmount,
              vault.targetAmount,
              100000
            );
            return (
              <div
                key={vault.id}
                onClick={() => setSelectedVaultId(vault.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setSelectedVaultId(vault.id);
                }}
                className="surface-card cursor-pointer p-5 transition-all hover:border-[var(--border-strong)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: `${vault.color}20`, color: vault.color }}
                    >
                      <DynamicIcon name={vault.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="inline-block rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                        {vault.category || 'Objectif'}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-[var(--text-primary)]">{vault.name}</h3>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[var(--brand-blue)] tabular-nums">{pct}%</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[var(--text-secondary)]">Épargné</p>
                    <p className="mt-0.5 font-bold text-[var(--text-primary)] tabular-nums">
                      {fmt(vault.currentAmount)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[var(--text-secondary)]">Objectif</p>
                    <p className="mt-0.5 font-bold text-[var(--text-primary)] tabular-nums">
                      {fmt(vault.targetAmount)}
                    </p>
                  </div>
                </div>

                <ProgressBar
                  value={pct}
                  color={vault.color || '#0a84ff'}
                  height="h-2"
                  className="mt-3"
                />

                <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span>
                    {vault.targetDate ? `Échéance : ${formatShortDate(vault.targetDate)}` : 'Sans échéance'}
                  </span>
                  <span>{estimate.completed ? 'Atteint' : `Est. ${estimate.label}`}</span>
                </div>

                <div
                  className="mt-4 flex gap-2 border-t border-[var(--border-subtle)] pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => openMove(vault, 'deposit')}
                    className="btn-primary flex-1 py-2 text-xs"
                  >
                    <ArrowDownLeft className="h-3.5 w-3.5" />
                    Déposer
                  </button>
                  <button
                    type="button"
                    onClick={() => openMove(vault, 'withdraw')}
                    className="btn-secondary flex-1 py-2 text-xs"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    Retirer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selectedVault)}
        onClose={() => setSelectedVaultId(null)}
        title={selectedVault?.name || 'Coffre'}
        subtitle={selectedVault?.description || 'Détails de l’objectif d’épargne'}
      >
        {selectedVault && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>Progression</span>
                <span className="font-bold text-[var(--text-primary)]">
                  {calculatePercentageInt(selectedVault.currentAmount, selectedVault.targetAmount)}%
                </span>
              </div>
              <p className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                {fmt(selectedVault.currentAmount)}{' '}
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  / {fmt(selectedVault.targetAmount)}
                </span>
              </p>
              <ProgressBar
                value={calculatePercentageInt(selectedVault.currentAmount, selectedVault.targetAmount)}
                color={selectedVault.color || '#0a84ff'}
                className="mt-3"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openMove(selectedVault, 'deposit')}
                className="btn-primary flex-1 py-2.5 text-xs"
              >
                Déposer
              </button>
              <button
                type="button"
                onClick={() => openMove(selectedVault, 'withdraw')}
                className="btn-secondary flex-1 py-2.5 text-xs"
              >
                Retirer
              </button>
              <button
                type="button"
                onClick={() => openEditVault(selectedVault)}
                className="btn-secondary px-3 py-2.5 text-xs"
                aria-label="Modifier l’objectif"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleArchiveVault(selectedVault.id);
                  showToast(
                    selectedVault.archived ? 'Coffre restauré' : 'Coffre archivé',
                    'info'
                  );
                  setSelectedVaultId(null);
                }}
                className="btn-secondary px-3 py-2.5 text-xs"
                aria-label="Archiver l’objectif"
              >
                <Archive className="h-4 w-4" />
              </button>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Historique des contributions
              </h4>
              {!selectedVault.contributions?.length ? (
                <p className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-center text-xs text-[var(--text-secondary)]">
                  Aucune contribution pour le moment.
                </p>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto">
                  {selectedVault.contributions.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{c.note || c.type}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">{formatShortDate(c.date)}</p>
                      </div>
                      <span
                        className={`font-bold tabular-nums ${
                          c.type === 'deposit' ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {c.type === 'deposit' ? '+' : '-'}
                        {fmt(c.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={vaultFormOpen}
        onClose={() => setVaultFormOpen(false)}
        title={editingVault ? 'Modifier l’objectif' : 'Nouveau coffre d’épargne'}
        subtitle="Définissez un objectif et suivez votre progression"
      >
        <form onSubmit={handleSaveVault} className="space-y-4">
          <div>
            <label className="label-text">Nom du coffre</label>
            <input
              type="text"
              placeholder="ex. Fonds d’urgence"
              className="input-field"
              value={formState.name}
              onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Montant cible (FCFA)</label>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                placeholder="500000"
                className="input-field tabular-nums"
                value={formState.targetAmount}
                onChange={(e) => setFormState((p) => ({ ...p, targetAmount: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label-text">Date cible</label>
              <input
                type="date"
                className="input-field"
                value={formState.targetDate}
                onChange={(e) => setFormState((p) => ({ ...p, targetDate: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="label-text">Icône &amp; Couleur</label>
            <div className="grid grid-cols-4 gap-2">
              {VAULT_ICONS.map((vi) => (
                <button
                  key={vi.id}
                  type="button"
                  onClick={() => setFormState((p) => ({ ...p, icon: vi.id, color: vi.color }))}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-[11px] transition-colors ${
                    formState.icon === vi.id
                      ? 'border-[var(--brand-blue)] bg-[var(--brand-blue-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <DynamicIcon name={vi.id} className="h-4 w-4" style={{ color: vi.color }} />
                  {vi.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label-text">Description</label>
            <input
              type="text"
              placeholder="Pour quel projet épargnez-vous ?"
              className="input-field"
              value={formState.description}
              onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setVaultFormOpen(false)} className="btn-secondary flex-1">
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1">
              {editingVault ? 'Enregistrer' : 'Créer le coffre'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={moveModal.open}
        onClose={() => setMoveModal({ open: false, mode: 'deposit', vault: null })}
        title={moveModal.mode === 'deposit' ? 'Déposer dans le coffre' : 'Retirer du coffre'}
        subtitle={moveModal.vault?.name || ''}
      >
        <form onSubmit={handleMoveSubmit} className="space-y-4">
          <div>
            <label className="label-text">
              {moveModal.mode === 'deposit' ? 'Compte source' : 'Compte destinataire'}
            </label>
            <select
              className="input-field"
              value={moveForm.accountId}
              onChange={(e) => setMoveForm((p) => ({ ...p, accountId: e.target.value }))}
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
              inputMode="numeric"
              min="1"
              step="1"
              placeholder="50000"
              className="input-field tabular-nums"
              value={moveForm.amount}
              onChange={(e) => setMoveForm((p) => ({ ...p, amount: e.target.value }))}
              required
            />
          </div>

          <div>
            <label className="label-text">Note (optionnelle)</label>
            <input
              type="text"
              placeholder="Contribution mensuelle"
              className="input-field"
              value={moveForm.note}
              onChange={(e) => setMoveForm((p) => ({ ...p, note: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setMoveModal({ open: false, mode: 'deposit', vault: null })}
              className="btn-secondary flex-1"
            >
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1">
              Confirmer
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
