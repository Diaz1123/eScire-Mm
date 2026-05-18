"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useTasks } from '@/hooks/use-tasks';
import { CoordinatorDashboard } from '@/components/dashboard/CoordinatorDashboard';

export default function CoordinatorPage() {
  const { user, loading: authLoading, logOut } = useAuth();
  const { tasks, loading: tasksLoading } = useTasks();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/');
      } else if (user.role === 'member') {
        router.push('/member');
      }
    }
  }, [user, authLoading, router]);

  if (authLoading || !user || user.role === 'member') {
    return <div className="p-10 text-center">Cargando...</div>;
  }

  return (
    <div className="max-w-[1200px] mx-auto p-4 sm:p-6 lg:p-8">
      <header className="flex justify-between items-center mb-8 bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-md ring-1 ring-slate-200/60 sticky top-4 z-10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-lg shadow-blue-500/30">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-slate-900">{user.name}</div>
            <div className="text-[9px] font-black px-2.5 py-0.5 bg-gradient-to-r from-blue-50 to-sky-50 text-blue-700 rounded-full inline-block mt-1 uppercase tracking-[0.15em] border border-blue-200/80 shadow-sm">
              Coordinador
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
        <div className="py-20 flex justify-center text-slate-400 font-medium">Cargando dashboard...</div>
      ) : (
        <CoordinatorDashboard tasks={tasks} />
      )}
    </div>
  );
}
