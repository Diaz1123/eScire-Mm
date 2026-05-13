"use client";

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Card } from '@/components/ui/Card';

const WorkloadChart = dynamic(() => import('@/components/dashboard/WorkloadChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });
const EfficiencyChart = dynamic(() => import('@/components/dashboard/EfficiencyChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });

import { Pill } from '@/components/ui/Pill';
import { Badge } from '@/components/ui/Badge';
import { Task } from '@/hooks/use-tasks';
import { todayStr, weekDates, EFFORT, STATUS } from '@/lib/constants';
import { downloadCSV } from '@/lib/utils';

interface LeaderDashboardProps {
  tasks: Task[];
}

const GCard = ({ icon, label, val, sub, color = "#0f172a" }: any) => (
  <Card className="p-4 px-5 flex-1 min-w-0">
    <div className="text-[22px] mb-1">{icon}</div>
    <div className="text-2xl font-extrabold" style={{ color }}>{val}</div>
    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{label}</div>
    {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
  </Card>
);

export function LeaderDashboard({ tasks }: LeaderDashboardProps) {
  const [filter, setFilter] = useState("week");
  const [selectedCoordReport, setSelectedCoordReport] = useState("");
  
  const currentWeekDates = weekDates();
  const filtered = tasks.filter(t => 
    filter === "today" ? t.date === todayStr() : 
    filter === "week" ? currentWeekDates.includes(t.date) : 
    true
  );

  const coordinatorMap = new Map<string, string>();
  tasks.forEach(t => {
    if (t.userId && t.coordinatorName) {
      coordinatorMap.set(t.userId, t.coordinatorName);
    }
  });

  const coordData = Array.from(coordinatorMap.entries()).map(([userId, fullName]) => {
    const ct = filtered.filter(t => t.userId === userId);
    const done = ct.filter(t => t.status === "completed");
    const withAct = done.filter(t => t.actualHours);
    const est = ct.reduce((a, t) => a + t.estimatedHours, 0);
    const act = withAct.reduce((a, t) => a + (t.actualHours || 0), 0);
    
    return { 
      id: userId,
      name: fullName.split(" ")[0], 
      fullName, 
      total: ct.length, 
      done: done.length, 
      wip: ct.filter(t => t.status === "in_progress").length, 
      pts: ct.reduce((a, t) => a + (EFFORT[t.effort]?.points || 0), 0), 
      est, 
      act, 
      eff: act > 0 ? Math.round(est / act * 100) : null 
    };
  });

  const gEst = filtered.reduce((a, t) => a + t.estimatedHours, 0);
  const gAct = filtered.filter(t => t.actualHours).reduce((a, t) => a + (t.actualHours || 0), 0);
  const gEff = gAct > 0 ? Math.round(gEst / gAct * 100) : null;
  
  const workloadData = coordData.map(c => ({ 
    name: c.name, 
    "En curso": c.wip, 
    Completadas: c.done, 
    Pendientes: c.total - c.wip - c.done 
  }));
  
  const effData = coordData.filter(c => c.act > 0).map(c => ({ 
    name: c.name, 
    Previsto: c.est, 
    Real: c.act 
  }));

  const generateWeeklyCoordinatorReport = () => {
    const weekData = tasks.filter(t => currentWeekDates.includes(t.date));
    const byCoord = new Map();
    weekData.forEach(t => {
      const cName = t.coordinatorName || 'Sin Asignar';
      if (!byCoord.has(cName)) byCoord.set(cName, { name: cName, wip: 0, done: 0, total: 0, est: 0, act: 0 });
      const c = byCoord.get(cName);
      c.total++;
      if (t.status === 'completed') c.done++;
      if (t.status === 'in_progress') c.wip++;
      c.est += t.estimatedHours;
      if (t.actualHours) c.act += t.actualHours;
    });
    
    const rows = Array.from(byCoord.values()).map(c => ({
      Coordinador: c.name,
      'Actividades Totales': c.total,
      'En Curso': c.wip,
      'Completadas': c.done,
      'Horas Estimadas': c.est,
      'Horas Reales': c.act,
      'Eficiencia %': c.act > 0 ? Math.round((c.est / c.act) * 100) : 'N/A'
    }));
    downloadCSV(rows, 'reporte_semanal_coordinadores.csv');
  };

  const generateIndividualReport = () => {
    if (!selectedCoordReport) return;
    const userName = coordinatorMap.get(selectedCoordReport) || "Coordinador";
    const userTasks = tasks.filter(t => t.userId === selectedCoordReport);
    const rows = userTasks.map(t => ({
      Fecha: t.date,
      Proyecto: t.project,
      Actividad: t.activity,
      Esfuerzo: t.effort,
      Estado: t.status === 'completed' ? 'Completada' : t.status === 'in_progress' ? 'En Curso' : 'Pendiente',
      'Horas Estimadas': t.estimatedHours,
      'Horas Reales': t.actualHours || 'N/A'
    }));
    downloadCSV(rows, `reporte_individual_${userName.replace(/\s+/g, '_').toLowerCase()}.csv`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="m-0 text-[22px] font-extrabold text-slate-900">Vista Global del Equipo 📊</h1>
          <p className="m-0 mt-1 text-slate-500 text-sm">Esfuerzo, eficiencia y carga de trabajo</p>
        </div>
        <div className="flex bg-slate-100 rounded-lg p-1">
          {[["today", "Hoy"], ["week", "Semana"], ["all", "Todo"]].map(([v, l]) => (
            <button 
              key={v} 
              onClick={() => setFilter(v)} 
              className={`px-3.5 py-1.5 rounded-md text-[13px] font-bold transition-all ${filter === v ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 mb-6 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <button 
          onClick={generateWeeklyCoordinatorReport}
          className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-4 rounded-lg text-sm whitespace-nowrap transition-colors"
        >
          📄 Reporte Semanal Gral.
        </button>
        
        <div className="flex w-full sm:w-auto items-center gap-2 border-l-0 sm:border-l sm:pl-4 border-slate-200">
          <select 
            value={selectedCoordReport} 
            onChange={e => setSelectedCoordReport(e.target.value)}
            className="border border-slate-200 text-slate-700 text-sm rounded-lg block p-2 outline-none flex-1 focus:border-blue-500 min-w-[200px]"
          >
            <option value="">Seleccione coordinador...</option>
            {Array.from(coordinatorMap.entries()).map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
          <button 
            onClick={generateIndividualReport}
            disabled={!selectedCoordReport}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg text-sm whitespace-nowrap transition-colors"
          >
             📥 Descargar Individual
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-6">
        <GCard icon="📋" label="Total actividades" val={filtered.length} sub={`${filtered.filter(t => t.status === "completed").length} completadas`} />
        <GCard icon="⏱" label="Horas previstas" val={`${gEst}h`} color="#3b82f6" />
        <GCard icon="✅" label="Horas reales" val={gAct > 0 ? `${gAct}h` : "—"} color="#8b5cf6" sub={gAct > 0 ? "registradas" : "sin datos aún"} />
        <GCard icon="🎯" label="Eficiencia global" val={gEff ? `${gEff}%` : "—"} color={gEff ? (gEff >= 100 ? "#10b981" : "#ef4444") : "#94a3b8"} sub={gEff ? (gEff >= 100 ? "Dentro del presupuesto" : "Por encima del previsto") : ""} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card className="p-5">
          <div className="font-bold text-sm text-slate-900 mb-4">Carga de trabajo por coordinador</div>
          <div className="h-[200px] w-full">
            <WorkloadChart data={workloadData} />
          </div>
        </Card>
        
        <Card className="p-5">
          <div className="font-bold text-sm text-slate-900 mb-4">Tiempo × Tiempo — Previsto vs Real (h)</div>
          {effData.length === 0 ? (
            <div className="flex items-center justify-center h-[200px] text-slate-400 text-[13px] flex-col gap-2">
              <div className="text-3xl">⏱</div>
              <div>Sin tiempos reales registrados aún</div>
            </div>
          ) : (
            <div className="h-[200px] w-full">
              <EfficiencyChart data={effData} />
            </div>
          )}
        </Card>
      </div>

      <div className="font-bold text-[15px] text-slate-900 mb-3">Resumen por coordinador</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        {coordData.map(c => (
          <Card key={c.fullName} className="p-4">
            <div className="flex items-center justify-between mb-2.5">
              <div>
                <div className="font-bold text-[15px] text-slate-900">{c.fullName}</div>
                <div className="text-xs text-slate-500">{c.total} actividades · {c.pts} pts esfuerzo</div>
              </div>
              {c.eff !== null && (
                <div className={`px-3 py-1 rounded-full font-extrabold text-[15px] ${c.eff >= 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                  {c.eff}%
                </div>
              )}
            </div>
            <div className="mb-2.5">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Completadas</span><span>{c.done}/{c.total}</span>
              </div>
              <div className="bg-slate-100 rounded flex overflow-hidden h-1.5">
                <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: c.total ? `${c.done / c.total * 100}%` : "0%" }} />
              </div>
            </div>
            <div className="flex gap-3 text-xs text-slate-500 flex-wrap">
              <span>⏱ Previsto: <strong className="text-slate-700">{c.est}h</strong></span>
              {c.act > 0 && <span>✅ Real: <strong className="text-slate-700">{c.act}h</strong></span>}
              <span>🔵 En curso: <strong className="text-slate-700">{c.wip}</strong></span>
            </div>
          </Card>
        ))}
      </div>

      <div className="font-bold text-[15px] text-slate-900 mb-3">Todas las actividades</div>
      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-slate-400">Sin actividades para este período</Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px] text-left">
              <thead>
                <tr className="bg-slate-50 border-b-2 border-slate-200">
                  {["Coordinador", "Proyecto", "Actividad", "Esfuerzo", "Previsto", "Real", "Eficiencia", "Estado", "Fecha"].map(h => (
                    <th key={h} className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.sort((a, b) => b.date.localeCompare(a.date)).map((t, i) => {
                  const ef = t.actualHours ? Math.round(t.estimatedHours / t.actualHours * 100) : null;
                  return (
                    <tr key={t.id} className={`border-b border-slate-100 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900 whitespace-nowrap">{t.coordinatorName?.split(" ")[0]}</td>
                      <td className="px-3.5 py-2.5 font-semibold text-blue-500 whitespace-nowrap">{t.project}</td>
                      <td className="px-3.5 py-2.5 text-slate-700 max-w-[180px] truncate whitespace-nowrap" title={t.activity}>{t.activity}</td>
                      <td className="px-3.5 py-2.5"><Pill size={t.effort} small /></td>
                      <td className="px-3.5 py-2.5 text-slate-500 whitespace-nowrap">{t.estimatedHours}h</td>
                      <td className="px-3.5 py-2.5 text-slate-500 whitespace-nowrap">{t.actualHours ? `${t.actualHours}h` : "—"}</td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">{ef !== null ? <span className={`font-bold ${ef >= 100 ? 'text-emerald-500' : 'text-red-500'}`}>{ef}%</span> : "—"}</td>
                      <td className="px-3.5 py-2.5"><Badge status={t.status as keyof typeof STATUS} /></td>
                      <td className="px-3.5 py-2.5 text-slate-400 text-xs whitespace-nowrap">{t.date}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
