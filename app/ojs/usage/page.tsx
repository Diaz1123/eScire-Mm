'use client';

import { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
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
  Legend,
} from 'recharts';
import { SectionHeader } from '../components/SectionHeader';
import { StatCard } from '../components/StatCard';
import { ChartCard } from '../components/ChartCard';
import { DataTable } from '../components/DataTable';
import { TimeRangeFilter, type TimeRange } from '../components/TimeRangeFilter';
import { MOCK_USAGE } from '../data/mock';
import type { TopArticle } from '../data/types';

const GEO_COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2', '#be185d', '#65a30d', '#9333ea', '#0f766e'];

function filterByRange(range: TimeRange) {
  const all = MOCK_USAGE.monthlyData;
  if (range === 'ALL') return all;
  const months = range === '1Y' ? 12 : range === '2Y' ? 24 : 60;
  return all.slice(-Math.min(months, all.length));
}

export default function UsagePage() {
  const [range, setRange] = useState<TimeRange>('2Y');

  const filteredData = useMemo(() => filterByRange(range), [range]);

  const topGeoPie = MOCK_USAGE.geographic.map((g, i) => ({
    name: `${g.flag} ${g.country}`,
    value: g.percent,
    fill: GEO_COLORS[i % GEO_COLORS.length],
  }));

  return (
    <div>
      <SectionHeader
        title="Uso e impacto"
        subtitle="Descargas e investigaciones · Fuente: COUNTER R5"
        actions={<TimeRangeFilter value={range} onChange={setRange} />}
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Descargas (12 meses)"
          value={MOCK_USAGE.totalRequestsLast12m.toLocaleString('es-MX')}
          delta="+34% vs período anterior"
          trend="up"
          accent="blue"
        />
        <StatCard
          label="Investigaciones únicas"
          value={MOCK_USAGE.totalInvestigationsLast12m.toLocaleString('es-MX')}
          delta="Usuarios distintos por artículo"
          trend="up"
          accent="green"
        />
        <StatCard
          label="Promedio mensual"
          value={MOCK_USAGE.avgMonthlyRequests.toLocaleString('es-MX')}
          delta="Descargas/mes"
          trend="neutral"
          accent="slate"
        />
        <StatCard
          label="Mes pico"
          value={MOCK_USAGE.peakMonth}
          delta={`${MOCK_USAGE.peakRequests.toLocaleString('es-MX')} descargas`}
          trend="up"
          accent="green"
        />
      </div>

      {/* Usage trend */}
      <ChartCard
        title="Tendencia de uso"
        subtitle="Total item requests y unique item investigations (COUNTER R5)"
        height={240}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredData} margin={{ left: 0, right: 10, top: 5 }}>
            <defs>
              <linearGradient id="gradReq" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradInv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10 }}
              interval={Math.floor(filteredData.length / 10)}
            />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip
              contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
              formatter={(v: number, name: string) => [
                v.toLocaleString('es-MX'),
                name === 'totalItemRequests' ? 'Descargas' : 'Investigaciones',
              ]}
            />
            <Legend
              formatter={(v) => v === 'totalItemRequests' ? 'Descargas (Item Requests)' : 'Investigaciones únicas'}
              iconSize={8}
              wrapperStyle={{ fontSize: 11 }}
            />
            <Area
              type="monotone"
              dataKey="uniqueItemInvestigations"
              stroke="#059669"
              strokeWidth={2}
              fill="url(#gradInv)"
              dot={false}
            />
            <Area
              type="monotone"
              dataKey="totalItemRequests"
              stroke="#2563eb"
              strokeWidth={2}
              fill="url(#gradReq)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Geo + Ratio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 mb-6">
        <ChartCard
          title="Distribución geográfica"
          subtitle="% de descargas por país (últimos 12 meses)"
          height={260}
        >
          <div className="flex items-center h-full gap-4">
            <div className="w-40 shrink-0">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={topGeoPie}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {topGeoPie.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => [`${v}%`, 'Participación']}
                    contentStyle={{ fontSize: 11, border: '1px solid #e2e8f0', borderRadius: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 overflow-y-auto max-h-56 space-y-1.5">
              {MOCK_USAGE.geographic.map((geo, i) => (
                <div key={geo.country} className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: GEO_COLORS[i % GEO_COLORS.length] }}
                  />
                  <span className="text-xs flex-1 text-slate-600">
                    {geo.flag} {geo.country}
                  </span>
                  <span className="text-xs font-semibold text-slate-700 w-8 text-right">{geo.percent}%</span>
                  <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${geo.percent}%`,
                        backgroundColor: GEO_COLORS[i % GEO_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        {/* Top articles bar */}
        <ChartCard
          title="Top 5 artículos más descargados"
          subtitle="Total item requests en 12 meses"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={MOCK_USAGE.topArticles.slice(0, 5).map((a) => ({
                name: `#${a.rank} ${a.authors.split(';')[0].split(',')[0]}`,
                descargas: a.totalRequests,
              }))}
              layout="vertical"
              margin={{ left: 10, right: 30 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={90} />
              <Tooltip
                contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }}
                formatter={(v: number) => [v.toLocaleString('es-MX'), 'Descargas']}
              />
              <Bar dataKey="descargas" fill="#2563eb" radius={[0, 4, 4, 0]} label={{ position: 'right', fontSize: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Top articles table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-800">Top 10 artículos por descargas</h3>
          <p className="text-xs text-slate-400 mt-0.5">Últimos 12 meses · COUNTER R5 Item Requests</p>
        </div>
        <DataTable<TopArticle>
          data={MOCK_USAGE.topArticles}
          rowKey={(r) => r.doi}
          columns={[
            {
              key: 'rank',
              header: '#',
              width: '45px',
              align: 'center',
              render: (r) => (
                <span className="text-xs font-bold text-slate-500 bg-slate-100 rounded-full w-5 h-5 flex items-center justify-center mx-auto">
                  {r.rank}
                </span>
              ),
            },
            {
              key: 'title',
              header: 'Título',
              render: (r) => (
                <div>
                  <p className="text-sm text-slate-800 font-medium leading-snug">{r.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{r.authors} · {r.year}</p>
                </div>
              ),
            },
            {
              key: 'totalRequests',
              header: 'Descargas',
              align: 'right',
              width: '100px',
              render: (r) => (
                <span className="text-sm font-bold text-blue-700">
                  {r.totalRequests.toLocaleString('es-MX')}
                </span>
              ),
            },
            {
              key: 'uniqueInvestigations',
              header: 'Investigaciones',
              align: 'right',
              width: '120px',
              render: (r) => (
                <span className="text-sm text-slate-600">
                  {r.uniqueInvestigations.toLocaleString('es-MX')}
                </span>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
