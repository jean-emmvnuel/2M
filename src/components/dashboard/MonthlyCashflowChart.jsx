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

export function MonthlyCashflowChart({ data = [] }) {
  const { fmt, hideBalance } = useCurrency();

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 6, left: -18, bottom: 0 }} barGap={6}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#817d7d', fontSize: 11 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#817d7d', fontSize: 11 }}
            tickFormatter={(v) => (hideBalance ? '••' : fmt(v, { compact: true, forceVisible: true }))}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
            contentStyle={{
              backgroundColor: '#222020',
              borderColor: 'rgba(255,255,255,0.1)',
              borderRadius: '14px',
              fontSize: '12px',
              color: '#fff',
            }}
            formatter={(value, name) => [
              fmt(value),
              name === 'income' ? 'Revenus' : 'Dépenses',
            ]}
          />
          <Bar dataKey="income" fill="#9810e6" radius={[6, 6, 0, 0]} maxBarSize={22} />
          <Bar dataKey="expenses" fill="#4b4747" radius={[6, 6, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
