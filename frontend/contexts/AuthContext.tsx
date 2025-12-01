// ============================================================================
// contexts/AuthContext.tsx - Context React (FINAL COMPATIBLE & CORRIGÉ)
// ============================================================================

'use client';

import React, { 
    createContext, 
    useContext, 
    useState, 
    useEffect, 
    ReactNode 
} from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AuthService, User } from '@/lib/auth'; 
import { apiClient } from '@/lib/api'; 

// --- Types du Contexte ---
interface AuthContextType {
    user: User | null;
    token: string | null;
    isReady: boolean; // Indique si l'état d'auth a été vérifié au moins une fois
    isAuthenticated: boolean;
    login: (accessToken: string, refreshToken: string, userData: User) => void;
    logout: () => void;
}

// Valeurs par défaut du contexte
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Fournisseur de Contexte ---
interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    // Initialise avec les données stockées
    const [user, setUser] = useState<User | null>(AuthService.getStoredUser());
    const [token, setToken] = useState<string | null>(AuthService.getToken());
    const [isReady, setIsReady] = useState(false); 
    
    const router = useRouter(); 
    const pathname = usePathname(); 

    // 1. Effet de vérification initiale de la validité du token
    useEffect(() => {
        const checkAuthStatus = async () => {
            const storedToken = AuthService.getToken();
            const storedUser = AuthService.getStoredUser();

            if (storedToken && storedUser) {
                try {
                    // ✅ CORRECTION : Utilisation de la méthode spécifique apiClient.getProfile()
                    const freshUser = await apiClient.getProfile(); 
                    setUser(freshUser);
                } catch (error) {
                    // Si l'appel API échoue (401 non rattrapé par refresh, ou autre erreur)
                    console.error("Token invalide ou serveur injoignable. Déconnexion forcée.", error);
                    AuthService.logout();
                    setUser(null);
                    setToken(null);
                }
            } else {
                 // S'il n'y a pas de token ou de user, on est non connecté par défaut
                 AuthService.logout(); // S'assurer que tout est bien nettoyé
                 setUser(null);
                 setToken(null);
            }
            
            setIsReady(true); 
        };

        // Lance la vérification si des données potentielles sont là.
        if (AuthService.getToken()) {
            checkAuthStatus();
        } else {
            // Pas de token, on est prêt (non connecté)
            setIsReady(true);
        }
    }, []);


    // 2. Effet de redirection (géré ici pour être centralisé)
    useEffect(() => {
        if (!isReady) return; 

        const isAuthPage = pathname.startsWith('/auth');
        
        if (!user && !isAuthPage) {
            // Non connecté et page protégée -> Redirection
            router.push('/auth/login');
        } else if (user && isAuthPage) {
            // Connecté et page d'auth -> Redirection vers le dashboard
            router.push('/');
        }
        
    }, [isReady, user, pathname, router]);


    // Méthode appelée après un succès de LOGIN
    const login = (accessToken: string, refreshToken: string, userData: User) => {
        // Stocke les données dans localStorage via le service
        AuthService.setAuthData(accessToken, refreshToken, userData);
        
        // Met à jour l'état React
        setToken(accessToken);
        setUser(userData);

        // Redirige vers la page d'accueil ou le dashboard
        router.push('/');
    };

    // Méthode de déconnexion
    const logout = () => {
        // Le service s'occupe de la requête backend et du nettoyage de localStorage
        AuthService.logout(); 
        
        // Met à jour l'état React
        setToken(null);
        setUser(null);
        
        // Redirige
        router.push('/auth/login');
    };

    const value: AuthContextType = {
        user,
        token,
        isReady,
        isAuthenticated: !!user,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// --- Hook d'utilisation ---
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth doit être utilisé dans un AuthProvider');
    }
    return context;
};