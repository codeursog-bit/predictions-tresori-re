// ============================================================================
// app/companies/page.tsx - PAGE MES ENTREPRISES
// ============================================================================

'use client';

import { useState } from 'react';
import {
  Plus, Building2, TrendingUp, TrendingDown, Settings,
  ChevronRight, Zap, DollarSign, Users, BarChart3
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

// ============================================================================
// MOCK DATA
// ============================================================================

const mockCompanies = [
  {
    id: '1',
    name: 'AfriBiz Distribution SARL',
    logo: 'AD',
    balance: 2450000,
    currency: 'FCFA',
    country: 'CI',
    status: 'active' as const,
    trend: 'up' as const,
    sparklineData: [2100000, 2200000, 2150000, 2300000, 2400000, 2450000],
    employees: 12,
    monthlyRevenue: 8340000,
    lastActivity: '2024-11-20',
  },
  {
    id: '2',
    name: 'Restaurant Le Baobab',
    logo: 'RB',
    balance: 1820000,
    currency: 'FCFA',
    country: 'SN',
    status: 'active' as const,
    trend: 'up' as const,
    sparklineData: [1500000, 1600000, 1700000, 1750000, 1800000, 1820000],
    employees: 8,
    monthlyRevenue: 4200000,
    lastActivity: '2024-11-19',
  },
  {
    id: '3',
    name: 'Tech Innovations SA',
    logo: 'TI',
    balance: 980000,
    currency: 'GNF',
    country: 'GN',
    status: 'active' as const,
    trend: 'down' as const,
    sparklineData: [1200000, 1150000, 1100000, 1050000, 1000000, 980000],
    employees: 5,
    monthlyRevenue: 2800000,
    lastActivity: '2024-11-18',
  },
  {
    id: '4',
    name: 'Boutique Ivoire Fashion',
    logo: 'IF',
    balance: 3200000,
    currency: 'FCFA',
    country: 'CI',
    status: 'active' as const,
    trend: 'up' as const,
    sparklineData: [2800000, 2900000, 3000000, 3050000, 3150000, 3200000],
    employees: 15,
    monthlyRevenue: 12500000,
    lastActivity: '2024-11-20',
  },
];

// ============================================================================
// COMPOSANTS
// ============================================================================

function Header({ onCreateNew }: { onCreateNew: () => void }) {
  const totalCompanies = mockCompanies.length;
  const activeCompanies = mockCompanies.filter(c => c.status === 'active').length;
  const totalBalance = mockCompanies.reduce((sum, c) => sum + c.balance, 0);

  return (
    <div>
      {/* Stats rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-slate-400">Total Entreprises</p>
            <Building2 className="w-5 h-5 text-primary" />
          </div>
          <p className="text-3xl font-bold text-white">{totalCompanies}</p>
          <p className="text-xs text-slate-500 mt-1">{activeCompanies} actives</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-slate-400">Solde Cumulé</p>
            <DollarSign className="w-5 h-5 text-secondary" />
          </div>
          <p className="text-3xl font-bold text-secondary">
            {formatCurrency(totalBalance)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Toutes devises</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-slate-400">Employés Total</p>
            <Users className="w-5 h-5 text-warning" />
          </div>
          <p className="text-3xl font-bold text-white">
            {mockCompanies.reduce((sum, c) => sum + c.employees, 0)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Toutes entreprises</p>
        </Card>
      </div>

      {/* Header titre */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Portefeuille d'Entreprises</h2>
          <p className="text-sm text-slate-400">Gérez toutes vos structures en un seul endroit</p>
        </div>
        <Button
          onClick={onCreateNew}
          className="bg-gradient-to-r from-secondary to-primary shadow-glow-secondary"
          icon={Plus}
        >
          Créer une Entreprise
        </Button>
      </div>
    </div>
  );
}

function CompanyCard({ company, onClick }: { company: typeof mockCompanies[0]; onClick: (c: any) => void }) {
  return (
    <div
      onClick={() => onClick(company)}
      className="group relative overflow-hidden glassmorphism rounded-2xl card-hover transition-all duration-300 cursor-pointer hover:scale-[1.02]"
    >
      {/* Badge statut */}
      <div className="absolute top-4 right-4 z-10">
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-secondary/30 text-secondary">
          Actif
        </span>
      </div>

      {/* En-tête */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-start gap-4">
          {/* Logo */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-2xl text-slate-900 shadow-lg flex-shrink-0">
            {company.logo}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-white mb-1 truncate group-hover:text-primary transition-colors">
              {company.name}
            </h3>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>🌍 {company.country}</span>
              <span>•</span>
              <span>{company.employees} employés</span>
            </div>
          </div>
        </div>
      </div>

      {/* Corps */}
      <div className="p-6">
        {/* Solde */}
        <div className="mb-4">
          <p className="text-xs text-slate-500 mb-1">Solde Actuel</p>
          <p className="text-2xl font-bold text-secondary">
            {formatCurrency(company.balance, company.currency)}
          </p>
        </div>

        {/* Sparkline */}
        <div className="mb-4 bg-slate-900/50 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Tendance 7j</span>
            <div className="flex items-center gap-1">
              {company.trend === 'up' ? (
                <TrendingUp className="w-4 h-4 text-secondary" />
              ) : (
                <TrendingDown className="w-4 h-4 text-danger" />
              )}
              <span
                className={`text-xs font-bold ${
                  company.trend === 'up' ? 'text-secondary' : 'text-danger'
                }`}
              >
                {company.trend === 'up' ? '+8.2%' : '-3.5%'}
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={50}>
            <LineChart data={company.sparklineData.map((value) => ({ value }))}>
              <Line
                type="monotone"
                dataKey="value"
                stroke={company.trend === 'up' ? '#B8E986' : '#F87171'}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Métriques */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="p-3 rounded-xl bg-slate-800/50">
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="w-3 h-3 text-slate-500" />
              <span className="text-xs text-slate-500">Revenus/mois</span>
            </div>
            <p className="text-sm font-bold text-white">
              {formatCurrency(company.monthlyRevenue, company.currency)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-800/50">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-3 h-3 text-slate-500" />
              <span className="text-xs text-slate-500">Dernière activité</span>
            </div>
            <p className="text-sm font-bold text-white">{formatDate(company.lastActivity)}</p>
          </div>
        </div>
      </div>

      {/* Pied */}
      <div className="p-4 bg-slate-800/30 border-t border-slate-700/50">
        <button className="w-full py-3 rounded-xl bg-primary text-slate-900 font-semibold text-sm transition-all group-hover:scale-105 flex items-center justify-center gap-2">
          Gérer
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Effet hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </div>
  );
}

function AddCompanyCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group h-full min-h-[400px] w-full rounded-2xl border-2 border-dashed border-slate-700 hover:border-primary transition-all duration-300 flex flex-col items-center justify-center gap-4 hover:bg-slate-800/30"
    >
      <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center transition-all group-hover:scale-110">
        <Plus className="w-10 h-10 text-primary" />
      </div>
      <div className="text-center">
        <p className="text-lg font-bold text-white mb-1">Ajouter une Entreprise</p>
        <p className="text-sm text-slate-400">Créez une nouvelle structure</p>
      </div>
    </button>
  );
}

// ============================================================================
// PAGE PRINCIPALE
// ============================================================================

export default function CompaniesPage() {
  const handleCompanyClick = (company: any) => {
    alert(`Gestion de : ${company.name}`);
  };

  const handleCreateNew = () => {
    alert('Formulaire de création d\'entreprise');
  };

  return (
    <div className="space-y-6">
      <Header onCreateNew={handleCreateNew} />

      {/* Grille entreprises */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockCompanies.map((company) => (
          <CompanyCard
            key={company.id}
            company={company}
            onClick={handleCompanyClick}
          />
        ))}

        {/* Carte ajouter */}
        <AddCompanyCard onClick={handleCreateNew} />
      </div>
    </div>
  );
}