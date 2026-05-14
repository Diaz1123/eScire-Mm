"use client";

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/use-auth';
import { useUsers } from '@/hooks/use-users';
import { Task } from '@/hooks/use-tasks';
import { todayStr, weekDates, EFFORT, STATUS } from '@/lib/constants';
import { downloadCSV } from '@/lib/utils';

const WorkloadChart = dynamic(() => import('@/components/dashboard/WorkloadChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });
const EfficiencyChart = dynamic(() => import('@/components/dashboard/EfficiencyChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });

interface CoordinatorDashboardProps {
  tasks: Task[];
}

type TimeFilter = 'today' | 'week' | 'all' | 'range';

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
  const { users } = useUsers();

  const [timeFilter, setTimeFilter] = useState<TimeFilter>('week');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [personFilter, setPersonFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');

  if (!user) return null;

  const currentWeekDates = weekDates();

  // Members who report to this coordinator: either explicitly declared (new model)
  // or belonging to the same team (legacy fallback for users that did not yet
  // declare their coordinator).
  const myMembers = useMemo(() => {
    return users.filter(u => {
      if (u.uid === user.uid) return false;
      if (u.coordinatorId) return u.coordinatorId === user.uid;
      return (u.team || 'General') === (user.team || 'General');
    });
  }, [users, user]);

  const myMemberIds = useMemo(() => new Set(myMembers.map(m => m.uid)), [myMembers]);

  // Tasks that belong to this coordinator's team. Same dual rule as for members:
  // tasks with coordinatorId === me, or (legacy) tasks whose author belongs to
  // my team or whose stored team matches mine.
  const teamTasks = useMemo(() => {
    return tasks.filter(t => {
      if (t.coordinatorId) return t.coordinatorId === user.uid;
      if (myMemberIds.has(t.userId)) return true;
      return (t.team || 'General') === (user.team || 'General');
    });
  }, [tasks, user, myMemberIds]);

  const projectOptions = useMemo(
    () => Array.from(new Set(teamTasks.map(t => t.project).filter(Boolean))).sort(),
    [teamTasks]
  );

  const personOptions = useMemo(() => {
    const map = new Map<string, string>();
    teamTasks.forEach(t => { if (t.userId) map.set(t.userId, t.userName); });
    myMembers.forEach(m => map.set(m.uid, m.name));
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [teamTasks, myMembers]);

  const filtered = useMemo(() => {
    return teamTasks.filter(t => {
      const matchTime =
        timeFilter === 'today' ? t.date === todayStr() :
        timeFilter === 'week' ? currentWeekDates.includes(t.date) :
        timeFilter === 'range' ? (
          (!dateFrom || t.date >= dateFrom) && (!dateTo || t.date <= dateTo)
        ) :
        true;
      const matchProject = projectFilter === 'all' || t.project === projectFilter;
      const matchPerson = personFilter === 'all' || t.userId === personFilter;
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchSearch = !searchText.trim() ||
        t.activity?.toLowerCase().includes(searchText.toLowerCase()) ||
        t.project?.toLowerCase().includes(searchText.toLowerCase()) ||
        t.userName?.toLowerCase().includes(searchText.toLowerCase());
      return matchTime && matchProject && matchPerson && matchStatus && matchSearch;
    });
  }, [teamTasks, timeFilter, currentWeekDates, dateFrom, dateTo, projectFilter, personFilter, statusFilter, searchText]);

  // Aggregations by member
  const memberData = useMemo(() => {
    const memberMap = new Map<string, { id: string; fullName: string; }>();
    teamTasks.forEach(t => { if (t.userId && t.userName) memberMap.set(t.userId, { id: t.userId, fullName: t.userName }); });
    myMembers.forEach(m => { if (!memberMap.has(m.uid)) memberMap.set(m.uid, { id: m.uid, fullName: m.name }); });

    return Array.from(memberMap.values()).map(({ id, fullName }) => {
      const ct = filtered.filter(t => t.userId === id);
      const done = ct.filter(t => t.status === 'completed');
      const wip = ct.filter(t => t.status === 'in_progress');
      const blocked = ct.filter(t => t.status === 'blocked');
      const withAct = done.filter(t => t.actualHours);
      const est = ct.reduce((a, t) => a + t.estimatedHours, 0);
      const act = withAct.reduce((a, t) => a + (t.actualHours || 0), 0);
      return {
        id,
        name: fullName.split(' ')[0],
        fullName,
        total: ct.length,
        done: done.length,
        wip: wip.length,
        blocked: blocked.length,
        pts: ct.reduce((a, t) => a + (EFFORT[t.effort]?.points || 0), 0),
        est,
        act,
        eff: act > 0 ? Math.round(est / act * 100) : null,
      };
    });
  }, [filtered, teamTasks, myMembers]);

  // Aggregations by project
  const projectData = useMemo(() => {
    const map = new Map<string, { name: string; total: number; done: number; wip: number; est: number; act: number }>();
    filtered.forEach(t => {
      const key = t.project || 'Sin proyecto';
      if (!map.has(key)) map.set(key, { name: key, total: 0, done: 0, wip: 0, est: 0, act: 0 });
      const p = map.get(key)!;
      p.total++;
      if (t.status === 'completed') p.done++;
      if (t.status === 'in_progress') p.wip++;
      p.est += t.estimatedHours;
      if (t.actualHours) p.act += t.actualHours;
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const gEst = filtered.reduce((a, t) => a + t.estimatedHours, 0);
  const gAct = filtered.filter(t => t.actualHours).reduce((a, t) => a + (t.actualHours || 0), 0);
  const gEff = gAct > 0 ? Math.round(gEst / gAct * 100) : null;

  const workloadData = memberData.map(c => ({
    name: c.name,
    'En curso': c.wip,
    Completadas: c.done,
    Pendientes: Math.max(0, c.total - c.wip - c.done - c.blocked),
  }));

  const effData = memberData.filter(c => c.act > 0).map(c => ({
    name: c.name,
    Previsto: c.est,
    Real: c.act,
  }));

  const exportDetail = () => {
    const rows = filtered.map(t => ({
      Fecha: t.date,
      Proyecto: t.project,
      Actividad: t.activity,
      Miembro: t.userName,
      Estado: STATUS[t.status]?.label || t.status,
      Esfuerzo: t.effort,
      'Horas Estimadas': t.estimatedHours,
      'Horas Reales': t.actualHours ?? '',
      Notas: t.notes || '',
    }));
    downloadCSV(rows, `coord_detalle_${todayStr()}.csv`);
  };

  const exportByMember = () => {
    const rows = memberData.map(c => ({
      Miembro: c.fullName,
      'Actividades Totales': c.total,
      'En Curso': c.wip,
      'Completadas': c.done,
      'Bloqueadas': c.blocked,
      'Puntos Esfuerzo': c.pts,
      'Horas Estimadas': c.est,
      'Horas Reales': c.act,
      'Eficiencia %': c.eff ?? 'N/A',
    }));
    downloadCSV(rows, `coord_por_miembro_${todayStr()}.csv`);
  };

  const exportByProject = () => {
    const rows = projectData.map(p => ({
      Proyecto: p.name,
      'Actividades Totales': p.total,
      'En Curso': p.wip,
      'Completadas': p.done,
      'Horas Estimadas': p.est,
      'Horas Reales': p.act,
      'Eficiencia %': p.act > 0 ? Math.round((p.est / p.act) * 100) : 'N/A',
    }));
    downloadCSV(rows, `coord_por_proyecto_${todayStr()}.csv`);
  };

  const clearFilters = () => {
    setTimeFilter('week');
    setDateFrom(''); setDateTo('');
    setProjectFilter('all'); setPersonFilter('all'); setStatusFilter('all');
    setSearchText('');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="m-0 text-[22px] font-extrabold text-slate-900">
            Dashboard de Equipo · {user.team || 'General'} 👥
          </h1>
          <p className="m-0 mt-1 text-slate-500 text-sm">
            {myMembers.length} miembro{myMembers.length !== 1 ? 's' : ''} bajo tu coordinación
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="flex bg-slate-100 rounded-lg p-1">
            {(['today', 'week', 'all', 'range'] as TimeFilter[]).map(v => (
              <button
                key={v}
                onClick={() => setTimeFilter(v)}
                className={`px-3.5 py-1.5 rounded-md text-[13px] font-bold transition-all ${timeFilter === v ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {v === 'today' ? 'Hoy' : v === 'week' ? 'Semana' : v === 'all' ? 'Todo' : 'Rango'}
              </button>
            ))}
          </div>
          <button onClick={exportDetail} className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-4 rounded-lg text-[13px] transition-colors">
            📥 CSV detalle
          </button>
        </div>
      </div>

      {/* Filtros avanzados */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="bg-white p-3 rounded-xl border border-slate-200">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Proyecto</label>
          <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="w-full mt-1 text-sm border-none bg-slate-50 rounded-lg p-2 outline-none">
            <option value="all">Todos los proyectos</option>
            {projectOptions.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Persona</label>
          <select value={personFilter} onChange={e => setPersonFilter(e.target.value)} className="w-full mt-1 text-sm border-none bg-slate-50 rounded-lg p-2 outline-none">
            <option value="all">Todas las personas</option>
            {personOptions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Estado</label>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full mt-1 text-sm border-none bg-slate-50 rounded-lg p-2 outline-none">
            <option value="all">Todos los estados</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div className="bg-white p-3 rounded-xl border border-slate-200">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Buscar</label>
          <input
            type="search"
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            placeholder="Actividad, proyecto, persona…"
            className="w-full mt-1 text-sm border-none bg-slate-50 rounded-lg p-2 outline-none"
          />
        </div>
      </div>

      {timeFilter === 'range' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="bg-white p-3 rounded-xl border border-slate-200">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Desde</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full mt-1 text-sm border-none bg-slate-50 rounded-lg p-2 outline-none" />
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-200">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Hasta</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full mt-1 text-sm border-none bg-slate-50 rounded-lg p-2 outline-none" />
          </div>
          <div className="flex items-end">
            <button onClick={clearFilters} className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 font-bold text-[12px] hover:bg-slate-50 w-full">
              Limpiar filtros
            </button>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-6">
        <GCard icon="📋" label="Total actividades" val={filtered.length} sub={`${filtered.filter(t => t.status === 'completed').length} completadas`} />
        <GCard icon="⏱" label="Horas previstas" val={`${gEst}h`} color="#3b82f6" />
        <GCard icon="✅" label="Horas reales" val={gAct > 0 ? `${gAct}h` : '—'} color="#8b5cf6" sub={gAct > 0 ? 'registradas' : 'sin datos aún'} />
        <GCard icon="🎯" label="Eficiencia del equipo" val={gEff ? `${gEff}%` : '—'} color={gEff ? (gEff >= 100 ? '#10b981' : '#ef4444') : '#94a3b8'} sub={gEff ? (gEff >= 100 ? 'Dentro del presupuesto' : 'Por encima del previsto') : ''} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Card className="p-5">
          <div className="font-bold text-sm text-slate-900 mb-4">Carga de trabajo por miembro</div>
          <div className="h-[220px] w-full">
            {workloadData.length > 0 ? <WorkloadChart data={workloadData} /> : <div className="text-slate-400 text-sm flex items-center justify-center h-full">Sin datos</div>}
          </div>
        </Card>

        <Card className="p-5">
          <div className="font-bold text-sm text-slate-900 mb-4">Eficiencia por miembro (h)</div>
          {effData.length === 0 ? (
            <div className="flex items-center justify-center h-[220px] text-slate-400 text-[13px] flex-col gap-2">
              <div className="text-3xl">⏱</div>
              <div>Sin tiempos reales registrados aún</div>
            </div>
          ) : (
            <div className="h-[220px] w-full">
              <EfficiencyChart data={effData} />
            </div>
          )}
        </Card>
      </div>

      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="font-bold text-[15px] text-slate-900">Rendimiento Individual</div>
        <button onClick={exportByMember} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-[12px] font-bold hover:bg-slate-50">
          📄 CSV por miembro
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
        {memberData.map(c => (
          <Card key={c.id} className="p-4 border-l-4 border-blue-500">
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
                <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: c.total ? `${c.done / c.total * 100}%` : '0%' }} />
              </div>
            </div>
            <div className="flex gap-3 text-xs text-slate-500 flex-wrap">
              <span>⏱ Previsto: <strong className="text-slate-700">{c.est}h</strong></span>
              {c.act > 0 && <span>✅ Real: <strong className="text-slate-700">{c.act}h</strong></span>}
              <span>🔵 En curso: <strong className="text-slate-700">{c.wip}</strong></span>
              {c.blocked > 0 && <span className="text-red-500">✕ Bloq: <strong>{c.blocked}</strong></span>}
            </div>
          </Card>
        ))}
        {memberData.length === 0 && <div className="text-slate-400 text-sm">No hay datos de miembros bajo tu coordinación todavía.</div>}
      </div>

      {/* Vista por proyecto */}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="font-bold text-[15px] text-slate-900">Resumen por Proyecto</div>
        <button onClick={exportByProject} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-[12px] font-bold hover:bg-slate-50">
          📄 CSV por proyecto
        </button>
      </div>
      <Card className="overflow-hidden mb-8">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <th className="px-5 py-3">PROYECTO</th>
                <th className="px-5 py-3">ACTIVIDADES</th>
                <th className="px-5 py-3">EN CURSO</th>
                <th className="px-5 py-3">COMPLETADAS</th>
                <th className="px-5 py-3">HORAS (P/R)</th>
                <th className="px-5 py-3">EFICIENCIA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {projectData.map(p => {
                const eff = p.act > 0 ? Math.round((p.est / p.act) * 100) : null;
                return (
                  <tr key={p.name} className="hover:bg-slate-50/50">
                    <td className="px-5 py-3 font-bold text-blue-600">{p.name}</td>
                    <td className="px-5 py-3 text-slate-700">{p.total}</td>
                    <td className="px-5 py-3 text-blue-600">{p.wip}</td>
                    <td className="px-5 py-3 text-emerald-600">{p.done}</td>
                    <td className="px-5 py-3 text-slate-500">{p.est}h / {p.act}h</td>
                    <td className="px-5 py-3 font-bold" style={{ color: eff === null ? '#94a3b8' : eff >= 100 ? '#10b981' : '#ef4444' }}>
                      {eff === null ? '—' : `${eff}%`}
                    </td>
                  </tr>
                );
              })}
              {projectData.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-6 text-center text-slate-400">Sin proyectos en los filtros actuales</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Detalle de actividades */}
      <div className="font-bold text-[15px] text-slate-900 mb-3">Detalle de Actividades</div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <th className="px-5 py-3">FECHA</th>
                <th className="px-5 py-3">MIEMBRO</th>
                <th className="px-5 py-3">PROYECTO</th>
                <th className="px-5 py-3">ACTIVIDAD</th>
                <th className="px-5 py-3">HORAS (P/R)</th>
                <th className="px-5 py-3">ESTADO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.slice(0, 200).map(t => (
                <tr key={t.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3 text-slate-500">{t.date}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{t.userName}</td>
                  <td className="px-5 py-3 font-bold text-blue-600">{t.project}</td>
                  <td className="px-5 py-3 text-slate-700">{t.activity}</td>
                  <td className="px-5 py-3">
                    <span className="text-slate-900 font-bold">{t.estimatedHours}h</span>
                    <span className="text-slate-300 mx-1">/</span>
                    <span className={t.actualHours ? 'text-slate-500' : 'text-slate-300'}>{t.actualHours || 0}h</span>
                  </td>
                  <td className="px-5 py-3"><Badge status={t.status} /></td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-6 text-center text-slate-400">Sin actividades en los filtros actuales</td></tr>
              )}
            </tbody>
          </table>
          {filtered.length > 200 && (
            <div className="px-5 py-3 text-center text-[11px] text-slate-400 border-t border-slate-100">
              Mostrando los primeros 200 registros · descarga el CSV para ver todo
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
