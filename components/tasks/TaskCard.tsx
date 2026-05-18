"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { Badge } from '@/components/ui/Badge';
import { STATUS } from '@/lib/constants';
import { Task } from '@/hooks/use-tasks';
import { TaskForm } from './TaskForm';

interface TaskCardProps {
  task: Task;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDelete: (id: string) => void;
  projectSuggestions?: string[];
}

export function TaskCard({ task, onUpdate, onDelete, projectSuggestions = [] }: TaskCardProps) {
  const [logging, setLogging] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [hrs, setHrs] = useState(task.actualHours?.toString() || "");

  const logTime = () => {
    if (!hrs) return;
    onUpdate(task.id, { actualHours: parseFloat(hrs), status: "completed" });
    setLogging(false);
  };

  const handleEdit = (data: Omit<Task, 'id' | 'userId' | 'userName' | 'team' | 'area' | 'coordinatorId' | 'coordinatorName' | 'createdAt' | 'updatedAt'>) => {
    onUpdate(task.id, {
      pais: data.pais,
      institucion: data.institucion,
      tipoProyecto: data.tipoProyecto,
      tipoServicio: data.tipoServicio,
      project: data.project,
      activity: data.activity,
      effort: data.effort,
      estimatedHours: data.estimatedHours,
      notes: data.notes,
      date: data.date,
      status: data.status,
    });
    setEditing(false);
  };

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }
    onDelete(task.id);
  };

  const eff = task.actualHours ? Math.round(task.estimatedHours / task.actualHours * 100) : null;
  const effColor = eff ? (eff >= 100 ? "#10b981" : "#ef4444") : null;

  if (editing) {
    return (
      <TaskForm
        onSubmit={handleEdit}
        onCancel={() => setEditing(false)}
        initialData={task}
        isEditing
        projectSuggestions={projectSuggestions}
      />
    );
  }

  return (
    <Card className="p-4 mb-2.5">
      <div className="flex items-start gap-3 flex-col sm:flex-row">
        <div className="flex-1 min-w-0 w-full sm:w-auto">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="font-bold text-[13px] text-blue-500">{task.project}</span>
            <Pill size={task.effort} small />
            <Badge status={task.status as keyof typeof STATUS} />
            {task.pais && <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded font-bold">{task.pais === 'España' ? '🇪🇸' : '🇲🇽'} {task.pais}</span>}
            {task.tipoProyecto && <span className="text-[10px] px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded font-bold">{task.tipoProyecto}</span>}
            {task.tipoServicio && <span className="text-[10px] px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded font-bold">{task.tipoServicio}</span>}
          </div>
          {task.institucion && <div className="text-[11px] text-slate-400 mb-1">🏛 {task.institucion}</div>}
          <div className="text-sm text-slate-900 mb-1.5 font-medium">{task.activity}</div>
          <div className="flex gap-4 text-xs text-slate-500 flex-wrap">
            <span>⏱ Previsto: <strong className="text-slate-700">{task.estimatedHours}h</strong></span>
            {task.actualHours && <span>✅ Real: <strong className="text-slate-700">{task.actualHours}h</strong></span>}
            {eff !== null && <span style={{ color: effColor! }} className="font-bold">{eff >= 100 ? "🎯" : "⚠️"} Eficiencia: {eff}%</span>}
            <span className="text-slate-400">📅 {task.date}</span>
          </div>
          {task.notes && <div className="text-xs text-slate-400 mt-1.5">📝 {task.notes}</div>}
        </div>
        <div className="flex flex-col gap-1.5 sm:items-end w-full sm:w-auto mt-2 sm:mt-0 shrink-0">
          {task.status !== "completed" && (
            <div className="flex gap-1 flex-wrap sm:justify-end">
              {Object.entries(STATUS).filter(([s]) => s !== task.status && s !== "completed").map(([s, cfg]) => (
                <button
                  key={s}
                  onClick={() => onUpdate(task.id, { status: s as any })}
                  style={{ border: `1px solid ${cfg.color}44`, color: cfg.color }}
                  className="px-2 py-0.5 text-[11px] rounded-md bg-white cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  {cfg.icon} {cfg.label}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-1">
            <button
              onClick={() => setEditing(true)}
              className="px-2.5 py-1 text-[11px] rounded-md border border-slate-200 bg-white text-slate-500 cursor-pointer font-bold hover:bg-slate-50 transition-colors"
            >
              ✏️ Editar
            </button>
            {task.status !== "completed" && (
              <button
                onClick={() => setLogging(!logging)}
                className="px-2.5 py-1 text-[11px] rounded-md border border-blue-500 bg-blue-50 text-blue-500 cursor-pointer font-bold hover:bg-blue-100 transition-colors"
              >
                ⏱ Registrar
              </button>
            )}
            <button
              onClick={handleDelete}
              className={`px-2 py-1 text-[11px] rounded-md border cursor-pointer transition-colors ${
                confirmDelete
                  ? 'border-red-500 bg-red-500 text-white font-bold hover:bg-red-600'
                  : 'border-red-200 bg-red-50 text-red-500 hover:bg-red-100'
              }`}
            >
              {confirmDelete ? '¿Seguro? Clic para confirmar' : '✕'}
            </button>
          </div>
        </div>
      </div>
      {logging && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
          <span className="text-[13px] text-slate-500">Tiempo real (h):</span>
          <input
            type="number"
            min="0.5"
            step="0.5"
            value={hrs}
            onChange={e => setHrs(e.target.value)}
            className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-green-500"
          />
          <button
            onClick={logTime}
            className="px-3.5 py-1.5 rounded-lg border-none bg-green-500 text-white cursor-pointer text-[13px] font-bold hover:bg-green-600 transition-colors"
          >
            ✓ Confirmar
          </button>
        </div>
      )}
    </Card>
  );
}
