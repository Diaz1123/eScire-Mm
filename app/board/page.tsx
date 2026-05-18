"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useTasks } from '@/hooks/use-tasks';
import { BoardDashboard } from '@/components/dashboard/BoardDashboard';

export default function BoardPage() {
  const { user, loading: authLoading, logOut } = useAuth();
  const { tasks, loading: tasksLoading } = useTasks();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/');
      } else if (user.role !== 'board') {
        router.push(user.role === 'coordinator' ? '/coordinator' : '/member');
      }
    }
  }, [user, authLoading, router]);

  if (authLoading || !user || user.role !== 'board') {
    return <div className="p-10 text-center">Cargando...</div>;
  }

  return (
    <div className="max-w-[1200px] mx-auto p-4 sm:p-6 lg:p-8">
      <header className="flex justify-between items-center mb-8 bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-md ring-1 ring-slate-200/60 sticky top-4 z-10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-purple-600 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-lg shadow-purple-500/30">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-slate-900">{user.name}</div>
            <div className="text-[9px] font-black px-2.5 py-0.5 bg-gradient-to-r from-purple-50 to-violet-50 text-purple-700 rounded-full inline-block mt-1 uppercase tracking-[0.15em] border border-purple-200/80 shadow-sm">
              Junta Directiva / CEO
            </div>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <button onClick={() => router.push('/coordinator')} className="text-[10px] font-bold text-blue-500 hover:underline">Ver Vista Coordinador</button>
          <button onClick={() => router.push('/member')} className="text-[10px] font-bold text-emerald-500 hover:underline">Ver Vista Miembro</button>
          <button onClick={() => router.push('/')} className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors pl-4 border-l border-slate-200">
            Inicio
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
        <div className="py-20 flex justify-center text-slate-400 font-medium">Cargando panorama global...</div>
      ) : (
        <BoardDashboard tasks={tasks} />
      )}
    </div>
  );
}
