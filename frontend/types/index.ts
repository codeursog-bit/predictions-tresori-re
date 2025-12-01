// // ============================================================================
// // types/index.ts - Définitions des Types pour le Frontend
// // ============================================================================

// import React from 'react';

// // --- Types de l'interface utilisateur ---

// export interface Page {
//   id: string;
//   name: string;
//   path: string;
//   icon: React.ComponentType<{ className?: string }>;
// }

// export interface KPICardProps {
//   title: string;
//   value: number;
//   change: number;
//   icon: React.ComponentType<{ className?: string }>;
//   color: 'primary' | 'secondary' | 'danger' | 'warning';
//   unit?: string;
// }

// export interface Alert {
//   id: string;
//   severity: 'critical' | 'warning' | 'info';
//   icon: string;
//   title: string;
//   date: string;
//   daysUntil: number;
//   balance: number;
//   message: string;
//   probability?: number;
// }

// // --- Types des Données Financières ---

// export interface Transaction {
//   id: string;
//   date: string;
//   client: string;
//   amount: number;
//   type: 'inflow' | 'outflow';
//   status: 'completed' | 'pending';
//   category?: string;
//   reference?: string;
// }

// export interface Invoice {
//   id: string;
//   client: string;
//   clientEmail: string;
//   amount: number;
//   dueDate: string;
//   status: 'paid' | 'overdue' | 'pending';
//   daysOverdue?: number;
// }

// // Type de base pour une journée de prédiction
// export interface PredictionDay {
//   date: string;
//   daysFromNow: number;
//   balanceMean: number;
//   balancePessimistic: number;
//   balanceOptimistic: number;
//   uncertaintyRange: number;
// }

// // Conteneur pour la réponse d'une prédiction (pour résoudre l'erreur d'import)
// export interface PredictionResponse {
//   companyId: string;
//   days: number;
//   generatedAt: string;
//   predictionData: PredictionDay[]; // Utilise ton type PredictionDay
// }


// // --- Types d'Authentification et d'Organisation (CRUCIAUX pour le Dashboard) ---

// // Modèle de l'Entreprise (Company)
// export interface Company {
//   id: string;
//   name: string;
//   currency: string;
//   // On pourrait ajouter l'identifiant du créateur, si nécessaire:
//   // ownerId: string;
// }

// // Modèle de l'Utilisateur (User)
// export interface User {
//   id: string;
//   email: string;
//   name: string;
//   role: string; // Ex: 'ADMIN', 'USER', 'CFO'
//   // Ce sont les entreprises auxquelles l'utilisateur est lié
//   companies: Company[]; 
// }

// // Type utilisé pour le Dashboard après appel à GET /auth/me
// export interface ProfileData extends User {}







// ============================================================================
// types/index.ts - Définitions des Types pour le Frontend
// ============================================================================

import React from 'react';

// --- Types de l'interface utilisateur ---

export interface Page {
  id: string;
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface KPICardProps {
  title: string;
  value: number;
  change: number;
  icon: React.ComponentType<{ className?: string }>;
  color: 'primary' | 'secondary' | 'danger' | 'warning';
  unit?: string;
}

export interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  icon: string;
  title: string;
  date: string;
  daysUntil: number;
  balance: number;
  message: string;
  probability?: number;
}

// --- Types des Données Financières ---

export interface Transaction {
  id: string;
  date: string;
  client: string;
  amount: number;
  type: 'inflow' | 'outflow';
  status: 'completed' | 'pending';
  category?: string;
  reference?: string;
}

export interface Invoice {
  id: string;
  client: string;
  clientEmail: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'overdue' | 'pending';
  daysOverdue?: number;
}

// Type de base pour une journée de prédiction
export interface PredictionDay {
  date: string;
  daysFromNow: number;
  balanceMean: number;
  balancePessimistic: number;
  balanceOptimistic: number;
  uncertaintyRange: number;
}

// Conteneur pour la réponse d'une prédiction (pour résoudre l'erreur d'import)
export interface PredictionResponse {
  companyId: string;
  days: number;
  generatedAt: string;
  predictionData: PredictionDay[]; // Utilise ton type PredictionDay
}


// --- Types d'Authentification et d'Organisation (CRUCIAUX pour le Dashboard) ---

// Modèle de l'Entreprise (Company)
export interface Company {
  id: string;
  name: string;
  currency: string;
  // On pourrait ajouter l'identifiant du créateur, si nécessaire:
  // ownerId: string;
}

// Modèle de l'Utilisateur (User)
export interface User {
  id: string;
  email: string;
  name: string;
  role: string; // Ex: 'ADMIN', 'USER', 'CFO'
  // Ce sont les entreprises auxquelles l'utilisateur est lié
  companies: Company[]; 
}

// Type utilisé pour le Dashboard après appel à GET /auth/me
export interface ProfileData extends User {}

// NOUVEAU : Types spécifiques pour les KPIs
export interface KPIData {
  currentBalance: number;
  totalInflows: number;
  totalOutflows: number;
  balanceChange: number; // % (ex: 5.5 pour 5.5% d'augmentation)
  inflowChange: number; // %
  outflowChange: number; // %
  predictedEndMonth: number;
  predictionConfidence: number; // 0-100%
}

// NOUVEAU : Résumé global du Dashboard (pour l'appel /dashboard/summary)
export interface DashboardSummary {
  companyName: string;
  kpis: KPIData;
  transactions: Transaction[]; // Utilise le type Transaction défini ci-dessus
  // alerts: Alert[];
}