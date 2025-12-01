// ============================================================================
// components/ui/Input.tsx - Input uniforme
// ============================================================================

import { InputHTMLAttributes } from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils'; // <-- Ajouté pour résoudre ReferenceError

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: LucideIcon;
  error?: string;
}

export function Input({ label, icon: Icon, error, className, ...props }: InputProps) {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-slate-400">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        )}
        <input
          className={cn(
            'w-full py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500',
            'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all',
            Icon ? 'pl-12 pr-4' : 'px-4',
            error && 'border-danger',
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-danger">{error}</p>
      )}
    </div>
  );
}
