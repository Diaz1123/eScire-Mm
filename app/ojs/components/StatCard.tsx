'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  trend?: 'up' | 'down' | 'neutral';
  unit?: string;
  description?: string;
  accent?: 'blue' | 'green' | 'amber' | 'red' | 'slate';
}

const accentMap = {
  blue:  { bar: 'bg-blue-500',    text: 'text-blue-600' },
  green: { bar: 'bg-emerald-500', text: 'text-emerald-600' },
  amber: { bar: 'bg-amber-500',   text: 'text-amber-600' },
  red:   { bar: 'bg-red-500',     text: 'text-red-600' },
  slate: { bar: 'bg-slate-400',   text: 'text-slate-600' },
};

export function StatCard({
  label,
  value,
  delta,
  trend = 'neutral',
  unit,
  description,
  accent = 'blue',
}: StatCardProps) {
  const { bar } = accentMap[accent];

  const TrendIcon =
    trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;

  const trendColor =
    trend === 'up'
      ? 'text-emerald-600'
      : trend === 'down'
      ? 'text-red-600'
      : 'text-slate-400';

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className={`h-1 w-full ${bar}`} />
      <div className="p-5">
        <p className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-2">
          {label}
        </p>
        <div className="flex items-end gap-1.5">
          <span className="text-2xl font-bold text-slate-900 leading-none">
            {value}
          </span>
          {unit && (
            <span className="text-sm text-slate-500 mb-0.5">{unit}</span>
          )}
        </div>
        {(delta || description) && (
          <div className="flex items-center gap-1.5 mt-2">
            {delta && (
              <>
                <TrendIcon size={13} className={trendColor} />
                <span className={`text-xs font-medium ${trendColor}`}>{delta}</span>
              </>
            )}
            {description && (
              <span className="text-xs text-slate-400">{description}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
