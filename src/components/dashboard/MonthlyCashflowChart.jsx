import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useCurrency } from '../../hooks/useCurrency';
import { useFinance } from '../../context/FinanceContext';

export function MonthlyCashflowChart({ data = [] }) {
  const { fmt, hideBalance } = useCurrency();
  const { prefs } = useFinance();
  const isDark = prefs?.theme === 'dark';

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 6, left: -18, bottom: 0 }} barGap={6}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)'}
            vertical={false}
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: isDark ? '#8e8e93' : '#6e6e73', fontSize: 11 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: isDark ? '#8e8e93' : '#6e6e73', fontSize: 11 }}
            tickFormatter={(v) => (hideBalance ? '••' : fmt(v, { compact: true, forceVisible: true }))}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }}
            contentStyle={{
              backgroundColor: isDark ? '#1c1c1e' : '#ffffff',
              borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)',
              borderRadius: '14px',
              fontSize: '12px',
              color: isDark ? '#ffffff' : '#111111',
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            }}
            formatter={(value, name) => [
              fmt(value),
              name === 'income' ? 'Revenus' : 'Dépenses',
            ]}
          />
          <Bar dataKey="income" fill={isDark ? '#3B82F6' : '#2563EB'} radius={[6, 6, 0, 0]} maxBarSize={22} />
          <Bar dataKey="expenses" fill={isDark ? '#334155' : '#CBD5E1'} radius={[6, 6, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
