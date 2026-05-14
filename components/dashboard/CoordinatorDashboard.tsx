"use client";

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/hooks/use-auth';

const WorkloadChart = dynamic(() => import('@/components/dashboard/WorkloadChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });
const EfficiencyChart = dynamic(() => import('@/components/dashboard/EfficiencyChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });

import { Pill } from '@/components/ui/Pill';
import { Badge } from '@/components/ui/Badge';
import { Task } from '@/hooks/use-tasks';
import { todayStr, weekDates, EFFORT, STATUS } from '@/lib/constants';
import { downloadCSV } from '@/lib/utils';

interface CoordinatorDashboardProps {
  tasks: Task[];
}

const GCard = ({ icon, label, val, sub, color = "#0f172a" }: any) => (
  <Card className="p-4 px-5 flex-1 min-w-0 border-l-4" style={{ borderLeftColor: color }}>
    <div className="text-[22px] mb-1">{icon}</div>
    <div className="text-2xl font-extrabold" style={{ color }}>{val}</div>
    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{label}</div>
    {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
  </Card>
);

export function CoordinatorDashboard({ tasks }: CoordinatorDashboardProps) {
  const { user } = useAuth();
  const [filter, setFilter] = useState("week");
  
  if (!user) return null;

  const currentWeekDates = weekDates();
  
  // Filtrar solo por el equipo del coordinador
  // Para prototipos donde las tareas viejas no tienen team, hacemos fallback
  const teamTasks = tasks.filter(t => (t.team || 'General') === (user.team || 'General'));
  
  const filtered = teamTasks.filter(t => 
    filter === "today" ? t.date === todayStr() : 
    filter === "week" ? currentWeekDates.includes(t.date) : 
    true
  );

  const userMap = new Map<string, string>();
  teamTasks.forEach(t => {
    if (t.userId && t.userName) {
      userMap.set(t.userId, t.userName);
    }
  });

  const memberData = Array.from(userMap.entries()).map(([userId, fullName]) => {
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
  
  const workloadData = memberData.map(c => ({ 
    name: c.name, 
    "En curso": c.wip, 
    Completadas: c.done, 
    Pendientes: c.total - c.wip - c.done 
  }));
  
  const effData = memberData.filter(c => c.act > 0).map(c => ({ 
    name: c.name, 
    Previsto: c.est, 
    Real: c.act 
  }));

  const generateReport = () => {
    const rows = memberData.map(c => ({
      Miembro: c.fullName,
      'Actividades Totales': c.total,
      'En Curso': c.wip,
      'Completadas': c.done,
      'Horas Estimadas': c.est,
      'Horas Reales': c.act,
      'Eficiencia %': c.act > 0 ? Math.round((c.est / c.act) * 100) : 'N/A'
    }));
    downloadCSV(rows, `reporte_equipo_${user.team || 'General'}.csv`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="m-0 text-[22px] font-extrabold text-slate-900">Dashboard de Equipo: {user.team || 'General'} 👥</h1>
          <p className="m-0 mt-1 text-slate-500 text-sm">Métricas e insights de tu equipo de TI</p>
        </div>
        <div className="flex gap-2">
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
          <button 
            onClick={generateReport}
            className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-4 rounded-lg text-[13px] transition-colors"
          >
            📥 Reporte CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-6">
        <GCard icon="📋" label="Total actividades" val={filtered.length} sub={`${filtered.filter(t => t.status === "completed").length} completadas`} />
        <GCard icon="⏱" label="Horas previstas" val={`${gEst}h`} color="#3b82f6" />
        <GCard icon="✅" label="Horas reales" val={gAct > 0 ? `${gAct}h` : "—"} color="#8b5cf6" sub={gAct > 0 ? "registradas" : "sin datos aún"} />
        <GCard icon="🎯" label="Eficiencia del equipo" val={gEff ? `${gEff}%` : "—"} color={gEff ? (gEff >= 100 ? "#10b981" : "#ef4444") : "#94a3b8"} sub={gEff ? (gEff >= 100 ? "Dentro del presupuesto" : "Por encima del previsto") : ""} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card className="p-5">
          <div className="font-bold text-sm text-slate-900 mb-4">Carga de trabajo por miembro</div>
          <div className="h-[200px] w-full">
            {workloadData.length > 0 ? <WorkloadChart data={workloadData} /> : <div className="text-slate-400 text-sm flex items-center justify-center h-full">Sin datos</div>}
          </div>
        </Card>
        
        <Card className="p-5">
          <div className="font-bold text-sm text-slate-900 mb-4">Eficiencia por miembro (h)</div>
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

      <div className="font-bold text-[15px] text-slate-900 mb-3">Rendimiento Individual</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        {memberData.map(c => (
          <Card key={c.fullName} className="p-4 border-l-4 border-blue-500">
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
        {memberData.length === 0 && <div className="text-slate-400 text-sm">No hay datos de miembros en tu equipo.</div>}
      </div>
    </div>
  );
}
