// ============================================================================
// components/ui/Card.tsx - Carte avec glassmorphism uniforme
// ============================================================================

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className, hover = true }: CardProps) {
  return (
    <div 
      className={cn(
        'glassmorphism rounded-2xl p-6',
        hover && 'card-hover',
        className
      )}
    >
      {children}
    </div>
  );
}