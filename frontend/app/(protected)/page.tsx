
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





'use client';

import React, { useEffect, useState } from 'react';
import { 
  Wallet, TrendingUp, TrendingDown, Zap, DollarSign, Loader2, Filter
} from 'lucide-react';

// Importe les types et utilitaires nécessaires
import { useAuth } from '@/contexts/AuthContext'; 
import { apiClient } from '@/lib/api'; 
import { DashboardSummary } from '@/types'; 

// Tes composants locaux (doivent être importables pour que ce code fonctionne)
import { KPICard } from '@/components/ui/KPICard'; 
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

// --- Utilitaires Locaux ---
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF', 
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(value)).replace('XOF', ''); 
};

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
        year: 'numeric', month: 'short', day: 'numeric'
    });
};


// ============================================================================
// LOGIQUE DE CONNEXION API (CORRIGÉE)
// ============================================================================

// Définitions minimales pour le hook (à ajuster selon tes types réels)
interface DashboardKPIs { 
    currentBalance: number; 
    totalInflows: number; 
    totalOutflows: number; 
    balanceChange: number; 
    inflowChange: number; 
    outflowChange: number;
    predictedEndMonth: number;
    predictionConfidence: number;
}

interface TransactionData { 
    id: number;
    date: string; 
    description: string; 
    amount: number;
    type: 'INFLOW' | 'OUTFLOW';
    status: 'pending' | 'completed';
    client: string | null;
}

// Le DashboardSummary devrait inclure kpis et transactions, comme l'ancien DashboardSummary
interface DashboardResponse {
    companyName: string;
    kpis: DashboardKPIs;
    transactions: TransactionData[]; 
}


// ⭐ CORRECTION CLÉ : Utiliser apiClient et dépendre de l'état d'authentification
function useDashboardData() {
  const { user, isLoading: isAuthLoading } = useAuth(); // On prend l'objet user et l'état de chargement de l'auth
  const [summary, setSummary] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Si l'auth est toujours en cours de chargement, on ne fait rien
    if (isAuthLoading) return;
    
    // Si l'utilisateur n'est pas là, on arrête et on affiche une erreur claire 
    // (bien que l'AuthContext doive normalement rediriger)
    if (!user) {
        setIsLoading(false);
        setError("Session non trouvée ou expirée. Veuillez vous reconnecter.");
        return;
    }

    const fetchData = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // 🚀 UTILISATION CORRECTE : L'apiClient gère la Base URL et le JWT
            const data: DashboardResponse = await apiClient.getDashboardSummary(); 
            
            setSummary(data);

        } catch (err: any) {
            console.error("Erreur API Dashboard:", err);
            // L'apiClient devrait gérer le refresh/déconnexion en cas de 401
            setError(err.message || "Erreur de connexion au serveur. Session peut-être expirée.");
        } finally {
            setIsLoading(false);
        }
    };

    fetchData();
  // On relance le fetch quand l'utilisateur change ou est chargé
  }, [user, isAuthLoading]); 

  // Fournit les données et l'état de chargement
  return { summary, isLoading, error };
}


// ============================================================================
// COMPOSANTS INTERNES (Inchangés)
// ============================================================================

const mockCashflowData = [
    { date: '01 Nov', actual: 2000000, predicted: null, upper: null, lower: null },
    // ...
];
function CashflowChartPlaceholder() {
    return (
        <Card className="lg:col-span-2">
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-white mb-1">
                            Flux de Trésorerie & Prédictions
                        </h2>
                        <p className="text-sm text-slate-400">
                            Historique et projection IA sur 30 jours (Graphique Recharts ici)
                        </p>
                    </div>
                    <Button variant="ghost" size="sm" icon={Filter}>
                        Filtrer
                    </Button>
                </div>
                <div className="h-80 bg-slate-800/50 rounded-lg flex items-center justify-center text-slate-500 italic">
                    [Contenu du graphique Recharts AreaChart, données mockées ci-dessus]
                </div>
                <div className="flex items-center justify-center gap-6 mt-4 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-0.5 bg-white" />
                        <span>Données réelles</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-0.5 border-t-2 border-dashed border-primary" />
                        <span>Prédictions IA</span>
                    </div>
                </div>
            </div>
        </Card>
    );
}

function RecommendationsCard() {
    const mockRecommendations = [
        { id: 1, type: 'urgent', title: 'Relancer Client A', description: 'Facture en retard de 5 jours', amount: 800000, action: 'Relancer' },
        { id: 2, type: 'warning', title: 'Paiement fournisseur proche', description: 'Échéance dans 3 jours', amount: 950000, action: 'Vérifier' },
    ];
    return (
        <Card className="h-full p-6 flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">Actions Recommandées</h3>
                <Badge variant="danger">
                    {mockRecommendations.filter(r => r.type === 'urgent').length} urgent
                </Badge>
            </div>
            <div className="space-y-3 flex-1">
                {mockRecommendations.map((rec) => (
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
                            <span className="text-sm font-mono font-bold text-white">
                                {formatCurrency(rec.amount)} FCFA
                            </span>
                            <Button variant="secondary" size="sm">
                                {rec.action}
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
            <button className="w-full mt-4 py-3 rounded-xl border-2 border-dashed border-slate-700 hover:border-slate-600 text-slate-400 hover:text-white text-sm font-medium transition-colors">
                Voir toutes les recommandations
            </button>
        </Card>
    );
}

function RecentTransactionsTable({ transactions }: { transactions: TransactionData[] }) {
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
                            <th className="text-left px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/5">
                                Date
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-3/5">
                                Description
                            </th>
                            <th className="text-right px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/5">
                                Montant
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.length > 0 ? transactions.map((tx) => (
                            <tr
                                key={tx.id}
                                className="border-b border-slate-800/50 hover:bg-slate-800 transition-colors"
                            >
                                <td className="px-4 py-4 text-sm text-slate-300">
                                    {formatDate(tx.date)}
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                tx.amount >= 0 ? 'bg-secondary/20' : 'bg-danger/20'
                                            }`}
                                        >
                                            <DollarSign
                                                className={`w-5 h-5 ${
                                                    tx.amount >= 0 ? 'text-secondary' : 'text-danger'
                                                }`}
                                            />
                                        </div>
                                        <span className="text-sm text-white font-medium">{tx.description}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-right">
                                    <span
                                        className={`text-base font-mono font-bold ${
                                            tx.amount >= 0 ? 'text-secondary' : 'text-white'
                                        }`}
                                    >
                                        {tx.amount >= 0 ? '+' : ''}{formatCurrency(tx.amount)}
                                    </span>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={3} className="px-4 py-8 text-center text-slate-500 italic">
                                    Aucune donnée de transaction disponible.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}

// ============================================================================
// PAGE PRINCIPALE DASHBOARD
// ============================================================================

const DashboardPage: React.FC = () => {
    // ⭐ Utilisation du nouveau hook (corrigé)
    const { summary, isLoading, error } = useDashboardData(); 
    
    // Le reste de la logique de chargement/erreur est transféré au hook, 
    // mais on garde l'affichage ici.
    
    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-[80vh] flex-col bg-slate-950">
                <Loader2 className="h-8 w-8 animate-spin text-cyan-600" />
                <p className="mt-2 text-slate-400">Chargement du Tableau de Bord...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8 bg-red-900/30 border border-red-800 rounded-xl text-red-300">
                <h2 className="text-xl font-bold">Erreur de connexion</h2>
                <p>{error}</p>
                <p className="mt-2 text-sm">Vérifiez la connexion au backend et la validité de la session.</p>
            </div>
        );
    }
    
    // On utilise les valeurs par défaut au cas où summary serait null après le loading, 
    // bien qu'il ne devrait plus l'être.
    const kpis = summary?.kpis || { 
        currentBalance: 0, 
        totalInflows: 0, 
        totalOutflows: 0, 
        balanceChange: 0, 
        inflowChange: 0, 
        outflowChange: 0,
        predictedEndMonth: 0,
        predictionConfidence: 0,
    };
    
    // On mappe les transactions comme avant
    const transactions = summary?.transactions.map(tx => ({
        ...tx,
        amount: tx.type === 'OUTFLOW' ? -Math.abs(tx.amount) : Math.abs(tx.amount),
        description: tx.description, // On garde la description telle quelle pour la simplicité
    })) || [];


    return (
        <div className="p-4 md:p-8 space-y-6  min-h-screen text-white">
            {/* <h1 className="text-3xl font-extrabold text-white">
                Tableau de Bord : {summary?.companyName || 'Mon Entreprise'}
            </h1> */}

            {/* Section KPI - 4 cartes */}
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

            {/* Section Graphique + Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <CashflowChartPlaceholder /> 
                <RecommendationsCard /> 
            </div>

            {/* Section Transactions */}
            <RecentTransactionsTable transactions={transactions} />
        </div>
    );
};


export default DashboardPage;