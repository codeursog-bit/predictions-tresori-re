// ============================================================================
// lib/auth.ts - Helper Auth (FINAL)
// ============================================================================

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export class AuthService {
  private static API_URL = process.env.NEXT_PUBLIC_API_URL;

  // --- Gestion du Token et des Données ---

  // Obtient le token d'accès
  static getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken');
  }

  // Obtient le refresh token
  static getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('refreshToken');
  }

  // Obtient l'utilisateur stocké
  static getStoredUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
  
  /**
   * Définit les tokens et l'utilisateur lors du LOGIN ou REFRESH.
   * @param accessToken Le token d'accès.
   * @param refreshToken Le refresh token.
   * @param user L'objet utilisateur (optionnel, mis à jour au login).
   */
  static setAuthData(accessToken: string, refreshToken: string, user: User | null = null) {
    if (typeof window === 'undefined') return;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
  }

  // Vérifier si connecté
  static isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // --- Opérations asynchrones ---

  // Déconnexion
  static async logout() {
    const token = this.getToken();

    if (token) {
      try {
        // Appel au backend pour invalider la session
        await fetch(`${this.API_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
      } catch (error) {
        console.error('Logout error (backend failed, continuing local cleanup):', error);
      }
    }

    // Nettoyer le localStorage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    
    // NOTE: La redirection sera gérée par l'AuthContext après le nettoyage.
  }

  // Rafraîchir le token (Méthode déjà existante chez toi, juste mise à jour pour utiliser setAuthData)
  static async refreshToken(): Promise<boolean> {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) return false;

    try {
      const response = await fetch(`${this.API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) return false;

      const data = await response.json();
      
      // Mise à jour des tokens via la nouvelle méthode unifiée
      this.setAuthData(data.accessToken, data.refreshToken);

      return true;
    } catch {
      return false;
    }
  }
}