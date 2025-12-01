import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: ReactNode;
  variant: 'success' | 'warning' | 'danger' | 'info';
  className?: string; // ✅ AJOUT pour permettre des styles custom
}

export function Badge({ children, variant, className }: BadgeProps) {
  const variantClasses = {
    success: 'bg-secondary/20 text-secondary',
    warning: 'bg-warning/20 text-warning',
    danger: 'bg-danger/20 text-danger',
    info: 'bg-primary/20 text-primary',
  };
  
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold',
        variantClasses[variant],
        className // ✅ Permet d'ajouter des classes custom comme "ml-auto"
      )}
    >
      {children}
    </span>
  );
}