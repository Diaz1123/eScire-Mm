"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useTasks } from '@/hooks/use-tasks';
import { MemberPanel } from '@/components/dashboard/MemberPanel';

export default function MemberPage() {
  const { user, loading: authLoading, logOut } = useAuth();
  const { tasks, loading: tasksLoading, addTask, updateTask, deleteTask } = useTasks();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return <div className="p-10 text-center">Cargando...</div>;
  }

  return (
    <div className="max-w-[1200px] mx-auto p-4 sm:p-6 lg:p-8">
      <header className="flex justify-between items-center mb-8 bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-md ring-1 ring-slate-200/60 sticky top-4 z-10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-emerald-600 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-lg shadow-emerald-500/30">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-slate-900">{user.name}</div>
            <div className={`text-[9px] font-black px-2.5 py-0.5 rounded-full inline-block mt-1 uppercase tracking-[0.15em] shadow-sm border ${
              user.role === 'board' ? 'bg-gradient-to-r from-purple-50 to-violet-50 text-purple-700 border-purple-200/80' :
              user.role === 'coordinator' ? 'bg-gradient-to-r from-blue-50 to-sky-50 text-blue-700 border-blue-200/80' :
              'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 border-emerald-200/80'
            }`}>
              {user.role === 'board' ? 'Junta / CEO' : user.role === 'coordinator' ? 'Coordinador' : 'Miembro TI'}
            </div>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          {user.role === 'board' && (
            <button onClick={() => router.push('/board')} className="text-[10px] font-bold text-purple-600 hover:underline">Ir a Vista Junta</button>
          )}
          <button onClick={() => router.push('/')} className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors pl-4 border-l border-slate-200">
            Volver al Inicio
          </button>
          <button
            onClick={() => { logOut(); router.push('/'); }}
            className="text-xs font-bold text-red-400 hover:text-red-600 transition-colors pl-4 border-l border-slate-200"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {tasksLoading ? (
        <div className="py-20 flex justify-center text-slate-400 font-medium">Cargando actividades...</div>
      ) : (
        <MemberPanel tasks={tasks} onAdd={addTask} onUpdate={updateTask} onDelete={deleteTask} />
      )}
    </div>
  );
}
