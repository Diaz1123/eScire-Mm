"use client";

import React, { useState } from 'react';
import { Task } from '@/hooks/use-tasks';
import { useAuth } from '@/hooks/use-auth';
import { todayStr, weekDates, EFFORT } from '@/lib/constants';
import { downloadCSV } from '@/lib/utils';
import { StatPill } from '@/components/dashboard/StatPill';
import { TaskForm } from '@/components/tasks/TaskForm';
import { TaskCard } from '@/components/tasks/TaskCard';

interface MemberPanelProps {
  tasks: Task[];
  onAdd: (task: Omit<Task, 'id' | 'userId' | 'userName' | 'team' | 'area' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdate: (id: string, updates: Partial<Task>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function MemberPanel({ tasks, onAdd, onUpdate, onDelete }: MemberPanelProps) {
  const { user } = useAuth();
  const [view, setView] = useState<"today" | "week">("today");
  const [showForm, setShowForm] = useState(false);
  
  if (!user) return null;

  const myTasks = tasks;
  
  const currentWeekDates = weekDates();
  const filtered = view === "today" 
    ? myTasks.filter(t => t.date === todayStr()) 
    : myTasks.filter(t => currentWeekDates.includes(t.date));
    
  const stats = {
    total: filtered.length,
    done: filtered.filter(t => t.status === "completed").length,
    wip: filtered.filter(t => t.status === "in_progress").length,
    pts: filtered.reduce((a, t) => a + (EFFORT[t.effort]?.points || 0), 0),
    est: filtered.reduce((a, t) => a + t.estimatedHours, 0),
    act: filtered.filter(t => t.actualHours).reduce((a, t) => a + (t.actualHours || 0), 0),
  };
  
  const eff = stats.act > 0 ? Math.round(stats.est / stats.act * 100) : null;

  const handleAdd = async (taskData: Omit<Task, 'id' | 'userId' | 'userName' | 'team' | 'area' | 'createdAt' | 'updatedAt' | 'status' | 'date'>) => {
    await onAdd({
      ...taskData,
      status: 'in_progress',
      date: todayStr(),
    });
    setShowForm(false);
  };

  const handleDownloadReport = () => {
    const rows = filtered.map(t => ({
      Fecha: t.date,
      Proyecto: t.project,
      Actividad: t.activity,
      Esfuerzo: t.effort,
      Estado: t.status === 'completed' ? 'Completada' : t.status === 'in_progress' ? 'En Curso' : 'Pendiente',
      'Horas Estimadas': t.estimatedHours,
      'Horas Reales': t.actualHours || 'N/A'
    }));
    downloadCSV(rows, `mis_actividades_${view}_${todayStr()}.csv`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="m-0 text-[22px] font-extrabold text-slate-900">Hola, {user.name.split(" ")[0]} 👋</h1>
          <p className="m-0 mt-1 text-slate-500 text-sm">{new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button 
              onClick={() => setView("today")} 
              className={`px-3.5 py-1.5 rounded-md text-[13px] font-bold transition-all ${view === "today" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              Hoy
            </button>
            <button 
              onClick={() => setView("week")} 
              className={`px-3.5 py-1.5 rounded-md text-[13px] font-bold transition-all ${view === "week" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              Semana
            </button>
          </div>
          <button 
            onClick={handleDownloadReport} 
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 cursor-pointer text-[13px] font-bold hover:bg-slate-50 transition-colors flex items-center gap-2"
          >
            📥 Exportar
          </button>
          <button 
            onClick={() => setShowForm(!showForm)} 
            className="px-4.5 py-2 rounded-lg border-none bg-blue-500 text-white cursor-pointer text-[13px] font-bold hover:bg-blue-600 transition-colors"
          >
            + Nueva actividad
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 mb-5">
        <StatPill label="Actividades" val={stats.total} sub={`${stats.done} completadas`} />
        <StatPill label="En curso" val={stats.wip} color="#3b82f6" />
        <StatPill label="Puntos esfuerzo" val={stats.pts} color="#8b5cf6" sub="acumulados" />
        <StatPill label="Tiempo previsto" val={`${stats.est}h`} sub={stats.act ? `${stats.act}h real` : "sin tiempo real"} color="#f59e0b" className="col-span-2 md:col-span-1" />
        {eff !== null && <StatPill label="Eficiencia" val={`${eff}%`} color={eff >= 100 ? "#10b981" : "#ef4444"} sub={eff >= 100 ? "✓ Dentro del tiempo" : "⚠ Por encima"} className="col-span-2 md:col-span-1" />}
      </div>
      
      {showForm && <TaskForm onSubmit={handleAdd} onCancel={() => setShowForm(false)} />}
      
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-5xl mb-3">📋</div>
          <div className="text-base font-semibold text-slate-500">Sin actividades para {view === "today" ? "hoy" : "esta semana"}</div>
          <div className="text-[13px] mt-1.5">Pulsa &quot;+ Nueva actividad&quot; para comenzar</div>
        </div>
      ) : (
        filtered.map(t => <TaskCard key={t.id} task={t} onUpdate={onUpdate} onDelete={onDelete} />)
      )}
    </div>
  );
}
