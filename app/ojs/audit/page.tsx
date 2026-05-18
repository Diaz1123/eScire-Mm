'use client';

import { useState, useMemo } from 'react';
import { SectionHeader } from '../components/SectionHeader';
import { ScoreGauge } from '../components/ScoreGauge';
import { ModuleScore } from '../components/ModuleScore';
import { FindingCard } from '../components/FindingCard';
import { AlertBanner } from '../components/AlertBanner';
import { MOCK_AUDIT } from '../data/mock';
import type { FindingSeverity } from '../data/types';

const SEV_ORDER: FindingSeverity[] = ['critical', 'important', 'opportunity'];

export default function AuditPage() {
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<FindingSeverity | 'all'>('all');

  const globalPct = Math.round((MOCK_AUDIT.globalScore / MOCK_AUDIT.globalMaxScore) * 100);

  const criticalCount = MOCK_AUDIT.findings.filter((f) => f.severity === 'critical').length;
  const importantCount = MOCK_AUDIT.findings.filter((f) => f.severity === 'important').length;
  const opportunityCount = MOCK_AUDIT.findings.filter((f) => f.severity === 'opportunity').length;

  const filteredFindings = useMemo(() => {
    let findings = [...MOCK_AUDIT.findings];
    if (moduleFilter !== 'all') {
      findings = findings.filter((f) => f.moduleCode === moduleFilter);
    }
    if (severityFilter !== 'all') {
      findings = findings.filter((f) => f.severity === severityFilter);
    }
    // Sort: critical → important → opportunity
    findings.sort((a, b) => SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity));
    return findings;
  }, [moduleFilter, severityFilter]);

  return (
    <div>
      <SectionHeader
        title="Auditoría web dPyx"
        subtitle={`Realizada el ${MOCK_AUDIT.auditDate} por ${MOCK_AUDIT.auditor}`}
        badge={{ label: `${globalPct}% Global`, color: globalPct >= 75 ? 'green' : globalPct >= 50 ? 'amber' : 'red' }}
      />

      {/* Critical alert */}
      <div className="mb-6">
        <AlertBanner
          type="critical"
          title={`${criticalCount} hallazgos críticos requieren atención inmediata`}
          message="Los artículos no son correctamente rastreados ni indexados por Google Scholar y otros motores académicos."
        />
      </div>

      {/* Score overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Main gauge */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 flex flex-col items-center justify-center">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Score global</h3>
          <ScoreGauge
            score={MOCK_AUDIT.globalScore}
            maxScore={MOCK_AUDIT.globalMaxScore}
            label={`${MOCK_AUDIT.globalScore} / ${MOCK_AUDIT.globalMaxScore} puntos`}
            size="md"
          />
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100 w-full justify-center">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{criticalCount}</p>
              <p className="text-xs text-slate-500">Críticos</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-600">{importantCount}</p>
              <p className="text-xs text-slate-500">Importantes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{opportunityCount}</p>
              <p className="text-xs text-slate-500">Oportunidades</p>
            </div>
          </div>
        </div>

        {/* Module scores */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-sm font-semibold text-slate-700">Score por módulo</h3>
          {MOCK_AUDIT.modules.map((m) => (
            <ModuleScore
              key={m.code}
              code={m.code}
              name={m.name}
              score={m.score}
              maxScore={m.maxScore}
              findings={m.findings}
            />
          ))}
        </div>
      </div>

      {/* Module gauges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {MOCK_AUDIT.modules.map((m) => (
          <div key={m.code} className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 flex flex-col items-center">
            <p className="text-xs font-bold text-slate-400 mb-1">{m.code}</p>
            <ScoreGauge
              score={m.score}
              maxScore={m.maxScore}
              size="sm"
            />
            <p className="text-xs text-slate-500 text-center mt-2 leading-tight">{m.name}</p>
          </div>
        ))}
      </div>

      {/* Findings */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Hallazgos</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {filteredFindings.length} de {MOCK_AUDIT.findings.length} hallazgos
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los módulos</option>
              {MOCK_AUDIT.modules.map((m) => (
                <option key={m.code} value={m.code}>{m.code} — {m.name}</option>
              ))}
            </select>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as FindingSeverity | 'all')}
              className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las severidades</option>
              <option value="critical">Crítico</option>
              <option value="important">Importante</option>
              <option value="opportunity">Oportunidad</option>
            </select>
          </div>
        </div>

        <div className="p-4 space-y-3">
          {filteredFindings.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">
              No hay hallazgos para los filtros seleccionados
            </p>
          ) : (
            filteredFindings.map((f) => (
              <FindingCard key={f.id} finding={f} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
