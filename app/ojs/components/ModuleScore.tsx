'use client';

interface ModuleScoreProps {
  code: string;
  name: string;
  score: number;
  maxScore: number;
  findings?: number;
}

function getBarColor(pct: number) {
  if (pct >= 75) return 'bg-emerald-500';
  if (pct >= 50) return 'bg-amber-500';
  return 'bg-red-500';
}

function getTextColor(pct: number) {
  if (pct >= 75) return 'text-emerald-700';
  if (pct >= 50) return 'text-amber-700';
  return 'text-red-700';
}

function getBadgeBg(pct: number) {
  if (pct >= 75) return 'bg-emerald-100';
  if (pct >= 50) return 'bg-amber-100';
  return 'bg-red-100';
}

export function ModuleScore({ code, name, score, maxScore, findings }: ModuleScoreProps) {
  const pct = Math.round((score / maxScore) * 100);
  const barColor = getBarColor(pct);
  const textColor = getTextColor(pct);
  const badgeBg = getBadgeBg(pct);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 bg-slate-100 rounded px-1.5 py-0.5">
            {code}
          </span>
          <span className="text-sm font-medium text-slate-700">{name}</span>
        </div>
        <div className="flex items-center gap-2">
          {findings !== undefined && findings > 0 && (
            <span className="text-xs text-slate-500">{findings} hallazgos</span>
          )}
          <span className={`text-sm font-bold ${textColor} ${badgeBg} px-2 py-0.5 rounded-lg`}>
            {score}/{maxScore}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full ${barColor} rounded-full transition-all duration-500`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className={`text-xs font-semibold ${textColor} w-10 text-right`}>{pct}%</span>
      </div>
    </div>
  );
}
