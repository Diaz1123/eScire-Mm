"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useTasks } from '@/hooks/use-tasks';
import { MemberPanel } from '@/components/dashboard/MemberPanel';

export default function MemberPage() {
  const { user, loading: authLoading } = useAuth();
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
      <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 text-white rounded-lg flex items-center justify-center font-bold text-xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-slate-900">{user.name}</div>
            <div className="text-[10px] font-black px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md inline-block mt-1 uppercase tracking-widest border border-emerald-100">
              Miembro TI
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
