'use client';

import { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { ChartCard } from '../components/ChartCard';
import { DataTable } from '../components/DataTable';
import { TimeRangeFilter, type TimeRange } from '../components/TimeRangeFilter';
import { AlertBanner } from '../components/AlertBanner';
import { MOCK_EDITORIAL } from '../data/mock';

const STAGE_LABELS: Record<string, string> = {
  'submitted':    'Enviado',
  'under-review': 'En revisión',
  'revision':     'En revisión del autor',
  'accepted':     'Aceptado',
  'production':   'En producción',
};

const STAGE_COLOR: Record<string, string> = {
  submitted:      'bg-blue-100 text-blue-700',
  'under-review': 'bg-purple-100 text-purple-700',
  revision:       'bg-amber-100 text-amber-700',
  accepted:       'bg-emerald-100 text-emerald-700',
  production:     'bg-indigo-100 text-indigo-700',
};

function filterByRange(range: TimeRange) {
  const all = MOCK_EDITORIAL.monthlyData;
  if (range === 'ALL') return all;
  const months = range === '1Y' ? 12 : range === '2Y' ? 24 : 60;
  return all.slice(-Math.min(months, all.length));
}

// Active submissions table mock
const ACTIVE_SUBMISSIONS = [
  { id: 'MS-2025-041', title: 'Diálogos transatlánticos en la poesía de la diáspora', author: 'Varela, C.', stage: 'under-review', daysInStage: 18, editor: 'Dra. Morales' },
  { id: 'MS-2025-038', title: 'Representaciones del exilio en la narrativa contemporánea', author: 'Gutiérrez, A.', stage: 'submitted', daysInStage: 4, editor: '' },
  { id: 'MS-2025-035', title: 'Hibridez lingüística en la novela chicana post-2000', author: 'Ramírez, E.', stage: 'revision', daysInStage: 22, editor: 'Dr. Pérez' },
  { id: 'MS-2025-029', title: 'Escrituras nómadas: identidades fronterizas en el Cono Sur', author: 'Torres, B.', stage: 'accepted', daysInStage: 3, editor: 'Dra. López' },
  { id: 'MS-2025-027', title: 'Poscolonialismo y memoria en Centroamérica', author: 'Castillo, D.', stage: 'under-review', daysInStage: 31, editor: 'Dr. Silva' },
  { id: 'MS-2025-024', title: 'La novela de migración en el siglo XXI: nuevas perspectivas', author: 'Mendoza, P.', stage: 'production', daysInStage: 12, editor: 'Dra. Flores' },
  { id: 'MS-2025-020', title: 'Traducción y violencia epistémica: lecturas decoloniales', author: 'Reyes, M.', stage: 'revision', daysInStage: 45, editor: 'Dr. Arenas' },
  { id: 'MS-2025-018', title: 'Barroco latinoamericano y modernidad: debates actuales', author: 'Orozco, L.', stage: 'under-review', daysInStage: 14, editor: 'Dra. Morales' },
];

export default function EditorialPage() {
  const [range, setRange] = useState<TimeRange>('2Y');
  const [stageFilter, setStageFilter] = useState<string>('all');

  const filteredData = useMemo(() => filterByRange(range), [range]);

  const filteredSubmissions = useMemo(() =>
    stageFilter === 'all'
      ? ACTIVE_SUBMISSIONS
      : ACTIVE_SUBMISSIONS.filter((s) => s.stage === stageFilter),
    [stageFilter]
  );

  const totalActive = Object.values(MOCK_EDITORIAL.activeSubmissions).reduce((a, b) => a + b, 0);

  return (
    <div>
      <SectionHeader
        title="Salud editorial"
        subtitle="Flujo de manuscritos, tiempos de decisión y cobertura de revisores"
        actions={<TimeRangeFilter value={range} onChange={setRange} />}
      />

      {/* Warning: long revision */}
      <div className="mb-6">
        <AlertBanner
          type="warning"
          title="MS-2025-020 lleva 45 días en revisión del autor (umbral: 30 días)"
          message="Contactar al autor para verificar el estado de las correcciones."
        />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Tasa de aceptación"
          value={`${MOCK_EDITORIAL.acceptanceRate}%`}
          delta="Sobre envíos totales"
          trend="neutral"
          accent="blue"
        />
        <StatCard
          label="Rechazo en escritorio"
          value={`${MOCK_EDITORIAL.deskRejectionRate}%`}
          delta="Antes de revisión externa"
          trend="neutral"
          accent="slate"
        />
        <StatCard
          label="Tiempo a decisión"
          value={`${MOCK_EDITORIAL.daysToFinalDecisionMedian} días`}
          delta="Mediana. Objetivo: <55 días"
          trend="down"
          accent="amber"
        />
        <StatCard
          label="Cobertura revisores"
          value={`${MOCK_EDITORIAL.reviewerCoverageRate}%`}
          delta="18% sin asignar"
          trend="neutral"
          accent="green"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Días: decisión escritorio"
          value={`${MOCK_EDITORIAL.daysToDeskDecisionMedian} días`}
          trend="neutral"
          accent="slate"
        />
        <StatCard
          label="Días: publicación"
          value={`${MOCK_EDITORIAL.daysToPublicationMedian} días`}
          delta="Desde aceptación final"
          trend="neutral"
          accent="slate"
        />
        <StatCard
          label="En proceso activo"
          value={totalActive}
          delta="Manuscritos en curso"
          trend="neutral"
          accent="blue"
        />
        <StatCard
          label="En producción"
          value={MOCK_EDITORIAL.activeSubmissions.production}
          delta="Listo para publicar pronto"
          trend="up"
          accent="green"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ChartCard
          title="Envíos mensuales"
          subtitle="Recibidos, aceptados y rechazados"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={filteredData} margin={{ left: 0, right: 10 }}>
              <defs>
                <linearGradient id="gradReceived" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradAccepted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10 }}
                interval={Math.floor(filteredData.length / 8)}
              />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
                formatter={(v: number, name: string) => [v, name === 'received' ? 'Recibidos' : name === 'accepted' ? 'Aceptados' : 'Rechazados']}
              />
              <Legend
                formatter={(v) => v === 'received' ? 'Recibidos' : v === 'accepted' ? 'Aceptados' : 'Rechazados'}
                iconSize={8}
                wrapperStyle={{ fontSize: 11 }}
              />
              <Area type="monotone" dataKey="received" stroke="#2563eb" strokeWidth={2} fill="url(#gradReceived)" dot={false} />
              <Area type="monotone" dataKey="accepted" stroke="#059669" strokeWidth={2} fill="url(#gradAccepted)" dot={false} />
              <Area type="monotone" dataKey="rejected" stroke="#dc2626" strokeWidth={1.5} fill="none" dot={false} strokeDasharray="4 2" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Tiempos editoriales"
          subtitle="Comparativa: días mediana por etapa"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[
                { etapa: 'Escritorio', dias: MOCK_EDITORIAL.daysToDeskDecisionMedian, objetivo: 7 },
                { etapa: 'Revisión final', dias: MOCK_EDITORIAL.daysToFinalDecisionMedian, objetivo: 55 },
                { etapa: 'Publicación', dias: MOCK_EDITORIAL.daysToPublicationMedian, objetivo: 90 },
              ]}
              margin={{ left: 0, right: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="etapa" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} label={{ value: 'días', angle: -90, position: 'insideLeft', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
                formatter={(v: number, name: string) => [v, name === 'dias' ? 'Actual' : 'Objetivo']}
              />
              <Legend
                formatter={(v) => v === 'dias' ? 'Actual' : 'Objetivo'}
                iconSize={8}
                wrapperStyle={{ fontSize: 11 }}
              />
              <Bar dataKey="dias" fill="#2563eb" radius={[4, 4, 0, 0]} name="dias" />
              <Bar dataKey="objetivo" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="objetivo" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Active submissions table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Envíos activos</h3>
            <p className="text-xs text-slate-400 mt-0.5">{totalActive} manuscritos en proceso</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las etapas</option>
              <option value="submitted">Enviado</option>
              <option value="under-review">En revisión</option>
              <option value="revision">Revisión del autor</option>
              <option value="accepted">Aceptado</option>
              <option value="production">En producción</option>
            </select>
          </div>
        </div>

        <DataTable
          data={filteredSubmissions}
          rowKey={(r) => r.id}
          columns={[
            {
              key: 'id',
              header: 'ID',
              width: '110px',
              render: (r) => (
                <span className="text-xs font-mono text-slate-500">{r.id}</span>
              ),
            },
            {
              key: 'title',
              header: 'Título',
              render: (r) => (
                <span className="text-sm text-slate-700 line-clamp-1">{r.title}</span>
              ),
            },
            {
              key: 'author',
              header: 'Autor(es)',
              width: '130px',
              render: (r) => <span className="text-sm text-slate-600">{r.author}</span>,
            },
            {
              key: 'stage',
              header: 'Etapa',
              width: '160px',
              render: (r) => (
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STAGE_COLOR[r.stage] ?? 'bg-slate-100 text-slate-600'}`}>
                  {STAGE_LABELS[r.stage]}
                </span>
              ),
            },
            {
              key: 'daysInStage',
              header: 'Días en etapa',
              align: 'right',
              width: '110px',
              render: (r) => (
                <span className={`text-sm font-semibold ${r.daysInStage > 30 ? 'text-red-600' : r.daysInStage > 20 ? 'text-amber-600' : 'text-slate-700'}`}>
                  {r.daysInStage}
                </span>
              ),
            },
            {
              key: 'editor',
              header: 'Editor asignado',
              width: '130px',
              render: (r) => (
                <span className="text-sm text-slate-500">{r.editor || '—'}</span>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
