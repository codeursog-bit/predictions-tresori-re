// ============================================================================
// lib/api-client.ts - Client API avec Auth
// ============================================================================

import { AuthService } from './auth';

export class ApiClient {
  private static baseUrl = process.env.NEXT_PUBLIC_API_URL;

  static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = AuthService.getToken();

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, config);

      // Si 401 (non autorisé), tenter refresh token
      if (response.status === 401) {
        const refreshed = await AuthService.refreshToken();

        if (refreshed) {
          // Réessayer la requête avec le nouveau token
          const newToken = AuthService.getToken();
          config.headers = {
            ...config.headers,
            'Authorization': `Bearer ${newToken}`,
          };

          const retryResponse = await fetch(`${this.baseUrl}${endpoint}`, config);
          
          if (!retryResponse.ok) {
            throw new Error('Request failed after token refresh');
          }

          return await retryResponse.json();
        } else {
          // Refresh échoué, déconnecter
          AuthService.logout();
          throw new Error('Session expirée');
        }
      }

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'API Error');
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Méthodes helper
  static get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  static post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static put<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}
