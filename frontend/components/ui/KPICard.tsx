import { ArrowUpRight, ArrowDownRight, LucideIcon } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/Card'; // ← Import ajouté

interface KPICardProps {
  title: string;
  value: number;
  change: number;
  icon: LucideIcon;
  color: 'primary' | 'secondary' | 'danger' | 'warning';
  unit?: string;
}

const colorClasses = {
  primary: 'text-primary bg-primary/20',
  secondary: 'text-secondary bg-secondary/20',
  danger: 'text-danger bg-danger/20',
  warning: 'text-warning bg-warning/20',
};

export function KPICard({
  title,
  value,
  change,
  icon: Icon,
  color,
  unit = 'FCFA',
}: KPICardProps) {
  const isPositive = change >= 0;

  return (
    <Card className="relative overflow-hidden group">
      {/* Effet brillance */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className={cn('p-3 rounded-xl', colorClasses[color])}>
            <Icon className="w-6 h-6" />
          </div>
          <div
            className={cn(
              'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold',
              isPositive ? 'bg-secondary/20 text-secondary' : 'bg-danger/20 text-danger'
            )}
          >
            {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {Math.abs(change)}%
          </div>
        </div>

        {/* Titre */}
        <p className="text-sm text-slate-400 font-medium mb-2">{title}</p>

        {/* Valeur */}
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white">{formatCurrency(value, '')}</span>
          <span className="text-sm text-slate-500">{unit}</span>
        </div>
      </div>
    </Card>
  );
}
