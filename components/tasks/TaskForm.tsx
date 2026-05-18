"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { EFFORT, STATUS } from '@/lib/constants';
import { Task } from '@/hooks/use-tasks';

interface TaskFormProps {
  onSubmit: (task: Omit<Task, 'id' | 'userId' | 'userName' | 'team' | 'area' | 'coordinatorId' | 'coordinatorName' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
  initialData?: Partial<Task>;
  isEditing?: boolean;
  /** List of project names suggested in the project input (autocomplete). */
  projectSuggestions?: string[];
  /** When true the status selector is hidden (creation flow). */
  hideStatus?: boolean;
}

const todayStr = () => new Date().toISOString().split("T")[0];

export function TaskForm({
  onSubmit,
  onCancel,
  initialData,
  isEditing,
  projectSuggestions = [],
  hideStatus,
}: TaskFormProps) {
  const TIPOS_PROYECTO = ['DSpace', 'OJS', 'IA', 'Vufind', 'Ktheia', 'Sourcelink', 'Desarrollo', 'Cursos', 'Consultoría'];

  const [f, setF] = useState({
    pais: (initialData?.pais || '') as 'España' | 'México' | '',
    institucion: initialData?.institucion || '',
    tipoProyecto: initialData?.tipoProyecto || '',
    tipoServicio: (initialData?.tipoServicio || '') as 'Implementación' | 'Soporte' | '',
    project: initialData?.project || "",
    activity: initialData?.activity || "",
    effort: (initialData?.effort || "M") as keyof typeof EFFORT,
    estimatedHours: initialData?.estimatedHours?.toString() || "",
    notes: initialData?.notes || "",
    date: initialData?.date || todayStr(),
    status: (initialData?.status || "in_progress") as Task['status'],
  });
  const [errors, setErrors] = useState<{ project?: boolean; activity?: boolean; estimatedHours?: boolean }>({});

  const submit = () => {
    const errs = {
      project: !f.project.trim(),
      activity: !f.activity.trim(),
      estimatedHours: !f.estimatedHours || parseFloat(f.estimatedHours) <= 0,
    };
    setErrors(errs);
    if (errs.project || errs.activity || errs.estimatedHours) return;

    onSubmit({
      ...(f.pais ? { pais: f.pais } : {}),
      ...(f.institucion.trim() ? { institucion: f.institucion.trim() } : {}),
      ...(f.tipoProyecto ? { tipoProyecto: f.tipoProyecto } : {}),
      ...(f.tipoServicio ? { tipoServicio: f.tipoServicio } : {}),
      project: f.project.trim(),
      activity: f.activity.trim(),
      effort: f.effort,
      estimatedHours: parseFloat(f.estimatedHours),
      notes: f.notes || undefined,
      date: f.date,
      status: f.status,
    });
  };

  const inputClass = (hasError?: boolean) =>
    `w-full px-3 py-2 rounded-lg border text-sm outline-none bg-white transition-colors ${
      hasError ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-blue-500'
    }`;
  const labelClass = "text-[11px] font-bold text-slate-500 block mb-1 uppercase tracking-wider";

  const uniqueSuggestions = Array.from(new Set(projectSuggestions.filter(Boolean)));

  return (
    <Card className="p-5 mb-4">
      <div className="font-bold text-[15px] text-slate-900 mb-4">
        {isEditing ? "✏️ Editar actividad" : "➕ Nueva actividad"}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>País</label>
          <select
            className={inputClass()}
            value={f.pais}
            onChange={e => setF({ ...f, pais: e.target.value as 'España' | 'México' | '' })}
          >
            <option value="">— Selecciona país —</option>
            <option value="España">🇪🇸 España</option>
            <option value="México">🇲🇽 México</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Institución</label>
          <input
            className={inputClass()}
            placeholder="Nombre de la institución"
            value={f.institucion}
            onChange={e => setF({ ...f, institucion: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>Tipo de proyecto</label>
          <select
            className={inputClass()}
            value={f.tipoProyecto}
            onChange={e => setF({ ...f, tipoProyecto: e.target.value })}
          >
            <option value="">— Selecciona tipo —</option>
            {TIPOS_PROYECTO.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Tipo de servicio</label>
          <select
            className={inputClass()}
            value={f.tipoServicio}
            onChange={e => setF({ ...f, tipoServicio: e.target.value as 'Implementación' | 'Soporte' | '' })}
          >
            <option value="">— Selecciona servicio —</option>
            <option value="Implementación">Implementación</option>
            <option value="Soporte">Soporte</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Proyecto *</label>
          <input
            className={inputClass(errors.project)}
            placeholder="Selecciona o escribe el proyecto"
            list="project-suggestions"
            value={f.project}
            onChange={e => setF({ ...f, project: e.target.value })}
          />
          {uniqueSuggestions.length > 0 && (
            <datalist id="project-suggestions">
              {uniqueSuggestions.map(p => <option key={p} value={p} />)}
            </datalist>
          )}
          {errors.project && <div className="text-[11px] text-red-500 mt-1">El proyecto es obligatorio</div>}
        </div>
        <div>
          <label className={labelClass}>Actividad *</label>
          <input
            className={inputClass(errors.activity)}
            placeholder="Descripción de la tarea"
            value={f.activity}
            onChange={e => setF({ ...f, activity: e.target.value })}
          />
          {errors.activity && <div className="text-[11px] text-red-500 mt-1">Describe la actividad</div>}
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
                  type="button"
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
              );
            })}
          </div>
        </div>
        <div>
          <label className={labelClass}>Tiempo previsto (h) *</label>
          <input
            className={inputClass(errors.estimatedHours)}
            type="number"
            min="0.5"
            step="0.5"
            placeholder="ej. 3"
            value={f.estimatedHours}
            onChange={e => setF({ ...f, estimatedHours: e.target.value })}
          />
          {errors.estimatedHours && <div className="text-[11px] text-red-500 mt-1">Indica el tiempo previsto</div>}
        </div>
        <div>
          <label className={labelClass}>Fecha</label>
          <input className={inputClass()} type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} />
        </div>
        {!hideStatus && (
          <div>
            <label className={labelClass}>Estado</label>
            <select
              className={inputClass()}
              value={f.status}
              onChange={e => setF({ ...f, status: e.target.value as Task['status'] })}
            >
              {Object.entries(STATUS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
        )}
        <div className={hideStatus ? "" : "sm:col-span-2"}>
          <label className={labelClass}>Notas (opcional)</label>
          <input className={inputClass()} placeholder="Contexto adicional..." value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} />
        </div>
      </div>
      <div className="flex gap-2 mt-4 justify-end">
        <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-200 bg-white cursor-pointer text-[13px] hover:bg-slate-50 transition-colors">Cancelar</button>
        <button type="button" onClick={submit} className="px-5 py-2 rounded-lg border-none bg-blue-500 text-white cursor-pointer text-[13px] font-bold hover:bg-blue-600 transition-colors">
          {isEditing ? "Guardar cambios" : "Guardar actividad"}
        </button>
      </div>
    </Card>
  );
}
