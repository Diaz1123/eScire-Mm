'use client';

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { ChartCard } from '../components/ChartCard';
import { AlertBanner } from '../components/AlertBanner';
import { DataTable } from '../components/DataTable';
import { MOCK_METADATA } from '../data/mock';
import type { MissingDoiArticle } from '../data/types';

const LANG_COLORS = ['#2563eb', '#64748b', '#10b981'];

const coverageMetrics = [
  { metric: 'DOI (general)', value: MOCK_METADATA.doiCoverage },
  { metric: 'DOI post-2018', value: MOCK_METADATA.doiCoveragePost2018 },
  { metric: 'DOI pre-2018', value: MOCK_METADATA.doiCoveragePre2018 },
  { metric: 'ORCID', value: MOCK_METADATA.orcidAdoption },
  { metric: 'ROR', value: MOCK_METADATA.rorCoverage },
  { metric: 'Abstract', value: MOCK_METADATA.abstractCompleteness },
  { metric: 'Keywords', value: MOCK_METADATA.keywordsCompleteness },
  { metric: 'Licencia CC', value: MOCK_METADATA.licenseCC },
  { metric: 'OpenAlex', value: MOCK_METADATA.openAlexIndexation },
];

function CoverageBar({ label, value, threshold = 80 }: { label: string; value: number; threshold?: number }) {
  const good = value >= threshold;
  const warn = value >= 60;
  const barColor = good ? 'bg-emerald-500' : warn ? 'bg-amber-500' : 'bg-red-500';
  const textColor = good ? 'text-emerald-700' : warn ? 'text-amber-700' : 'text-red-600';

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-slate-600 w-32 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${barColor} transition-all`} style={{ width: `${value}%` }} />
      </div>
      <span className={`text-xs font-bold w-10 text-right ${textColor}`}>{value}%</span>
    </div>
  );
}

export default function MetadataPage() {
  return (
    <div>
      <SectionHeader
        title="Metadatos e interoperabilidad"
        subtitle="Cobertura de identificadores y estándares de metadatos académicos"
      />

      {/* Critical warnings */}
      <div className="space-y-2 mb-6">
        <AlertBanner
          type="warning"
          title="ORCID adoption: 34% — por debajo del estándar recomendado (70%)"
          message="Los identificadores ORCID no se están exportando a CrossRef, lo que limita la atribución de citas en OpenAlex."
        />
        <AlertBanner
          type="warning"
          title="ROR de afiliaciones: 41% — alto porcentaje sin identificador institucional"
          message="Las métricas de colaboración institucional son imprecisas sin cobertura ROR completa."
        />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Cobertura DOI"
          value={`${MOCK_METADATA.doiCoverage}%`}
          delta="5 artículos sin DOI identificados"
          trend="neutral"
          accent="amber"
        />
        <StatCard
          label="Adopción ORCID"
          value={`${MOCK_METADATA.orcidAdoption}%`}
          delta="No se exporta a CrossRef"
          trend="down"
          accent="red"
        />
        <StatCard
          label="Cobertura ROR"
          value={`${MOCK_METADATA.rorCoverage}%`}
          delta="Afiliaciones institucionales"
          trend="down"
          accent="amber"
        />
        <StatCard
          label="Indexación OpenAlex"
          value={`${MOCK_METADATA.openAlexIndexation}%`}
          delta="21% de artículos ausentes"
          trend="down"
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Coverage overview */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-800 mb-1">Cobertura por campo de metadato</h3>
          <p className="text-xs text-slate-400 mb-4">Verde ≥80% · Amarillo ≥60% · Rojo &lt;60%</p>
          <div className="space-y-3">
            <CoverageBar label="DOI (general)" value={MOCK_METADATA.doiCoverage} />
            <CoverageBar label="DOI post-2018" value={MOCK_METADATA.doiCoveragePost2018} />
            <CoverageBar label="DOI pre-2018" value={MOCK_METADATA.doiCoveragePre2018} />
            <CoverageBar label="ORCID" value={MOCK_METADATA.orcidAdoption} />
            <CoverageBar label="ROR" value={MOCK_METADATA.rorCoverage} />
            <CoverageBar label="Abstract" value={MOCK_METADATA.abstractCompleteness} />
            <CoverageBar label="Keywords" value={MOCK_METADATA.keywordsCompleteness} />
            <CoverageBar label="Licencia CC" value={MOCK_METADATA.licenseCC} />
            <CoverageBar label="OpenAlex" value={MOCK_METADATA.openAlexIndexation} />
          </div>
        </div>

        {/* Language distribution */}
        <div className="space-y-6">
          <ChartCard
            title="Distribución por idioma"
            subtitle="Artículos publicados por idioma de publicación"
            height={200}
          >
            <div className="flex items-center h-full gap-4">
              <div className="w-40 shrink-0">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={MOCK_METADATA.languageDistribution.map((l) => ({
                        name: l.language,
                        value: l.percent,
                      }))}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={68}
                      dataKey="value"
                      paddingAngle={3}
                    >
                      {MOCK_METADATA.languageDistribution.map((_, i) => (
                        <Cell key={i} fill={LANG_COLORS[i % LANG_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: number) => [`${v}%`, 'Participación']}
                      contentStyle={{ fontSize: 11, border: '1px solid #e2e8f0', borderRadius: 8 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3">
                {MOCK_METADATA.languageDistribution.map((l, i) => (
                  <div key={l.language} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: LANG_COLORS[i % LANG_COLORS.length] }}
                    />
                    <span className="text-sm text-slate-700 flex-1">{l.language}</span>
                    <span className="text-sm font-bold" style={{ color: LANG_COLORS[i % LANG_COLORS.length] }}>
                      {l.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ChartCard>

          {/* Coverage bar chart */}
          <ChartCard
            title="Comparativa de cobertura"
            subtitle="Selección de métricas clave (%)"
            height={180}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={coverageMetrics.filter((m) =>
                  ['DOI (general)', 'ORCID', 'ROR', 'Abstract', 'Licencia CC', 'OpenAlex'].includes(m.metric)
                )}
                margin={{ left: 0, right: 10, top: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="metric" tick={{ fontSize: 9 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
                  formatter={(v: number) => [`${v}%`, 'Cobertura']}
                />
                <Bar
                  dataKey="value"
                  radius={[3, 3, 0, 0]}
                >
                  {coverageMetrics.map((m, i) => (
                    <Cell
                      key={i}
                      fill={m.value >= 80 ? '#059669' : m.value >= 60 ? '#d97706' : '#dc2626'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>

      {/* Missing DOI table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-800">Artículos sin DOI identificados</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Principalmente de 2016–2017. CrossRef ofrece registro retroactivo para miembros.
          </p>
        </div>
        <DataTable<MissingDoiArticle>
          data={MOCK_METADATA.missingDoi}
          rowKey={(r) => r.title}
          columns={[
            {
              key: 'title',
              header: 'Título del artículo',
              render: (r) => (
                <span className="text-sm text-slate-800">{r.title}</span>
              ),
            },
            {
              key: 'year',
              header: 'Año',
              width: '70px',
              align: 'center',
              render: (r) => <span className="text-sm text-slate-600">{r.year}</span>,
            },
            {
              key: 'volume',
              header: 'Vol.',
              width: '60px',
              align: 'center',
              render: (r) => <span className="text-sm text-slate-600">{r.volume}</span>,
            },
            {
              key: 'issue',
              header: 'Núm.',
              width: '60px',
              align: 'center',
              render: (r) => <span className="text-sm text-slate-600">{r.issue}</span>,
            },
            {
              key: 'action',
              header: 'Acción',
              width: '120px',
              align: 'center',
              sortable: false,
              render: () => (
                <span className="text-xs text-blue-600 font-medium cursor-pointer hover:underline">
                  Registrar DOI
                </span>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
