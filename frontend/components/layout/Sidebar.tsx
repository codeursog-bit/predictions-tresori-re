'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  Home, Zap, DollarSign, Receipt, BarChart4, 
  Building, Settings, X 
} from 'lucide-react';

const PAGES = [
  { id: 'dashboard', name: 'Dashboard', icon: Home, path: '/' },
  { id: 'predictions', name: 'Prédictions', icon: Zap, path: '/predictions' },
  { id: 'transactions', name: 'Transactions', icon: DollarSign, path: '/transactions' },
  { id: 'invoices', name: 'Factures & Paiements', icon: Receipt, path: '/invoices' },
  { id: 'analytics', name: 'Rapports & Analytics', icon: BarChart4, path: '/analytics' },
  { id: 'companies', name: 'Entreprises', icon: Building, path: '/companies' },
  { id: 'settings', name: 'Paramètres', icon: Settings, path: '/settings' },
];

export default function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen w-72 z-50
          bg-gradient-to-b from-brand-sidebar via-brand-sidebar to-slate-950
          border-r border-slate-800/50
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/50">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-cyan-600 flex items-center justify-center shadow-lg shadow-primary/30">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-white tracking-tight">AfriBiz</span>
              <span className="text-xs font-semibold tracking-wider text-secondary">CFO</span>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="lg:hidden p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="px-4 py-6 space-y-1">
          {PAGES.map((page) => {
            const isActive = pathname === page.path;
            const Icon = page.icon;
            
            return (
              <Link
                key={page.id}
                href={page.path}
                onClick={onClose}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl
                  transition-all duration-200 group relative
                  ${isActive 
                    ? 'bg-primary/10 text-white shadow-lg shadow-primary/10' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }
                `}
              >
                {/* Barre active */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
                )}
                
                <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-primary' : ''}`} />
                <span className="font-medium text-sm">{page.name}</span>
                
                {!isActive && (
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer utilisateur */}
        <div className="absolute bottom-6 left-0 right-0 px-4">
          <div className="glassmorphism rounded-xl p-4 card-hover">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-green-500 flex items-center justify-center">
                <span className="text-slate-900 font-bold text-sm">JD</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">Jean Dupont</p>
                <p className="text-xs text-slate-400 truncate">admin@afribiz.com</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}