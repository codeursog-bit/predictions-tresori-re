// ============================================================================
// hooks/useApi.ts - React Query Hooks (optimisé)
// ============================================================================

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';

// ========================================================================
// PREDICTIONS
// ========================================================================

export function usePrediction(companyId: string, days: number = 30) {
  return useQuery({
    queryKey: ['prediction', companyId, days],
    queryFn: () => apiClient.generatePrediction(companyId, days),
    staleTime: 5 * 60 * 1000, // Cache 5 minutes
  });
}

export function useGeneratePrediction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ companyId, days }: { companyId: string; days: number }) =>
      apiClient.generatePrediction(companyId, days),
    onSuccess: (_, variables) => {
      // Invalider le cache pour forcer un refresh
      queryClient.invalidateQueries({ 
        queryKey: ['prediction', variables.companyId] 
      });
    },
  });
}

// ========================================================================
// TRANSACTIONS
// ========================================================================

export function useTransactions(
  companyId: string,
  filters?: { type?: 'inflow' | 'outflow'; startDate?: string; endDate?: string }
) {
  return useQuery({
    queryKey: ['transactions', companyId, filters],
    queryFn: () => apiClient.getTransactions(companyId, filters),
    staleTime: 1 * 60 * 1000, // Cache 1 minute
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ companyId, data }: { companyId: string; data: any }) =>
      apiClient.createTransaction(companyId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['transactions', variables.companyId] 
      });
      queryClient.invalidateQueries({ 
        queryKey: ['balance', variables.companyId] 
      });
    },
  });
}

// ========================================================================
// INVOICES
// ========================================================================

export function useInvoices(companyId: string, status?: 'paid' | 'pending' | 'overdue') {
  return useQuery({
    queryKey: ['invoices', companyId, status],
    queryFn: () => apiClient.getInvoices(companyId, status),
    staleTime: 2 * 60 * 1000, // Cache 2 minutes
  });
}

export function useMarkInvoiceAsPaid() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (invoiceId: string) => apiClient.markInvoiceAsPaid(invoiceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
  });
}

// ========================================================================
// COMPANIES
// ========================================================================

export function useCompanies() {
  return useQuery({
    queryKey: ['companies'],
    queryFn: () => apiClient.getCompanies(),
    staleTime: 10 * 60 * 1000, // Cache 10 minutes
  });
}

export function useCurrentBalance(companyId: string) {
  return useQuery({
    queryKey: ['balance', companyId],
    queryFn: () => apiClient.getCurrentBalance(companyId),
    staleTime: 30 * 1000, // Cache 30 secondes
    refetchInterval: 60 * 1000, // Refetch toutes les minutes
  });
}
