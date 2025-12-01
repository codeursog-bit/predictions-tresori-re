// ============================================================================
// app/transactions/page.tsx - PAGE TRANSACTIONS
// ============================================================================

'use client';

import { useState } from 'react';
import {
  Search, Filter, Download, ArrowUpRight, ArrowDownRight,
  Calendar, DollarSign, ChevronLeft, ChevronRight, SlidersHorizontal
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { formatCurrency, formatDate } from '@/lib/utils';

// ============================================================================
// MOCK DATA
// ============================================================================

const mockTransactions = [
  { id: 'TRX-001', date: '2024-11-20', client: 'Restaurant Le Baobab', category: 'Vente', amount: 850000, type: 'inflow' as const, status: 'completed' as const, reference: 'FAC-2024-1120' },
  { id: 'TRX-002', date: '2024-11-20', client: 'Fournisseur Général SARL', category: 'Achat Stock', amount: -420000, type: 'outflow' as const, status: 'completed' as const, reference: 'FACT-8923' },
  { id: 'TRX-003', date: '2024-11-19', client: 'Boutique Ivoire Fashion', category: 'Vente', amount: 1200000, type: 'inflow' as const, status: 'completed' as const, reference: 'FAC-2024-1119' },
  { id: 'TRX-004', date: '2024-11-19', client: 'Salaires Équipe', category: 'Salaires', amount: -1800000, type: 'outflow' as const, status: 'pending' as const, reference: 'PAY-2024-11' },
  { id: 'TRX-005', date: '2024-11-18', client: 'Hôtel Marina Plaza', category: 'Vente', amount: 3200000, type: 'inflow' as const, status: 'completed' as const, reference: 'FAC-2024-1118' },
  { id: 'TRX-006', date: '2024-11-18', client: 'EDF Électricité', category: 'Utilities', amount: -180000, type: 'outflow' as const, status: 'completed' as const, reference: 'FAC-ELEC-11' },
  { id: 'TRX-007', date: '2024-11-17', client: 'Supermarché CityMart', category: 'Vente', amount: 650000, type: 'inflow' as const, status: 'completed' as const, reference: 'FAC-2024-1117' },
  { id: 'TRX-008', date: '2024-11-17', client: 'Location Bureau', category: 'Loyer', amount: -800000, type: 'outflow' as const, status: 'completed' as const, reference: 'LOYER-NOV' },
  { id: 'TRX-009', date: '2024-11-16', client: 'Restaurant L\'Étoile', category: 'Vente', amount: 920000, type: 'inflow' as const, status: 'completed' as const, reference: 'FAC-2024-1116' },
  { id: 'TRX-010', date: '2024-11-16', client: 'Transport & Livraison', category: 'Logistique', amount: -250000, type: 'outflow' as const, status: 'pending' as const, reference: 'TRANS-456' },
  { id: 'TRX-011', date: '2024-11-15', client: 'Café Le Palmier', category: 'Vente', amount: 480000, type: 'inflow' as const, status: 'completed' as const, reference: 'FAC-2024-1115' },
  { id: 'TRX-012', date: '2024-11-15', client: 'Marketing Digital', category: 'Publicité', amount: -350000, type: 'outflow' as const, status: 'completed' as const, reference: 'MARK-2024-11' },
];

// ============================================================================
// COMPOSANTS
// ============================================================================

function StatsCards() {
  const totalInflows = mockTransactions.filter(t => t.type === 'inflow').reduce((sum, t) => sum + t.amount, 0);
  const totalOutflows = mockTransactions.filter(t => t.type === 'outflow').reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const netBalance = mockTransactions.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-slate-400">Total Entrées</p>
          <ArrowDownRight className="w-5 h-5 text-secondary" />
        </div>
        <p className="text-3xl font-bold text-secondary">
          {formatCurrency(totalInflows)}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          {mockTransactions.filter(t => t.type === 'inflow').length} transactions
        </p>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-slate-400">Total Sorties</p>
          <ArrowUpRight className="w-5 h-5 text-danger" />
        </div>
        <p className="text-3xl font-bold text-white">
          {formatCurrency(totalOutflows)}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          {mockTransactions.filter(t => t.type === 'outflow').length} transactions
        </p>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-slate-400">Solde Net</p>
          <DollarSign className="w-5 h-5 text-primary" />
        </div>
        <p className="text-3xl font-bold text-primary">
          {formatCurrency(netBalance)}
        </p>
        <p className="text-xs text-slate-500 mt-1">Ce mois</p>
      </Card>
    </div>
  );
}

function FiltersBar({ 
  filters, 
  onFilterChange, 
  searchQuery, 
  onSearchChange 
}: { 
  filters: any; 
  onFilterChange: (key: string, value: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}) {
  const filterOptions = [
    { id: 'all', label: 'Tous', color: 'slate' },
    { id: 'inflow', label: 'Entrées', color: 'green' },
    { id: 'outflow', label: 'Sorties', color: 'red' },
    { id: 'pending', label: 'En attente', color: 'yellow' },
  ];

  return (
    <Card>
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Barre de recherche */}
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher une transaction, client, référence..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
          />
        </div>

        {/* Filtres pilules */}
        <div className="flex items-center gap-2">
          {filterOptions.map((option) => {
            const isActive = filters.type === option.id;
            return (
              <button
                key={option.id}
                onClick={() => onFilterChange('type', option.id)}
                className={`px-4 py-3 rounded-xl font-semibold text-sm transition-all hover:scale-105 ${
                  isActive ? 'shadow-lg text-slate-900' : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
                style={{
                  backgroundColor: isActive
                    ? option.color === 'green' ? '#B8E986'
                    : option.color === 'red' ? '#F87171'
                    : option.color === 'yellow' ? '#FBBF24'
                    : '#00B4D8'
                    : undefined,
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors">
            <SlidersHorizontal className="w-5 h-5" />
          </button>
          <Button variant="secondary" size="sm" icon={Download}>
            Exporter
          </Button>
        </div>
      </div>
    </Card>
  );
}

function TransactionsTable({ 
  transactions, 
  currentPage, 
  totalPages, 
  onPageChange 
}: {
  transactions: typeof mockTransactions;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <Card className="p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-800/50 border-b border-slate-700/50">
              <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Référence
              </th>
              <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Date
              </th>
              <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Client / Fournisseur
              </th>
              <th className="text-left px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Catégorie
              </th>
              <th className="text-right px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Montant
              </th>
              <th className="text-center px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Statut
              </th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr
                key={tx.id}
                className="border-b border-slate-800/50 hover:bg-white/5 transition-colors cursor-pointer group"
              >
                {/* Référence */}
                <td className="px-6 py-4">
                  <span className="text-sm font-mono text-primary group-hover:text-primary/80">
                    {tx.reference}
                  </span>
                </td>

                {/* Date */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    {formatDate(tx.date)}
                  </div>
                </td>

                {/* Client/Fournisseur */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        tx.type === 'inflow' ? 'bg-secondary/20' : 'bg-danger/20'
                      }`}
                    >
                      {tx.type === 'inflow' ? (
                        <ArrowDownRight className="w-5 h-5 text-secondary" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5 text-danger" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{tx.client}</p>
                      <p className="text-xs text-slate-500 truncate">{tx.id}</p>
                    </div>
                  </div>
                </td>

                {/* Catégorie */}
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-700/50 text-slate-300">
                    {tx.category}
                  </span>
                </td>

                {/* Montant */}
                <td className="px-6 py-4 text-right">
                  <span
                    className={`text-base font-mono font-bold ${
                      tx.type === 'inflow' ? 'text-secondary' : 'text-white'
                    }`}
                  >
                    {tx.type === 'inflow' ? '+' : '-'}{formatCurrency(Math.abs(tx.amount))}
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">FCFA</p>
                </td>

                {/* Statut */}
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    <Badge variant={tx.status === 'completed' ? 'success' : 'warning'}>
                      {tx.status === 'completed' ? '✓ Confirmé' : '⏳ En attente'}
                    </Badge>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="bg-slate-800/30 px-6 py-4 flex items-center justify-between border-t border-slate-700/50">
        <p className="text-sm text-slate-400">
          Affichage de <span className="font-semibold text-white">{(currentPage - 1) * 10 + 1}</span> à{' '}
          <span className="font-semibold text-white">{Math.min(currentPage * 10, transactions.length)}</span> sur{' '}
          <span className="font-semibold text-white">{transactions.length}</span> transactions
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-lg border border-slate-700 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1">
            {[...Array(totalPages)].map((_, idx) => (
              <button
                key={idx}
                onClick={() => onPageChange(idx + 1)}
                className={`w-10 h-10 rounded-lg text-sm font-semibold transition-all ${
                  currentPage === idx + 1
                    ? 'bg-primary text-slate-900'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-lg border border-slate-700 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Card>
  );
}

// ============================================================================
// PAGE PRINCIPALE
// ============================================================================

export default function TransactionsPage() {
  const [filters, setFilters] = useState({ type: 'all' });
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Filtrage
  const filteredTransactions = mockTransactions.filter(tx => {
    if (filters.type !== 'all') {
      if (filters.type === 'pending' && tx.status !== 'pending') return false;
      if (filters.type === 'inflow' && tx.type !== 'inflow') return false;
      if (filters.type === 'outflow' && tx.type !== 'outflow') return false;
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        tx.client.toLowerCase().includes(query) ||
        tx.reference.toLowerCase().includes(query) ||
        tx.category.toLowerCase().includes(query)
      );
    }

    return true;
  });

  const totalPages = Math.ceil(filteredTransactions.length / 10);

  const handleFilterChange = (key: string, value: string) => {
    setFilters({ ...filters, [key]: value });
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <StatsCards />

      {/* Filtres */}
      <FiltersBar
        filters={filters}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Tableau */}
      <TransactionsTable
        transactions={filteredTransactions.slice((currentPage - 1) * 10, currentPage * 10)}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}