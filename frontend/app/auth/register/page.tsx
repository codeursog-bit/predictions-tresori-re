// ============================================================================
// app/auth/register/page.tsx - PAGE REGISTER
// ============================================================================

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, User, Building2, Phone, AlertCircle, DollarSign, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: '',
    companyName: '',
    country: 'CI',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          phone: formData.phone,
          companyName: formData.companyName,
          country: formData.country,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Échec de l\'inscription');
      }

      // Sauvegarder les tokens
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Rediriger
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-secondary to-primary shadow-glow-secondary mb-4">
            <DollarSign className="w-8 h-8 text-slate-900" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Créer votre compte <span className="text-secondary">AfriBiz</span>
          </h1>
          <p className="text-slate-400">Gérez votre trésorerie avec l'IA</p>
        </div>

        {/* Carte */}
        <div className="glassmorphism rounded-2xl p-8 shadow-card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Erreur */}
            {error && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-danger/10 border border-danger/30">
                <AlertCircle className="w-5 h-5 text-danger flex-shrink-0" />
                <p className="text-sm text-danger">{error}</p>
              </div>
            )}

            {/* Grille 2 colonnes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nom complet"
                icon={User}
                placeholder="Jean Dupont"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <Input
                label="Téléphone"
                icon={Phone}
                type="tel"
                placeholder="+225 07 12 34 56 78"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <Input
              label="Email professionnel"
              icon={Mail}
              type="email"
              placeholder="contact@votreentreprise.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />

            <Input
              label="Nom de votre entreprise"
              icon={Building2}
              placeholder="AfriBiz Distribution SARL"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Mot de passe"
                icon={Lock}
                type="password"
                placeholder="Min. 6 caractères"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />

              <Input
                label="Confirmer mot de passe"
                icon={Lock}
                type="password"
                placeholder="Répétez le mot de passe"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
              />
            </div>

            {/* CGU */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <Check className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-400">
                En créant un compte, vous acceptez nos{' '}
                <Link href="/terms" className="text-primary hover:underline">
                  Conditions d'utilisation
                </Link>{' '}
                et notre{' '}
                <Link href="/privacy" className="text-primary hover:underline">
                  Politique de confidentialité
                </Link>
              </p>
            </div>

            {/* Bouton */}
            <Button
              type="submit"
              variant="secondary"
              size="lg"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Création du compte...' : 'Créer mon compte gratuitement'}
            </Button>
          </form>

          {/* Lien connexion */}
          <div className="mt-6 text-center text-sm text-slate-400">
            Vous avez déjà un compte ?{' '}
            <Link href="/auth/login" className="text-primary hover:text-primary/80 font-semibold">
              Se connecter
            </Link>
          </div>
        </div>

        {/* Avantages */}
        <div className="mt-6 grid grid-cols-3 gap-4 text-center text-xs text-slate-500">
          <div>✨ Prédictions IA</div>
          <div>🔒 Sécurisé & Confidentiel</div>
          <div>📊 Tableaux de bord en temps réel</div>
        </div>
      </div>
    </div>
  );
}