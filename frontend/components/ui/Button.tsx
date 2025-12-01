// ============================================================================
// components/ui/Button.tsx - Boutons uniformes
// ============================================================================

import { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react'; // ← ajoute ceci

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
}

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  icon: Icon,
  className,
  ...props 
}: ButtonProps) {
  const baseClasses = 'rounded-xl font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2';
  
  const variantClasses = {
    primary: 'bg-primary text-slate-900 shadow-lg shadow-primary/30 hover:shadow-glow-primary',
    secondary: 'bg-secondary text-slate-900 shadow-lg shadow-secondary/30 hover:shadow-glow-secondary',
    outline: 'border-2 border-slate-700 hover:border-slate-600 text-white',
    ghost: 'bg-slate-800 hover:bg-slate-700 text-white',
  };
  
  const sizeClasses = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };
  
  return (
    <button 
      className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
}
