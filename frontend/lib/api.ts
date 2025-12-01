// ============================================================================
// lib/api.ts - Client API centralisé, sécurisé et typé (ROBUSTE V2 + DEBUG)
// ============================================================================

// Assure-toi que ces types existent dans frontend/types/index.ts
// Simulation des types nécessaires pour la compilation
type PredictionResponse = any;
type Transaction = any;
type DashboardSummary = any;

import { AuthService } from './auth'; 
import { User } from './auth'; 

// 🚀 L'URL de base pour NestJS (port 3000) et son préfixe /api
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

type RequestConfig = RequestInit & {
    body?: BodyInit | FormData | string; 
};

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string) {
        // Stockage direct de l'URL de base (ex: http://localhost:3000/api)
        this.baseUrl = baseUrl;
    }

    private async request<T>(
        endpoint: string,
        options: RequestConfig = {}
    ): Promise<T> {
        const token = AuthService.getToken();
        
        // --- 🚀 FIX ROBUSTE DES SLASHES ---
        
        // 1. Normaliser l'URL de base (retirer le slash final si présent)
        const normalizedBaseUrl = this.baseUrl.endsWith('/') ? this.baseUrl.slice(0, -1) : this.baseUrl;

        // 2. Normaliser l'endpoint (ajouter le slash initial si absent)
        const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

        // 3. Construction finale de l'URL
        const url = `${normalizedBaseUrl}${normalizedEndpoint}`;
        
        // 💻 DEBUG : Affichage de l'URL construite avant l'appel
        console.log(`%c[API CLIENT] Final URL: ${url}`, 'color: #10B981; font-weight: bold;');
        
        // --- FIN FIX SLASHES ---
        
        // Le Content-Type par défaut est 'application/json'. 
        let contentType = 'application/json';
        if (options.body instanceof FormData) {
            contentType = ''; 
        }

        const config: RequestInit = {
            ...options,
            headers: {
                ...(contentType && { 'Content-Type': contentType }),
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers, 
            },
            cache: options.method === 'GET' ? 'no-store' : undefined,
        };
        
        // Si FormData est utilisé, s'assurer que 'Content-Type' est absent des headers finaux
        if (options.body instanceof FormData) {
            delete (config.headers as any)['Content-Type'];
        }

        try {
            const response = await fetch(url, config);

            // 1. Gestion du 401 (Token expiré)
            if (response.status === 401) {
                console.warn('Token expiré. Tentative de rafraîchissement...');
                const refreshed = await AuthService.refreshToken();

                if (refreshed) {
                    // Réessayer la requête avec le nouveau token
                    const newToken = AuthService.getToken();
                    const retryConfig: RequestInit = { ...config };
                    retryConfig.headers = {
                        ...(retryConfig.headers as HeadersInit),
                        'Authorization': `Bearer ${newToken}`,
                    };
                    
                    const retryResponse = await fetch(url, retryConfig);
                    
                    if (!retryResponse.ok) {
                        console.error('La requête a échoué même après le rafraîchissement.');
                        const errorBody = await retryResponse.json().catch(() => ({ message: retryResponse.statusText }));
                        throw new Error(errorBody.message || 'API Error after refresh');
                    }

                    return await retryResponse.json();
                } else {
                    // Refresh échoué, session terminée.
                    AuthService.logout();
                    throw new Error('Session expirée. Veuillez vous reconnecter.');
                }
            }

            // 2. Gestion des autres erreurs
            if (!response.ok) {
                const errorBody = await response.json().catch(() => ({ message: response.statusText }));
                throw new Error(errorBody.message || `API Error: ${response.status}`);
            }
            
            if (response.status === 204) {
                return null as T;
            }

            return await response.json();
        } catch (error) {
            console.error(`API Request failed for ${endpoint}:`, error);
            throw error;
        }
    }

    // ========================================================================
    // AUTH
    // ========================================================================
    
    // Utilisez toujours le chemin relatif ici, par exemple '/auth/register'
    
    async getProfile(): Promise<User> {
        return this.request<User>('/auth/me');
    }

    // ========================================================================
    // DASHBOARD
    // ========================================================================
    
    async getDashboardSummary(): Promise<DashboardSummary> {
        return this.request<DashboardSummary>(`/dashboard/summary`);
    }

    // ========================================================================
    // PREDICTIONS
    // ========================================================================

    async generatePrediction(days: number = 30): Promise<PredictionResponse> {
        return this.request<PredictionResponse>(
            `/predictions/generate`,
            {
                method: 'POST',
                body: JSON.stringify({ prediction_days: days }),
            }
        );
    }

    // ========================================================================
    // TRANSACTIONS
    // ========================================================================

    async getTransactions(params?: {
        startDate?: string;
        endDate?: string;
        type?: 'inflow' | 'outflow';
    }): Promise<Transaction[]> {
        const query = new URLSearchParams(params as Record<string, string>).toString(); 
        return this.request<Transaction[]>(
            `/transactions?${query}`
        );
    }

    async createTransaction(data: Partial<Transaction>) {
        return this.request(`/transactions`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }
    
    // ========================================================================
    // UPLOAD/IMPORT (Utilise FormData)
    // ========================================================================
    
    /**
     * Envoie un fichier CSV au backend pour traitement et mapping.
     */
    async uploadCsv(file: File, companyId: string) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('company_id', companyId); 
        
        return this.request<any>(`/import/csv/upload`, {
            method: 'POST',
            body: formData,
        });
    }
}

// Exportation de l'instance
export const apiClient = new ApiClient(API_BASE_URL);