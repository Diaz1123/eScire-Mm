"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { EFFORT } from '@/lib/constants';
import { Task } from '@/hooks/use-tasks';

interface TaskFormProps {
  onSubmit: (task: Omit<Task, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'coordinatorName'>) => void;
  onCancel: () => void;
  initialData?: Partial<Task>;
  isEditing?: boolean;
}

const todayStr = () => new Date().toISOString().split("T")[0];

export function TaskForm({ onSubmit, onCancel, initialData, isEditing }: TaskFormProps) {
  const [f, setF] = useState({
    project: initialData?.project || "",
    activity: initialData?.activity || "",
    effort: (initialData?.effort || "M") as keyof typeof EFFORT,
    estimatedHours: initialData?.estimatedHours?.toString() || "",
    notes: initialData?.notes || "",
    date: initialData?.date || todayStr(),
    status: initialData?.status || "in_progress" as Task['status'],
  });

  const submit = () => {
    if (!f.project.trim() || !f.activity.trim() || !f.estimatedHours) return;
    onSubmit({
      project: f.project,
      activity: f.activity,
      effort: f.effort,
      estimatedHours: parseFloat(f.estimatedHours),
      notes: f.notes || undefined,
      date: f.date,
      status: f.status as Task['status'],
    });
  };

  const inputClass = "w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none bg-white focus:border-blue-500 transition-colors";
  const labelClass = "text-[11px] font-bold text-slate-500 block mb-1 uppercase tracking-wider";

  return (
    <Card className="p-5 mb-4">
      <div className="font-bold text-[15px] text-slate-900 mb-4">
        {isEditing ? "✏️ Editar actividad" : "➕ Nueva actividad"}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Proyecto *</label>
          <input className={inputClass} placeholder="Nombre del proyecto" value={f.project} onChange={e => setF({ ...f, project: e.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Actividad *</label>
          <input className={inputClass} placeholder="Descripción de la tarea" value={f.activity} onChange={e => setF({ ...f, activity: e.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Esfuerzo</label>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {Object.keys(EFFORT).map(s => {
              const effKey = s as keyof typeof EFFORT;
              const isSelected = f.effort === effKey;
              return (
                <button
                  key={s}
                  onClick={() => setF({ ...f, effort: effKey })}
                  style={{
                    borderColor: isSelected ? EFFORT[effKey].color : "#e2e8f0",
                    background: isSelected ? EFFORT[effKey].bg : "white",
                    color: isSelected ? EFFORT[effKey].text : "#64748b"
                  }}
                  className="px-3 py-1 rounded-full border-2 font-bold text-[13px] cursor-pointer flex-shrink-0 transition-colors"
                >
                  {s}
                </button>
              )
            })}
          </div>
        </div>
        <div>
          <label className={labelClass}>Tiempo previsto (h) *</label>
          <input className={inputClass} type="number" min="0.5" step="0.5" placeholder="ej. 3" value={f.estimatedHours} onChange={e => setF({ ...f, estimatedHours: e.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Fecha</label>
          <input className={inputClass} type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Notas (opcional)</label>
          <input className={inputClass} placeholder="Contexto adicional..." value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} />
        </div>
      </div>
      <div className="flex gap-2 mt-4 justify-end">
        <button onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-200 bg-white cursor-pointer text-[13px] hover:bg-slate-50 transition-colors">Cancelar</button>
        <button onClick={submit} className="px-5 py-2 rounded-lg border-none bg-blue-500 text-white cursor-pointer text-[13px] font-bold hover:bg-blue-600 transition-colors">
          {isEditing ? "Guardar cambios" : "Guardar actividad"}
        </button>
      </div>
    </Card>
  );
}
