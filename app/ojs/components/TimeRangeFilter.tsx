'use client';

export type TimeRange = '1Y' | '2Y' | '5Y' | 'ALL';

interface TimeRangeFilterProps {
  value: TimeRange;
  onChange: (v: TimeRange) => void;
  options?: TimeRange[];
}

const LABELS: Record<TimeRange, string> = {
  '1Y':  '1 año',
  '2Y':  '2 años',
  '5Y':  '5 años',
  'ALL': 'Todo',
};

export function TimeRangeFilter({
  value,
  onChange,
  options = ['1Y', '2Y', '5Y', 'ALL'],
}: TimeRangeFilterProps) {
  return (
    <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={[
            'px-3 py-1 text-xs font-medium rounded-md transition-colors',
            value === opt
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-700',
          ].join(' ')}
        >
          {LABELS[opt]}
        </button>
      ))}
    </div>
  );
}
