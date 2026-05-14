"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { useUsers } from '@/hooks/use-users';

export function UsersManagement() {
  const { users, loading, updateUserRole, updateUserAreaTeam } = useUsers();

  if (loading) {
    return <div className="text-sm text-slate-400 p-4">Cargando usuarios...</div>;
  }

  return (
    <Card className="p-5 mt-6 border-blue-100 bg-blue-50/30">
      <div className="font-bold text-[15px] text-slate-900 mb-4 flex items-center gap-2">
        <span>👑</span> Gestión Organizacional (Usuarios, Roles y Equipos)
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px] text-left">
          <thead>
            <tr className="bg-white border-b-2 border-slate-200">
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Nombre</th>
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Email</th>
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Área</th>
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Equipo</th>
              <th className="px-3.5 py-2.5 font-bold text-slate-500 text-[11px] uppercase tracking-wider">Rol Actual</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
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
                    className="border border-slate-200 rounded px-2 py-1 w-24 text-xs outline-none focus:border-blue-500"
                  />
                </td>
                <td className="px-3.5 py-2.5">
                  <input 
                    type="text" 
                    defaultValue={u.team || 'General'} 
                    onBlur={(e) => {
                      if (e.target.value !== u.team) updateUserAreaTeam(u.uid, u.area || 'TI', e.target.value);
                    }}
                    className="border border-slate-200 rounded px-2 py-1 w-32 text-xs outline-none focus:border-blue-500"
                  />
                </td>
                <td className="px-3.5 py-2.5">
                  <select 
                    value={u.role}
                    onChange={(e) => updateUserRole(u.uid, e.target.value as any)}
                    className={`border border-slate-200 text-slate-700 text-[12px] font-bold rounded-md p-1 outline-none focus:border-blue-500 ${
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
          </tbody>
        </table>
      </div>
    </Card>
  );
}
