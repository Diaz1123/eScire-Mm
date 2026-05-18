'use client';

import { useState, useMemo } from 'react';
import { SectionHeader } from '../components/SectionHeader';
import { RecommendationCard } from '../components/RecommendationCard';
import { AlertBanner } from '../components/AlertBanner';
import { StatCard } from '../components/StatCard';
import { MOCK_RECOMMENDATIONS } from '../data/mock';
import type { RecommendationPriority, RecommendationCategory } from '../data/types';

const PRIORITY_ORDER: RecommendationPriority[] = ['immediate', 'short', 'medium', 'structural'];

const PRIORITY_LABELS: Record<RecommendationPriority, string> = {
  immediate:  'Inmediato',
  short:      'Corto plazo',
  medium:     'Mediano plazo',
  structural: 'Estructural',
};

const PRIORITY_COLORS: Record<RecommendationPriority, string> = {
  immediate:  'text-red-700 bg-red-50 border-red-200',
  short:      'text-amber-700 bg-amber-50 border-amber-200',
  medium:     'text-blue-700 bg-blue-50 border-blue-200',
  structural: 'text-slate-600 bg-slate-50 border-slate-200',
};

const CATEGORY_LABELS: Record<string, string> = {
  all:            'Todas las categorías',
  metadata:       'Metadatos',
  seo:            'SEO / Visibilidad',
  editorial:      'Editorial',
  indexing:       'Indexación',
  visibility:     'Presencia digital',
  infrastructure: 'Infraestructura',
};

export default function RecommendationsPage() {
  const [priorityFilter, setPriorityFilter] = useState<RecommendationPriority | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<RecommendationCategory | 'all'>('all');
  const [effortFilter, setEffortFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    let recs = [...MOCK_RECOMMENDATIONS];
    if (priorityFilter !== 'all') recs = recs.filter((r) => r.priority === priorityFilter);
    if (categoryFilter !== 'all') recs = recs.filter((r) => r.category === categoryFilter);
    if (effortFilter !== 'all') recs = recs.filter((r) => r.effort === effortFilter);
    // Sort by priority order
    recs.sort((a, b) => PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority));
    return recs;
  }, [priorityFilter, categoryFilter, effortFilter]);

  const immediateCount = MOCK_RECOMMENDATIONS.filter((r) => r.priority === 'immediate').length;
  const shortCount = MOCK_RECOMMENDATIONS.filter((r) => r.priority === 'short').length;
  const mediumCount = MOCK_RECOMMENDATIONS.filter((r) => r.priority === 'medium').length;
  const structuralCount = MOCK_RECOMMENDATIONS.filter((r) => r.priority === 'structural').length;
  const lowEffortCount = MOCK_RECOMMENDATIONS.filter((r) => r.effort === 'low').length;

  // Group by priority for display
  const grouped = useMemo(() => {
    const groups: Partial<Record<RecommendationPriority, typeof filtered>> = {};
    for (const p of PRIORITY_ORDER) {
      const items = filtered.filter((r) => r.priority === p);
      if (items.length > 0) groups[p] = items;
    }
    return groups;
  }, [filtered]);

  // Running index across all recommendations
  let runningIndex = 0;

  return (
    <div>
      <SectionHeader
        title="Recomendaciones estratégicas"
        subtitle={`${MOCK_RECOMMENDATIONS.length} recomendaciones ordenadas por prioridad e impacto`}
      />

      {/* Summary */}
      <div className="mb-6">
        <AlertBanner
          type="info"
          title={`${lowEffortCount} de ${MOCK_RECOMMENDATIONS.length} recomendaciones tienen esfuerzo bajo — alto impacto con recursos mínimos`}
          message="Las 3 primeras recomendaciones inmediatas pueden implementarse en menos de una semana y corrigen los hallazgos críticos de visibilidad."
        />
      </div>

      {/* Priority KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Inmediatas"
          value={immediateCount}
          delta="Acción en ≤2 semanas"
          trend="down"
          accent="red"
        />
        <StatCard
          label="Corto plazo"
          value={shortCount}
          delta="1-6 semanas"
          trend="neutral"
          accent="amber"
        />
        <StatCard
          label="Mediano plazo"
          value={mediumCount}
          delta="1-3 meses"
          trend="neutral"
          accent="blue"
        />
        <StatCard
          label="Estructurales"
          value={structuralCount}
          delta="6-18 meses"
          trend="neutral"
          accent="slate"
        />
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 mb-6 flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold text-slate-500">Filtrar por:</span>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as RecommendationPriority | 'all')}
          className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Todas las prioridades</option>
          {PRIORITY_ORDER.map((p) => (
            <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as RecommendationCategory | 'all')}
          className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>

        <select
          value={effortFilter}
          onChange={(e) => setEffortFilter(e.target.value)}
          className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Todo el esfuerzo</option>
          <option value="low">Esfuerzo bajo</option>
          <option value="medium">Esfuerzo medio</option>
          <option value="high">Esfuerzo alto</option>
        </select>

        <span className="text-xs text-slate-400 ml-auto">
          {filtered.length} recomendaciones
        </span>
      </div>

      {/* Grouped recommendations */}
      {Object.entries(grouped).map(([priority, recs]) => {
        const p = priority as RecommendationPriority;
        return (
          <div key={p} className="mb-8">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-semibold mb-4 ${PRIORITY_COLORS[p]}`}>
              <span className="w-2 h-2 rounded-full bg-current" />
              {PRIORITY_LABELS[p]}
              <span className="font-normal opacity-60">({recs.length})</span>
            </div>
            <div className="space-y-3">
              {recs.map((rec) => {
                runningIndex++;
                return (
                  <RecommendationCard key={rec.id} rec={rec} index={runningIndex} />
                );
              })}
            </div>
          </div>
        );
      })}

      {filtered.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-slate-400 text-sm">No hay recomendaciones para los filtros seleccionados</p>
        </div>
      )}

      {/* Footer note */}
      <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <p className="text-xs text-slate-500 font-medium mb-1">Nota metodológica</p>
        <p className="text-xs text-slate-400 leading-relaxed">
          Las recomendaciones están priorizadas considerando: (1) impacto esperado en citabilidad y visibilidad,
          (2) esfuerzo de implementación con los recursos de un equipo editorial pequeño,
          (3) velocidad de retorno. Las recomendaciones inmediatas y de corto plazo con esfuerzo bajo
          representan las victorias más rápidas para EDU en el contexto actual.
        </p>
      </div>
    </div>
  );
}
