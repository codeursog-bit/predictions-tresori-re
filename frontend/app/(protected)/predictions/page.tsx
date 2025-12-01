// // ============================================================================
// // app/predictions/page.tsx - PAGE PRÉDICTIONS INTELLIGENTES
// // ============================================================================

// 'use client';

// import { useState } from 'react';
// import { 
//   Brain, RefreshCw, Sparkles, AlertTriangle, Target,
//   TrendingUp, Cloud, Sun, Droplets, Activity, Zap
// } from 'lucide-react';
// import { Card } from '@/components/ui/Card';
// import { Button } from '@/components/ui/Button';
// import { Badge } from '@/components/ui/Badge';
// import { formatCurrency } from '@/lib/utils';
// import {
//   ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid,
//   Tooltip, ResponsiveContainer, ReferenceLine
// } from 'recharts';

// // ============================================================================
// // MOCK DATA
// // ============================================================================

// const mockPredictionData = [
//   // Historique
//   { date: '14 Nov', actual: 2100000, optimistic: null, pessimistic: null, realistic: null },
//   { date: '15 Nov', actual: 2200000, optimistic: null, pessimistic: null, realistic: null },
//   { date: '16 Nov', actual: 2350000, optimistic: null, pessimistic: null, realistic: null },
//   { date: '17 Nov', actual: 2300000, optimistic: null, pessimistic: null, realistic: null },
//   { date: '18 Nov', actual: 2400000, optimistic: null, pessimistic: null, realistic: null },
//   { date: '19 Nov', actual: 2450000, optimistic: null, pessimistic: null, realistic: null },
//   // AUJOURD'HUI
//   { date: '20 Nov', actual: 2450000, optimistic: 2450000, pessimistic: 2450000, realistic: 2450000 },
//   // Prédictions
//   { date: '21 Nov', actual: null, optimistic: 2600000, pessimistic: 2300000, realistic: 2480000 },
//   { date: '22 Nov', actual: null, optimistic: 2750000, pessimistic: 2200000, realistic: 2520000 },
//   { date: '23 Nov', actual: null, optimistic: 2900000, pessimistic: 2100000, realistic: 2550000 },
//   { date: '24 Nov', actual: null, optimistic: 3050000, pessimistic: 2000000, realistic: 2580000 },
//   { date: '25 Nov', actual: null, optimistic: 3200000, pessimistic: 1900000, realistic: 2650000 },
//   { date: '26 Nov', actual: null, optimistic: 3350000, pessimistic: 1850000, realistic: 2700000 },
//   { date: '27 Nov', actual: null, optimistic: 3500000, pessimistic: 1800000, realistic: 2750000 },
//   { date: '28 Nov', actual: null, optimistic: 3650000, pessimistic: 1750000, realistic: 2820000 },
//   { date: '29 Nov', actual: null, optimistic: 3800000, pessimistic: 1700000, realistic: 2900000 },
//   { date: '30 Nov', actual: null, optimistic: 4000000, pessimistic: 1650000, realistic: 3120000 },
// ];

// const mockAlerts = [
//   {
//     id: 1,
//     severity: 'critical' as const,
//     icon: '🔴',
//     title: 'Risque de déficit majeur',
//     date: '28 Nov 2024',
//     daysUntil: 8,
//     balance: -250000,
//     message: 'Dans le scénario pessimiste, votre solde pourrait atteindre -250,000 FCFA',
//     probability: 25,
//   },
//   {
//     id: 2,
//     severity: 'warning' as const,
//     icon: '⚠️',
//     title: 'Solde faible prévu',
//     date: '25 Nov 2024',
//     daysUntil: 5,
//     balance: 1900000,
//     message: 'Le solde minimal prévu est sous votre seuil de sécurité',
//     probability: 60,
//   },
// ];

// const mockInsights = [
//   {
//     id: 1,
//     icon: Cloud,
//     iconColor: '#3B82F6',
//     title: 'Effet Saisonnalité',
//     description: 'Période de fin de mois : +15% d\'encaissements prévus historiquement',
//     impact: 'positive' as const,
//   },
//   {
//     id: 2,
//     icon: Droplets,
//     iconColor: '#8B5CF6',
//     title: 'Saison des pluies',
//     description: 'Impact modéré sur les ventes de détail (-8% en moyenne)',
//     impact: 'negative' as const,
//   },
//   {
//     id: 3,
//     icon: Sun,
//     iconColor: '#B8E986',
//     title: 'Fêtes approchantes',
//     description: 'Ramadan prévu dans 45 jours : préparez votre trésorerie',
//     impact: 'neutral' as const,
//   },
//   {
//     id: 4,
//     icon: Activity,
//     iconColor: '#00B4D8',
//     title: 'Tendance positive',
//     description: 'Votre solde moyen augmente de +3.2% par semaine',
//     impact: 'positive' as const,
//   },
// ];

// // ============================================================================
// // COMPOSANTS
// // ============================================================================

// function ControlHeader({ onSimulate, isLoading }: { onSimulate: () => void; isLoading: boolean }) {
//   const [dateRange, setDateRange] = useState('30');

//   return (
//     <Card>
//       <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
//         <div>
//           <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
//             <Brain className="w-6 h-6 text-primary" />
//             Moteur de Prédiction IA
//           </h2>
//           <p className="text-sm text-slate-400">
//             Prévisions basées sur Prophet ML + 45 événements contextuels
//           </p>
//         </div>

//         <div className="flex items-center gap-3">
//           {/* Sélecteur période */}
//           <div className="flex items-center gap-2 bg-slate-800 rounded-xl p-1">
//             {['7', '30', '60', '90'].map((days) => (
//               <button
//                 key={days}
//                 onClick={() => setDateRange(days)}
//                 className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
//                   dateRange === days
//                     ? 'bg-secondary text-slate-900'
//                     : 'text-slate-400 hover:text-white'
//                 }`}
//               >
//                 {days}j
//               </button>
//             ))}
//           </div>

//           {/* Bouton simulation PRINCIPAL */}
//           <Button
//             onClick={onSimulate}
//             disabled={isLoading}
//             className="relative overflow-hidden bg-gradient-to-r from-secondary to-primary shadow-glow-secondary"
//             size="lg"
//           >
//             <span className="relative z-10 flex items-center gap-2">
//               {isLoading ? (
//                 <>
//                   <RefreshCw className="w-5 h-5 animate-spin" />
//                   Calcul en cours...
//                 </>
//               ) : (
//                 <>
//                   <Sparkles className="w-5 h-5" />
//                   Lancer Nouvelle Simulation
//                 </>
//               )}
//             </span>
//             {/* Effet brillant */}
//             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 transform -translate-x-full group-hover:translate-x-full transition-all duration-700" />
//           </Button>
//         </div>
//       </div>
//     </Card>
//   );
// }

// function UncertaintyCone() {
//   return (
//     <Card>
//       <div className="flex items-center justify-between mb-6">
//         <div>
//           <h3 className="text-lg font-bold text-white mb-1">
//             Cône d'Incertitude - Prochains 30 Jours
//           </h3>
//           <p className="text-sm text-slate-400">
//             Visualisation des scénarios optimiste, réaliste et pessimiste
//           </p>
//         </div>

//         {/* Légende */}
//         <div className="flex items-center gap-4 text-xs">
//           <div className="flex items-center gap-2">
//             <div className="w-3 h-3 rounded-full bg-secondary" />
//             <span className="text-slate-300">Optimiste (+20%)</span>
//           </div>
//           <div className="flex items-center gap-2">
//             <div className="w-3 h-3 rounded-full bg-primary" />
//             <span className="text-slate-300">Réaliste (Attendu)</span>
//           </div>
//           <div className="flex items-center gap-2">
//             <div className="w-3 h-3 rounded-full bg-danger" />
//             <span className="text-slate-300">Pessimiste (-15%)</span>
//           </div>
//         </div>
//       </div>

//       <ResponsiveContainer width="100%" height={500}>
//         <ComposedChart data={mockPredictionData}>
//           <defs>
//             <linearGradient id="uncertaintyGradient" x1="0" y1="0" x2="0" y2="1">
//               <stop offset="5%" stopColor="#00B4D8" stopOpacity={0.15} />
//               <stop offset="95%" stopColor="#00B4D8" stopOpacity={0.03} />
//             </linearGradient>
//           </defs>

//           <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
//           <XAxis
//             dataKey="date"
//             stroke="#64748B"
//             style={{ fontSize: '11px' }}
//             angle={-45}
//             textAnchor="end"
//             height={80}
//           />
//           <YAxis
//             stroke="#64748B"
//             style={{ fontSize: '12px' }}
//             tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
//           />
//           <Tooltip
//             contentStyle={{
//               backgroundColor: '#1E293B',
//               border: '1px solid #334155',
//               borderRadius: '12px',
//               padding: '12px'
//             }}
//             formatter={(value: any) => value ? [`${formatCurrency(value)} FCFA`, ''] : ['-', '']}
//           />

//           {/* Zone entre optimiste et pessimiste */}
//           <Area
//             type="monotone"
//             dataKey="optimistic"
//             stroke="none"
//             fill="url(#uncertaintyGradient)"
//             fillOpacity={1}
//           />
//           <Area
//             type="monotone"
//             dataKey="pessimistic"
//             stroke="none"
//             fill="#0F172A"
//             fillOpacity={1}
//           />

//           {/* Ligne verticale AUJOURD'HUI */}
//           <ReferenceLine
//             x="20 Nov"
//             stroke="#F87171"
//             strokeWidth={2}
//             strokeDasharray="3 3"
//             label={{
//               value: 'AUJOURD\'HUI',
//               position: 'top',
//               fill: '#F87171',
//               fontSize: 12,
//               fontWeight: 'bold',
//             }}
//           />

//           {/* Ligne historique */}
//           <Line
//             type="monotone"
//             dataKey="actual"
//             stroke="#FFFFFF"
//             strokeWidth={3}
//             dot={false}
//             name="Historique réel"
//           />

//           {/* Courbe Optimiste */}
//           <Line
//             type="monotone"
//             dataKey="optimistic"
//             stroke="#B8E986"
//             strokeWidth={2}
//             dot={false}
//             strokeDasharray="5 5"
//             name="Scénario optimiste"
//           />

//           {/* Courbe Réaliste (LA PLUS IMPORTANTE) */}
//           <Line
//             type="monotone"
//             dataKey="realistic"
//             stroke="#00B4D8"
//             strokeWidth={4}
//             dot={{ fill: '#00B4D8', r: 5 }}
//             name="Prédiction réaliste"
//           />

//           {/* Courbe Pessimiste */}
//           <Line
//             type="monotone"
//             dataKey="pessimistic"
//             stroke="#F87171"
//             strokeWidth={2}
//             dot={false}
//             strokeDasharray="5 5"
//             name="Scénario pessimiste"
//           />
//         </ComposedChart>
//       </ResponsiveContainer>

//       {/* Stats finales */}
//       <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-700/50">
//         <div className="text-center">
//           <p className="text-xs text-slate-500 mb-1">Scénario Optimiste</p>
//           <p className="text-2xl font-bold text-secondary">
//             {formatCurrency(4000000)}
//           </p>
//           <p className="text-xs text-slate-400 mt-1">+63% vs aujourd'hui</p>
//         </div>
//         <div className="text-center">
//           <p className="text-xs text-slate-500 mb-1">Prédiction Réaliste</p>
//           <p className="text-2xl font-bold text-primary">
//             {formatCurrency(3120000)}
//           </p>
//           <p className="text-xs text-slate-400 mt-1">+27% vs aujourd'hui</p>
//         </div>
//         <div className="text-center">
//           <p className="text-xs text-slate-500 mb-1">Scénario Pessimiste</p>
//           <p className="text-2xl font-bold text-danger">
//             {formatCurrency(1650000)}
//           </p>
//           <p className="text-xs text-slate-400 mt-1">-33% vs aujourd'hui</p>
//         </div>
//       </div>
//     </Card>
//   );
// }

// function AlertsCards() {
//   return (
//     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//       {mockAlerts.map((alert) => (
//         <Card
//           key={alert.id}
//           className={`border-2 transition-all hover:scale-[1.02] ${
//             alert.severity === 'critical'
//               ? 'bg-red-900/10 border-danger/50'
//               : 'bg-yellow-900/10 border-warning/50'
//           }`}
//         >
//           <div className="flex items-start justify-between mb-4">
//             <div className="flex items-center gap-3">
//               <div
//                 className={`w-12 h-12 rounded-full flex items-center justify-center ${
//                   alert.severity === 'critical' ? 'bg-danger/20' : 'bg-warning/20'
//                 }`}
//               >
//                 <AlertTriangle
//                   className={`w-6 h-6 ${
//                     alert.severity === 'critical' ? 'text-danger' : 'text-warning'
//                   }`}
//                 />
//               </div>
//               <div>
//                 <h4 className="font-bold text-white mb-1">{alert.title}</h4>
//                 <p className="text-xs text-slate-400">
//                   Dans {alert.daysUntil} jours • Probabilité {alert.probability}%
//                 </p>
//               </div>
//             </div>
//             <span className="text-3xl">{alert.icon}</span>
//           </div>

//           <p className="text-sm text-slate-300 mb-4">{alert.message}</p>

//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-xs text-slate-500 mb-1">Solde prévu</p>
//               <p
//                 className={`text-xl font-bold font-mono ${
//                   alert.balance < 0 ? 'text-danger' : 'text-warning'
//                 }`}
//               >
//                 {formatCurrency(alert.balance)} FCFA
//               </p>
//             </div>
//             <Button variant="outline" size="sm">
//               Voir les solutions
//             </Button>
//           </div>
//         </Card>
//       ))}
//     </div>
//   );
// }

// function InsightsGrid() {
//   return (
//     <Card>
//       <div className="flex items-center gap-2 mb-6">
//         <Target className="w-6 h-6 text-primary" />
//         <h3 className="text-lg font-bold text-white">Insights Contextuels</h3>
//         <span className="ml-auto text-xs text-slate-400">Propulsé par IA</span>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//         {mockInsights.map((insight) => {
//           const Icon = insight.icon;
//           return (
//             <div
//               key={insight.id}
//               className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-all group"
//             >
//               <div
//                 className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
//                 style={{ backgroundColor: `${insight.iconColor}20` }}
//               >
//                 <Icon className="w-6 h-6" style={{ color: insight.iconColor }} />
//               </div>
//               <h4 className="font-semibold text-white text-sm mb-2">{insight.title}</h4>
//               <p className="text-xs text-slate-400 leading-relaxed">{insight.description}</p>

//               <div className="mt-3">
//                 <Badge
//                   variant={
//                     insight.impact === 'positive'
//                       ? 'success'
//                       : insight.impact === 'negative'
//                       ? 'danger'
//                       : 'info'
//                   }
//                 >
//                   {insight.impact === 'positive' ? '↗ Positif' : insight.impact === 'negative' ? '↘ Négatif' : '→ Neutre'}
//                 </Badge>
//               </div>
//             </div>
//           );
//         })}
//       </div>
//     </Card>
//   );
// }

// // ============================================================================
// // PAGE PRINCIPALE
// // ============================================================================

// export default function PredictionsPage() {
//   const [isSimulating, setIsSimulating] = useState(false);

//   const handleSimulate = async () => {
//     setIsSimulating(true);
//     // TODO: Appel API
//     // const { mutate } = useGeneratePrediction();
//     // mutate({ companyId: 'xxx', days: 30 });
//     setTimeout(() => {
//       setIsSimulating(false);
//       alert('✅ Nouvelle simulation générée avec succès !');
//     }, 2000);
//   };

//   return (
//     <div className="space-y-6">
//       {/* Header contrôle */}
//       <ControlHeader onSimulate={handleSimulate} isLoading={isSimulating} />

//       {/* Cône d'incertitude */}
//       <UncertaintyCone />

//       {/* Alertes */}
//       <AlertsCards />

//       {/* Insights */}
//       <InsightsGrid />
//     </div>
//   );
// }
















// ============================================================================
// app/predictions/page.tsx - PAGE PRÉDICTIONS DYNAMIQUE
// ============================================================================

// ============================================================================
// app/predictions/page.tsx - PAGE PRÉDICTIONS INTELLIGENTES (DYNAMIQUE)
// ============================================================================

'use client';

import { useState, useEffect } from 'react';
import { 
  Brain, RefreshCw, Sparkles, AlertTriangle, Target,
  TrendingUp, Cloud, Sun, Droplets, Activity, Zap, Loader2
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';

// ============================================================================
// TYPES
// ============================================================================

interface PredictionDay {
  date: string;
  days_from_now: number;
  balance_mean: number;
  balance_pessimistic: number;
  balance_optimistic: number;
  flow_trend: number;
  flow_invoices: number;
  flow_expenses: number;
  uncertainty_range: number;
}

interface Alert {
  severity: 'critical' | 'warning' | 'info';
  icon: string;
  date: string;
  days_until: number;
  balance: number;
  message: string;
}

interface Recommendation {
  type: string;
  priority: number;
  title: string;
  description: string;
  action?: string;
  invoices?: string[];
}

interface PredictionResponse {
  success: boolean;
  predictions: PredictionDay[];
  alerts: Alert[];
  recommendations: Recommendation[];
  meta: {
    events_used: number;
    model_version: string;
    country: string;
    data_days: number;
    mode: string;
  };
  trend?: {
    trend: string;
    confidence: number;
  };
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
    const error = await response.json();
    throw new Error(error.message || `Erreur API: ${response.statusText}`);
  }

  return response.json();
}

// Récupérer la companyId depuis localStorage
function getCompanyId(): string {
  const user = localStorage.getItem('user');
  if (user) {
    const userData = JSON.parse(user);
    return userData.companyId || 'b47ca6ba-75ac-40c8-ad47-1f92de33a920';
  }
  return 'b47ca6ba-75ac-40c8-ad47-1f92de33a920'; // Fallback
}

// ============================================================================
// COMPOSANTS
// ============================================================================

function ControlHeader({ 
  onSimulate, 
  isLoading,
  predictionDays,
  setPredictionDays,
  lastUpdate
}: { 
  onSimulate: () => void; 
  isLoading: boolean;
  predictionDays: number;
  setPredictionDays: (days: number) => void;
  lastUpdate?: string;
}) {
  return (
    <Card>
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            <Brain className="w-6 h-6 text-primary" />
            Moteur de Prédiction IA
          </h2>
          <p className="text-sm text-slate-400">
            Prévisions basées sur Prophet ML + Événements contextuels africains
          </p>
          {lastUpdate && (
            <p className="text-xs text-slate-500 mt-1">
              Dernière mise à jour : {formatDate(lastUpdate)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Sélecteur période */}
          <div className="flex items-center gap-2 bg-slate-800 rounded-xl p-1">
            {[7, 30, 60, 90].map((days) => (
              <button
                key={days}
                onClick={() => setPredictionDays(days)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  predictionDays === days
                    ? 'bg-secondary text-slate-900'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {days}j
              </button>
            ))}
          </div>

          {/* Bouton simulation */}
          <Button
            onClick={onSimulate}
            disabled={isLoading}
            className="relative overflow-hidden bg-gradient-to-r from-secondary to-primary shadow-glow-secondary"
            size="lg"
          >
            <span className="relative z-10 flex items-center gap-2">
              {isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Calcul en cours...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Nouvelle Simulation
                </>
              )}
            </span>
          </Button>
        </div>
      </div>
    </Card>
  );
}

function UncertaintyCone({ 
  predictions, 
  currentBalance 
}: { 
  predictions: PredictionDay[];
  currentBalance: number;
}) {
  // Formater les données pour le graphique
  const chartData = predictions.map((pred, index) => ({
    date: new Date(pred.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
    actual: index === 0 ? currentBalance : null,
    optimistic: pred.balance_optimistic,
    pessimistic: pred.balance_pessimistic,
    realistic: pred.balance_mean,
  }));

  const lastPrediction = predictions[predictions.length - 1];
  const firstPrediction = predictions[0];

  const optimisticGain = ((lastPrediction.balance_optimistic - currentBalance) / currentBalance) * 100;
  const realisticGain = ((lastPrediction.balance_mean - currentBalance) / currentBalance) * 100;
  const pessimisticGain = ((lastPrediction.balance_pessimistic - currentBalance) / currentBalance) * 100;

  return (
    <Card>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">
            Cône d'Incertitude - {predictions.length} Jours
          </h3>
          <p className="text-sm text-slate-400">
            Visualisation des scénarios optimiste, réaliste et pessimiste
          </p>
        </div>

        {/* Légende */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-secondary" />
            <span className="text-slate-300">Optimiste</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <span className="text-slate-300">Réaliste</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-danger" />
            <span className="text-slate-300">Pessimiste</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={500}>
        <ComposedChart data={chartData}>
          <defs>
            <linearGradient id="uncertaintyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00B4D8" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#00B4D8" stopOpacity={0.03} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
          <XAxis
            dataKey="date"
            stroke="#64748B"
            style={{ fontSize: '11px' }}
            angle={-45}
            textAnchor="end"
            height={80}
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
            formatter={(value: any) => value ? [`${formatCurrency(value)} FCFA`, ''] : ['-', '']}
          />

          {/* Zone entre optimiste et pessimiste */}
          <Area
            type="monotone"
            dataKey="optimistic"
            stroke="none"
            fill="url(#uncertaintyGradient)"
            fillOpacity={1}
          />
          <Area
            type="monotone"
            dataKey="pessimistic"
            stroke="none"
            fill="#0F172A"
            fillOpacity={1}
          />

          {/* Courbe Optimiste */}
          <Line
            type="monotone"
            dataKey="optimistic"
            stroke="#B8E986"
            strokeWidth={2}
            dot={false}
            strokeDasharray="5 5"
            name="Scénario optimiste"
          />

          {/* Courbe Réaliste (LA PLUS IMPORTANTE) */}
          <Line
            type="monotone"
            dataKey="realistic"
            stroke="#00B4D8"
            strokeWidth={4}
            dot={{ fill: '#00B4D8', r: 4 }}
            name="Prédiction réaliste"
          />

          {/* Courbe Pessimiste */}
          <Line
            type="monotone"
            dataKey="pessimistic"
            stroke="#F87171"
            strokeWidth={2}
            dot={false}
            strokeDasharray="5 5"
            name="Scénario pessimiste"
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Stats finales */}
      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-700/50">
        <div className="text-center">
          <p className="text-xs text-slate-500 mb-1">Scénario Optimiste</p>
          <p className="text-2xl font-bold text-secondary">
            {formatCurrency(lastPrediction.balance_optimistic)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {optimisticGain > 0 ? '+' : ''}{optimisticGain.toFixed(1)}% vs aujourd'hui
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-slate-500 mb-1">Prédiction Réaliste</p>
          <p className="text-2xl font-bold text-primary">
            {formatCurrency(lastPrediction.balance_mean)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {realisticGain > 0 ? '+' : ''}{realisticGain.toFixed(1)}% vs aujourd'hui
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-slate-500 mb-1">Scénario Pessimiste</p>
          <p className="text-2xl font-bold text-danger">
            {formatCurrency(lastPrediction.balance_pessimistic)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {pessimisticGain > 0 ? '+' : ''}{pessimisticGain.toFixed(1)}% vs aujourd'hui
          </p>
        </div>
      </div>
    </Card>
  );
}

function AlertsCards({ alerts }: { alerts: Alert[] }) {
  if (alerts.length === 0) {
    return (
      <Card className="text-center py-12">
        <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-8 h-8 text-success" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Aucune Alerte Critique</h3>
        <p className="text-slate-400">Votre trésorerie semble stable pour la période analysée 🎉</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {alerts.map((alert, index) => (
        <Card
          key={index}
          className={`border-2 transition-all hover:scale-[1.02] ${
            alert.severity === 'critical'
              ? 'bg-red-900/10 border-danger/50'
              : alert.severity === 'warning'
              ? 'bg-yellow-900/10 border-warning/50'
              : 'bg-blue-900/10 border-info/50'
          }`}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  alert.severity === 'critical' 
                    ? 'bg-danger/20' 
                    : alert.severity === 'warning'
                    ? 'bg-warning/20'
                    : 'bg-info/20'
                }`}
              >
                <AlertTriangle
                  className={`w-6 h-6 ${
                    alert.severity === 'critical' 
                      ? 'text-danger' 
                      : alert.severity === 'warning'
                      ? 'text-warning'
                      : 'text-info'
                  }`}
                />
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">
                  {alert.severity === 'critical' ? 'Alerte Critique' : alert.severity === 'warning' ? 'Avertissement' : 'Information'}
                </h4>
                <p className="text-xs text-slate-400">
                  {alert.days_until > 0 ? `Dans ${alert.days_until} jours` : 'Aujourd\'hui'} • {formatDate(alert.date)}
                </p>
              </div>
            </div>
            <span className="text-3xl">{alert.icon}</span>
          </div>

          <p className="text-sm text-slate-300 mb-4">{alert.message}</p>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 mb-1">Solde prévu</p>
              <p
                className={`text-xl font-bold font-mono ${
                  alert.balance < 0 ? 'text-danger' : 'text-warning'
                }`}
              >
                {formatCurrency(alert.balance)} FCFA
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function RecommendationsGrid({ recommendations }: { recommendations: Recommendation[] }) {
  if (recommendations.length === 0) return null;

  return (
    <Card>
      <div className="flex items-center gap-2 mb-6">
        <Target className="w-6 h-6 text-primary" />
        <h3 className="text-lg font-bold text-white">Recommandations IA</h3>
      </div>

      <div className="space-y-4">
        {recommendations.map((rec, index) => (
          <div
            key={index}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-primary/50 transition-all"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <Badge variant="info">Priorité {rec.priority}</Badge>
                <h4 className="font-semibold text-white">{rec.title}</h4>
              </div>
            </div>
            <p className="text-sm text-slate-300 mb-2">{rec.description}</p>
            {rec.action && (
              <p className="text-xs text-primary">💡 {rec.action}</p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

function MetaInfo({ meta }: { meta: PredictionResponse['meta'] }) {
  return (
    <Card>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
        <div>
          <p className="text-xs text-slate-500 mb-1">Événements</p>
          <p className="text-lg font-bold text-primary">{meta.events_used}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1">Modèle</p>
          <p className="text-lg font-bold text-white">v{meta.model_version}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1">Pays</p>
          <p className="text-lg font-bold text-white">{meta.country}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1">Données</p>
          <p className="text-lg font-bold text-white">{meta.data_days}j</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1">Mode</p>
          <p className="text-lg font-bold text-secondary capitalize">{meta.mode}</p>
        </div>
      </div>
    </Card>
  );
}

// ============================================================================
// PAGE PRINCIPALE
// ============================================================================

export default function PredictionsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [predictionDays, setPredictionDays] = useState(30);
  const [predictionData, setPredictionData] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentBalance, setCurrentBalance] = useState(0);

  // Charger la dernière prédiction au montage
  useEffect(() => {
    loadLatestPrediction();
  }, []);

  const loadLatestPrediction = async () => {
    try {
      setIsInitialLoading(true);
      setError(null);

      const companyId = getCompanyId();
      const data = await fetchWithAuth(`/predictions/company/${companyId}/latest`);
      
      setPredictionData(data);
      if (data.predictions && data.predictions.length > 0) {
        setCurrentBalance(data.predictions[0].balance_mean);
      }
    } catch (err: any) {
      console.error('Erreur chargement prédiction:', err);
      setError(err.message);
    } finally {
      setIsInitialLoading(false);
    }
  };

  const handleSimulate = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const companyId = getCompanyId();
      const data = await fetchWithAuth(
        `/predictions/company/${companyId}?days=${predictionDays}`,
        { method: 'POST' }
      );

      if (data.success) {
        setPredictionData(data);
        if (data.predictions && data.predictions.length > 0) {
          setCurrentBalance(data.predictions[0].balance_mean);
        }
      } else {
        setError(data.error || 'Erreur lors de la génération');
      }
    } catch (err: any) {
      console.error('Erreur simulation:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // État de chargement initial
  if (isInitialLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Chargement des prédictions...</p>
        </div>
      </div>
    );
  }

  // État d'erreur
  if (error && !predictionData) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="p-8 text-center max-w-md">
          <AlertTriangle className="w-12 h-12 text-warning mx-auto mb-4" />
          <p className="text-white font-semibold mb-2">Aucune prédiction disponible</p>
          <p className="text-slate-400 mb-4 text-sm">{error}</p>
          <Button onClick={handleSimulate} variant="primary" disabled={isLoading}>
            {isLoading ? 'Génération...' : 'Générer première prédiction'}
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header contrôle */}
      <ControlHeader 
        onSimulate={handleSimulate} 
        isLoading={isLoading}
        predictionDays={predictionDays}
        setPredictionDays={setPredictionDays}
        lastUpdate={predictionData?.predictions?.[0]?.date}
      />

      {predictionData && (
        <>
          {/* Cône d'incertitude */}
          <UncertaintyCone 
            predictions={predictionData.predictions}
            currentBalance={currentBalance}
          />

          {/* Alertes */}
          <AlertsCards alerts={predictionData.alerts} />

          {/* Recommandations */}
          <RecommendationsGrid recommendations={predictionData.recommendations} />

          {/* Méta informations */}
          <MetaInfo meta={predictionData.meta} />
        </>
      )}
    </div>
  );
}