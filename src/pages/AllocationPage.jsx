import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Split, Trash2, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { useCurrency } from '../hooks/useCurrency';
import { useToast } from '../context/ToastContext';
import {
  calculateIncomeAllocation,
  toIntegerAmount,
  validateAllocationPercentages,
} from '../utils/finance';
import { generateId } from '../utils/formatters';

export function AllocationPage() {
  const {
    allocationRules,
    accounts,
    vaults,
    saveAllocationRules,
    applyAllocationToVaults,
  } = useFinance();
  const { fmt } = useCurrency();
  const { showToast } = useToast();

  const [incomeAmount, setIncomeAmount] = useState('200000');
  const [sourceAccountId, setSourceAccountId] = useState(accounts[0]?.id || '');
  const [rules, setRules] = useState(allocationRules);
  const [customOverrides, setCustomOverrides] = useState({});

  useEffect(() => {
    setRules(allocationRules);
  }, [allocationRules]);

  const pctCheck = useMemo(() => validateAllocationPercentages(rules), [rules]);

  const computed = useMemo(
    () => calculateIncomeAllocation(toIntegerAmount(incomeAmount), rules),
    [incomeAmount, rules]
  );

  const finalBreakdown = useMemo(
    () =>
      computed.breakdown.map((item) => ({
        ...item,
        amount:
          customOverrides[item.ruleId] !== undefined
            ? toIntegerAmount(customOverrides[item.ruleId])
            : item.amount,
      })),
    [computed.breakdown, customOverrides]
  );

  const handleRuleChange = (id, patch) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleAddRule = () => {
    setRules((prev) => [
      ...prev,
      {
        id: generateId('rule'),
        name: 'Nouvelle enveloppe',
        mode: 'percentage',
        value: 0,
        targetType: 'envelope',
        color: '#0a84ff',
      },
    ]);
  };

  const handleDeleteRule = (id) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSaveRules = () => {
    const res = saveAllocationRules(rules);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast('Règles de répartition enregistrées', 'success');
  };

  const handleConfirmAllocation = () => {
    const res = applyAllocationToVaults({
      sourceAccountId,
      allocations: finalBreakdown,
    });
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setCustomOverrides({});
    showToast(
      res.movedCount > 0
        ? `${res.movedCount} allocation(s) vers coffre(s) exécutée(s)`
        : 'Plan de répartition confirmé',
      'success'
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Planificateur de répartition des revenus</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Distribuez vos revenus par enveloppes et coffres sous forme d’allocations internes
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              pctCheck.isValid
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-red-500/15 text-red-400'
            }`}
          >
            {pctCheck.totalPercentage} % / 100 % alloués
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Revenu à répartir (FCFA)</label>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              className="input-field text-base font-bold tabular-nums"
              value={incomeAmount}
              onChange={(e) => {
                setIncomeAmount(e.target.value);
                setCustomOverrides({});
              }}
            />
          </div>
          <div>
            <label className="label-text">Compte source (pour virements vers coffres)</label>
            <select
              className="input-field"
              value={sourceAccountId}
              onChange={(e) => setSourceAccountId(e.target.value)}
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({fmt(a.balance, { forceVisible: true })})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card flex flex-col items-center justify-center p-5 lg:col-span-5">
          <h3 className="mb-2 self-start text-sm font-bold text-[var(--text-primary)]">Répartition visuelle</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={finalBreakdown.filter((b) => b.amount > 0)}
                  dataKey="amount"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={3}
                >
                  {finalBreakdown
                    .filter((b) => b.amount > 0)
                    .map((entry) => (
                      <Cell key={entry.ruleId} fill={entry.color || '#0a84ff'} />
                    ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: 'var(--text-primary)',
                  }}
                  formatter={(v) => fmt(v)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {finalBreakdown.map((item) => (
              <span
                key={item.ruleId}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </span>
            ))}
          </div>
        </div>

        <div className="surface-card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Règles &amp; Montants suggérés</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Ajustez les pourcentages ou modifiez les montants avant de confirmer
              </p>
            </div>
            <button type="button" onClick={handleAddRule} className="btn-secondary px-3 py-2 text-xs">
              <Plus className="h-3.5 w-3.5" />
              Ajouter
            </button>
          </div>

          {!pctCheck.isValid && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Le total des pourcentages ne peut pas dépasser 100 % (actuellement {pctCheck.totalPercentage} %).
            </div>
          )}

          <div className="space-y-3">
            {rules.map((rule) => {
              const previewItem = finalBreakdown.find((b) => b.ruleId === rule.id);
              return (
                <div
                  key={rule.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <input
                      type="text"
                      value={rule.name}
                      onChange={(e) => handleRuleChange(rule.id, { name: e.target.value })}
                      className="bg-transparent text-sm font-semibold text-[var(--text-primary)] outline-none focus:text-[var(--brand-blue)]"
                    />
                    <div className="flex items-center gap-2">
                      <select
                        value={rule.mode}
                        onChange={(e) => handleRuleChange(rule.id, { mode: e.target.value })}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-primary)] outline-none"
                      >
                        <option value="percentage">%</option>
                        <option value="fixed">Fixe</option>
                      </select>
                      <input
                        type="number"
                        min="0"
                        max={rule.mode === 'percentage' ? 100 : undefined}
                        value={rule.value}
                        onChange={(e) =>
                          handleRuleChange(rule.id, { value: Number(e.target.value) || 0 })
                        }
                        className="w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-right text-xs font-bold text-[var(--text-primary)] tabular-nums outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteRule(rule.id)}
                        className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:text-red-400"
                        aria-label="Supprimer la règle"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <select
                      value={rule.targetId || ''}
                      onChange={(e) =>
                        handleRuleChange(rule.id, {
                          targetType: e.target.value ? 'vault' : 'envelope',
                          targetId: e.target.value || null,
                        })
                      }
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)] outline-none"
                    >
                      <option value="">Enveloppe seule (suivi)</option>
                      {vaults
                        .filter((v) => !v.archived)
                        .map((v) => (
                          <option key={v.id} value={v.id}>
                            Alimenter coffre : {v.name}
                          </option>
                        ))}
                    </select>

                    <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
                      <span className="text-[11px] text-[var(--text-secondary)]">Alloué :</span>
                      <input
                        type="number"
                        min="0"
                        value={previewItem?.amount ?? 0}
                        onChange={(e) =>
                          setCustomOverrides((prev) => ({
                            ...prev,
                            [rule.id]: e.target.value,
                          }))
                        }
                        className="w-28 bg-transparent text-right text-xs font-bold text-[var(--text-primary)] tabular-nums outline-none"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSaveRules}
              disabled={!pctCheck.isValid}
              className="btn-secondary flex-1"
            >
              <Check className="h-4 w-4" />
              Enregistrer les règles
            </button>
            <button
              type="button"
              onClick={handleConfirmAllocation}
              disabled={!pctCheck.isValid}
              className="btn-primary flex-1"
            >
              <Split className="h-4 w-4" />
              Confirmer &amp; Exécuter
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
