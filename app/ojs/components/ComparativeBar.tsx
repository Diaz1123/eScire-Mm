'use client';

interface ComparativeBarProps {
  label: string;
  value: number;
  cohortValue: number;
  unit?: string;
  format?: 'number' | 'decimal' | 'percent';
  higherIsBetter?: boolean;
}

function fmt(v: number, format: 'number' | 'decimal' | 'percent') {
  if (format === 'percent') return `${v}%`;
  if (format === 'decimal') return v.toFixed(2);
  return v.toString();
}

export function ComparativeBar({
  label,
  value,
  cohortValue,
  unit,
  format = 'number',
  higherIsBetter = true,
}: ComparativeBarProps) {
  const max = Math.max(value, cohortValue) * 1.25;
  const valuePct = (value / max) * 100;
  const cohortPct = (cohortValue / max) * 100;

  const better = higherIsBetter ? value >= cohortValue : value <= cohortValue;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <div className="flex items-center gap-3">
          <span className={`font-bold ${better ? 'text-emerald-700' : 'text-red-600'}`}>
            {fmt(value, format)}{unit ? ` ${unit}` : ''}
          </span>
          <span className="text-slate-400">
            (mediana: {fmt(cohortValue, format)}{unit ? ` ${unit}` : ''})
          </span>
        </div>
      </div>
      <div className="space-y-1">
        {/* Base journal bar */}
        <div className="flex items-center gap-2">
          <span className="w-14 text-xs text-slate-500 text-right">EDU</span>
          <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${better ? 'bg-blue-500' : 'bg-red-400'}`}
              style={{ width: `${valuePct}%` }}
            />
          </div>
        </div>
        {/* Cohort median bar */}
        <div className="flex items-center gap-2">
          <span className="w-14 text-xs text-slate-400 text-right">Cohorte</span>
          <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-slate-300 transition-all duration-500"
              style={{ width: `${cohortPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
