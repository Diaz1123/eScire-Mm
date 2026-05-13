"use client";

import { useAuth } from '@/hooks/use-auth';
import { useTasks } from '@/hooks/use-tasks';
import { CoordinatorPanel } from '@/components/dashboard/CoordinatorPanel';
import { LeaderDashboard } from '@/components/dashboard/LeaderDashboard';
import { useState } from 'react';

export default function Home() {
  const ObjectContext = useAuth();
  const { user, loading: authLoading, signIn, logOut } = ObjectContext;
  const { tasks, loading: tasksLoading, addTask, updateTask, deleteTask } = useTasks();

  const [simulatedRole, setSimulatedRole] = useState<'coordinator' | 'leader' | null>(null);

  if (authLoading || (user && tasksLoading)) {
    return <div className="flex items-center justify-center h-screen font-sans text-slate-500">Cargando eScire PM...</div>;
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4 font-sans text-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-sm w-full">
          <div className="text-4xl mb-4">⚡</div>
          <h1 className="text-2xl font-extrabold text-slate-900 mb-2 tracking-tight">eScire PM</h1>
          <p className="text-slate-500 text-sm mb-8">Control de actividades · esfuerzo · eficiencia</p>
          <button 
            onClick={signIn}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-sm"
          >
            Iniciar sesión con Google
          </button>
        </div>
      </div>
    );
  }

  const effectiveRole = simulatedRole || user.role;

  return (
    <div className="font-sans min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white px-6 py-3 flex items-center gap-4 flex-wrap">
        <div>
          <div className="font-extrabold text-lg tracking-tight">⚡ eScire PM</div>
          <div className="text-[11px] text-slate-400">Control de actividades · esfuerzo · eficiencia</div>
        </div>
        <div className="flex-1" />
        
        {user.role === 'leader' && (
          <div className="flex bg-slate-800 rounded-lg p-1 gap-0.5">
            {[["coordinator", "👤 Coordinador"], ["leader", "📊 Líder"]].map(([m, l]) => {
              const isActive = effectiveRole === m;
              return (
                <button 
                  key={m} 
                  onClick={() => setSimulatedRole(m as 'coordinator' | 'leader')} 
                  className={`px-4 py-1.5 rounded-md text-[13px] font-bold transition-all ${isActive ? "bg-blue-500 text-white" : "bg-transparent text-slate-400 hover:text-slate-200"}`}
                >
                  {l}
                </button>
              );
            })}
          </div>
        )}
        
        <div className="flex items-center gap-3 pl-4 border-l border-slate-700">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-bold">{user.name}</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">{effectiveRole}</div>
          </div>
          <button 
            onClick={logOut}
            className="text-slate-400 hover:text-white px-2 py-1 rounded text-sm transition-colors"
          >
            Salir
          </button>
        </div>
      </header>
      
      <main className="max-w-6xl mx-auto p-4 sm:p-6 pb-20">
        {effectiveRole === "coordinator" ? (
          <CoordinatorPanel 
            tasks={tasks} 
            onAdd={addTask} 
            onUpdate={updateTask} 
            onDelete={deleteTask} 
          />
        ) : (
          <LeaderDashboard tasks={tasks} />
        )}
      </main>
    </div>
  );
}
