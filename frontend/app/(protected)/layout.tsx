import React from 'react';
import AppShell from '@/components/layout/AppShell';
import { ProtectedRoute } from '@/components/ProtectedRoute';

// Ce layout s'applique à toutes les pages sous /app/(protected)
// C'est ici que l'on applique la protection et l'interface globale.

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    // 1. On applique la protection à toutes les routes enfants
    <ProtectedRoute>
      {/* 2. On enveloppe le contenu dans le Header/Sidebar/Footer */}
      <AppShell>
        {children}
      </AppShell>
    </ProtectedRoute>
  );
}