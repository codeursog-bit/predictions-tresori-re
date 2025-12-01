// ============================================================================
// app/analytics/page.tsx - PAGE RAPPORTS & ANALYTICS
// ============================================================================

'use client';

import { useState } from 'react';
import {
  Download, TrendingUp, TrendingDown, Award, Package
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

// ============================================================================
// MOCK DATA
// ============================================================================

const mockRevenueExpensesData = [
  { month: 'Juin', revenus: 6500000, depenses: 4200000 },
  { month: 'Juil', revenus: 7200000, depenses: 4800000 },
  { month: 'Août', revenus: 6800000, depenses: 5100000 },
  { month: 'Sept', revenus: 8100000, depenses: 5400000 },
  { month: 'Oct', revenus: 9200000, depenses: 5800000 },
  { month: 'Nov', revenus: 10500000, depenses: 6200000 },
];

const mockExpenseBreakdown = [
  { name: 'Salaires', value: 3200000, color: '#00B4D8' },
  { name: 'Stock & Fournitures', value: 1800000, color: '#B8E986' },
  { name: 'Loyer & Utilities', value: 980000, color: '#A78BFA' },
  { name: 'Marketing', value: 520000, color: '#FB923C' },
  { name: 'Transport', value: 350000, color: '#FBBF24' },
  { name: 'Autres', value: 350000, color: '#F87171' },
];

const mockTopClients = [
  { rank: 1, name: 'Hôtel Marina Plaza', total: 8500000, growth: '+45%' },
  { rank: 2, name: 'Restaurant Le Baobab', total: 6200000, growth: '+23%' },
  { rank: 3, name: 'Boutique Ivoire Fashion', total: 4800000, growth: '+12%' },
  { rank: 4, name: 'Supermarché CityMart', total: 3900000, growth: '+8%' },
  { rank: 5, name: 'Café Le Palmier', total: 2700000, growth: '-5%' },
];

const mockExpenseCategories = [
  { category: 'Salaires & Charges', amount: 3200000, percentage: 52, trend: '+3%' },
  { category: 'Achats de Stock', amount: 1800000, percentage: 29, trend: '+15%' },
  { category: 'Loyer & Facilities', amount: 980000, percentage: 16, trend: '0%' },
  { category: 'Marketing & Pub', amount: 520000, percentage: 8, trend: '+28%' },
];

// ============================================================================
// COMPOSANTS
// ============================================================================

function ToolBar({ period, onPeriodChange }: { period: string; onPeriodChange: (p: string) => void }) {
  return (
    <Card>
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Rapports d'Analyse Financière</h2>
          <p className="text-sm text-slate-400">Vue consolidée de vos performances</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Sélecteur période */}
          <div className="flex items-center gap-2 bg-slate-800 rounded-xl p-1">
            {['Mois', 'Trimestre', 'Année'].map((p) => (
              <button
                key={p}
                onClick={() => onPeriodChange(p)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  period === p
                    ? 'bg-primary text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Export */}
          <Button variant="ghost" size="sm" icon={Download}>
            Exporter PDF
          </Button>
        </div>
      </div>
    </Card>
  );
}

function RevenueExpensesChart() {
  const totalRevenue = mockRevenueExpensesData.reduce((sum, d) => sum + d.revenus, 0);
  const totalExpenses = mockRevenueExpensesData.reduce((sum, d) => sum + d.depenses, 0);
  const netProfit = totalRevenue - totalExpenses;

  return (
    <Card>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">Revenus vs Dépenses (6 mois)</h3>
          <p className="text-sm text-slate-400">Évolution mensuelle de votre trésorerie</p>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-secondary" />
            <span className="text-slate-300">Revenus</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-slate-600" />
            <span className="text-slate-300">Dépenses</span>
          </div>
        </div>
      </div>

      {/* Stats rapides */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <p className="text-xs text-slate-500 mb-1">Total Revenus</p>
          <p className="text-xl font-bold text-secondary">
            {formatCurrency(totalRevenue)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-slate-500 mb-1">Total Dépenses</p>
          <p className="text-xl font-bold text-white">
            {formatCurrency(totalExpenses)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-slate-500 mb-1">Profit Net</p>
          <p className="text-xl font-bold text-primary">
            {formatCurrency(netProfit)}
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={mockRevenueExpensesData}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#B8E986" stopOpacity={1} />
              <stop offset="95%" stopColor="#B8E986" stopOpacity={0.6} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
          <XAxis
            dataKey="month"
            stroke="#64748B"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#64748B"
            style={{ fontSize: '12px' }}
            tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1E293B',
              border: '1px solid #334155',
              borderRadius: '12px',
              padding: '12px'
            }}
            formatter={(value: any) => [`${formatCurrency(value)} FCFA`, '']}
          />
          <Bar
            dataKey="revenus"
            fill="url(#revenueGradient)"
            radius={[8, 8, 0, 0]}
            name="Revenus"
          />
          <Bar
            dataKey="depenses"
            fill="#475569"
            radius={[8, 8, 0, 0]}
            name="Dépenses"
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

function ExpenseBreakdownChart() {
  const totalExpenses = mockExpenseBreakdown.reduce((sum, e) => sum + e.value, 0);

  return (
    <Card>
      <div className="mb-6">
        <h3 className="text-lg font-bold text-white mb-1">Répartition des Dépenses</h3>
        <p className="text-sm text-slate-400">Analyse par catégorie</p>
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-8">
        {/* Donut Chart */}
        <div className="flex-shrink-0 relative">
          <ResponsiveContainer width={280} height={280}>
            <PieChart>
              <Pie
                data={mockExpenseBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={120}
                paddingAngle={3}
                dataKey="value"
              >
                {mockExpenseBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          {/* Centre donut */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <p className="text-xs text-slate-500">Total</p>
            <p className="text-2xl font-bold text-white">{formatCurrency(totalExpenses)}</p>
            <p className="text-xs text-slate-400">FCFA</p>
          </div>
        </div>

        {/* Légende */}
        <div className="flex-1 space-y-3 w-full">
          {mockExpenseBreakdown.map((item) => {
            const percentage = ((item.value / totalExpenses) * 100).toFixed(1);
            return (
              <div
                key={item.name}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm font-medium text-white">{item.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">{formatCurrency(item.value)}</p>
                  <p className="text-xs text-slate-500">{percentage}%</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

function TopClientsSection() {
  return (
    <Card>
      <div className="flex items-center gap-2 mb-6">
        <Award className="w-6 h-6 text-secondary" />
        <h3 className="text-lg font-bold text-white">Top 5 Meilleurs Clients</h3>
      </div>

      <div className="space-y-3">
        {mockTopClients.map((client) => {
          const isPositive = client.growth.startsWith('+');
          return (
            <div
              key={client.rank}
              className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-all group"
            >
              <div className="flex items-center gap-4">
                {/* Rang */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                    client.rank === 1
                      ? 'bg-secondary/30 text-secondary'
                      : 'bg-primary/20 text-primary'
                  }`}
                >
                  {client.rank}
                </div>

                {/* Info */}
                <div>
                  <p className="text-sm font-semibold text-white">{client.name}</p>
                  <p className="text-xs text-slate-500">Total des achats</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-base font-bold text-white">{formatCurrency(client.total)}</p>
                <div className="flex items-center justify-end gap-1 mt-1">
                  {isPositive ? (
                    <TrendingUp className="w-3 h-3 text-secondary" />
                  ) : (
                    <TrendingDown className="w-3 h-3 text-danger" />
                  )}
                  <span
                    className={`text-xs font-semibold ${
                      isPositive ? 'text-secondary' : 'text-danger'
                    }`}
                  >
                    {client.growth}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function ExpenseCategoriesSection() {
  return (
    <Card>
      <div className="flex items-center gap-2 mb-6">
        <Package className="w-6 h-6 text-danger" />
        <h3 className="text-lg font-bold text-white">Postes de Dépenses Principaux</h3>
      </div>

      <div className="space-y-3">
        {mockExpenseCategories.map((cat, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-semibold text-white">{cat.category}</p>
                <p className="text-xs text-slate-500">{cat.percentage}% du total</p>
              </div>
              <div className="text-right">
                <p className="text-base font-bold text-white">{formatCurrency(cat.amount)}</p>
                <span
                  className={`text-xs font-semibold ${
                    cat.trend.startsWith('+') ? 'text-danger' : 'text-slate-400'
                  }`}
                >
                  {cat.trend}
                </span>
              </div>
            </div>

            {/* Barre progression */}
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-danger transition-all duration-500"
                style={{ width: `${cat.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ============================================================================
// PAGE PRINCIPALE
// ============================================================================

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('Mois');

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <ToolBar period={period} onPeriodChange={setPeriod} />

      {/* Graphique principal */}
      <RevenueExpensesChart />

      {/* Grille 2 cols */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpenseBreakdownChart />
        <TopClientsSection />
      </div>

      {/* Postes dépenses */}
      <ExpenseCategoriesSection />
    </div>
  );
}