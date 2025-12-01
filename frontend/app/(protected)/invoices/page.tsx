// // ============================================================================
// // app/invoices/page.tsx - PAGE FACTURES & PAIEMENTS
// // ============================================================================

// 'use client';

// import { useState } from 'react';
// import {
//   Plus, Mail, Check, FileText, AlertCircle, Clock,
//   TrendingUp, TrendingDown, Users, Building2
// } from 'lucide-react';
// import { Card } from '@/components/ui/Card';
// import { Button } from '@/components/ui/Button';
// import { Badge } from '@/components/ui/Badge';
// import { formatCurrency, formatDate } from '@/lib/utils';

// // ============================================================================
// // MOCK DATA
// // ============================================================================

// const mockInvoices = [
//   { id: 'INV-2024-001', client: 'Restaurant Le Baobab', clientEmail: 'baobab@email.com', amount: 850000, dueDate: '2024-11-25', status: 'overdue' as const, daysOverdue: 5, avatar: 'RB' },
//   { id: 'INV-2024-002', client: 'Boutique Ivoire Fashion', clientEmail: 'ivoire@email.com', amount: 1200000, dueDate: '2024-11-28', status: 'pending' as const, daysOverdue: 0, avatar: 'IF' },
//   { id: 'INV-2024-003', client: 'Hôtel Marina Plaza', clientEmail: 'marina@hotel.com', amount: 3200000, dueDate: '2024-11-22', status: 'paid' as const, daysOverdue: 0, avatar: 'MP' },
//   { id: 'INV-2024-004', client: 'Supermarché CityMart', clientEmail: 'city@mart.com', amount: 650000, dueDate: '2024-12-01', status: 'pending' as const, daysOverdue: 0, avatar: 'CM' },
//   { id: 'INV-2024-005', client: 'Restaurant L\'Étoile', clientEmail: 'etoile@resto.com', amount: 920000, dueDate: '2024-11-18', status: 'overdue' as const, daysOverdue: 12, avatar: 'RE' },
// ];

// const mockPayments = [
//   { id: 'PAY-2024-001', supplier: 'Fournisseur Général SARL', supplierEmail: 'fg@suppliers.com', amount: 420000, dueDate: '2024-11-27', status: 'pending' as const, category: 'Stock', avatar: 'FG' },
//   { id: 'PAY-2024-002', supplier: 'Salaires Équipe', supplierEmail: 'rh@company.com', amount: 1800000, dueDate: '2024-11-30', status: 'pending' as const, category: 'Salaires', avatar: 'RH' },
//   { id: 'PAY-2024-003', supplier: 'EDF Électricité', supplierEmail: 'edf@utility.com', amount: 180000, dueDate: '2024-11-25', status: 'paid' as const, category: 'Utilities', avatar: 'ED' },
//   { id: 'PAY-2024-004', supplier: 'Location Bureau', supplierEmail: 'immo@rent.com', amount: 800000, dueDate: '2024-12-01', status: 'pending' as const, category: 'Loyer', avatar: 'LB' },
//   { id: 'PAY-2024-005', supplier: 'Marketing Digital', supplierEmail: 'marketing@agency.com', amount: 350000, dueDate: '2024-11-28', status: 'paid' as const, category: 'Publicité', avatar: 'MD' },
// ];

// // ============================================================================
// // COMPOSANTS
// // ============================================================================

// function SummaryCards() {
//   const totalReceivable = mockInvoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + i.amount, 0);
//   const overdueCount = mockInvoices.filter(i => i.status === 'overdue').length;
//   const totalPayable = mockPayments.filter(p => p.status !== 'paid').reduce((sum, p) => sum + p.amount, 0);
//   const nextPaymentDate = mockPayments
//     .filter(p => p.status === 'pending')
//     .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0]?.dueDate;

//   return (
//     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//       {/* Carte Factures Clients */}
//       <Card className="border-l-4 border-secondary transition-all hover:scale-[1.02]">
//         <div className="flex items-start justify-between mb-4">
//           <div>
//             <div className="flex items-center gap-2 mb-2">
//               <TrendingUp className="w-5 h-5 text-secondary" />
//               <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
//                 À Recevoir (Clients)
//               </h3>
//             </div>
//             <p className="text-4xl font-bold text-secondary">
//               {formatCurrency(totalReceivable)}
//             </p>
//             <p className="text-sm text-slate-500 mt-1">FCFA</p>
//           </div>
//           <div className="w-16 h-16 rounded-2xl bg-secondary/20 flex items-center justify-center">
//             <Users className="w-8 h-8 text-secondary" />
//           </div>
//         </div>
//         <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
//           <div>
//             <p className="text-xs text-slate-500">Factures en retard</p>
//             <p className="text-lg font-bold text-white">{overdueCount}</p>
//           </div>
//           <Button variant="secondary" size="sm">
//             Relancer
//           </Button>
//         </div>
//       </Card>

//       {/* Carte Paiements Fournisseurs */}
//       <Card className="border-l-4 border-primary transition-all hover:scale-[1.02]">
//         <div className="flex items-start justify-between mb-4">
//           <div>
//             <div className="flex items-center gap-2 mb-2">
//               <TrendingDown className="w-5 h-5 text-primary" />
//               <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
//                 À Payer (Fournisseurs)
//               </h3>
//             </div>
//             <p className="text-4xl font-bold text-primary">
//               {formatCurrency(totalPayable)}
//             </p>
//             <p className="text-sm text-slate-500 mt-1">FCFA</p>
//           </div>
//           <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
//             <Building2 className="w-8 h-8 text-primary" />
//           </div>
//         </div>
//         <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
//           <div>
//             <p className="text-xs text-slate-500">Prochaine échéance</p>
//             <p className="text-lg font-bold text-white">{formatDate(nextPaymentDate)}</p>
//           </div>
//           <Button variant="primary" size="sm">
//             Planifier
//           </Button>
//         </div>
//       </Card>
//     </div>
//   );
// }

// function TabsHeader({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
//   return (
//     <div className="inline-flex glassmorphism rounded-2xl p-2">
//       <button
//         onClick={() => onTabChange('invoices')}
//         className={`relative px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
//           activeTab === 'invoices' ? 'bg-secondary text-slate-900' : 'text-slate-400 hover:text-white'
//         }`}
//       >
//         <span className="relative z-10 flex items-center gap-2">
//           <TrendingUp className="w-4 h-4" />
//           Factures Clients ({mockInvoices.length})
//         </span>
//       </button>

//       <button
//         onClick={() => onTabChange('payments')}
//         className={`relative px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
//           activeTab === 'payments' ? 'bg-primary text-slate-900' : 'text-slate-400 hover:text-white'
//         }`}
//       >
//         <span className="relative z-10 flex items-center gap-2">
//           <TrendingDown className="w-4 h-4" />
//           Paiements Fournisseurs ({mockPayments.length})
//         </span>
//       </button>
//     </div>
//   );
// }

// function InvoicesTable() {
//   return (
//     <Card className="p-0 overflow-hidden">
//       <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
//         <h3 className="text-lg font-bold text-white">Factures Clients en Attente</h3>
//         <Button variant="secondary" size="sm" icon={Plus}>
//           Nouvelle Facture
//         </Button>
//       </div>

//       <div className="overflow-x-auto">
//         <table className="w-full">
//           <thead>
//             <tr className="bg-slate-800/30 border-b border-slate-700/50">
//               <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Client
//               </th>
//               <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Facture
//               </th>
//               <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Échéance
//               </th>
//               <th className="text-right px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Montant
//               </th>
//               <th className="text-center px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Statut
//               </th>
//               <th className="text-center px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Actions
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             {mockInvoices.map((invoice) => (
//               <tr
//                 key={invoice.id}
//                 className="border-b border-slate-800/50 hover:bg-white/5 transition-colors group"
//               >
//                 {/* Client */}
//                 <td className="px-6 py-4">
//                   <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 rounded-full bg-secondary/30 text-secondary flex items-center justify-center font-bold text-sm flex-shrink-0">
//                       {invoice.avatar}
//                     </div>
//                     <div className="min-w-0">
//                       <p className="text-sm font-medium text-white truncate">{invoice.client}</p>
//                       <p className="text-xs text-slate-500 truncate">{invoice.clientEmail}</p>
//                     </div>
//                   </div>
//                 </td>

//                 {/* Facture */}
//                 <td className="px-6 py-4">
//                   <span className="text-sm font-mono text-primary">{invoice.id}</span>
//                 </td>

//                 {/* Échéance */}
//                 <td className="px-6 py-4">
//                   <div className="flex items-center gap-2">
//                     <Clock className="w-4 h-4 text-slate-500" />
//                     <span className="text-sm text-slate-300">{formatDate(invoice.dueDate)}</span>
//                   </div>
//                   {invoice.status === 'overdue' && (
//                     <p className="text-xs text-danger mt-1">Retard {invoice.daysOverdue}j</p>
//                   )}
//                 </td>

//                 {/* Montant */}
//                 <td className="px-6 py-4 text-right">
//                   <span className="text-base font-mono font-bold text-secondary">
//                     {formatCurrency(invoice.amount)}
//                   </span>
//                   <p className="text-xs text-slate-500 mt-0.5">FCFA</p>
//                 </td>

//                 {/* Statut */}
//                 <td className="px-6 py-4">
//                   <div className="flex justify-center">
//                     {invoice.status === 'paid' && (
//                       <Badge variant="success">
//                         <Check className="w-3 h-3 mr-1" />
//                         Payé
//                       </Badge>
//                     )}
//                     {invoice.status === 'overdue' && (
//                       <Badge variant="danger">
//                         <AlertCircle className="w-3 h-3 mr-1" />
//                         Retard
//                       </Badge>
//                     )}
//                     {invoice.status === 'pending' && (
//                       <Badge variant="warning">
//                         <Clock className="w-3 h-3 mr-1" />
//                         En attente
//                       </Badge>
//                     )}
//                   </div>
//                 </td>

//                 {/* Actions */}
//                 <td className="px-6 py-4">
//                   <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                     <button className="p-2 rounded-lg hover:bg-slate-700 transition-colors" title="Relancer">
//                       <Mail className="w-4 h-4 text-slate-400 hover:text-white" />
//                     </button>
//                     <button className="p-2 rounded-lg hover:bg-slate-700 transition-colors" title="Marquer payé">
//                       <Check className="w-4 h-4 text-slate-400 hover:text-secondary" />
//                     </button>
//                     <button className="p-2 rounded-lg hover:bg-slate-700 transition-colors" title="PDF">
//                       <FileText className="w-4 h-4 text-slate-400 hover:text-primary" />
//                     </button>
//                   </div>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </Card>
//   );
// }

// function PaymentsTable() {
//   return (
//     <Card className="p-0 overflow-hidden">
//       <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
//         <h3 className="text-lg font-bold text-white">Paiements Fournisseurs à Effectuer</h3>
//         <Button variant="primary" size="sm" icon={Plus}>
//           Nouveau Paiement
//         </Button>
//       </div>

//       <div className="overflow-x-auto">
//         <table className="w-full">
//           <thead>
//             <tr className="bg-slate-800/30 border-b border-slate-700/50">
//               <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Fournisseur
//               </th>
//               <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Référence
//               </th>
//               <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Catégorie
//               </th>
//               <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Échéance
//               </th>
//               <th className="text-right px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Montant
//               </th>
//               <th className="text-center px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
//                 Statut
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             {mockPayments.map((payment) => (
//               <tr
//                 key={payment.id}
//                 className="border-b border-slate-800/50 hover:bg-white/5 transition-colors"
//               >
//                 {/* Fournisseur */}
//                 <td className="px-6 py-4">
//                   <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 rounded-full bg-primary/30 text-primary flex items-center justify-center font-bold text-sm">
//                       {payment.avatar}
//                     </div>
//                     <div>
//                       <p className="text-sm font-medium text-white">{payment.supplier}</p>
//                       <p className="text-xs text-slate-500">{payment.supplierEmail}</p>
//                     </div>
//                   </div>
//                 </td>

//                 {/* Référence */}
//                 <td className="px-6 py-4">
//                   <span className="text-sm font-mono text-primary">{payment.id}</span>
//                 </td>

//                 {/* Catégorie */}
//                 <td className="px-6 py-4">
//                   <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-700/50 text-slate-300">
//                     {payment.category}
//                   </span>
//                 </td>

//                 {/* Échéance */}
//                 <td className="px-6 py-4">
//                   <div className="flex items-center gap-2">
//                     <Clock className="w-4 h-4 text-slate-500" />
//                     <span className="text-sm text-slate-300">{formatDate(payment.dueDate)}</span>
//                   </div>
//                 </td>

//                 {/* Montant */}
//                 <td className="px-6 py-4 text-right">
//                   <span className="text-base font-mono font-bold text-white">
//                     {formatCurrency(payment.amount)}
//                   </span>
//                   <p className="text-xs text-slate-500 mt-0.5">FCFA</p>
//                 </td>

//                 {/* Statut */}
//                 <td className="px-6 py-4">
//                   <div className="flex justify-center">
//                     {payment.status === 'paid' ? (
//                       <Badge variant="success">
//                         <Check className="w-3 h-3 mr-1" />
//                         Payé
//                       </Badge>
//                     ) : (
//                       <Badge variant="info">
//                         <Clock className="w-3 h-3 mr-1" />
//                         À payer
//                       </Badge>
//                     )}
//                   </div>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </Card>
//   );
// }

// // ============================================================================
// // PAGE PRINCIPALE
// // ============================================================================

// export default function InvoicesPaymentsPage() {
//   const [activeTab, setActiveTab] = useState('invoices');

//   return (
//     <div className="space-y-6">
//       {/* Cartes synthèse */}
//       <SummaryCards />

//       {/* Onglets */}
//       <TabsHeader activeTab={activeTab} onTabChange={setActiveTab} />

//       {/* Contenu */}
//       {activeTab === 'invoices' ? <InvoicesTable /> : <PaymentsTable />}
//     </div>
//   );
// }
// ============================================================================
// app/invoices/page.tsx - PAGE FACTURES & PAIEMENTS (DYNAMIQUE)
// ============================================================================

'use client';

import { useState, useEffect } from 'react';
import {
  Plus, Mail, Check, FileText, AlertCircle, Clock,
  TrendingUp, TrendingDown, Users, Building2, Loader2
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/utils';

// ============================================================================
// TYPES
// ============================================================================

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customer: {
    id: string;
    name: string;
    email: string;
  };
  totalTTC: number;
  amountPaid: number;
  amountDue: number;
  dueDate: string;
  status: string;
  isPaid: boolean;
  daysOverdue: number;
  payments?: any[];
}

interface Payment {
  id: string;
  paymentNumber: string;
  supplierName: string;
  amount: number;
  dueDate: string;
  isPaid: boolean;
  category: string;
}

// ============================================================================
// API CALLS
// ============================================================================

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem('accessToken');
  
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Erreur API: ${response.statusText}`);
  }

  return response.json();
}

// ============================================================================
// COMPOSANTS
// ============================================================================

function SummaryCards({ invoices, payments }: { invoices: Invoice[], payments: Payment[] }) {
  const totalReceivable = invoices
    .filter(i => !i.isPaid)
    .reduce((sum, i) => sum + i.amountDue, 0);

  const overdueCount = invoices.filter(i => i.status === 'OVERDUE').length;

  const totalPayable = payments
    .filter(p => !p.isPaid)
    .reduce((sum, p) => sum + p.amount, 0);

  const nextPayment = payments
    .filter(p => !p.isPaid)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Carte Factures Clients */}
      <Card className="border-l-4 border-secondary transition-all hover:scale-[1.02]">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-secondary" />
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                À Recevoir (Clients)
              </h3>
            </div>
            <p className="text-4xl font-bold text-secondary">
              {formatCurrency(totalReceivable)}
            </p>
            <p className="text-sm text-slate-500 mt-1">FCFA</p>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-secondary/20 flex items-center justify-center">
            <Users className="w-8 h-8 text-secondary" />
          </div>
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
          <div>
            <p className="text-xs text-slate-500">Factures en retard</p>
            <p className="text-lg font-bold text-white">{overdueCount}</p>
          </div>
          <Button variant="secondary" size="sm">
            Relancer
          </Button>
        </div>
      </Card>

      {/* Carte Paiements Fournisseurs */}
      <Card className="border-l-4 border-primary transition-all hover:scale-[1.02]">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-primary" />
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                À Payer (Fournisseurs)
              </h3>
            </div>
            <p className="text-4xl font-bold text-primary">
              {formatCurrency(totalPayable)}
            </p>
            <p className="text-sm text-slate-500 mt-1">FCFA</p>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
            <Building2 className="w-8 h-8 text-primary" />
          </div>
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
          <div>
            <p className="text-xs text-slate-500">Prochaine échéance</p>
            <p className="text-lg font-bold text-white">
              {nextPayment ? formatDate(nextPayment.dueDate) : 'Aucune'}
            </p>
          </div>
          <Button variant="primary" size="sm">
            Planifier
          </Button>
        </div>
      </Card>
    </div>
  );
}

function TabsHeader({ activeTab, onTabChange, invoicesCount, paymentsCount }: { 
  activeTab: string; 
  onTabChange: (tab: string) => void;
  invoicesCount: number;
  paymentsCount: number;
}) {
  return (
    <div className="inline-flex glassmorphism rounded-2xl p-2">
      <button
        onClick={() => onTabChange('invoices')}
        className={`relative px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
          activeTab === 'invoices' ? 'bg-secondary text-slate-900' : 'text-slate-400 hover:text-white'
        }`}
      >
        <span className="relative z-10 flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Factures Clients ({invoicesCount})
        </span>
      </button>

      <button
        onClick={() => onTabChange('payments')}
        className={`relative px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
          activeTab === 'payments' ? 'bg-primary text-slate-900' : 'text-slate-400 hover:text-white'
        }`}
      >
        <span className="relative z-10 flex items-center gap-2">
          <TrendingDown className="w-4 h-4" />
          Paiements Fournisseurs ({paymentsCount})
        </span>
      </button>
    </div>
  );
}

function InvoicesTable({ 
  invoices, 
  onMarkPaid, 
  onSendReminder 
}: { 
  invoices: Invoice[]; 
  onMarkPaid: (id: string) => void;
  onSendReminder: (id: string) => void;
}) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const getStatusBadge = (invoice: Invoice) => {
    if (invoice.isPaid) {
      return (
        <Badge variant="success">
          <Check className="w-3 h-3 mr-1" />
          Payé
        </Badge>
      );
    }
    
    if (invoice.status === 'OVERDUE' || invoice.daysOverdue > 0) {
      return (
        <Badge variant="danger">
          <AlertCircle className="w-3 h-3 mr-1" />
          Retard
        </Badge>
      );
    }

    if (invoice.status === 'PARTIAL') {
      return (
        <Badge variant="warning">
          <Clock className="w-3 h-3 mr-1" />
          Partiel
        </Badge>
      );
    }

    return (
      <Badge variant="warning">
        <Clock className="w-3 h-3 mr-1" />
        En attente
      </Badge>
    );
  };

  return (
    <Card className="p-0 overflow-hidden">
      <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">Factures Clients</h3>
        <Button variant="secondary" size="sm" icon={Plus}>
          Nouvelle Facture
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-800/30 border-b border-slate-700/50">
              <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Client
              </th>
              <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Facture
              </th>
              <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Échéance
              </th>
              <th className="text-right px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Montant
              </th>
              <th className="text-center px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Statut
              </th>
              <th className="text-center px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr
                key={invoice.id}
                className="border-b border-slate-800/50 hover:bg-white/5 transition-colors group"
              >
                {/* Client */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary/30 text-secondary flex items-center justify-center font-bold text-sm flex-shrink-0">
                      {getInitials(invoice.customer.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{invoice.customer.name}</p>
                      <p className="text-xs text-slate-500 truncate">{invoice.customer.email || 'Pas d\'email'}</p>
                    </div>
                  </div>
                </td>

                {/* Facture */}
                <td className="px-6 py-4">
                  <span className="text-sm font-mono text-primary">{invoice.invoiceNumber}</span>
                </td>

                {/* Échéance */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-300">{formatDate(invoice.dueDate)}</span>
                  </div>
                  {invoice.daysOverdue > 0 && (
                    <p className="text-xs text-danger mt-1">Retard {invoice.daysOverdue}j</p>
                  )}
                </td>

                {/* Montant */}
                <td className="px-6 py-4 text-right">
                  <div>
                    <span className="text-base font-mono font-bold text-secondary">
                      {formatCurrency(invoice.amountDue)}
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">FCFA</p>
                  </div>
                  {invoice.amountPaid > 0 && (
                    <p className="text-xs text-success mt-1">
                      Payé: {formatCurrency(invoice.amountPaid)}
                    </p>
                  )}
                </td>

                {/* Statut */}
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    {getStatusBadge(invoice)}
                  </div>
                </td>

                {/* Actions */}
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!invoice.isPaid && (
                      <>
                        <button 
                          onClick={() => onSendReminder(invoice.id)}
                          className="p-2 rounded-lg hover:bg-slate-700 transition-colors" 
                          title="Relancer"
                        >
                          <Mail className="w-4 h-4 text-slate-400 hover:text-white" />
                        </button>
                        <button 
                          onClick={() => onMarkPaid(invoice.id)}
                          className="p-2 rounded-lg hover:bg-slate-700 transition-colors" 
                          title="Marquer payé"
                        >
                          <Check className="w-4 h-4 text-slate-400 hover:text-secondary" />
                        </button>
                      </>
                    )}
                    <button className="p-2 rounded-lg hover:bg-slate-700 transition-colors" title="PDF">
                      <FileText className="w-4 h-4 text-slate-400 hover:text-primary" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function PaymentsTable({ payments }: { payments: Payment[] }) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <Card className="p-0 overflow-hidden">
      <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">Paiements Fournisseurs</h3>
        <Button variant="primary" size="sm" icon={Plus}>
          Nouveau Paiement
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-800/30 border-b border-slate-700/50">
              <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Fournisseur
              </th>
              <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Référence
              </th>
              <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Catégorie
              </th>
              <th className="text-left px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Échéance
              </th>
              <th className="text-right px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Montant
              </th>
              <th className="text-center px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Statut
              </th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr
                key={payment.id}
                className="border-b border-slate-800/50 hover:bg-white/5 transition-colors"
              >
                {/* Fournisseur */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/30 text-primary flex items-center justify-center font-bold text-sm">
                      {getInitials(payment.supplierName)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{payment.supplierName}</p>
                    </div>
                  </div>
                </td>

                {/* Référence */}
                <td className="px-6 py-4">
                  <span className="text-sm font-mono text-primary">{payment.paymentNumber}</span>
                </td>

                {/* Catégorie */}
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-700/50 text-slate-300">
                    {payment.category || 'Général'}
                  </span>
                </td>

                {/* Échéance */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-300">{formatDate(payment.dueDate)}</span>
                  </div>
                </td>

                {/* Montant */}
                <td className="px-6 py-4 text-right">
                  <span className="text-base font-mono font-bold text-white">
                    {formatCurrency(payment.amount)}
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">FCFA</p>
                </td>

                {/* Statut */}
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    {payment.isPaid ? (
                      <Badge variant="success">
                        <Check className="w-3 h-3 mr-1" />
                        Payé
                      </Badge>
                    ) : (
                      <Badge variant="info">
                        <Clock className="w-3 h-3 mr-1" />
                        À payer
                      </Badge>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ============================================================================
// PAGE PRINCIPALE
// ============================================================================

export default function InvoicesPaymentsPage() {
  const [activeTab, setActiveTab] = useState('invoices');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger les données
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Charger les factures
      const invoicesData = await fetchWithAuth('/invoices');
      setInvoices(invoicesData);

      // Charger les paiements fournisseurs
      const paymentsData = await fetchWithAuth('/payments');
      setPayments(paymentsData);

    } catch (err: any) {
      console.error('Erreur chargement:', err);
      setError(err.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  // Marquer une facture comme payée
  const handleMarkPaid = async (invoiceId: string) => {
    try {
      const invoice = invoices.find(inv => inv.id === invoiceId);
      if (!invoice) return;

      await fetchWithAuth(`/invoices/${invoiceId}/payments`, {
        method: 'POST',
        body: JSON.stringify({
          amount: invoice.amountDue,
          method: 'BANK_TRANSFER',
        }),
      });

      // Recharger les données
      loadData();
    } catch (err: any) {
      alert('Erreur: ' + err.message);
    }
  };

  // Envoyer une relance
  const handleSendReminder = async (invoiceId: string) => {
    try {
      await fetchWithAuth(`/invoices/${invoiceId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'SENT' }),
      });

      alert('Relance envoyée avec succès!');
      loadData();
    } catch (err: any) {
      alert('Erreur: ' + err.message);
    }
  };

  // État de chargement
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Chargement des données...</p>
        </div>
      </div>
    );
  }

  // État d'erreur
  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="p-8 text-center">
          <AlertCircle className="w-12 h-12 text-danger mx-auto mb-4" />
          <p className="text-white font-semibold mb-2">Erreur de chargement</p>
          <p className="text-slate-400 mb-4">{error}</p>
          <Button onClick={loadData} variant="primary">
            Réessayer
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cartes synthèse */}
      <SummaryCards invoices={invoices} payments={payments} />

      {/* Onglets */}
      <TabsHeader 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        invoicesCount={invoices.length}
        paymentsCount={payments.length}
      />

      {/* Contenu */}
      {activeTab === 'invoices' ? (
        <InvoicesTable 
          invoices={invoices} 
          onMarkPaid={handleMarkPaid}
          onSendReminder={handleSendReminder}
        />
      ) : (
        <PaymentsTable payments={payments} />
      )}
    </div>
  );
}