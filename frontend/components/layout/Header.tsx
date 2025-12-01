'use client';

import { usePathname } from 'next/navigation';
import { Menu, Bell, User } from 'lucide-react';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/predictions': 'Prédictions Intelligentes',
  '/transactions': 'Transactions',
  '/invoices': 'Factures & Paiements',
  '/analytics': 'Rapports & Analytics',
  '/companies': 'Mes Entreprises',
  '/settings': 'Paramètres',
};

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname();
  const pageTitle = PAGE_TITLES[pathname] || 'AfriBiz CFO';

  return (
    <header className="h-20 sticky top-0 z-30 backdrop-blur-xl bg-brand-bg/80 border-b border-slate-800/50">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Gauche */}
        <div className="flex items-center gap-4">
          <button 
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6 text-slate-300" />
          </button>
          
          <div>
            <h1 className="text-2xl font-bold text-white">{pageTitle}</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {new Date().toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                day: 'numeric', 
                month: 'long' 
              })}
            </p>
          </div>
        </div>

        {/* Droite */}
        <div className="flex items-center gap-4">
          <button className="relative p-2 hover:bg-slate-800 rounded-lg transition-colors group">
            <Bell className="w-6 h-6 text-slate-400 group-hover:text-white transition-colors" />
            <span className="absolute top-1 right-1 w-5 h-5 bg-secondary rounded-full text-xs font-bold flex items-center justify-center text-slate-900 shadow-glow-secondary">
              3
            </span>
          </button>

          <button className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-xl transition-colors group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-cyan-600 flex items-center justify-center ring-2 ring-slate-700 group-hover:ring-primary transition-all">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-white">Jean Dupont</p>
              <p className="text-xs text-slate-400">Super Admin</p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}