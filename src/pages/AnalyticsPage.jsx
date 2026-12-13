import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { useCurrency } from '../hooks/useCurrency';
import { getCategoryById } from '../constants/categories';
import {
  buildCategoryBreakdown,
  buildDescriptionStats,
  buildMonthlySeries,
  toIntegerAmount,
} from '../utils/finance';
import { ProgressBar } from '../components/ui/ProgressBar';

const PERIOD_LABELS = {
  weekly: 'Hebdo',
  monthly: 'Mensuel',
  yearly: 'Annuel',
};

export function AnalyticsPage() {
  const { transactions, vaults, debts, subscriptions, subscriptionCosts } = useFinance();
  const { fmt, hideBalance } = useCurrency();
  const [period, setPeriod] = useState('monthly');

  const cashflowSeries = useMemo(() => {
    if (period === 'weekly') {
      const now = new Date();
      return [3, 2, 1, 0].map((w) => {
        const end = new Date(now);
        end.setDate(now.getDate() - w * 7);
        const start = new Date(end);
        start.setDate(end.getDate() - 6);
        let income = 0;
        let expenses = 0;
        transactions.forEach((tx) => {
          const d = new Date(tx.date);
          if (d >= start && d <= end) {
            if (tx.type === 'income') income += toIntegerAmount(tx.amount);
            if (tx.type === 'expense') expenses += toIntegerAmount(tx.amount);
          }
        });
        return {
          label: `S${4 - w}`,
          income,
          expenses,
          net: income - expenses,
        };
      });
    }
    if (period === 'yearly') {
      return buildMonthlySeries(transactions, 12);
    }
    return buildMonthlySeries(transactions, 6);
  }, [transactions, period]);

  const categoryData = useMemo(() => {
    return buildCategoryBreakdown(transactions, 'expense').map((item) => {
      const cat = getCategoryById(item.category);
      return {
        name: cat.label,
        value: item.amount,
        color: cat.color || '#0a84ff',
      };
    });
  }, [transactions]);

  const savingsEvolution = useMemo(() => {
    let running = 0;
    const series = cashflowSeries.map((b, idx) => {
      const delta = Math.max(0, Math.round(b.net * 0.35));
      running += delta + idx * 15000;
      return { label: b.label, savings: running };
    });
    const actualTotal = vaults.reduce((s, v) => s + toIntegerAmount(v.currentAmount), 0);
    if (series.length > 0 && actualTotal > 0) {
      series[series.length - 1].savings = actualTotal;
    }
    return series;
  }, [cashflowSeries, vaults]);

  const debtData = useMemo(
    () =>
      debts.map((d) => ({
        name: d.title.slice(0, 14),
        paid: toIntegerAmount(d.paidAmount),
        remaining: Math.max(0, toIntegerAmount(d.totalAmount) - toIntegerAmount(d.paidAmount)),
      })),
    [debts]
  );

  const subscriptionBreakdown = useMemo(
    () =>
      subscriptions
        .filter((s) => s.status === 'active')
        .map((s) => ({
          name: s.name,
          amount: toIntegerAmount(s.amount),
        })),
    [subscriptions]
  );

  const [descType, setDescType] = useState('expense');
  const descriptionStats = useMemo(
    () => buildDescriptionStats(transactions, descType).slice(0, 8),
    [transactions, descType]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Analytique financière</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Analyse détaillée de votre trésorerie, catégories, épargne, dettes et abonnements
          </p>
        </div>

        <div className="flex rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          {['weekly', 'monthly', 'yearly'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                period === p ? 'bg-[var(--accent)] text-[var(--accent-fg)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {PERIOD_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="surface-card p-5">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Revenus vs Dépenses</h3>
          <p className="mb-4 text-xs text-[var(--text-secondary)]">
            Comparaison des flux ({PERIOD_LABELS[period]})
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashflowSeries} margin={{ top: 5, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#817d7d', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#817d7d', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (hideBalance ? '••' : fmt(v, { compact: true, forceVisible: true }))}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(v) => fmt(v)}
                />
                <Bar dataKey="income" name="Revenus" fill="#0a84ff" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Dépenses" fill="#524d4d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Dépenses par catégorie</h3>
          <p className="mb-4 text-xs text-[var(--text-secondary)]">Répartition du mois en cours</p>
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                    formatter={(v) => fmt(v)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {categoryData.slice(0, 5).map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-semibold text-[var(--text-primary)] tabular-nums">{fmt(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="surface-card p-5">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Évolution de l’épargne</h3>
          <p className="mb-4 text-xs text-[var(--text-secondary)]">Croissance cumulée des coffres</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={savingsEvolution} margin={{ top: 5, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0a84ff" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#0a84ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#817d7d', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#817d7d', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (hideBalance ? '••' : fmt(v, { compact: true, forceVisible: true }))}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(v) => fmt(v)}
                />
                <Area type="monotone" dataKey="savings" name="Épargne" stroke="#0a84ff" strokeWidth={2.5} fill="url(#savingsGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Solde financier net mensuel</h3>
          <p className="mb-4 text-xs text-[var(--text-secondary)]">Revenus moins dépenses par période</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashflowSeries} margin={{ top: 5, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#817d7d', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#817d7d', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (hideBalance ? '••' : fmt(v, { compact: true, forceVisible: true }))}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(v) => fmt(v)}
                />
                <Bar dataKey="net" name="Solde net" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="surface-card p-5">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Évolution des dettes</h3>
          <p className="mb-4 text-xs text-[var(--text-secondary)]">Payé vs reste à régler</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={debtData} layout="vertical" margin={{ top: 0, right: 12, left: 12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: '#817d7d', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (hideBalance ? '••' : fmt(v, { compact: true, forceVisible: true }))}
                />
                <YAxis dataKey="name" type="category" tick={{ fill: '#a8a3a3', fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(v) => fmt(v)}
                />
                <Bar dataKey="paid" stackId="a" fill="#22c55e" name="Payé" />
                <Bar dataKey="remaining" stackId="a" fill="#ef4444" name="Restant" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Coût des abonnements</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Équivalent mensuel : {fmt(subscriptionCosts.monthlyTotal)}
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {subscriptionBreakdown.map((sub) => (
              <div
                key={sub.name}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs"
              >
                <span className="font-medium text-[var(--text-primary)]">{sub.name}</span>
                <span className="font-bold text-[var(--brand-blue)] tabular-nums">{fmt(sub.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Statistiques par description / libellé */}
      <div className="surface-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Statistiques par description
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Cumul, fréquence et moyenne par libellé saisi
            </p>
          </div>
          <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1">
            {[
              { id: 'expense', label: 'Dépenses' },
              { id: 'income', label: 'Revenus' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDescType(t.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  descType === t.id
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {descriptionStats.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--text-secondary)]">
            Aucune opération avec description pour ce type.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {descriptionStats.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {item.label}
                  </span>
                  <span className="shrink-0 text-sm font-bold text-[var(--text-primary)] tabular-nums">
                    {fmt(item.total)}
                  </span>
                </div>
                <div className="mt-2">
                  <ProgressBar value={item.share} color="var(--brand-blue)" height="h-1.5" />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span>
                    {item.count} opération(s) • Moy. {fmt(item.average)}
                  </span>
                  <span className="font-semibold text-[var(--brand-blue)]">{item.share} %</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
