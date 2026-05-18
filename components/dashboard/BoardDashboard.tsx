"use client";

import React, { useMemo, useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Task } from '@/hooks/use-tasks';
import { useUsers } from '@/hooks/use-users';
import { todayStr, weekDates, EFFORT, STATUS } from '@/lib/constants';
import { downloadCSV } from '@/lib/utils';
import { UsersManagement } from './UsersManagement';

const WorkloadChart = dynamic(() => import('@/components/dashboard/WorkloadChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });
const EfficiencyChart = dynamic(() => import('@/components/dashboard/EfficiencyChart'), { ssr: false, loading: () => <div className="flex items-center justify-center h-full text-slate-400 text-sm">Cargando gráfico...</div> });

const COORDINADORES_SEED = [
  'Denisse Parra',
  'Olivia Flores',
  'Epsom Segura',
  'Susana Luna',
  'Manuel Hernández',
  'Germán Díaz',
];

interface BoardDashboardProps {
  tasks: Task[];
}

type TimeFilter = 'today' | 'week' | 'all' | 'range';

const GCard = ({ icon, label, val, sub, color = "#0f172a" }: any) => (
  <Card className="p-4 px-5 flex-1 min-w-0">
    <div className="text-[22px] mb-1">{icon}</div>
    <div className="text-2xl font-extrabold" style={{ color }}>{val}</div>
    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{label}</div>
    {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
  </Card>
);

const ChartEmpty = ({ msg }: { msg: string }) => (
  <div className="flex items-center justify-center h-full text-slate-400 text-[13px] flex-col gap-2">
    <div className="text-3xl">📊</div>
    <div>{msg}</div>
  </div>
);

const ChartSection = ({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) => (
  <Card className="p-6">
    <div className="font-bold text-sm text-slate-900 mb-0.5">{title}</div>
    <div className="text-[11px] text-slate-400 mb-4">{sub}</div>
    <div className="h-[220px] w-full">{children}</div>
  </Card>
);

function MultiSelect({ options, selected, onChange, placeholder }: {
  options: { id: string; name: string }[];
  selected: string[];
  onChange: (val: string[]) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);

  const label =
    selected.length === 0 ? placeholder :
    selected.length === 1 ? (options.find(o => o.id === selected[0])?.name ?? placeholder) :
    `${selected.length} seleccionados`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full mt-1 text-sm bg-slate-50 rounded-lg px-2 py-2 outline-none text-left flex items-center justify-between gap-2 hover:bg-slate-100 transition-colors"
      >
        <span className={selected.length === 0 ? 'text-slate-400' : 'text-slate-900 font-medium truncate'}>{label}</span>
        <span className="text-slate-400 text-[10px] shrink-0">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">
          {selected.length > 0 && (
            <div
              onClick={() => onChange([])}
              className="px-3 py-2 text-[11px] font-bold text-red-500 hover:bg-red-50 cursor-pointer border-b border-slate-100 flex items-center gap-1.5"
            >
              ✕ Limpiar selección
            </div>
          )}
          {options.map(o => (
            <label key={o.id} className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(o.id)}
                onChange={() => toggle(o.id)}
                className="accent-blue-500 w-4 h-4 shrink-0"
              />
              <span className="text-[13px] text-slate-700">{o.name}</span>
            </label>
          ))}
          {options.length === 0 && (
            <div className="px-3 py-3 text-[12px] text-slate-400">Sin opciones disponibles</div>
          )}
        </div>
      )}
    </div>
  );
}

export function BoardDashboard({ tasks }: BoardDashboardProps) {
  const { users, createCoordinator } = useUsers();
  const autoSeeded = useRef(false);

  useEffect(() => {
    if (autoSeeded.current || !users.length) return;
    const hasCoordinator = users.some(u => u.role === 'coordinator');
    if (hasCoordinator) { autoSeeded.current = true; return; }
    autoSeeded.current = true;
    const existingUids = new Set(users.map(u => u.uid));
    COORDINADORES_SEED.forEach(name => {
      const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '_');
      const uid = `coord_${slug}`;
      if (!existingUids.has(uid)) createCoordinator(name);
    });
  }, [users, createCoordinator]);

  const [timeFilter, setTimeFilter] = useState<TimeFilter>('week');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');
  const [teamFilter, setTeamFilter] = useState('all');
  const [userFilters, setUserFilters] = useState<string[]>([]);
  const [coordinatorFilter, setCoordinatorFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paisFilter, setPaisFilter] = useState('all');
  const [tipoProyectoFilter, setTipoProyectoFilter] = useState('all');
  const [tipoServicioFilter, setTipoServicioFilter] = useState('all');
  const [searchText, setSearchText] = useState('');

  const currentWeekDates = weekDates();

  const areas = useMemo(() => Array.from(new Set(tasks.map(t => t.area || 'TI'))).sort(), [tasks]);
  const teams = useMemo(() => Array.from(new Set(tasks.map(t => t.team || 'General'))).sort(), [tasks]);
  const projects = useMemo(() => Array.from(new Set(tasks.map(t => t.project).filter(Boolean))).sort(), [tasks]);

  const userOptions = useMemo(() => {
    const map = new Map<string, string>();
    tasks.forEach(t => { if (t.userId) map.set(t.userId, t.userName); });
    users.forEach(u => map.set(u.uid, u.name));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [tasks, users]);

  const coordinatorOptions = useMemo(() => {
    const map = new Map<string, string>();
    tasks.forEach(t => { if (t.coordinatorId && t.coordinatorName) map.set(t.coordinatorId, t.coordinatorName); });
    users.filter(u => u.role === 'coordinator' || u.role === 'board').forEach(u => map.set(u.uid, u.name));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [tasks, users]);

  const filtered = useMemo(() => {
    return tasks.filter(t => {
      const matchTime =
        timeFilter === 'today' ? t.date === todayStr() :
        timeFilter === 'week' ? currentWeekDates.includes(t.date) :
        timeFilter === 'range' ? ((!dateFrom || t.date >= dateFrom) && (!dateTo || t.date <= dateTo)) :
        true;
      const matchArea    = areaFilter === 'all' || (t.area || 'TI') === areaFilter;
      const matchTeam    = teamFilter === 'all' || (t.team || 'General') === teamFilter;
      const matchUser    = userFilters.length === 0 || userFilters.includes(t.userId);
      const matchCoord   = coordinatorFilter === 'all' || t.coordinatorId === coordinatorFilter;
      const matchProject = projectFilter === 'all' || t.project === projectFilter;
      const matchStatus  = statusFilter === 'all' || t.status === statusFilter;
      const matchPais    = paisFilter === 'all' || t.pais === paisFilter;
      const matchTipo    = tipoProyectoFilter === 'all' || t.tipoProyecto === tipoProyectoFilter;
      const matchServicio = tipoServicioFilter === 'all' || t.tipoServicio === tipoServicioFilter;
      const q = searchText.trim().toLowerCase();
      const matchSearch  = !q ||
        t.activity?.toLowerCase().includes(q) ||
        t.project?.toLowerCase().includes(q) ||
        t.userName?.toLowerCase().includes(q) ||
        (t.coordinatorName || '').toLowerCase().includes(q) ||
        (t.institucion || '').toLowerCase().includes(q);
      return matchTime && matchArea && matchTeam && matchUser && matchCoord && matchProject && matchStatus && matchPais && matchTipo && matchServicio && matchSearch;
    });
  }, [tasks, timeFilter, currentWeekDates, dateFrom, dateTo, areaFilter, teamFilter, userFilters, coordinatorFilter, projectFilter, statusFilter, paisFilter, tipoProyectoFilter, tipoServicioFilter, searchText]);

  const gEst = filtered.reduce((a, t) => a + t.estimatedHours, 0);
  const gAct = filtered.filter(t => t.actualHours).reduce((a, t) => a + (t.actualHours || 0), 0);
  const gEff = gAct > 0 ? Math.round(gEst / gAct * 100) : null;

  const userData = useMemo(() => {
    const map = new Map<string, any>();
    filtered.forEach(t => {
      if (!map.has(t.userId)) map.set(t.userId, { id: t.userId, name: t.userName, total: 0, done: 0, wip: 0, blocked: 0, est: 0, act: 0, pts: 0 });
      const u = map.get(t.userId);
      u.total++;
      if (t.status === 'completed') u.done++;
      if (t.status === 'in_progress') u.wip++;
      if (t.status === 'blocked') u.blocked++;
      u.est += t.estimatedHours;
      if (t.actualHours) u.act += t.actualHours;
      u.pts += EFFORT[t.effort]?.points || 0;
    });
    return Array.from(map.values()).map(u => ({ ...u, eff: u.act > 0 ? Math.round(u.est / u.act * 100) : null }));
  }, [filtered]);

  const areaData = useMemo(() => {
    const map = new Map<string, any>();
    filtered.forEach(t => {
      const area = t.area || 'Sin Área';
      if (!map.has(area)) map.set(area, { name: area, total: 0, done: 0, est: 0, act: 0 });
      const a = map.get(area);
      a.total++; if (t.status === 'completed') a.done++; a.est += t.estimatedHours; if (t.actualHours) a.act += t.actualHours;
    });
    return Array.from(map.values());
  }, [filtered]);

  const projectData = useMemo(() => {
    const map = new Map<string, any>();
    filtered.forEach(t => {
      const key = t.project || 'Sin proyecto';
      if (!map.has(key)) map.set(key, { name: key, total: 0, done: 0, wip: 0, est: 0, act: 0 });
      const p = map.get(key);
      p.total++; if (t.status === 'completed') p.done++; if (t.status === 'in_progress') p.wip++;
      p.est += t.estimatedHours; if (t.actualHours) p.act += t.actualHours;
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const coordinatorData = useMemo(() => {
    const map = new Map<string, any>();
    filtered.forEach(t => {
      const id = t.coordinatorId || 'sin-coordinador';
      const name = t.coordinatorName || 'Sin coordinador';
      if (!map.has(id)) map.set(id, { id, name, total: 0, done: 0, wip: 0, est: 0, act: 0 });
      const c = map.get(id);
      c.total++; if (t.status === 'completed') c.done++; if (t.status === 'in_progress') c.wip++;
      c.est += t.estimatedHours; if (t.actualHours) c.act += t.actualHours;
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const abbr = (s: string, max = 14) => s.length > max ? s.slice(0, max) + '…' : s;

  const workloadData   = userData.map(u => ({ name: abbr((u.name || 'Usuario').split(' ')[0], 10), 'En curso': u.wip, Completadas: u.done, Pendientes: Math.max(0, u.total - u.wip - u.done - u.blocked) }));
  const effData        = userData.filter(u => u.act > 0).map(u => ({ name: abbr((u.name || 'Usuario').split(' ')[0], 10), Previsto: u.est, Real: u.act }));
  const projectChartData = projectData.map(p => ({ name: abbr(p.name), 'En curso': p.wip, Completadas: p.done, Pendientes: Math.max(0, p.total - p.wip - p.done) }));
  const projectEffData   = projectData.filter(p => p.act > 0).map(p => ({ name: abbr(p.name), Previsto: p.est, Real: p.act }));
  const coordChartData   = coordinatorData.map(c => ({ name: abbr(c.name.split(' ')[0], 10), 'En curso': c.wip, Completadas: c.done, Pendientes: Math.max(0, c.total - c.wip - c.done) }));
  const coordEffData     = coordinatorData.filter(c => c.act > 0).map(c => ({ name: abbr(c.name.split(' ')[0], 10), Previsto: c.est, Real: c.act }));

  const exportReport = (type: 'detail' | 'area' | 'team' | 'project' | 'coordinator' | 'user') => {
    let rows: any[] = [];
    const filename = `reporte_${type}_${todayStr()}.csv`;
    if (type === 'detail') {
      rows = filtered.map(t => ({ Fecha: t.date, Pais: t.pais || '', Institucion: t.institucion || '', 'Tipo Proyecto': t.tipoProyecto || '', 'Tipo Servicio': t.tipoServicio || '', Area: t.area, Equipo: t.team, Coordinador: t.coordinatorName || '—', Usuario: t.userName, Proyecto: t.project, Actividad: t.activity, Esfuerzo: t.effort, Estado: STATUS[t.status]?.label || t.status, 'Horas Previstas': t.estimatedHours, 'Horas Reales': t.actualHours ?? '', Notas: t.notes || '' }));
    } else if (type === 'area') {
      rows = areaData.map(a => ({ Area: a.name, 'Actividades Totales': a.total, Completadas: a.done, 'Horas Previstas': a.est, 'Horas Reales': a.act, 'Eficiencia %': a.act > 0 ? Math.round((a.est / a.act) * 100) : 'N/A' }));
    } else if (type === 'team') {
      const byTeam = new Map<string, any>();
      filtered.forEach(t => { const team = t.team || 'General'; if (!byTeam.has(team)) byTeam.set(team, { Equipo: team, Actividades: 0, Completadas: 0, 'Horas Previstas': 0, 'Horas Reales': 0 }); const x = byTeam.get(team); x.Actividades++; if (t.status === 'completed') x.Completadas++; x['Horas Previstas'] += t.estimatedHours; if (t.actualHours) x['Horas Reales'] += t.actualHours; });
      rows = Array.from(byTeam.values());
    } else if (type === 'project') {
      rows = projectData.map(p => ({ Proyecto: p.name, Actividades: p.total, 'En Curso': p.wip, Completadas: p.done, 'Horas Previstas': p.est, 'Horas Reales': p.act, 'Eficiencia %': p.act > 0 ? Math.round((p.est / p.act) * 100) : 'N/A' }));
    } else if (type === 'coordinator') {
      rows = coordinatorData.map(c => ({ Coordinador: c.name, Actividades: c.total, 'En Curso': c.wip, Completadas: c.done, 'Horas Previstas': c.est, 'Horas Reales': c.act, 'Eficiencia %': c.act > 0 ? Math.round((c.est / c.act) * 100) : 'N/A' }));
    } else if (type === 'user') {
      rows = userData.map(u => ({ Usuario: u.name, Actividades: u.total, 'En Curso': u.wip, Completadas: u.done, Bloqueadas: u.blocked, 'Puntos Esfuerzo': u.pts, 'Horas Previstas': u.est, 'Horas Reales': u.act, 'Eficiencia %': u.eff ?? 'N/A' }));
    }
    downloadCSV(rows, filename);
  };

  const clearFilters = () => {
    setTimeFilter('week'); setDateFrom(''); setDateTo('');
    setAreaFilter('all'); setTeamFilter('all'); setUserFilters([]); setCoordinatorFilter('all');
    setProjectFilter('all'); setStatusFilter('all');
    setPaisFilter('all'); setTipoProyectoFilter('all'); setTipoServicioFilter('all');
    setSearchText('');
  };

  const activeFilterCount =
    [areaFilter, teamFilter, coordinatorFilter, projectFilter, statusFilter, paisFilter, tipoProyectoFilter, tipoServicioFilter].filter(v => v !== 'all').length +
    (userFilters.length > 0 ? 1 : 0) +
    (searchText ? 1 : 0) +
    (timeFilter === 'range' && (dateFrom || dateTo) ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Panorama Corporativo 🏢</h1>
          <p className="text-slate-500 text-sm">Control central de áreas, equipos, proyectos y rendimiento global</p>
        </div>
        <div className="flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-xl border border-slate-200/60 shadow-inner">
          {(['today', 'week', 'all', 'range'] as TimeFilter[]).map(v => (
            <button key={v} onClick={() => setTimeFilter(v)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${timeFilter === v ? 'bg-white text-slate-900 shadow-md ring-1 ring-slate-200/60' : 'text-slate-500 hover:text-slate-700 hover:bg-white/60'}`}>
              {v === 'today' ? 'Hoy' : v === 'week' ? 'Semana' : v === 'all' ? 'Todo' : 'Rango'}
            </button>
          ))}
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div className="text-[11px] font-black uppercase tracking-widest text-slate-500">
            🔎 Filtros · {activeFilterCount} activo{activeFilterCount !== 1 ? 's' : ''}
          </div>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="px-3 py-1 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-600 hover:bg-slate-50">Limpiar</button>
          )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Área</label>
            <select value={areaFilter} onChange={e => setAreaFilter(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer">
              <option value="all">Todas las áreas</option>
              {areas.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Equipo</label>
            <select value={teamFilter} onChange={e => setTeamFilter(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer">
              <option value="all">Todos los equipos</option>
              {teams.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Coordinador</label>
            <select value={coordinatorFilter} onChange={e => setCoordinatorFilter(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer">
              <option value="all">Todos los coordinadores</option>
              {coordinatorOptions.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
              Persona{userFilters.length > 0 && <span className="text-blue-500 ml-1">({userFilters.length})</span>}
            </label>
            <MultiSelect options={userOptions} selected={userFilters} onChange={setUserFilters} placeholder="Todas las personas" />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Proyecto</label>
            <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer">
              <option value="all">Todos los proyectos</option>
              {projects.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Estado</label>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer">
              <option value="all">Todos los estados</option>
              {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">País</label>
            <select value={paisFilter} onChange={e => setPaisFilter(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer">
              <option value="all">Todos los países</option>
              <option value="España">🇪🇸 España</option>
              <option value="México">🇲🇽 México</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Tipo de proyecto</label>
            <select value={tipoProyectoFilter} onChange={e => setTipoProyectoFilter(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer">
              <option value="all">Todos los tipos</option>
              {['DSpace','OJS','IA','Vufind','Ktheia','Sourcelink','Desarrollo','Cursos','Consultoría'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Tipo de servicio</label>
            <select value={tipoServicioFilter} onChange={e => setTipoServicioFilter(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer">
              <option value="all">Todos los servicios</option>
              <option value="Implementación">Implementación</option>
              <option value="Soporte">Soporte</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Buscar</label>
            <input type="search" value={searchText} onChange={e => setSearchText(e.target.value)}
              placeholder="Actividad, proyecto, institución, coordinador…"
              className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer" />
          </div>
        </div>
        {timeFilter === 'range' && (
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Desde</label>
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer" />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Hasta</label>
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full mt-1 text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer" />
            </div>
          </div>
        )}
      </div>

      {/* Reportes CSV */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
        <div className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-3">📥 Reportes CSV</div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          <button onClick={() => exportReport('detail')} className="bg-slate-900 text-white rounded-xl text-[11px] font-bold py-2 hover:bg-slate-800 transition-colors">📋 Detalle</button>
          <button onClick={() => exportReport('user')} className="bg-white border border-slate-200 text-slate-700 rounded-xl text-[11px] font-bold py-2 hover:bg-slate-50">👤 Por persona</button>
          <button onClick={() => exportReport('coordinator')} className="bg-white border border-slate-200 text-slate-700 rounded-xl text-[11px] font-bold py-2 hover:bg-slate-50">🧭 Por coord.</button>
          <button onClick={() => exportReport('project')} className="bg-white border border-slate-200 text-slate-700 rounded-xl text-[11px] font-bold py-2 hover:bg-slate-50">📁 Por proyecto</button>
          <button onClick={() => exportReport('team')} className="bg-white border border-slate-200 text-slate-700 rounded-xl text-[11px] font-bold py-2 hover:bg-slate-50">👥 Por equipo</button>
          <button onClick={() => exportReport('area')} className="bg-white border border-slate-200 text-slate-700 rounded-xl text-[11px] font-bold py-2 hover:bg-slate-50">🏢 Por área</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <GCard icon="📋" label="Actividades" val={filtered.length} sub={`${filtered.filter(t => t.status === 'completed').length} completadas`} color="#0f172a" />
        <GCard icon="🏢" label="Áreas activas" val={areaData.length} color="#6366f1" />
        <GCard icon="📁" label="Proyectos activos" val={projectData.length} color="#0ea5e9" />
        <GCard icon="⏱" label="Horas previstas" val={`${gEst}h`} color="#3b82f6" />
        <GCard icon="🎯" label="Eficiencia" val={gEff ? `${gEff}%` : '—'} color={gEff ? (gEff >= 100 ? '#10b981' : '#ef4444') : '#94a3b8'} sub={gAct > 0 ? `${gAct}h reales` : 'sin datos'} />
      </div>

      {/* Gráficos por persona */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSection title="Carga de trabajo por persona" sub="En curso · Completadas · Pendientes">
          {workloadData.length > 0 ? <WorkloadChart data={workloadData} /> : <ChartEmpty msg="Sin datos de personas" />}
        </ChartSection>
        <ChartSection title="Eficiencia por persona" sub="Horas previstas vs reales">
          {effData.length > 0 ? <EfficiencyChart data={effData} /> : <ChartEmpty msg="Sin tiempos reales registrados" />}
        </ChartSection>
      </div>

      {/* Gráficos por proyecto */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSection title="Actividades por proyecto" sub="Distribución de estados por proyecto">
          {projectChartData.length > 0 ? <WorkloadChart data={projectChartData} /> : <ChartEmpty msg="Sin proyectos en los filtros" />}
        </ChartSection>
        <ChartSection title="Eficiencia por proyecto" sub="Horas previstas vs reales por proyecto">
          {projectEffData.length > 0 ? <EfficiencyChart data={projectEffData} /> : <ChartEmpty msg="Sin tiempos reales por proyecto" />}
        </ChartSection>
      </div>

      {/* Tabla resumen por proyecto */}
      <Card className="overflow-hidden">
        <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
          <span className="font-black text-xs uppercase text-slate-500 tracking-widest">Resumen por Proyecto</span>
          <span className="bg-white px-3 py-1 rounded-full text-[10px] font-bold text-slate-400 border border-slate-200">{projectData.length} proyecto{projectData.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="text-slate-400 font-bold border-b border-slate-100">
                <th className="px-6 py-3">PROYECTO</th><th className="px-6 py-3">ACTIVIDADES</th><th className="px-6 py-3">EN CURSO</th><th className="px-6 py-3">COMPLETADAS</th><th className="px-6 py-3">HORAS (P/R)</th><th className="px-6 py-3">EFICIENCIA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {projectData.map(p => { const eff = p.act > 0 ? Math.round((p.est / p.act) * 100) : null; return (
                <tr key={p.name} className="hover:bg-slate-50/50">
                  <td className="px-6 py-3 font-bold text-blue-600">{p.name}</td>
                  <td className="px-6 py-3">{p.total}</td>
                  <td className="px-6 py-3 text-blue-600">{p.wip}</td>
                  <td className="px-6 py-3 text-emerald-600">{p.done}</td>
                  <td className="px-6 py-3 text-slate-500">{p.est}h / {p.act}h</td>
                  <td className="px-6 py-3 font-bold" style={{ color: eff === null ? '#94a3b8' : eff >= 100 ? '#10b981' : '#ef4444' }}>{eff === null ? '—' : `${eff}%`}</td>
                </tr>
              ); })}
              {projectData.length === 0 && <tr><td colSpan={6} className="px-6 py-6 text-center text-slate-400">Sin proyectos en los filtros actuales</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Gráficos por coordinador */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSection title="Actividades por coordinador" sub="Comparativa de carga entre coordinadores">
          {coordChartData.length > 0 ? <WorkloadChart data={coordChartData} /> : <ChartEmpty msg="Sin coordinadores en los filtros" />}
        </ChartSection>
        <ChartSection title="Eficiencia por coordinador" sub="Horas previstas vs reales por coordinador">
          {coordEffData.length > 0 ? <EfficiencyChart data={coordEffData} /> : <ChartEmpty msg="Sin tiempos reales por coordinador" />}
        </ChartSection>
      </div>

      {/* Tabla resumen por coordinador */}
      <Card className="overflow-hidden">
        <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
          <span className="font-black text-xs uppercase text-slate-500 tracking-widest">Resumen por Coordinador</span>
          <span className="bg-white px-3 py-1 rounded-full text-[10px] font-bold text-slate-400 border border-slate-200">{coordinatorData.length} coordinador{coordinatorData.length !== 1 ? 'es' : ''}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="text-slate-400 font-bold border-b border-slate-100">
                <th className="px-6 py-3">COORDINADOR</th><th className="px-6 py-3">ACTIVIDADES</th><th className="px-6 py-3">EN CURSO</th><th className="px-6 py-3">COMPLETADAS</th><th className="px-6 py-3">HORAS (P/R)</th><th className="px-6 py-3">EFICIENCIA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {coordinatorData.map(c => { const eff = c.act > 0 ? Math.round((c.est / c.act) * 100) : null; return (
                <tr key={c.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-3 font-bold text-slate-900">{c.name}</td>
                  <td className="px-6 py-3">{c.total}</td>
                  <td className="px-6 py-3 text-blue-600">{c.wip}</td>
                  <td className="px-6 py-3 text-emerald-600">{c.done}</td>
                  <td className="px-6 py-3 text-slate-500">{c.est}h / {c.act}h</td>
                  <td className="px-6 py-3 font-bold" style={{ color: eff === null ? '#94a3b8' : eff >= 100 ? '#10b981' : '#ef4444' }}>{eff === null ? '—' : `${eff}%`}</td>
                </tr>
              ); })}
              {coordinatorData.length === 0 && <tr><td colSpan={6} className="px-6 py-6 text-center text-slate-400">Sin coordinadores en los filtros actuales</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Detalle de actividades */}
      <Card className="overflow-hidden border-none shadow-sm">
        <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
          <span className="font-black text-xs uppercase text-slate-500 tracking-widest">Detalle de Actividades</span>
          <span className="bg-white px-3 py-1 rounded-full text-[10px] font-bold text-slate-400 border border-slate-200">{filtered.length} registros</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px] border-collapse">
            <thead>
              <tr className="text-slate-400 font-bold border-b border-slate-100">
                <th className="px-6 py-3">FECHA</th><th className="px-6 py-3">ÁREA</th><th className="px-6 py-3">EQUIPO</th><th className="px-6 py-3">COORDINADOR</th><th className="px-6 py-3">COLABORADOR</th><th className="px-6 py-3">PROYECTO</th><th className="px-6 py-3">ACTIVIDAD</th><th className="px-6 py-3">HORAS (P/R)</th><th className="px-6 py-3">ESTADO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.slice(0, 300).map(t => (
                <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-3 text-slate-500">{t.date}</td>
                  <td className="px-6 py-3 font-bold text-slate-700">{t.area || 'TI'}</td>
                  <td className="px-6 py-3 text-slate-500">{t.team || 'General'}</td>
                  <td className="px-6 py-3 text-slate-700">{t.coordinatorName || '—'}</td>
                  <td className="px-6 py-3 font-medium text-slate-900">{t.userName}</td>
                  <td className="px-6 py-3 text-blue-600 font-bold">{t.project}</td>
                  <td className="px-6 py-3 text-slate-700">{t.activity}</td>
                  <td className="px-6 py-3">
                    <span className="text-slate-900 font-bold">{t.estimatedHours}h</span>
                    <span className="text-slate-300 mx-1">/</span>
                    <span className={t.actualHours ? 'text-slate-500' : 'text-slate-300'}>{t.actualHours || 0}h</span>
                  </td>
                  <td className="px-6 py-3"><Badge status={t.status} /></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={9} className="px-6 py-6 text-center text-slate-400">Sin actividades en los filtros actuales</td></tr>}
            </tbody>
          </table>
          {filtered.length > 300 && (
            <div className="px-6 py-3 text-center text-[11px] text-slate-400 border-t border-slate-100">
              Mostrando los primeros 300 registros · descarga el CSV de detalle para ver todo
            </div>
          )}
        </div>
      </Card>

      {/* Gestión organizacional */}
      <div className="pt-10 border-t border-slate-100">
        <UsersManagement />
      </div>
    </div>
  );
}
