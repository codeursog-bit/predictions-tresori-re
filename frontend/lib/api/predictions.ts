// ============================================================================
// lib/api/predictions.ts - API CLIENT POUR LES PRÉDICTIONS
// ============================================================================

import { apiClient } from './client';

// ============================================================================
// TYPES
// ============================================================================

export interface PredictionDay {
  date: string;
  days_from_now: number;
  flow_trend: number;
  flow_invoices: number;
  flow_expenses: number;
  balance_mean: number;
  balance_pessimistic: number;
  balance_optimistic: number;
  uncertainty_range: number;
}

export interface Alert {
  severity: 'critical' | 'warning' | 'info';
  icon: string;
  date: string;
  days_until: number;
  balance: number;
  message: string;
}

export interface Recommendation {
  type: string;
  priority: number;
  title: string;
  description: string;
  action: string;
  invoices?: string[];
}

export interface PredictionResponse {
  success: boolean;
  predictions: PredictionDay[];
  alerts: Alert[];
  recommendations: Recommendation[];
  meta: {
    events_used: number;
    model_version: string;
    country: string;
    interval_width: number;
    data_days: number;
    mode: string;
  };
  trend?: {
    trend: 'positive' | 'negative' | 'neutral';
    confidence: number;
  };
}

export interface PredictionError {
  success: false;
  error: string;
  traceback?: string;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

/**
 * Génère une prédiction pour une entreprise
 */
export async function generatePrediction(
  companyId: string,
  days: number = 30
): Promise<PredictionResponse> {
  const response = await apiClient.post<PredictionResponse>(
    `/predictions/company/${companyId}?days=${days}`
  );
  return response.data;
}

/**
 * Récupère la dernière prédiction sauvegardée
 */
export async function getLatestPrediction(
  companyId: string
): Promise<PredictionResponse | null> {
  try {
    const response = await apiClient.get<PredictionResponse>(
      `/predictions/company/${companyId}/latest`
    );
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404) {
      return null; // Pas de prédiction existante
    }
    throw error;
  }
}

/**
 * Health check du service Python
 */
export async function checkPredictionHealth() {
  const response = await apiClient.get('/predictions/health');
  return response.data;
}