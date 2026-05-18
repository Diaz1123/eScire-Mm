'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle, XCircle, Lightbulb } from 'lucide-react';
import type { AuditFinding, FindingSeverity } from '../data/types';

interface FindingCardProps {
  finding: AuditFinding;
}

const severityConfig: Record<FindingSeverity, {
  bg: string;
  border: string;
  badge: string;
  badgeText: string;
  label: string;
  Icon: React.ElementType;
  iconColor: string;
}> = {
  critical: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    badge: 'bg-red-100',
    badgeText: 'text-red-700',
    label: 'Crítico',
    Icon: XCircle,
    iconColor: 'text-red-600',
  },
  important: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    badge: 'bg-amber-100',
    badgeText: 'text-amber-700',
    label: 'Importante',
    Icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  opportunity: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    badge: 'bg-blue-100',
    badgeText: 'text-blue-700',
    label: 'Oportunidad',
    Icon: Lightbulb,
    iconColor: 'text-blue-600',
  },
};

const effortLabel: Record<string, string> = {
  low: 'Bajo',
  medium: 'Medio',
  high: 'Alto',
};

const statusLabel: Record<string, string> = {
  open: 'Abierto',
  'in-progress': 'En progreso',
  resolved: 'Resuelto',
};

const statusColor: Record<string, string> = {
  open: 'bg-slate-100 text-slate-600',
  'in-progress': 'bg-blue-100 text-blue-700',
  resolved: 'bg-emerald-100 text-emerald-700',
};

export function FindingCard({ finding }: FindingCardProps) {
  const [expanded, setExpanded] = useState(false);
  const cfg = severityConfig[finding.severity];
  const { Icon } = cfg;

  return (
    <div className={`border rounded-xl overflow-hidden ${cfg.border}`}>
      <button
        className={`w-full flex items-start gap-3 px-4 py-3 text-left ${cfg.bg} hover:brightness-95 transition-all`}
        onClick={() => setExpanded((e) => !e)}
      >
        <Icon size={16} className={`${cfg.iconColor} mt-0.5 shrink-0`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <span className={`text-xs font-semibold ${cfg.badgeText} ${cfg.badge} rounded px-1.5 py-0.5`}>
              {cfg.label}
            </span>
            <span className={`text-xs font-medium rounded px-1.5 py-0.5 ${statusColor[finding.status]}`}>
              {statusLabel[finding.status]}
            </span>
            <span className="text-xs text-slate-400">{finding.moduleCode}</span>
            <span className="text-xs text-slate-400">· Esfuerzo: {effortLabel[finding.effort]}</span>
          </div>
          <p className="text-sm font-semibold text-slate-800">{finding.title}</p>
        </div>
        <div className="shrink-0 text-slate-400">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-3 space-y-3 bg-white border-t border-slate-100">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Descripción</p>
            <p className="text-sm text-slate-700">{finding.description}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Impacto</p>
            <p className="text-sm text-slate-700">{finding.impact}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Recomendación</p>
            <p className="text-sm text-slate-700">{finding.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
