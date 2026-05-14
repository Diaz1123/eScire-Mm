"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/hooks/use-auth';
import { useCoordinators } from '@/hooks/use-coordinators';
import { useUsers } from '@/hooks/use-users';

/**
 * Pequeño panel que muestra al miembro quién es su coordinador
 * y le permite declarar / cambiar esta selección.
 * Si todavía no lo declaró, aparece como banner llamando a la acción.
 */
export function CoordinatorPicker() {
  const { user } = useAuth();
  const { coordinators, loading } = useCoordinators();
  const { updateUserCoordinator } = useUsers();
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string>(user?.coordinatorId || '');

  if (!user) return null;

  const handleSave = async () => {
    if (!selected) return;
    const c = coordinators.find(x => x.uid === selected);
    if (!c) return;
    await updateUserCoordinator(user.uid, c.uid, c.name);
    setEditing(false);
    // The auth context subscribes to the user doc, so the new coordinator
    // will reflect automatically on the next snapshot.
  };

  const hasCoordinator = Boolean(user.coordinatorId && user.coordinatorName);
  const filteredCoordinators = coordinators.filter(c => c.uid !== user.uid);

  return (
    <Card
      className={`p-4 px-5 mb-4 border-l-4 ${
        hasCoordinator ? 'border-l-emerald-500 bg-emerald-50/40' : 'border-l-amber-500 bg-amber-50/40'
      }`}
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <div className="text-[11px] font-black uppercase tracking-widest text-slate-500">Mi coordinador</div>
          {hasCoordinator ? (
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              👤 {user.coordinatorName}
            </div>
          ) : (
            <div className="text-sm font-semibold text-amber-700 mt-0.5">
              ⚠️ Aún no has declarado a tu coordinador
            </div>
          )}
          <div className="text-[11px] text-slate-500 mt-0.5">
            {hasCoordinator
              ? 'Las nuevas actividades se asignarán a su panel.'
              : 'Selecciónalo para que tus actividades aparezcan en su tablero.'}
          </div>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => { setEditing(true); setSelected(user.coordinatorId || ''); }}
            className={`px-4 py-1.5 rounded-lg text-[12px] font-bold transition-colors ${
              hasCoordinator
                ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                : 'bg-amber-500 text-white hover:bg-amber-600'
            }`}
          >
            {hasCoordinator ? 'Cambiar' : 'Declarar ahora'}
          </button>
        )}
      </div>

      {editing && (
        <div className="mt-4 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
          <select
            value={selected}
            onChange={e => setSelected(e.target.value)}
            disabled={loading}
            className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white outline-none focus:border-blue-500"
          >
            <option value="">{loading ? 'Cargando…' : 'Selecciona un coordinador'}</option>
            {filteredCoordinators.map(c => (
              <option key={c.uid} value={c.uid}>
                {c.name}{c.team ? ` · ${c.team}` : ''}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-[13px] hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!selected}
              className="px-4 py-2 rounded-lg bg-blue-500 disabled:bg-slate-200 text-white text-[13px] font-bold hover:bg-blue-600"
            >
              Guardar
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
