import { ReactNode } from 'react';
import { Card } from './Card';
import { cn } from '@/lib/utils'; // ← ajoute ceci

interface Column {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
}

interface TableProps {
  columns: Column[];
  data: any[];
  renderRow: (item: any, index: number) => ReactNode;
}

export function Table({ columns, data, renderRow }: TableProps) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-800/50 border-b border-slate-700/50">
              {columns.map((col) => (
                <th 
                  key={col.key}
                  className={cn(
                    'px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center',
                    !col.align && 'text-left'
                  )}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              <tr 
                key={idx}
                className="border-b border-slate-800/50 hover:bg-white/5 transition-colors"
              >
                {renderRow(item, idx)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
