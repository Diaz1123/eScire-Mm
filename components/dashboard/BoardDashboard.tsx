"use client";

import React, { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { Badge } from '@/components/ui/Badge';
import { Task } from '@/hooks/use-tasks';
import { todayStr, weekDates, EFFORT, STATUS } from '@/lib/constants';
import { downloadCSV } from '@/lib/utils';
import { UsersManagement } from './UsersManagement';

const WorkloadChart = dynamic(() => import('@/components/dashboard/WorkloadChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });
const EfficiencyChart = dynamic(() => import('@/components/dashboard/EfficiencyChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });

interface BoardDashboardProps {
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

export function BoardDashboard({ tasks }: BoardDashboardProps) {
  const [timeFilter, setTimeFilter] = useState("week");
  const [areaFilter, setAreaFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("all");
  
  const currentWeekDates = weekDates();

  // Extract unique values for filters
  const areas = useMemo(() => Array.from(new Set(tasks.map(t => t.area || 'TI'))), [tasks]);
  const teams = useMemo(() => Array.from(new Set(tasks.map(t => t.team || 'General'))), [tasks]);
  const users = useMemo(() => {
    const map = new Map();
    tasks.forEach(t => map.set(t.userId, t.userName));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [tasks]);

  const filtered = useMemo(() => {
    return tasks.filter(t => {
      const matchesTime = timeFilter === "today" ? t.date === todayStr() : 
                          timeFilter === "week" ? currentWeekDates.includes(t.date) : true;
      const matchesArea = areaFilter === "all" || t.area === areaFilter;
      const matchesTeam = teamFilter === "all" || t.team === teamFilter;
      const matchesUser = userFilter === "all" || t.userId === userFilter;
      
      return matchesTime && matchesArea && matchesTeam && matchesUser;
    });
  }, [tasks, timeFilter, areaFilter, teamFilter, userFilter, currentWeekDates]);

  // KPIs
  const gEst = filtered.reduce((a, t) => a + t.estimatedHours, 0);
  const gAct = filtered.filter(t => t.actualHours).reduce((a, t) => a + (t.actualHours || 0), 0);
  const gEff = gAct > 0 ? Math.round(gEst / gAct * 100) : null;

  // Breakdown by User
  const userData = useMemo(() => {
    const byUser = new Map();
    filtered.forEach(t => {
      if (!byUser.has(t.userId)) {
        byUser.set(t.userId, { name: t.userName, total: 0, done: 0, wip: 0, est: 0, act: 0, pts: 0 });
      }
      const u = byUser.get(t.userId);
      u.total++;
      if (t.status === 'completed') u.done++;
      if (t.status === 'in_progress') u.wip++;
      u.est += t.estimatedHours;
      if (t.actualHours) u.act += t.actualHours;
      u.pts += EFFORT[t.effort]?.points || 0;
    });
    return Array.from(byUser.values()).map(u => ({
      ...u,
      eff: u.act > 0 ? Math.round(u.est / u.act * 100) : null
    }));
  }, [filtered]);

  // Breakdown by Area
  const areaData = useMemo(() => {
    const byArea = new Map();
    filtered.forEach(t => {
      const area = t.area || 'Sin Área';
      if (!byArea.has(area)) {
        byArea.set(area, { name: area, total: 0, done: 0, est: 0, act: 0 });
      }
      const a = byArea.get(area);
      a.total++;
      if (t.status === 'completed') a.done++;
      a.est += t.estimatedHours;
      if (t.actualHours) a.act += t.actualHours;
    });
    return Array.from(byArea.values());
  }, [filtered]);

  const workloadData = userData.map(u => ({ 
    name: (u.name || 'Usuario').split(" ")[0], 
    "En curso": u.wip, 
    Completadas: u.done, 
    Pendientes: u.total - u.wip - u.done 
  }));
  
  const effData = userData.filter(u => u.act > 0).map(u => ({ 
    name: (u.name || 'Usuario').split(" ")[0], 
    Previsto: u.est, 
    Real: u.act 
  }));

  const exportReport = (type: 'general' | 'area' | 'team') => {
    let dataToExport = [];
    let filename = `reporte_${type}_${todayStr()}.csv`;

    if (type === 'general') {
      dataToExport = filtered.map(t => ({
        Fecha: t.date,
        Area: t.area,
        Equipo: t.team,
        Usuario: t.userName,
        Proyecto: t.project,
        Actividad: t.activity,
        Estado: t.status,
        'Horas Previstas': t.estimatedHours,
        'Horas Reales': t.actualHours || 'N/A'
      }));
    } else if (type === 'area') {
      dataToExport = areaData.map(a => ({
        Area: a.name,
        'Actividades Totales': a.total,
        'Completadas': a.done,
        'Horas Previstas': a.est,
        'Horas Reales': a.act,
        'Eficiencia %': a.act > 0 ? Math.round((a.est / a.act) * 100) : 'N/A'
      }));
    }

    downloadCSV(dataToExport, filename);
  };

  return (
    <div className="space-y-6">
      {/* Header & Main Filters */}
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Panorama Corporativo 🏢</h1>
          <p className="text-slate-500 text-sm">Control central de áreas, equipos y rendimiento global</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl">
          {[["today", "Hoy"], ["week", "Semana"], ["all", "Todo"]].map(([v, l]) => (
            <button 
              key={v} 
              onClick={() => setTimeFilter(v)} 
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${timeFilter === v ? "bg-white text-slate-900 shadow-md" : "text-slate-500 hover:text-slate-700"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Filters & Reports */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 space-y-3">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Área</label>
          <select value={areaFilter} onChange={e => setAreaFilter(e.target.value)} className="w-full text-sm border-none bg-slate-50 rounded-lg p-2 outline-none">
            <option value="all">Todas las áreas</option>
            {areas.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 space-y-3">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Equipo</label>
          <select value={teamFilter} onChange={e => setTeamFilter(e.target.value)} className="w-full text-sm border-none bg-slate-50 rounded-lg p-2 outline-none">
            <option value="all">Todos los equipos</option>
            {teams.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 space-y-3">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Persona</label>
          <select value={userFilter} onChange={e => setUserFilter(e.target.value)} className="w-full text-sm border-none bg-slate-50 rounded-lg p-2 outline-none">
            <option value="all">Todas las personas</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <button onClick={() => exportReport('general')} className="flex-1 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
            📥 Reporte General
          </button>
          <button onClick={() => exportReport('area')} className="flex-1 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
            📄 Reporte por Área
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GCard icon="🏢" label="Áreas Activas" val={areaData.length} color="#6366f1" />
        <GCard icon="⏱" label="Horas Previstas" val={`${gEst}h`} color="#3b82f6" />
        <GCard icon="✅" label="Horas Reales" val={gAct > 0 ? `${gAct}h` : "—"} color="#10b981" sub={gAct > 0 ? "Total registrado" : "Sin datos"} />
        <GCard icon="🎯" label="Eficiencia Corporativa" val={gEff ? `${gEff}%` : "—"} color={gEff ? (gEff >= 100 ? "#10b981" : "#ef4444") : "#94a3b8"} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="font-bold text-sm text-slate-900 mb-6">Workload by Individual</div>
          <div className="h-[250px] w-full">
            <WorkloadChart data={workloadData} />
          </div>
        </Card>
        <Card className="p-6">
          <div className="font-bold text-sm text-slate-900 mb-6">Efficiency Tracking (Est vs Real)</div>
          <div className="h-[250px] w-full">
            <EfficiencyChart data={effData} />
          </div>
        </Card>
      </div>

      {/* Breakdown Table */}
      <Card className="overflow-hidden border-none shadow-sm">
        <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
          <span className="font-black text-xs uppercase text-slate-500 tracking-widest">Detalle de Actividades por Área / Equipo</span>
          <span className="bg-white px-3 py-1 rounded-full text-[10px] font-bold text-slate-400 border border-slate-200">
            {filtered.length} registros encontrados
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="text-slate-400 font-bold border-b border-slate-100">
                <th className="px-6 py-4">ÁREA</th>
                <th className="px-6 py-4">EQUIPO</th>
                <th className="px-6 py-4">COLABORADOR</th>
                <th className="px-6 py-4">PROYECTO</th>
                <th className="px-6 py-4">HORAS (P/R)</th>
                <th className="px-6 py-4">ESTADO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(t => (
                <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-700">{t.area || 'TI'}</td>
                  <td className="px-6 py-4 text-slate-500">{t.team || 'General'}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{t.userName}</td>
                  <td className="px-6 py-4 text-blue-600 font-bold">{t.project}</td>
                  <td className="px-6 py-4">
                    <span className="text-slate-900 font-bold">{t.estimatedHours}h</span>
                    <span className="text-slate-300 mx-1">/</span>
                    <span className={t.actualHours ? "text-slate-500" : "text-slate-300"}>{t.actualHours || 0}h</span>
                  </td>
                  <td className="px-6 py-4">
                    <Badge status={t.status as any} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Role Management (Moved to bottom) */}
      <div className="pt-10 border-t border-slate-100">
        <UsersManagement />
      </div>
    </div>
  );
}
