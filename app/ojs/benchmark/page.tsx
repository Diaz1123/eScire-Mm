'use client';

import { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
  ReferenceLine,
} from 'recharts';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { ChartCard } from '../components/ChartCard';
import { DataTable } from '../components/DataTable';
import { ComparativeBar } from '../components/ComparativeBar';
import { AlertBanner } from '../components/AlertBanner';
import { MOCK_BENCHMARK, MOCK_JOURNAL } from '../data/mock';
import type { BenchmarkJournal } from '../data/types';

export default function BenchmarkPage() {
  const [metric, setMetric] = useState<'hIndex' | 'citedness2yr' | 'worksCount'>('hIndex');

  const cohortForTable = MOCK_BENCHMARK.cohort;

  const percentileData = MOCK_BENCHMARK.percentiles.map((p) => ({
    ...p,
    fill: p.percentile >= 60 ? '#059669' : p.percentile >= 40 ? '#d97706' : '#dc2626',
  }));

  const metricLabels = {
    hIndex: 'H-index',
    citedness2yr: 'Citedness 2Y',
    worksCount: 'Artículos totales',
  };

  const barData = useMemo(() =>
    MOCK_BENCHMARK.cohort
      .map((j) => ({
        name: j.shortName,
        value: j[metric],
        isBase: j.isBase ?? false,
      }))
      .sort((a, b) => (b.value as number) - (a.value as number)),
    [metric]
  );

  return (
    <div>
      <SectionHeader
        title="Benchmark OpenAlex"
        subtitle="Comparativa con cohorte de 10 revistas iberoamericanas de humanidades y ciencias sociales OA"
        badge={{ label: 'Datos: OpenAlex · Abril 2025', color: 'slate' }}
      />

      {/* Alert */}
      <div className="mb-6">
        <AlertBanner
          type="warning"
          title="EDU está en percentil 55 de citabilidad en su cohorte"
          message="El h-index (P45) es cercano a la mediana. La citedness 2Y (0.60) está por debajo de la mediana de cohorte (0.71)."
        />
      </div>

      {/* Percentiles KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {MOCK_BENCHMARK.percentiles.map((p) => (
          <StatCard
            key={p.metric}
            label={p.label}
            value={p.metric === 'citedness2yr' ? p.value.toFixed(2) : p.value}
            delta={`P${p.percentile} · Mediana: ${p.metric === 'citedness2yr' ? p.cohortMedian.toFixed(2) : p.cohortMedian}`}
            trend={p.percentile >= 55 ? 'up' : p.percentile >= 40 ? 'neutral' : 'down'}
            accent={p.percentile >= 55 ? 'green' : p.percentile >= 40 ? 'amber' : 'red'}
          />
        ))}
      </div>

      {/* Comparative bars */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 mb-6">
        <h3 className="text-sm font-semibold text-slate-800 mb-1">Comparativa vs cohorte</h3>
        <p className="text-xs text-slate-400 mb-5">EDU vs mediana del grupo de referencia</p>
        <div className="space-y-5">
          <ComparativeBar
            label="H-index"
            value={MOCK_JOURNAL.hIndex}
            cohortValue={MOCK_BENCHMARK.percentiles.find((p) => p.metric === 'hIndex')?.cohortMedian ?? 6}
            format="number"
          />
          <ComparativeBar
            label="Citedness 2Y"
            value={MOCK_JOURNAL.citedness2yr}
            cohortValue={MOCK_BENCHMARK.percentiles.find((p) => p.metric === 'citedness2yr')?.cohortMedian ?? 0.48}
            format="decimal"
          />
          <ComparativeBar
            label="Artículos totales"
            value={MOCK_JOURNAL.worksCount}
            cohortValue={MOCK_BENCHMARK.percentiles.find((p) => p.metric === 'worksCount')?.cohortMedian ?? 281}
            format="number"
          />
        </div>
      </div>

      {/* Trend charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ChartCard
          title="Producción anual"
          subtitle="Artículos publicados: EDU vs cohorte"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_BENCHMARK.productionTrend} margin={{ left: 0, right: 10, top: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="year" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
                formatter={(v: number, name: string) => [
                  v,
                  name === 'base' ? 'EDU' : name === 'cohortMedian' ? 'Mediana cohorte' : name,
                ]}
              />
              <Legend
                formatter={(v) => v === 'base' ? 'EDU' : v === 'cohortMedian' ? 'Mediana cohorte' : v}
                iconSize={8}
                wrapperStyle={{ fontSize: 11 }}
              />
              <Line type="monotone" dataKey="base" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="cohortMedian" stroke="#94a3b8" strokeWidth={2} dot={false} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Citas recibidas (acumuladas)"
          subtitle="EDU vs mediana cohorte · Fuente: OpenAlex"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_BENCHMARK.citationTrend} margin={{ left: 0, right: 10, top: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="year" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
                formatter={(v: number, name: string) => [
                  v,
                  name === 'base' ? 'EDU' : 'Mediana cohorte',
                ]}
              />
              <Legend
                formatter={(v) => v === 'base' ? 'EDU' : 'Mediana cohorte'}
                iconSize={8}
                wrapperStyle={{ fontSize: 11 }}
              />
              <Line type="monotone" dataKey="base" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="cohortMedian" stroke="#94a3b8" strokeWidth={2} dot={false} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Ranking by metric */}
      <div className="mb-6">
        <ChartCard
          title={`Ranking de cohorte por ${metricLabels[metric]}`}
          subtitle="EDU destacado en azul"
          height={300}
          action={
            <select
              value={metric}
              onChange={(e) => setMetric(e.target.value as typeof metric)}
              className="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="hIndex">H-index</option>
              <option value="citedness2yr">Citedness 2Y</option>
              <option value="worksCount">Artículos totales</option>
            </select>
          }
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} layout="vertical" margin={{ left: 10, right: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={80} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
                formatter={(v: number) => [
                  metric === 'citedness2yr' ? v.toFixed(2) : v,
                  metricLabels[metric],
                ]}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 10 }}>
                {barData.map((d, i) => (
                  <Cell key={i} fill={d.isBase ? '#2563eb' : '#94a3b8'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Cohort table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-800">Cohorte completa</h3>
          <p className="text-xs text-slate-400 mt-0.5">10 revistas comparables · Revistas iberoamericanas OA de humanidades y CCSS</p>
        </div>
        <DataTable<BenchmarkJournal>
          data={cohortForTable}
          rowKey={(r) => r.id}
          columns={[
            {
              key: 'name',
              header: 'Revista',
              render: (r) => (
                <div>
                  <p className={`text-sm font-medium ${r.isBase ? 'text-blue-700' : 'text-slate-800'}`}>
                    {r.isBase ? '⭐ ' : ''}{r.name}
                  </p>
                  <p className="text-xs text-slate-400">{r.country} · ISSN {r.issn}</p>
                </div>
              ),
            },
            {
              key: 'hIndex',
              header: 'H-index',
              align: 'center',
              width: '80px',
              render: (r) => (
                <span className={`text-sm font-bold ${r.isBase ? 'text-blue-700' : 'text-slate-700'}`}>
                  {r.hIndex}
                </span>
              ),
            },
            {
              key: 'citedness2yr',
              header: 'Citedness 2Y',
              align: 'center',
              width: '110px',
              render: (r) => (
                <span className={`text-sm font-bold ${r.isBase ? 'text-blue-700' : 'text-slate-700'}`}>
                  {r.citedness2yr.toFixed(2)}
                </span>
              ),
            },
            {
              key: 'worksCount',
              header: 'Artículos',
              align: 'center',
              width: '90px',
              render: (r) => (
                <span className="text-sm text-slate-700">{r.worksCount.toLocaleString('es-MX')}</span>
              ),
            },
            {
              key: 'inDoaj',
              header: 'DOAJ',
              align: 'center',
              width: '70px',
              render: (r) => (
                <span className={`text-xs font-medium ${r.inDoaj ? 'text-emerald-700' : 'text-slate-400'}`}>
                  {r.inDoaj ? '✓' : '—'}
                </span>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
