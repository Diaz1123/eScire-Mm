'use client';

import { useMemo } from 'react';
import {
  RadarChart as RechartsRadar,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { ScoreGauge } from '../components/ScoreGauge';
import { AlertBanner } from '../components/AlertBanner';
import { ChartCard } from '../components/ChartCard';
import { MOCK_JOURNAL, MOCK_EDITORIAL, MOCK_USAGE, MOCK_AUDIT, MOCK_BENCHMARK } from '../data/mock';

export default function DashboardPage() {
  const auditPct = Math.round((MOCK_AUDIT.globalScore / MOCK_AUDIT.globalMaxScore) * 100);

  const radarData = useMemo(() => [
    { subject: 'Citabilidad', value: 38, fullMark: 100 },
    { subject: 'Metadatos', value: 56, fullMark: 100 },
    { subject: 'Visibilidad web', value: 62, fullMark: 100 },
    { subject: 'Uso/Descarga', value: 67, fullMark: 100 },
    { subject: 'Open Access', value: 91, fullMark: 100 },
  ], []);

  const activeStages = [
    { stage: 'Enviados', count: MOCK_EDITORIAL.activeSubmissions.submitted, color: '#3b82f6' },
    { stage: 'En revisión', count: MOCK_EDITORIAL.activeSubmissions['under-review'], color: '#8b5cf6' },
    { stage: 'Revisión', count: MOCK_EDITORIAL.activeSubmissions.revision, color: '#f59e0b' },
    { stage: 'Aceptados', count: MOCK_EDITORIAL.activeSubmissions.accepted, color: '#10b981' },
    { stage: 'Producción', count: MOCK_EDITORIAL.activeSubmissions.production, color: '#6366f1' },
  ];

  const last12months = MOCK_USAGE.monthlyData.slice(-12);

  return (
    <div>
      <SectionHeader
        title="Panel ejecutivo"
        subtitle={`${MOCK_JOURNAL.name} · ISSN ${MOCK_JOURNAL.issn} · ${MOCK_JOURNAL.institution}`}
        badge={{ label: 'OA · DOAJ', color: 'green' }}
      />

      {/* Critical alerts */}
      <div className="space-y-2 mb-6">
        <AlertBanner
          type="critical"
          title="5 hallazgos críticos de visibilidad detectados"
          message="Los artículos no son rastreables por Google Scholar ni indexadores académicos. Acción inmediata recomendada."
        />
        <AlertBanner
          type="warning"
          title="Citedness 2Y (0.60) por debajo de la mediana de la cohorte (0.71)"
          message="EDU está en el percentil 55 de citabilidad vs revistas comparables."
        />
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="H-index (OpenAlex)"
          value={MOCK_JOURNAL.hIndex}
          delta="+1 vs año anterior"
          trend="up"
          accent="blue"
        />
        <StatCard
          label="Citedness 2Y"
          value={MOCK_JOURNAL.citedness2yr.toFixed(2)}
          delta="-0.08 vs cohorte"
          trend="down"
          accent="amber"
        />
        <StatCard
          label="Descargas (12 meses)"
          value={MOCK_USAGE.totalRequestsLast12m.toLocaleString('es-MX')}
          delta="+34% vs año anterior"
          trend="up"
          accent="green"
        />
        <StatCard
          label="Tasa de aceptación"
          value={`${MOCK_EDITORIAL.acceptanceRate}%`}
          delta="Mediana editorial"
          trend="neutral"
          accent="slate"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Artículos totales"
          value={MOCK_JOURNAL.worksCount}
          delta="Desde 2016"
          trend="neutral"
          accent="slate"
        />
        <StatCard
          label="Tiempo a decisión"
          value={`${MOCK_EDITORIAL.daysToFinalDecisionMedian} días`}
          delta="Mediana, incluye revisión"
          trend="neutral"
          accent="slate"
        />
        <StatCard
          label="Score auditoría web"
          value={`${auditPct}%`}
          delta="5 hallazgos críticos"
          trend="down"
          accent="red"
        />
        <StatCard
          label="Cobertura DOI"
          value="87%"
          delta="13% sin DOI"
          trend="neutral"
          accent="amber"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Radar */}
        <ChartCard
          title="Posicionamiento multidimensional"
          subtitle="Índice compuesto 0-100 por dimensión"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <RechartsRadar data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <Radar
                name="EDU"
                dataKey="value"
                stroke="#2563eb"
                fill="#2563eb"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Tooltip
                formatter={(v: number) => [`${v}/100`, 'Score']}
                contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
              />
            </RechartsRadar>
          </ResponsiveContainer>
        </ChartCard>

        {/* Module scores audit */}
        <ChartCard
          title="Módulos de auditoría dPyx"
          subtitle={`Score global: ${MOCK_AUDIT.globalScore}/${MOCK_AUDIT.globalMaxScore} (${auditPct}%)`}
          height={240}
        >
          <div className="flex flex-col justify-center h-full gap-3">
            <div className="flex items-center gap-3">
              <ScoreGauge
                score={MOCK_AUDIT.globalScore}
                maxScore={MOCK_AUDIT.globalMaxScore}
                label="Score global"
                size="sm"
              />
              <div className="flex-1 space-y-2">
                {MOCK_AUDIT.modules.map((m) => {
                  const pct = Math.round((m.score / m.maxScore) * 100);
                  const barColor = pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500';
                  return (
                    <div key={m.code}>
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="text-slate-600">{m.code} {m.name.split(' ').slice(0, 2).join(' ')}</span>
                        <span className="font-semibold text-slate-700">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ChartCard>

        {/* Active submissions funnel */}
        <ChartCard
          title="Pipeline editorial activo"
          subtitle="Envíos por etapa (en curso)"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={activeStages} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="stage" type="category" tick={{ fontSize: 11 }} width={72} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
                formatter={(v: number) => [v, 'Manuscritos']}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} fill="#2563eb" label={{ position: 'right', fontSize: 11 }} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Usage trend */}
      <div className="grid grid-cols-1 gap-6">
        <ChartCard
          title="Descargas mensuales (últimos 12 meses)"
          subtitle="Total item requests · Fuente: COUNTER R5"
          height={200}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last12months} margin={{ left: 0, right: 10, top: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={1} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
                formatter={(v: number) => [v.toLocaleString('es-MX'), 'Descargas']}
              />
              <Bar dataKey="totalItemRequests" fill="#2563eb" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
