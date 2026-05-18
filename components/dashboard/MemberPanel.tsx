"use client";

import React, { useMemo, useState } from 'react';
import { Task } from '@/hooks/use-tasks';
import { useAuth } from '@/hooks/use-auth';
import { todayStr, weekDates, EFFORT, STATUS } from '@/lib/constants';
import { downloadCSV } from '@/lib/utils';
import { StatPill } from '@/components/dashboard/StatPill';
import { TaskForm } from '@/components/tasks/TaskForm';
import { TaskCard } from '@/components/tasks/TaskCard';
import { CoordinatorPicker } from '@/components/dashboard/CoordinatorPicker';

interface MemberPanelProps {
  tasks: Task[];
  onAdd: (task: Omit<Task, 'id' | 'userId' | 'userName' | 'team' | 'area' | 'coordinatorId' | 'coordinatorName' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdate: (id: string, updates: Partial<Task>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

type View = 'today' | 'week' | 'all';

export function MemberPanel({ tasks, onAdd, onUpdate, onDelete }: MemberPanelProps) {
  const { user } = useAuth();
  const [view, setView] = useState<View>('today');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);

  const myTasks = tasks;

  // Project list from the user's own history (autocomplete + filter).
  const projectList = useMemo(
    () => Array.from(new Set(myTasks.map(t => t.project).filter(Boolean))).sort(),
    [myTasks]
  );

  if (!user) return null;

  const currentWeekDates = weekDates();
  const filtered = myTasks.filter(t => {
    const matchTime =
      view === 'today' ? t.date === todayStr() :
      view === 'week' ? currentWeekDates.includes(t.date) :
      true;
    const matchProject = projectFilter === 'all' || t.project === projectFilter;
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchTime && matchProject && matchStatus;
  });

  const stats = {
    total: filtered.length,
    done: filtered.filter(t => t.status === 'completed').length,
    wip: filtered.filter(t => t.status === 'in_progress').length,
    pts: filtered.reduce((a, t) => a + (EFFORT[t.effort]?.points || 0), 0),
    est: filtered.reduce((a, t) => a + t.estimatedHours, 0),
    act: filtered.filter(t => t.actualHours).reduce((a, t) => a + (t.actualHours || 0), 0),
  };

  const eff = stats.act > 0 ? Math.round(stats.est / stats.act * 100) : null;

  const handleAdd = async (taskData: Omit<Task, 'id' | 'userId' | 'userName' | 'team' | 'area' | 'coordinatorId' | 'coordinatorName' | 'createdAt' | 'updatedAt'>) => {
    await onAdd(taskData);
    setShowForm(false);
  };

  const handleDownloadReport = () => {
    const rows = filtered.map(t => ({
      Fecha: t.date,
      País: t.pais || '',
      Institución: t.institucion || '',
      'Tipo Proyecto': t.tipoProyecto || '',
      'Tipo Servicio': t.tipoServicio || '',
      Proyecto: t.project,
      Actividad: t.activity,
      Esfuerzo: t.effort,
      Estado: STATUS[t.status]?.label || t.status,
      Coordinador: t.coordinatorName || '—',
      'Horas Estimadas': t.estimatedHours,
      'Horas Reales': t.actualHours ?? '',
    }));
    downloadCSV(rows, `mis_actividades_${view}_${todayStr()}.csv`);
  };

  const canCreate = user.role === 'board' || user.role === 'coordinator' || Boolean(user.coordinatorId);

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="m-0 text-[22px] font-extrabold text-slate-900">Hola, {user.name.split(' ')[0]} 👋</h1>
          <p className="m-0 mt-1 text-slate-500 text-sm">
            {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="flex bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 shadow-inner">
            {(['today', 'week', 'all'] as View[]).map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition-all ${view === v ? 'bg-white text-slate-900 shadow-md ring-1 ring-slate-200/60' : 'text-slate-500 hover:text-slate-700 hover:bg-white/60'}`}
              >
                {v === 'today' ? 'Hoy' : v === 'week' ? 'Semana' : 'Todo'}
              </button>
            ))}
          </div>
          <button
            onClick={handleDownloadReport}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 cursor-pointer text-[13px] font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all duration-150 flex items-center gap-2 shadow-sm hover:shadow-md"
          >
            📥 Exportar
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            disabled={!canCreate}
            title={canCreate ? '' : 'Declara primero a tu coordinador'}
            className="px-5 py-2.5 rounded-xl border-none bg-gradient-to-r from-blue-500 to-blue-600 disabled:from-slate-300 disabled:to-slate-300 disabled:cursor-not-allowed text-white cursor-pointer text-[13px] font-bold hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-px active:translate-y-0"
          >
            + Nueva actividad
          </button>
        </div>
      </div>

      {user.role === 'member' && <CoordinatorPicker />}

      {/* Filtros adicionales: proyecto y estado */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.12em] mb-1.5 block">Filtrar por proyecto</label>
          <select
            value={projectFilter}
            onChange={e => setProjectFilter(e.target.value)}
            className="w-full text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer"
          >
            <option value="all">Todos los proyectos</option>
            {projectList.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.12em] mb-1.5 block">Filtrar por estado</label>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full text-[13px] text-slate-700 font-medium border-none bg-slate-50 rounded-xl p-2.5 outline-none cursor-pointer"
          >
            <option value="all">Todos los estados</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 mb-5">
        <StatPill label="Actividades" val={stats.total} sub={`${stats.done} completadas`} />
        <StatPill label="En curso" val={stats.wip} color="#3b82f6" />
        <StatPill label="Puntos esfuerzo" val={stats.pts} color="#8b5cf6" sub="acumulados" />
        <StatPill label="Tiempo previsto" val={`${stats.est}h`} sub={stats.act ? `${stats.act}h real` : 'sin tiempo real'} color="#f59e0b" className="col-span-2 md:col-span-1" />
        {eff !== null && <StatPill label="Eficiencia" val={`${eff}%`} color={eff >= 100 ? '#10b981' : '#ef4444'} sub={eff >= 100 ? '✓ Dentro del tiempo' : '⚠ Por encima'} className="col-span-2 md:col-span-1" />}
      </div>

      {showForm && (
        <TaskForm
          onSubmit={handleAdd}
          onCancel={() => setShowForm(false)}
          projectSuggestions={projectList}
          hideStatus={false}
          initialData={{ status: 'in_progress', date: todayStr() }}
        />
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-5xl mb-3">📋</div>
          <div className="text-base font-semibold text-slate-500">
            Sin actividades para {view === 'today' ? 'hoy' : view === 'week' ? 'esta semana' : 'los filtros actuales'}
          </div>
          <div className="text-[13px] mt-1.5">Pulsa &quot;+ Nueva actividad&quot; para comenzar</div>
        </div>
      ) : (
        filtered.map(t => (
          <TaskCard
            key={t.id}
            task={t}
            onUpdate={onUpdate}
            onDelete={onDelete}
            projectSuggestions={projectList}
          />
        ))
      )}
    </div>
  );
}
