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
          <p className="text-xs font-medium text-[#817d7d]">{getGreeting()},</p>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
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

      {/* Hero Balance + Monthly Income/Expense (FinTech Dark Bento + Apple typography) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-[24px] border border-white/[0.12] bg-[#222020] p-5 shadow-card sm:p-6 lg:col-span-7">
          <div
            className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full opacity-30 blur-3xl"
            style={{ background: 'radial-gradient(circle, #9810e6 0%, transparent 70%)' }}
            aria-hidden="true"
          />

          <div className="relative flex items-center justify-between">
            <span className="text-xs font-medium tracking-[0.01em] text-[#a8a3a3]">
              Solde total disponible
            </span>
            <button
              type="button"
              onClick={toggleHideBalance}
              className="pressable flex items-center gap-1.5 rounded-full border border-white/10 bg-[#292727] px-3 py-1 text-[11px] font-medium text-white/90 hover:bg-[#312e2e]"
            >
              {hideBalance ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {hideBalance ? 'Afficher' : 'Masquer'}
            </button>
          </div>

          <div className="text-balance-hero relative mt-2.5 text-3xl font-extrabold text-white tabular-nums sm:text-4xl">
            {fmt(totalBalance)}
          </div>

          <p className="relative mt-1.5 text-xs text-[#817d7d]">
            Réparti sur <span className="font-semibold text-[#c084fc]">{accounts.length} comptes</span> et portefeuilles actifs
          </p>

          <div className="relative mt-6 grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => openQuickTx({ defaultType: 'expense' })}
              className="pressable flex flex-col items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#1a1919]/90 px-2 py-2.5 text-[11px] font-medium text-white hover:border-[#9810e6]/40 hover:bg-[#292727]"
            >
              <ArrowUpRight className="h-4 w-4 text-red-400" />
              Dépense
            </button>
            <button
              type="button"
              onClick={() => openQuickTx({ defaultType: 'income' })}
              className="pressable flex flex-col items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#1a1919]/90 px-2 py-2.5 text-[11px] font-medium text-white hover:border-[#9810e6]/40 hover:bg-[#292727]"
            >
              <ArrowDownLeft className="h-4 w-4 text-emerald-400" />
              Revenu
            </button>
            <Link
              to="/accounts"
              className="pressable flex flex-col items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#1a1919]/90 px-2 py-2.5 text-[11px] font-medium text-white hover:border-[#9810e6]/40 hover:bg-[#292727]"
            >
              <ArrowLeftRight className="h-4 w-4 text-[#c084fc]" />
              Transfert
            </Link>
            <Link
              to="/allocation"
              className="pressable flex flex-col items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#1a1919]/90 px-2 py-2.5 text-[11px] font-medium text-white hover:border-[#9810e6]/40 hover:bg-[#292727]"
            >
              <Split className="h-4 w-4 text-[#c084fc]" />
              Répartir
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          <div className="surface-card flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#817d7d]">Revenus du mois</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <ArrowDownLeft className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3">
              <p className="text-lg font-bold text-white tabular-nums sm:text-xl">
                {fmt(monthlyIncome)}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-400">Ce mois-ci</p>
            </div>
          </div>

          <div className="surface-card flex flex-col justify-between p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#817d7d]">Dépenses du mois</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3">
              <p className="text-lg font-bold text-white tabular-nums sm:text-xl">
                {fmt(monthlyExpenses)}
              </p>
              <p className="mt-0.5 text-[11px] text-[#817d7d]">Ce mois-ci</p>
            </div>
          </div>

          <Link
            to="/savings"
            className="surface-card col-span-2 flex flex-col justify-between p-4 transition-colors hover:border-[#9810e6]/40"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9810e6]/20 text-[#c084fc]">
                  <PiggyBank className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-medium text-[#817d7d]">Aperçu de l’épargne</p>
                  <p className="text-base font-bold text-white tabular-nums">{fmt(totalSavings)}</p>
                </div>
              </div>
              <span className="rounded-full bg-[#9810e6]/15 px-2.5 py-1 text-xs font-semibold text-[#c084fc]">
                {savingsPct} % de l’objectif
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar value={savingsPct} color="#9810e6" height="h-2" />
            </div>
          </Link>
        </div>
      </div>

      {/* Alertes financières */}
      {alerts.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {alerts.map((alert) => (
            <Link
              key={alert.id}
              to={alert.to}
              className="surface-card flex items-start gap-3 p-3.5 transition-colors hover:border-white/15"
            >
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  alert.severity === 'error'
                    ? 'bg-red-500/15 text-red-400'
                    : alert.severity === 'warning'
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'bg-[#9810e6]/15 text-[#c084fc]'
                }`}
              >
                {alert.severity === 'info' ? (
                  <Bell className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{alert.title}</p>
                <p className="mt-0.5 truncate text-[11px] text-[#817d7d]">{alert.detail}</p>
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
              <h3 className="text-sm font-bold text-white">Revenus vs Dépenses mensuels</h3>
              <p className="text-xs text-[#817d7d]">Trésorerie des 6 derniers mois</p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#c084fc] hover:underline"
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
                <h3 className="text-sm font-bold text-white">Objectifs d’épargne</h3>
                <p className="text-xs text-[#817d7d]">Progression des coffres actifs</p>
              </div>
              <Link
                to="/savings"
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#c084fc] hover:underline"
              >
                Tout voir <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3.5">
              {activeVaults.map((vault) => {
                const pct = calculatePercentageInt(vault.currentAmount, vault.targetAmount);
                return (
                  <Link
                    key={vault.id}
                    to="/savings"
                    className="block rounded-2xl border border-white/[0.06] bg-[#1a1919] p-3.5 transition-colors hover:border-[#9810e6]/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-xl"
                          style={{ backgroundColor: `${vault.color}20`, color: vault.color }}
                        >
                          <DynamicIcon name={vault.icon} className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{vault.name}</p>
                          <p className="text-[11px] text-[#817d7d] tabular-nums">
                            {fmt(vault.currentAmount)} / {fmt(vault.targetAmount)}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-white tabular-nums">{pct}%</span>
                    </div>
                    <ProgressBar value={pct} color={vault.color || '#9810e6'} height="h-1.5" className="mt-2.5" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Transactions récentes + Abonnements à venir */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Transactions récentes</h3>
              <p className="text-xs text-[#817d7d]">Dernières opérations enregistrées</p>
            </div>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#c084fc] hover:underline"
            >
              Tout voir <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-white/[0.04]">
            {recentTransactions.map((tx) => (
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
            ))}
          </div>
        </div>

        <div className="surface-card p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Prochains abonnements</h3>
              <p className="text-xs text-[#817d7d]">Échéances récurrentes à venir</p>
            </div>
            <Link
              to="/subscriptions"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#c084fc] hover:underline"
            >
              Gérer <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {upcomingSubs.map((sub) => {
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
                  className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-[#1a1919] px-3.5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9810e6]/15 text-[#c084fc]">
                      <Repeat className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">{sub.name}</p>
                      <p className="text-[11px] text-[#817d7d]">
                        {due !== null && due <= 3
                          ? `Dans ${Math.max(0, due)} jour(s)`
                          : formatRelativeDate(sub.nextPaymentDate)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-white tabular-nums">{fmt(sub.amount)}</p>
                    <p className="text-[10px] text-[#817d7d]">{freqLabel}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
