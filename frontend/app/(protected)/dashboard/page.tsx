
// 'use client';

// import React, { useEffect, useState } from 'react';
// import { 
//   Wallet, TrendingUp, TrendingDown, Zap, DollarSign, Loader2, Filter
// } from 'lucide-react';

// // ✅ CORRECTION CLÉ : Import corrigé vers @/contexts/AuthContext
// import { useAuth } from '@/contexts/AuthContext'; 
// import { apiClient } from '@/lib/api'; 
// import { DashboardSummary } from '@/types'; 

// // Tes composants locaux
// import { KPICard } from '@/components/ui/KPICard'; 
// import { Card } from '@/components/ui/Card';
// import { Badge } from '@/components/ui/Badge';
// import { Button } from '@/components/ui/Button';

// // --- Utilitaires Locaux ---
// const formatCurrency = (value: number) => {
//   return new Intl.NumberFormat('fr-FR', {
//     style: 'currency',
//     currency: 'XOF', 
//     minimumFractionDigits: 0,
//     maximumFractionDigits: 0,
//   }).format(Math.abs(value)).replace('XOF', ''); 
// };

// const formatDate = (dateString: string) => {
//     return new Date(dateString).toLocaleDateString('fr-FR', {
//         year: 'numeric', month: 'short', day: 'numeric'
//     });
// };


// // ============================================================================
// // COMPOSANTS INTERNES
// // ============================================================================

// const mockCashflowData = [
//     { date: '01 Nov', actual: 2000000, predicted: null, upper: null, lower: null },
//     // ...
// ];
// function CashflowChartPlaceholder() {
//     return (
//         <Card className="lg:col-span-2">
//             <div className="p-6">
//                 <div className="flex items-center justify-between mb-6">
//                     <div>
//                         <h2 className="text-xl font-bold text-white mb-1">
//                             Flux de Trésorerie & Prédictions
//                         </h2>
//                         <p className="text-sm text-slate-400">
//                             Historique et projection IA sur 30 jours (Graphique Recharts ici)
//                         </p>
//                     </div>
//                     <Button variant="ghost" size="sm" icon={Filter}>
//                         Filtrer
//                     </Button>
//                 </div>
//                 <div className="h-80 bg-slate-800/50 rounded-lg flex items-center justify-center text-slate-500 italic">
//                     [Contenu du graphique Recharts AreaChart, données mockées ci-dessus]
//                 </div>
//                 <div className="flex items-center justify-center gap-6 mt-4 text-xs text-slate-400">
//                     <div className="flex items-center gap-2">
//                         <div className="w-8 h-0.5 bg-white" />
//                         <span>Données réelles</span>
//                     </div>
//                     <div className="flex items-center gap-2">
//                         <div className="w-8 h-0.5 border-t-2 border-dashed border-primary" />
//                         <span>Prédictions IA</span>
//                     </div>
//                 </div>
//             </div>
//         </Card>
//     );
// }

// function RecommendationsCard() {
//     const mockRecommendations = [
//         { id: 1, type: 'urgent', title: 'Relancer Client A', description: 'Facture en retard de 5 jours', amount: 800000, action: 'Relancer' },
//         { id: 2, type: 'warning', title: 'Paiement fournisseur proche', description: 'Échéance dans 3 jours', amount: 950000, action: 'Vérifier' },
//     ];
//     return (
//         <Card className="h-full p-6 flex flex-col">
//             <div className="flex items-center justify-between mb-6">
//                 <h3 className="text-lg font-bold text-white">Actions Recommandées</h3>
//                 <Badge variant="danger">
//                     {mockRecommendations.filter(r => r.type === 'urgent').length} urgent
//                 </Badge>
//             </div>
//             <div className="space-y-3 flex-1">
//                 {mockRecommendations.map((rec) => (
//                     <div
//                         key={rec.id}
//                         className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-all group"
//                     >
//                         <div className="flex items-start justify-between mb-2">
//                             <div className="flex-1">
//                                 <div className="flex items-center gap-2 mb-1">
//                                     <h4 className="font-semibold text-white text-sm">{rec.title}</h4>
//                                     {rec.type === 'urgent' && (
//                                         <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
//                                     )}
//                                 </div>
//                                 <p className="text-xs text-slate-400">{rec.description}</p>
//                             </div>
//                         </div>
//                         <div className="flex items-center justify-between mt-3">
//                             <span className="text-sm font-mono font-bold text-white">
//                                 {formatCurrency(rec.amount)} FCFA
//                             </span>
//                             <Button variant="secondary" size="sm">
//                                 {rec.action}
//                             </Button>
//                         </div>
//                     </div>
//                 ))}
//             </div>
//             <button className="w-full mt-4 py-3 rounded-xl border-2 border-dashed border-slate-700 hover:border-slate-600 text-slate-400 hover:text-white text-sm font-medium transition-colors">
//                 Voir toutes les recommandations
//             </button>
//         </Card>
//     );
// }

// function RecentTransactionsTable({ transactions }: { transactions: any[] }) {
//     return (
//         <Card className="p-6">
//             <div className="flex items-center justify-between mb-6">
//                 <h3 className="text-lg font-bold text-white">Transactions Récentes</h3>
//                 <button className="text-sm text-primary hover:text-primary/80 font-medium transition-colors">
//                     Voir tout →
//                 </button>
//             </div>

//             <div className="overflow-x-auto rounded-xl border border-slate-700/50">
//                 <table className="w-full min-w-[700px]">
//                     <thead>
//                         <tr className="bg-slate-800/50 border-b border-slate-700/50">
//                             <th className="text-left px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/5">
//                                 Date
//                             </th>
//                             <th className="text-left px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-3/5">
//                                 Description
//                             </th>
//                             <th className="text-right px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/5">
//                                 Montant
//                             </th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {transactions.length > 0 ? transactions.map((tx) => (
//                             <tr
//                                 key={tx.id}
//                                 className="border-b border-slate-800/50 hover:bg-slate-800 transition-colors"
//                             >
//                                 <td className="px-4 py-4 text-sm text-slate-300">
//                                     {formatDate(tx.date)}
//                                 </td>
//                                 <td className="px-4 py-4">
//                                     <div className="flex items-center gap-3">
//                                         <div
//                                             className={`w-10 h-10 rounded-full flex items-center justify-center ${
//                                                 tx.amount >= 0 ? 'bg-secondary/20' : 'bg-danger/20'
//                                             }`}
//                                         >
//                                             <DollarSign
//                                                 className={`w-5 h-5 ${
//                                                     tx.amount >= 0 ? 'text-secondary' : 'text-danger'
//                                                 }`}
//                                             />
//                                         </div>
//                                         <span className="text-sm text-white font-medium">{tx.description}</span>
//                                     </div>
//                                 </td>
//                                 <td className="px-4 py-4 text-right">
//                                     <span
//                                         className={`text-base font-mono font-bold ${
//                                             tx.amount >= 0 ? 'text-secondary' : 'text-white'
//                                         }`}
//                                     >
//                                         {tx.amount >= 0 ? '+' : ''}{formatCurrency(tx.amount)}
//                                     </span>
//                                 </td>
//                             </tr>
//                         )) : (
//                             <tr>
//                                 <td colSpan={3} className="px-4 py-8 text-center text-slate-500 italic">
//                                     Aucune donnée de transaction disponible.
//                                 </td>
//                             </tr>
//                         )}
//                     </tbody>
//                 </table>
//             </div>
//         </Card>
//     );
// }

// // ============================================================================
// // PAGE PRINCIPALE DASHBOARD
// // ============================================================================

// const DashboardPage: React.FC = () => {
//     // ✅ CORRECTION DU TOKEN : useAuth ne renvoie que ce que tu as défini (user, isLoading, etc.)
//     // On destructure seulement 'user' car apiClient gère le token en interne via AuthService.
//     const { user } = useAuth(); 
//     const [summary, setSummary] = useState<DashboardSummary | null>(null);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState<string | null>(null);

//     useEffect(() => {
//         const fetchDashboardData = async () => {
//             // Si l'utilisateur est null, l'AuthService n'a pas trouvé de session active/token valide.
//             if (!user) {
//                 // Si l'état de chargement de l'auth n'est pas terminé, on attend (mais l'API va gérer le 401 si nécessaire)
//                 // Le mieux est de laisser l'API tenter l'appel, qui déclenchera le refresh/logout en cas de 401.
//                 // Ici, on bloque juste si `user` n'est pas encore chargé ou est vraiment déconnecté.
//                 // Étant donné que tu as mis le router.push('/auth/login') dans AuthProvider, 
//                 // on devrait juste attendre `user` pour éviter les erreurs de state.
//                 return;
//             }
            
//             try {
//                 setLoading(true);
//                 // 🚀 APPEL À L'API : Le token est pris en charge par apiClient.
//                 const data = await apiClient.getDashboardSummary(); 
//                 setSummary(data);
//                 setError(null);
//             } catch (err: any) {
//                 console.error('Erreur de récupération du dashboard:', err);
//                 // Affichage de l'erreur (ex: 'Session expirée. Veuillez vous reconnecter.')
//                 setError(err.message || "Impossible de charger les données du dashboard. (Erreur API)");
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchDashboardData();
//     // Dépendance sur `user` pour déclencher le fetch une fois que l'utilisateur est connu.
//     }, [user]); 

//     if (loading) {
//         return (
//             <div className="flex justify-center items-center h-[80vh] flex-col bg-slate-950">
//                 <Loader2 className="h-8 w-8 animate-spin text-cyan-600" />
//                 <p className="mt-2 text-slate-400">Chargement du Tableau de Bord...</p>
//             </div>
//         );
//     }

//     if (error) {
//         return (
//             <div className="p-8 bg-red-900/30 border border-red-800 rounded-xl text-red-300">
//                 <h2 className="text-xl font-bold">Erreur de connexion</h2>
//                 <p>{error}</p>
//                 <p className="mt-2 text-sm">Vérifiez la connexion au backend et la validité de la session.</p>
//             </div>
//         );
//     }
    
//     const kpis = summary?.kpis || { 
//         currentBalance: 0, 
//         totalInflows: 0, 
//         totalOutflows: 0, 
//         balanceChange: 0, 
//         inflowChange: 0, 
//         outflowChange: 0,
//         predictedEndMonth: 0,
//         predictionConfidence: 0,
//     };
    
//     const transactions = summary?.transactions.map(tx => ({
//         ...tx,
//         amount: tx.type === 'outflow' ? -Math.abs(tx.amount) : Math.abs(tx.amount),
//         description: tx.client 
//     })) || [];


//     return (
//         <div className="p-4 md:p-8 space-y-6 bg-slate-950 min-h-screen text-white">
//             <h1 className="text-3xl font-extrabold text-white">
//                 Tableau de Bord : {summary?.companyName || 'Mon Entreprise'}
//             </h1>

//             {/* Section KPI - 4 cartes */}
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//                 <KPICard
//                     title="Solde Actuel"
//                     value={kpis.currentBalance}
//                     change={kpis.balanceChange}
//                     icon={Wallet}
//                     color="primary"
//                 />
//                 <KPICard
//                     title="Entrées (30j)"
//                     value={kpis.totalInflows}
//                     change={kpis.inflowChange}
//                     icon={TrendingUp}
//                     color="secondary"
//                 />
//                 <KPICard
//                     title="Sorties (30j)"
//                     value={kpis.totalOutflows}
//                     change={kpis.outflowChange}
//                     icon={TrendingDown}
//                     color="danger"
//                 />
//                 <KPICard
//                     title="Prévision Fin de Mois"
//                     value={kpis.predictedEndMonth} 
//                     change={kpis.predictionConfidence} 
//                     icon={Zap}
//                     color="primary"
//                     unit="%"
//                 />
//             </div>

//             {/* Section Graphique + Actions */}
//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//                 <CashflowChartPlaceholder /> 
//                 <RecommendationsCard /> 
//             </div>

//             {/* Section Transactions */}
//             <RecentTransactionsTable transactions={transactions} />
//         </div>
//     );
// };


// export default DashboardPage;





// ============================================================================
// app/predictions/page.tsx - PAGE PRÉDICTIONS INTELLIGENTES (DYNAMIQUE)
// ============================================================================
'use client';

import React, { useEffect, useState } from 'react';
import { 
  Wallet, TrendingUp, TrendingDown, Zap, DollarSign, Loader2, Filter, AlertCircle
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';

import { KPICard } from '@/components/ui/KPICard'; 
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/lib/utils';

// ============================================================================
// TYPES
// ============================================================================

interface DashboardSummary {
  companyName: string;
  currentBalance: number;
  kpis: {
    currentBalance: number;
    totalInflows: number;
    totalOutflows: number;
    balanceChange: number;
    inflowChange: number;
    outflowChange: number;
    predictedEndMonth: number;
    predictionConfidence: number;
  };
  transactions: Array<{
    id: string;
    date: string;
    amount: number;
    type: string;
    description: string;
    client?: string;
  }>;
  cashflowHistory: Array<{
    date: string;
    balance: number;
    inflow: number;
    outflow: number;
  }>;
  recommendations?: Array<{
    id: string;
    type: 'urgent' | 'warning' | 'info';
    title: string;
    description: string;
    amount?: number;
    action: string;
  }>;
}

// ============================================================================
// API CALLS
// ============================================================================

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

async function fetchDashboardData(): Promise<DashboardSummary> {
  const token = localStorage.getItem('accessToken');
  
  const response = await fetch(`${API_URL}/dashboard`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
  });

  if (!response.ok) {
    throw new Error('Erreur lors du chargement du dashboard');
  }

  return response.json();
}

// ============================================================================
// COMPOSANTS
// ============================================================================

function CashflowChart({ data }: { data: DashboardSummary['cashflowHistory'] }) {
  const chartData = data.map(item => ({
    date: new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
    balance: item.balance,
    inflow: item.inflow,
    outflow: -Math.abs(item.outflow), // Négatif pour le graphique
  }));

  return (
    <Card className="lg:col-span-2">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">
              Flux de Trésorerie (30 derniers jours)
            </h2>
            <p className="text-sm text-slate-400">
              Évolution du solde avec entrées et sorties
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-secondary" />
              <span className="text-slate-400">Entrées</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-danger" />
              <span className="text-slate-400">Sorties</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-slate-400">Solde</span>
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00B4D8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00B4D8" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="inflowGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#B8E986" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#B8E986" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="outflowGradient" x1="0" y1="1" x2="0" y2="0">
                <stop offset="5%" stopColor="#F87171" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#F87171" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
            <XAxis 
              dataKey="date" 
              stroke="#64748B"
              style={{ fontSize: '11px' }}
              angle={-45}
              textAnchor="end"
              height={60}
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
              formatter={(value: any, name: string) => {
                const labels: Record<string, string> = {
                  balance: 'Solde',
                  inflow: 'Entrées',
                  outflow: 'Sorties',
                };
                return [`${formatCurrency(Math.abs(value))} FCFA`, labels[name] || name];
              }}
            />

            {/* Zone entrées (au-dessus) */}
            <Area 
              type="monotone" 
              dataKey="inflow" 
              stroke="#B8E986" 
              strokeWidth={2}
              fill="url(#inflowGradient)" 
            />

            {/* Zone sorties (en-dessous) */}
            <Area 
              type="monotone" 
              dataKey="outflow" 
              stroke="#F87171" 
              strokeWidth={2}
              fill="url(#outflowGradient)" 
            />

            {/* Ligne solde principale */}
            <Area 
              type="monotone" 
              dataKey="balance" 
              stroke="#00B4D8" 
              strokeWidth={3}
              fill="url(#balanceGradient)"
              dot={{ fill: '#00B4D8', r: 4 }}
            />

            <ReferenceLine y={0} stroke="#64748B" strokeDasharray="3 3" />
          </AreaChart>
        </ResponsiveContainer>

        <div className="flex items-center justify-center gap-6 mt-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-primary" />
            <span>Solde courant</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-secondary" />
            <span>Flux entrants</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-0.5 bg-danger" />
            <span>Flux sortants</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

function RecommendationsCard({ recommendations }: { recommendations: DashboardSummary['recommendations'] }) {
  if (!recommendations || recommendations.length === 0) {
    return (
      <Card className="h-full p-6">
        <div className="flex flex-col items-center justify-center h-full text-center">
          <Zap className="w-12 h-12 text-primary mb-3 opacity-50" />
          <h3 className="text-lg font-bold text-white mb-2">Aucune Action Urgente</h3>
          <p className="text-sm text-slate-400">
            Tout est sous contrôle ! Vos finances sont bien gérées.
          </p>
        </div>
      </Card>
    );
  }

  const urgentCount = recommendations.filter(r => r.type === 'urgent').length;

  return (
    <Card className="h-full p-6 flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white">Actions Recommandées</h3>
        {urgentCount > 0 && (
          <Badge variant="danger">
            {urgentCount} urgent{urgentCount > 1 ? 's' : ''}
          </Badge>
        )}
      </div>

      <div className="space-y-3 flex-1">
        {recommendations.slice(0, 4).map((rec) => (
          <div
            key={rec.id}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-all group"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-white text-sm">{rec.title}</h4>
                  {rec.type === 'urgent' && (
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  )}
                </div>
                <p className="text-xs text-slate-400">{rec.description}</p>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3">
              {rec.amount && (
                <span className="text-sm font-mono font-bold text-white">
                  {formatCurrency(rec.amount)} FCFA
                </span>
              )}
              <Button variant="secondary" size="sm">
                {rec.action}
              </Button>
            </div>
          </div>
        ))}
      </div>

      {recommendations.length > 4 && (
        <button className="w-full mt-4 py-3 rounded-xl border-2 border-dashed border-slate-700 hover:border-slate-600 text-slate-400 hover:text-white text-sm font-medium transition-colors">
          Voir {recommendations.length - 4} autres recommandations
        </button>
      )}
    </Card>
  );
}

function RecentTransactionsTable({ transactions }: { transactions: DashboardSummary['transactions'] }) {
  if (!transactions || transactions.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-bold text-white mb-6">Transactions Récentes</h3>
        <div className="text-center py-12">
          <DollarSign className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">Aucune transaction récente</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white">Transactions Récentes</h3>
        <button className="text-sm text-primary hover:text-primary/80 font-medium transition-colors">
          Voir tout →
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-700/50">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="bg-slate-800/50 border-b border-slate-700/50">
              <th className="text-left px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Date
              </th>
              <th className="text-left px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Description
              </th>
              <th className="text-center px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Type
              </th>
              <th className="text-right px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Montant
              </th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => {
              const isInflow = tx.type === 'inflow' || tx.amount > 0;
              const displayAmount = Math.abs(tx.amount);

              return (
                <tr
                  key={tx.id}
                  className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                >
                  <td className="px-4 py-4 text-sm text-slate-300 whitespace-nowrap">
                    {formatDate(tx.date)}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isInflow ? 'bg-secondary/20' : 'bg-danger/20'
                        }`}
                      >
                        {isInflow ? (
                          <TrendingUp className="w-5 h-5 text-secondary" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-danger" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-white font-medium truncate">
                          {tx.description}
                        </p>
                        {tx.client && (
                          <p className="text-xs text-slate-500 truncate">{tx.client}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 text-center">
                    <Badge variant={isInflow ? 'success' : 'danger'}>
                      {isInflow ? 'Entrée' : 'Sortie'}
                    </Badge>
                  </td>

                  <td className="px-4 py-4 text-right">
                    <span
                      className={`text-base font-mono font-bold ${
                        isInflow ? 'text-secondary' : 'text-white'
                      }`}
                    >
                      {isInflow ? '+' : '-'}{formatCurrency(displayAmount)}
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">FCFA</p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ============================================================================
// PAGE PRINCIPALE
// ============================================================================

const DashboardPage: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchDashboardData();
        setSummary(data);
      } catch (err: any) {
        console.error('Erreur dashboard:', err);
        setError(err.message || 'Erreur de chargement');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  // État de chargement
  if (loading) {
    return (
      <div className="flex justify-center items-center h-[80vh] flex-col">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-slate-400">Chargement du tableau de bord...</p>
      </div>
    );
  }

  // État d'erreur
  if (error) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <Card className="p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-danger mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Erreur de chargement</h2>
          <p className="text-slate-400 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()} variant="primary">
            Réessayer
          </Button>
        </Card>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <p className="text-slate-400">Aucune donnée disponible</p>
      </div>
    );
  }

  const { kpis, transactions, cashflowHistory, recommendations, companyName } = summary;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">
            Tableau de Bord
          </h1>
          <p className="text-slate-400">{companyName}</p>
        </div>
        <Button variant="primary" icon={Zap}>
          Nouvelle Prédiction
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Solde Actuel"
          value={kpis.currentBalance}
          change={kpis.balanceChange}
          icon={Wallet}
          color="primary"
        />
        <KPICard
          title="Entrées (30j)"
          value={kpis.totalInflows}
          change={kpis.inflowChange}
          icon={TrendingUp}
          color="secondary"
        />
        <KPICard
          title="Sorties (30j)"
          value={kpis.totalOutflows}
          change={kpis.outflowChange}
          icon={TrendingDown}
          color="danger"
        />
        <KPICard
          title="Prévision Fin de Mois"
          value={kpis.predictedEndMonth}
          change={kpis.predictionConfidence}
          icon={Zap}
          color="primary"
          unit="%"
        />
      </div>

      {/* Graphique + Recommandations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CashflowChart data={cashflowHistory} />
        <RecommendationsCard recommendations={recommendations} />
      </div>

      {/* Transactions */}
      <RecentTransactionsTable transactions={transactions} />
    </div>
  );
};

export default DashboardPage;