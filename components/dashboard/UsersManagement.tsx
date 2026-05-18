"use client";

import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { useUsers } from '@/hooks/use-users';

const COORDINADORES_SEED = [
  'Denisse Parra',
  'Olivia Flores',
  'Epsom Segura',
  'Susana Luna',
  'Manuel Hernández',
  'Germán Díaz',
];

export function UsersManagement() {
  const { users, loading, updateUserRole, updateUserAreaTeam, updateUserCoordinator, createCoordinator } = useUsers();
  const [search, setSearch] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);

  const existingUids = useMemo(() => new Set(users.map(u => u.uid)), [users]);
  const autoSeeded = useRef(false);

  const seedCoordinators = async () => {
    setSeeding(true);
    setSeedMsg(null);
    let added = 0;
    for (const name of COORDINADORES_SEED) {
      const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '_');
      const uid = `coord_${slug}`;
      if (!existingUids.has(uid)) {
        await createCoordinator(name);
        added++;
      }
    }
    setSeeding(false);
    setSeedMsg(added > 0 ? `✅ ${added} coordinador${added !== 1 ? 'es' : ''} cargado${added !== 1 ? 's' : ''} correctamente.` : 'ℹ️ Todos los coordinadores ya existen.');
  };

  useEffect(() => {
    if (loading || autoSeeded.current) return;
    const hasCoordinator = users.some(u => u.role === 'coordinator');
    if (!hasCoordinator) {
      autoSeeded.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      seedCoordinators();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, users]);

  const coordinators = useMemo(
    () => users.filter(u => u.role === 'coordinator' || u.role === 'board'),
    [users]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.area || '').toLowerCase().includes(q) ||
      (u.team || '').toLowerCase().includes(q)
    );
  }, [users, search]);

  if (loading) {
    return <div className="text-sm text-slate-400 p-4">Cargando usuarios...</div>;
  }

  return (
    <Card className="p-5 mt-6 border-blue-100 bg-blue-50/30">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <div className="font-bold text-[15px] text-slate-900 flex items-center gap-2">
          <span>👑</span> Gestión Organizacional (Usuarios, Roles, Equipos y Coordinadores)
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={seedCoordinators}
            disabled={seeding}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[12px] font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            {seeding ? 'Cargando…' : '⬆️ Cargar coordinadores'}
          </button>
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre, email, área o equipo…"
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[12px] outline-none focus:border-blue-500 min-w-[260px]"
          />
        </div>
      </div>
      {seedMsg && (
        <div className="mb-3 px-4 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[12px] text-slate-700">{seedMsg}</div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px] text-left">
          <thead>
            <tr className="bg-white border-b-2 border-slate-200">
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Nombre</th>
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Email</th>
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Área</th>
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Equipo</th>
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Coordinador</th>
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Rol</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u, i) => (
              <tr key={u.uid} className={`border-b border-slate-100 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                <td className="px-3.5 py-2.5 font-semibold text-slate-900">{u.name}</td>
                <td className="px-3.5 py-2.5 text-slate-500">{u.email}</td>
                <td className="px-3.5 py-2.5">
                  <input
                    type="text"
                    defaultValue={u.area || 'TI'}
                    onBlur={(e) => {
                      if (e.target.value !== u.area) updateUserAreaTeam(u.uid, e.target.value, u.team || 'General');
                    }}
                    className="border border-slate-200 rounded px-2 py-1 w-24 text-xs outline-none focus:border-blue-500 bg-white"
                  />
                </td>
                <td className="px-3.5 py-2.5">
                  <input
                    type="text"
                    defaultValue={u.team || 'General'}
                    onBlur={(e) => {
                      if (e.target.value !== u.team) updateUserAreaTeam(u.uid, u.area || 'TI', e.target.value);
                    }}
                    className="border border-slate-200 rounded px-2 py-1 w-32 text-xs outline-none focus:border-blue-500 bg-white"
                  />
                </td>
                <td className="px-3.5 py-2.5">
                  <select
                    value={u.coordinatorId || ''}
                    onChange={(e) => {
                      const id = e.target.value;
                      const c = coordinators.find(x => x.uid === id);
                      if (c) updateUserCoordinator(u.uid, c.uid, c.name);
                    }}
                    className="border border-slate-200 text-slate-700 text-[12px] rounded-md p-1 outline-none focus:border-blue-500 bg-white max-w-[180px]"
                  >
                    <option value="">— Sin coordinador —</option>
                    {coordinators
                      .filter(c => c.uid !== u.uid)
                      .map(c => <option key={c.uid} value={c.uid}>{c.name}</option>)}
                  </select>
                </td>
                <td className="px-3.5 py-2.5">
                  <select
                    value={u.role}
                    onChange={(e) => updateUserRole(u.uid, e.target.value as any)}
                    className={`border border-slate-200 text-[12px] font-bold rounded-md p-1 outline-none focus:border-blue-500 ${
                      u.role === 'board' ? 'bg-purple-100 text-purple-700' :
                      u.role === 'coordinator' ? 'bg-blue-100 text-blue-700' :
                      'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <option value="member">Miembro TI</option>
                    <option value="coordinator">Coordinador</option>
                    <option value="board">Junta/CEO</option>
                  </select>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-3.5 py-6 text-center text-slate-400">Sin resultados</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
