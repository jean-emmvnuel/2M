import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  ChevronRight,
  Eye,
  EyeOff,
  PiggyBank,
  Plus,
  Repeat,
  Split,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useCurrency } from '../hooks/useCurrency';
import { buildMonthlySeries, calculatePercentageInt } from '../utils/finance';
import { daysUntil, formatRelativeDate } from '../utils/formatters';
import { MonthlyCashflowChart } from '../components/dashboard/MonthlyCashflowChart';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { ProgressBar } from '../components/ui/ProgressBar';
import { DynamicIcon } from '../components/ui/DynamicIcon';
import { Mascot2M } from '../components/ui/Mascot2M';
import { getCategoryById } from '../constants/categories';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bonjour';
  if (hour < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

export function DashboardPage() {
  const { user } = useAuth();
  const {
    accounts,
    transactions,
    vaults,
    subscriptions,
    notifications,
    budgetUsage,
    totalBalance,
    totalSavings,
    totalSavingsTarget,
    monthlyIncome,
    monthlyExpenses,
    openQuickTx,
    toggleHideBalance,
  } = useFinance();
  const { fmt, hideBalance } = useCurrency();

  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a.name])),
    [accounts]
  );

  const cashflowSeries = useMemo(() => buildMonthlySeries(transactions, 6), [transactions]);
  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);
  const activeVaults = useMemo(() => vaults.filter((v) => !v.archived).slice(0, 3), [vaults]);

  const upcomingSubs = useMemo(
    () =>
      subscriptions
        .filter((s) => s.status === 'active')
        .slice()
        .sort((a, b) => new Date(a.nextPaymentDate) - new Date(b.nextPaymentDate))
        .slice(0, 4),
    [subscriptions]
  );

  const alerts = useMemo(() => {
    const items = [];
    budgetUsage
      .filter((b) => b.status === 'exceeded' || b.status === 'warning')
      .forEach((b) => {
        const cat = getCategoryById(b.category);
        items.push({
          id: `bud_${b.id}`,
          severity: b.status === 'exceeded' ? 'error' : 'warning',
          title: `Budget ${cat.label} à ${b.percentage} %`,
          detail:
            b.remaining < 0
              ? `Dépassement de ${fmt(Math.abs(b.remaining))}`
              : `${fmt(b.remaining)} restant(s)`,
          to: '/budgets',
        });
      });

    notifications
      .filter((n) => !n.read)
      .slice(0, 2)
      .forEach((n) => {
        items.push({
          id: n.id,
          severity: 'info',
          title: n.title,
          detail: n.message,
          to: '/notifications',
        });
      });

    return items.slice(0, 3);
  }, [budgetUsage, notifications, fmt]);

  const savingsPct = calculatePercentageInt(totalSavings, totalSavingsTarget);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[var(--text-secondary)]">{getGreeting()},</p>
          <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {user?.firstName || 'Jean-Emmanuel'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => openQuickTx({ defaultType: 'expense' })}
          className="btn-primary px-4 py-2.5 text-xs sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          Ajouter
        </button>
      </div>

      {/* Hero Balance + Monthly Income/Expense (GAFAM Institutional Slate/Cobalt Card) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-[24px] border border-slate-800/80 bg-gradient-to-br from-[#0F172A] via-[#162033] to-[#0B1120] p-5 text-white shadow-[0_14px_38px_rgba(15,23,42,0.22)] sm:p-6 lg:col-span-7">
          <div
            className="pointer-events-none absolute -right-10 -top-12 h-52 w-52 rounded-full opacity-35 blur-3xl"
            style={{ background: 'radial-gradient(circle, #0D9488 0%, transparent 70%)' }}
            aria-hidden="true"
          />

          <div className="relative flex items-center justify-between">
            <span className="text-xs font-medium tracking-[0.01em] text-slate-300">
              Solde total disponible
            </span>
            <button
              type="button"
              onClick={toggleHideBalance}
              className="pressable flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white hover:bg-white/15"
            >
              {hideBalance ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {hideBalance ? 'Afficher' : 'Masquer'}
            </button>
          </div>

          <div className="text-balance-hero relative mt-2.5 text-3xl font-extrabold text-white tabular-nums sm:text-4xl">
            {fmt(totalBalance)}
          </div>

          <p className="relative mt-1.5 text-xs text-slate-300/80">
            Réparti sur{' '}
            <span className="font-semibold text-white">{accounts.length} comptes</span>{' '}
            et portefeuilles actifs
          </p>

          <div className="relative mt-6 grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => openQuickTx({ defaultType: 'expense' })}
              className="pressable flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.08] px-2 py-2.5 text-[11px] font-medium text-white hover:bg-white/[0.14]"
            >
              <ArrowUpRight className="h-4 w-4 text-rose-400" />
              Dépense
            </button>
            <button
              type="button"
              onClick={() => openQuickTx({ defaultType: 'income' })}
              className="pressable flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.08] px-2 py-2.5 text-[11px] font-medium text-white hover:bg-white/[0.14]"
            >
              <ArrowDownLeft className="h-4 w-4 text-emerald-400" />
              Revenu
            </button>
            <Link
              to="/accounts"
              className="pressable flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.08] px-2 py-2.5 text-[11px] font-medium text-white hover:bg-white/[0.14]"
            >
              <ArrowLeftRight className="h-4 w-4 text-sky-400" />
              Transfert
            </Link>
            <Link
              to="/allocation"
              className="pressable flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.08] px-2 py-2.5 text-[11px] font-medium text-white hover:bg-white/[0.14]"
            >
              <Split className="h-4 w-4 text-sky-400" />
              Répartir
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          <div className="surface-card flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Revenus du mois</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
                <ArrowDownLeft className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3">
              <p className="text-lg font-bold text-[var(--text-primary)] tabular-nums sm:text-xl">
                {fmt(monthlyIncome)}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">Ce mois-ci</p>
            </div>
          </div>

          <div className="surface-card flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Dépenses du mois</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-500/15 text-red-500">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3">
              <p className="text-lg font-bold text-[var(--text-primary)] tabular-nums sm:text-xl">
                {fmt(monthlyExpenses)}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">Ce mois-ci</p>
            </div>
          </div>

          <Link
            to="/savings"
            className="surface-card pressable col-span-2 flex flex-col justify-between p-4 hover:border-[var(--border-strong)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-blue-soft)] text-[var(--brand-blue)]">
                  <PiggyBank className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Aperçu de l’épargne</p>
                  <p className="text-base font-bold text-[var(--text-primary)] tabular-nums">
                    {fmt(totalSavings)}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--brand-blue-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-blue)]">
                {savingsPct} % de l’objectif
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar value={savingsPct} color="var(--brand-blue)" height="h-2" />
            </div>
          </Link>
        </div>
      </div>

      {/* Compagnon d'accueil chaleureux quand l'espace est encore vierge */}
      {accounts.length === 0 && transactions.length === 0 && (
        <div className="surface-card flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:text-left">
          <Mascot2M mood="happy" className="h-20 w-20 shrink-0" />
          <div className="flex-1">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Prêt à prendre le contrôle de vos finances ?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              Ajoutez votre premier portefeuille (Espèces, Wave, Orange Money ou Banque) en 10 secondes pour commencer à suivre vos revenus et dépenses.
            </p>
          </div>
          <Link to="/accounts" className="btn-primary shrink-0 px-4 py-2.5 text-xs">
            <Plus className="h-4 w-4" />
            Créer mon premier compte
          </Link>
        </div>
      )}

      {/* Alertes financières */}
      {alerts.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {alerts.map((alert) => (
            <Link
              key={alert.id}
              to={alert.to}
              className="surface-card pressable flex items-start gap-3 p-3.5 hover:border-[var(--border-strong)]"
            >
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  alert.severity === 'error'
                    ? 'bg-red-500/15 text-red-500'
                    : alert.severity === 'warning'
                    ? 'bg-amber-500/15 text-amber-500'
                    : 'bg-[var(--brand-blue-soft)] text-[var(--brand-blue)]'
                }`}
              >
                {alert.severity === 'info' ? (
                  <Bell className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{alert.title}</p>
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">{alert.detail}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Graphique + Objectifs d'épargne */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Revenus vs Dépenses mensuels</h3>
              <p className="text-xs text-[var(--text-secondary)]">Trésorerie des 6 derniers mois</p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-blue)] hover:underline"
            >
              Analytique <TrendingUp className="h-3.5 w-3.5" />
            </Link>
          </div>
          <MonthlyCashflowChart data={cashflowSeries} />
        </div>

        <div className="surface-card flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Objectifs d’épargne</h3>
                <p className="text-xs text-[var(--text-secondary)]">Progression des coffres actifs</p>
              </div>
              <Link
                to="/savings"
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--brand-blue)] hover:underline"
              >
                Tout voir <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3.5">
              {activeVaults.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-5 text-center">
                  <p className="text-xs text-[var(--text-secondary)]">Aucun coffre d’épargne créé.</p>
                  <Link
                    to="/savings"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-blue)] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Créer un objectif
                  </Link>
                </div>
              ) : (
                activeVaults.map((vault) => {
                const pct = calculatePercentageInt(vault.currentAmount, vault.targetAmount);
                return (
                  <Link
                    key={vault.id}
                    to="/savings"
                    className="pressable block rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 hover:border-[var(--border-strong)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-xl"
                          style={{ backgroundColor: `${vault.color}1a`, color: vault.color }}
                        >
                          <DynamicIcon name={vault.icon} className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[var(--text-primary)]">{vault.name}</p>
                          <p className="text-[11px] text-[var(--text-secondary)] tabular-nums">
                            {fmt(vault.currentAmount)} / {fmt(vault.targetAmount)}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[var(--text-primary)] tabular-nums">{pct}%</span>
                    </div>
                    <ProgressBar value={pct} color={vault.color || 'var(--brand-blue)'} height="h-1.5" className="mt-2.5" />
                  </Link>
                );
              })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Transactions récentes + Abonnements à venir */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Transactions récentes</h3>
              <p className="text-xs text-[var(--text-secondary)]">Dernières opérations enregistrées</p>
            </div>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--brand-blue)] hover:underline"
            >
              Tout voir <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {recentTransactions.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-[var(--text-secondary)]">Aucune opération enregistrée.</p>
                <button
                  type="button"
                  onClick={() => openQuickTx({ defaultType: 'expense' })}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-blue)] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Ajouter une opération
                </button>
              </div>
            ) : (
              recentTransactions.map((tx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  accountName={accountMap.get(tx.accountId)}
                  onClick={(item) => {
                    if (item.type === 'income' || item.type === 'expense') {
                      openQuickTx({ editTx: item });
                    }
                  }}
                />
              ))
            )}
          </div>
        </div>

        <div className="surface-card p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Prochains abonnements</h3>
              <p className="text-xs text-[var(--text-secondary)]">Échéances récurrentes à venir</p>
            </div>
            <Link
              to="/subscriptions"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--brand-blue)] hover:underline"
            >
              Gérer <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {upcomingSubs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-5 text-center">
                <p className="text-xs text-[var(--text-secondary)]">Aucun abonnement actif.</p>
                <Link
                  to="/subscriptions"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-blue)] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Ajouter un abonnement
                </Link>
              </div>
            ) : (
              upcomingSubs.map((sub) => {
              const due = daysUntil(sub.nextPaymentDate);
              const freqLabel =
                sub.frequency === 'weekly'
                  ? 'Hebdo'
                  : sub.frequency === 'quarterly'
                  ? 'Trimestriel'
                  : sub.frequency === 'yearly'
                  ? 'Annuel'
                  : 'Mensuel';
              return (
                <div
                  key={sub.id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-blue-soft)] text-[var(--brand-blue)]">
                      <Repeat className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">{sub.name}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        {due !== null && due <= 3
                          ? `Dans ${Math.max(0, due)} jour(s)`
                          : formatRelativeDate(sub.nextPaymentDate)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[var(--text-primary)] tabular-nums">{fmt(sub.amount)}</p>
                    <p className="text-[10px] text-[var(--text-secondary)]">{freqLabel}</p>
                  </div>
                </div>
              );
            })
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
