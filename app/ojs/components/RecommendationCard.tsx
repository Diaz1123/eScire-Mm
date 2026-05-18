'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Zap } from 'lucide-react';
import type { Recommendation, RecommendationPriority, RecommendationCategory } from '../data/types';

interface RecommendationCardProps {
  rec: Recommendation;
  index: number;
}

const priorityConfig: Record<RecommendationPriority, { label: string; bg: string; text: string; dot: string }> = {
  immediate:  { label: 'Inmediato',   bg: 'bg-red-100',    text: 'text-red-700',    dot: 'bg-red-500' },
  short:      { label: 'Corto plazo', bg: 'bg-amber-100',  text: 'text-amber-700',  dot: 'bg-amber-500' },
  medium:     { label: 'Mediano plazo', bg: 'bg-blue-100', text: 'text-blue-700',   dot: 'bg-blue-500' },
  structural: { label: 'Estructural', bg: 'bg-slate-100',  text: 'text-slate-600',  dot: 'bg-slate-400' },
};

const categoryLabel: Record<RecommendationCategory, string> = {
  metadata:       'Metadatos',
  seo:            'SEO / Visibilidad',
  editorial:      'Editorial',
  indexing:       'Indexación',
  visibility:     'Presencia digital',
  infrastructure: 'Infraestructura',
};

const effortConfig: Record<string, string> = {
  low:    'text-emerald-700 bg-emerald-100',
  medium: 'text-amber-700 bg-amber-100',
  high:   'text-red-700 bg-red-100',
};

const effortLabel: Record<string, string> = {
  low:    'Bajo',
  medium: 'Medio',
  high:   'Alto',
};

export function RecommendationCard({ rec, index }: RecommendationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const cfg = priorityConfig[rec.priority];

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <button
        className="w-full flex items-start gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
        onClick={() => setExpanded((e) => !e)}
      >
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 mt-0.5 ${cfg.bg} ${cfg.text}`}>
          {index}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2 py-0.5 ${cfg.bg} ${cfg.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
              {cfg.label}
            </span>
            <span className="text-xs text-slate-400">{categoryLabel[rec.category]}</span>
            <span className={`text-xs font-medium rounded-full px-2 py-0.5 ${effortConfig[rec.effort]}`}>
              Esfuerzo: {effortLabel[rec.effort]}
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-800 leading-snug">{rec.title}</p>
          <div className="flex items-center gap-3 mt-1.5">
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Clock size={11} />
              {rec.timeframe}
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Zap size={11} />
              {rec.expectedImpact.split(',')[0]}
            </div>
          </div>
        </div>
        <div className="shrink-0 text-slate-400 mt-1">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-slate-100 space-y-4">
          <div className="pt-3">
            <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Justificación</p>
            <p className="text-sm text-slate-700">{rec.rationale}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Acciones</p>
            <ol className="space-y-1.5">
              {rec.actions.map((action, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {action}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Impacto esperado</p>
            <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              {rec.expectedImpact}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
