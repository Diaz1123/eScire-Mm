'use client';

interface ScoreGaugeProps {
  score: number;       // 0-100
  maxScore?: number;   // if raw score is not 0-100
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

function getColor(pct: number) {
  if (pct >= 75) return '#059669'; // emerald-600
  if (pct >= 50) return '#d97706'; // amber-600
  return '#dc2626';                // red-600
}

function getLabel(pct: number) {
  if (pct >= 75) return 'Bueno';
  if (pct >= 50) return 'Regular';
  return 'Crítico';
}

export function ScoreGauge({ score, maxScore, label, size = 'md' }: ScoreGaugeProps) {
  const pct = maxScore ? Math.round((score / maxScore) * 100) : score;
  const color = getColor(pct);
  const statusLabel = getLabel(pct);

  // SVG semi-circle gauge
  const radius = 60;
  const circumference = Math.PI * radius; // half circle
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const sizeMap = {
    sm: { w: 100, cx: 50, cy: 55, r: 38, textSize: 'text-xl', labelSize: 'text-xs' },
    md: { w: 160, cx: 80, cy: 88, r: 60, textSize: 'text-3xl', labelSize: 'text-sm' },
    lg: { w: 200, cx: 100, cy: 110, r: 80, textSize: 'text-4xl', labelSize: 'text-base' },
  };

  const cfg = sizeMap[size];
  const circ = Math.PI * cfg.r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: cfg.w, height: cfg.w * 0.6 }}>
        <svg
          width={cfg.w}
          height={cfg.w * 0.65}
          viewBox={`0 0 ${cfg.w} ${cfg.w * 0.65}`}
        >
          {/* Track */}
          <path
            d={`M ${cfg.cx - cfg.r} ${cfg.cy} A ${cfg.r} ${cfg.r} 0 0 1 ${cfg.cx + cfg.r} ${cfg.cy}`}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Fill */}
          <path
            d={`M ${cfg.cx - cfg.r} ${cfg.cy} A ${cfg.r} ${cfg.r} 0 0 1 ${cfg.cx + cfg.r} ${cfg.cy}`}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
          {/* Score text */}
          <text
            x={cfg.cx}
            y={cfg.cy - 4}
            textAnchor="middle"
            className="font-bold"
            fill="#0f172a"
            fontSize={size === 'sm' ? 18 : size === 'md' ? 24 : 30}
            fontWeight="700"
          >
            {pct}
          </text>
          <text
            x={cfg.cx}
            y={cfg.cy + 14}
            textAnchor="middle"
            fill="#64748b"
            fontSize={size === 'sm' ? 9 : 11}
          >
            / 100
          </text>
        </svg>
      </div>
      <div className="text-center -mt-1">
        <span
          className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: color + '20', color }}
        >
          {statusLabel}
        </span>
        {label && <p className="text-slate-500 text-xs mt-1">{label}</p>}
      </div>
    </div>
  );
}
