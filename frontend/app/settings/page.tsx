// ============================================================================
// app/settings/page.tsx - PAGE PARAMÈTRES
// ============================================================================

'use client';

import { useState } from 'react';
import {
  User, Building2, Bell, Shield, CreditCard,
  Camera, Save, AlertTriangle, Check, Mail,
  Phone, Globe, Lock, Trash2
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

// ============================================================================
// MOCK DATA
// ============================================================================

const mockUserData = {
  name: 'Jean Dupont',
  email: 'jean.dupont@afribiz.com',
  phone: '+225 07 12 34 56 78',
  role: 'Super Administrateur',
};

const mockNotificationSettings = [
  { id: 'low-balance', label: 'Alerte de solde bas', description: 'Notification quand le solde passe sous le seuil', enabled: true },
  { id: 'deficit', label: 'Risque de déficit', description: 'Alerte prédictive de trésorerie négative', enabled: true },
  { id: 'invoice-overdue', label: 'Factures en retard', description: 'Notification pour les paiements clients en retard', enabled: true },
  { id: 'payment-due', label: 'Échéances fournisseurs', description: 'Rappel 3 jours avant une échéance', enabled: true },
  { id: 'weekly-report', label: 'Rapport hebdomadaire', description: 'Résumé envoyé chaque lundi matin', enabled: false },
  { id: 'marketing', label: 'Actualités produit', description: 'Nouvelles fonctionnalités et mises à jour', enabled: false },
];

// ============================================================================
// COMPOSANTS
// ============================================================================

function TabsMenu({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  const tabs = [
    { id: 'profile', label: 'Mon Profil', icon: User },
    { id: 'company', label: 'Entreprise', icon: Building2 },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Sécurité', icon: Shield },
    { id: 'billing', label: 'Abonnement', icon: CreditCard },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-2 mb-6">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-3 px-5 py-3 rounded-xl font-semibold text-sm transition-all ${
              isActive
                ? 'bg-primary text-slate-900 shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Icon className="w-5 h-5" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

function ProfileTab() {
  const [formData, setFormData] = useState(mockUserData);

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = () => {
    alert('✅ Profil mis à jour avec succès !');
  };

  return (
    <div className="space-y-6">
      {/* Section Avatar */}
      <Card>
        <h3 className="text-lg font-bold text-white mb-6">Photo de Profil</h3>
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-cyan-600 flex items-center justify-center ring-4 ring-slate-700 group-hover:ring-primary transition-all">
              <User className="w-12 h-12 text-white" />
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg transition-all hover:scale-110">
              <Camera className="w-4 h-4 text-white" />
            </button>
          </div>
          <div>
            <p className="text-sm text-white font-medium mb-1">{formData.name}</p>
            <p className="text-xs text-slate-400 mb-3">{formData.role}</p>
            <button className="text-xs text-primary hover:text-primary/80 font-medium transition-colors">
              Changer la photo
            </button>
          </div>
        </div>
      </Card>

      {/* Formulaire */}
      <Card>
        <h3 className="text-lg font-bold text-white mb-6">Informations Personnelles</h3>

        <div className="space-y-4">
          <Input
            label="Nom Complet"
            icon={User}
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
          />

          <Input
            label="Adresse Email"
            icon={Mail}
            type="email"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
          />

          <Input
            label="Téléphone"
            icon={Phone}
            type="tel"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
          />

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Rôle
            </label>
            <input
              type="text"
              value={formData.role}
              disabled
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-500 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <Button onClick={handleSave} variant="secondary" icon={Save}>
            Enregistrer les modifications
          </Button>
        </div>
      </Card>
    </div>
  );
}

function NotificationsTab() {
  const [settings, setSettings] = useState(mockNotificationSettings);

  const toggleSetting = (id: string) => {
    setSettings(settings.map(s =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    ));
  };

  return (
    <Card>
      <h3 className="text-lg font-bold text-white mb-6">Préférences de Notifications</h3>

      <div className="space-y-4">
        {settings.map((setting) => (
          <div
            key={setting.id}
            className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors"
          >
            <div className="flex-1">
              <p className="text-sm font-semibold text-white mb-1">{setting.label}</p>
              <p className="text-xs text-slate-400">{setting.description}</p>
            </div>

            {/* Toggle Switch */}
            <button
              onClick={() => toggleSetting(setting.id)}
              className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                setting.enabled ? 'bg-secondary' : 'bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md transition-all duration-300 ${
                  setting.enabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      <div className="flex justify-end mt-6">
        <Button variant="secondary" icon={Check}>
          Enregistrer les préférences
        </Button>
      </div>
    </Card>
  );
}

function SecurityTab() {
  return (
    <div className="space-y-6">
      {/* Changer mot de passe */}
      <Card>
        <h3 className="text-lg font-bold text-white mb-6">Modifier le Mot de Passe</h3>

        <div className="space-y-4">
          <Input
            label="Mot de passe actuel"
            icon={Lock}
            type="password"
            placeholder="••••••••"
          />

          <Input
            label="Nouveau mot de passe"
            icon={Lock}
            type="password"
            placeholder="••••••••"
          />

          <Input
            label="Confirmer le nouveau mot de passe"
            icon={Lock}
            type="password"
            placeholder="••••••••"
          />
        </div>

        <div className="flex justify-end mt-6">
          <Button variant="primary" icon={Shield}>
            Mettre à jour le mot de passe
          </Button>
        </div>
      </Card>

      {/* Sessions actives */}
      <Card>
        <h3 className="text-lg font-bold text-white mb-6">Sessions Actives</h3>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
                <Globe className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Chrome sur Windows</p>
                <p className="text-xs text-slate-400">Abidjan, Côte d'Ivoire • Actif maintenant</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-secondary/20 text-secondary">
              Actuelle
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}

function DangerZone() {
  return (
    <Card className="border-2 border-danger bg-red-900/10">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 rounded-xl bg-danger/20 flex items-center justify-center flex-shrink-0">
          <AlertTriangle className="w-6 h-6 text-danger" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white mb-1">Zone Dangereuse</h3>
          <p className="text-sm text-slate-400">
            Ces actions sont irréversibles. Veuillez procéder avec prudence.
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-red-900/30">
        <button className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-800/50 hover:bg-red-900/20 border border-transparent hover:border-danger/30 transition-all group">
          <div className="flex items-center gap-3">
            <Trash2 className="w-5 h-5 text-danger" />
            <div className="text-left">
              <p className="text-sm font-semibold text-white">Supprimer le compte</p>
              <p className="text-xs text-slate-400">Cette action est définitive</p>
            </div>
          </div>
          <span className="text-xs text-slate-500 group-hover:text-danger transition-colors">
            Cliquer pour confirmer
          </span>
        </button>
      </div>
    </Card>
  );
}

// ============================================================================
// PAGE PRINCIPALE
// ============================================================================

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="space-y-6">
      {/* Menu Onglets */}
      <TabsMenu activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Contenu selon onglet */}
      {activeTab === 'profile' && <ProfileTab />}
      {activeTab === 'notifications' && <NotificationsTab />}
      {activeTab === 'security' && <SecurityTab />}

      {activeTab === 'company' && (
        <Card className="p-12 text-center">
          <Building2 className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h3 className="text-xl font-bold text-white mb-2">Paramètres Entreprise</h3>
          <p className="text-slate-400">Cette section sera disponible prochainement</p>
        </Card>
      )}

      {activeTab === 'billing' && (
        <Card className="p-12 text-center">
          <CreditCard className="w-16 h-16 mx-auto mb-4 text-secondary" />
          <h3 className="text-xl font-bold text-white mb-2">Gestion de l'Abonnement</h3>
          <p className="text-slate-400 mb-6">Gérez votre plan et vos paiements</p>
          <Button variant="secondary">
            Voir les Plans
          </Button>
        </Card>
      )}

      {/* Zone danger (seulement sécurité) */}
      {activeTab === 'security' && <DangerZone />}
    </div>
  );
}