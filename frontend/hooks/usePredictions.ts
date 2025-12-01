// ============================================================================
// hooks/usePredictions.ts - REACT QUERY HOOKS
// ============================================================================

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { generatePrediction, getLatestPrediction, PredictionResponse } from '@/lib/api/predictions';
import { toast } from 'sonner';

// ============================================================================
// QUERY KEYS
// ============================================================================

export const predictionKeys = {
  all: ['predictions'] as const,
  latest: (companyId: string) => [...predictionKeys.all, 'latest', companyId] as const,
};

// ============================================================================
// HOOKS
// ============================================================================

/**
 * Hook pour récupérer la dernière prédiction
 */
export function useLatestPrediction(companyId: string) {
  return useQuery({
    queryKey: predictionKeys.latest(companyId),
    queryFn: () => getLatestPrediction(companyId),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
}

/**
 * Hook pour générer une nouvelle prédiction
 */
export function useGeneratePrediction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ companyId, days }: { companyId: string; days?: number }) =>
      generatePrediction(companyId, days),
    onSuccess: (data, variables) => {
      // Invalider la dernière prédiction pour forcer le refresh
      queryClient.invalidateQueries({
        queryKey: predictionKeys.latest(variables.companyId),
      });

      // Mettre à jour le cache avec les nouvelles données
      queryClient.setQueryData(
        predictionKeys.latest(variables.companyId),
        data
      );

      toast.success('✅ Prédiction générée avec succès !', {
        description: `${data.predictions.length} jours analysés avec ${data.alerts.length} alertes`,
      });
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || error.message;
      toast.error('❌ Erreur lors de la génération', {
        description: message,
      });
    },
  });
}