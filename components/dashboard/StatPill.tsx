import React from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface StatPillProps {
  label: string;
  val: string | number;
  sub?: string;
  color?: string;
  icon?: string;
  large?: boolean;
  className?: string;
}

export function StatPill({ label, val, sub, color = "#0f172a", icon, large, className }: StatPillProps) {
  return (
    <Card className={cn(`flex-1 min-w-0 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-default ${large ? 'p-4 px-5' : 'py-3.5 px-4.5'}`, className)}>
      {icon && <div className="text-[22px] mb-1">{icon}</div>}
      <div className={`font-extrabold ${large ? 'text-2xl' : 'text-[22px]'}`} style={{ color }}>
        {val}
      </div>
      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">
        {label}
      </div>
      {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
    </Card>
  );
}
