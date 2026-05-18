'use client';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  badge?: { label: string; color?: 'blue' | 'green' | 'amber' | 'red' | 'slate' };
  actions?: React.ReactNode;
}

const badgeColors = {
  blue:  'bg-blue-100 text-blue-700',
  green: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  red:   'bg-red-100 text-red-700',
  slate: 'bg-slate-100 text-slate-600',
};

export function SectionHeader({ title, subtitle, badge, actions }: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          {badge && (
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeColors[badge.color ?? 'slate']}`}
            >
              {badge.label}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-slate-500 text-sm mt-0.5">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
