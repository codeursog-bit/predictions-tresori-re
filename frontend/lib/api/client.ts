// ============================================================================
// lib/api/client.ts - CLIENT API AXIOS CONFIGURÉ
// ============================================================================

import axios from 'axios';

// URL de base de votre API NestJS
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

/**
 * Instance Axios préconfigurée pour appeler votre backend NestJS
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Pour envoyer les cookies (JWT si stocké en cookie)
});

/**
 * Intercepteur pour ajouter le token JWT automatiquement
 */
apiClient.interceptors.request.use(
  (config) => {
    // Récupérer le token depuis localStorage (ou cookies selon votre implémentation)
    const token = localStorage.getItem('access_token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Intercepteur pour gérer les erreurs globalement
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si 401 Unauthorized, rediriger vers login
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);