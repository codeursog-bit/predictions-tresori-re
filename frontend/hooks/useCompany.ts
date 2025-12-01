// ============================================================================
// hooks/useCompany.ts - HOOK POUR RÉCUPÉRER L'ENTREPRISE COURANTE
// ============================================================================

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

// ============================================================================
// TYPES
// ============================================================================

export interface Company {
  id: string;
  name: string;
  country: string;
  plan: string;
  maxPredictions: number;
  currentBalance: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

async function getCurrentCompany(): Promise<Company> {
  const response = await apiClient.get<Company>('/companies/current');
  return response.data;
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Hook pour récupérer l'entreprise courante de l'utilisateur connecté
 */
export function useCompany() {
  const { data: currentCompany, isLoading, error } = useQuery({
    queryKey: ['company', 'current'],
    queryFn: getCurrentCompany,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
  });

  return {
    currentCompany,
    isLoading,
    error,
  };
}