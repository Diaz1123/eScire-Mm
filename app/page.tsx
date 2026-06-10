"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, AppUser } from '@/hooks/use-auth';
import { usePeopleByRole } from '@/hooks/use-users';
import { PROFILES, ProfileRole } from '@/lib/auth-profiles';

// Clases estáticas por acento (Tailwind no soporta clases construidas dinámicamente).
const ACCENT = {
  emerald: {
    ring: 'ring-emerald-500 border-emerald-500',
    badge: 'bg-emerald-600',
    button: 'bg-emerald-600 hover:bg-emerald-700',
    soft: 'bg-emerald-50 text-emerald-700',
  },
  blue: {
    ring: 'ring-blue-500 border-blue-500',
    badge: 'bg-blue-600',
    button: 'bg-blue-600 hover:bg-blue-700',
    soft: 'bg-blue-50 text-blue-700',
  },
  purple: {
    ring: 'ring-purple-500 border-purple-500',
    badge: 'bg-purple-600',
    button: 'bg-purple-600 hover:bg-purple-700',
    soft: 'bg-purple-50 text-purple-700',
  },
} as const;

export default function Home() {
  const { user, profileRole, loading, signInProfile, selectPerson, registerMember, logOut, authError } = useAuth();
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState<ProfileRole>('member');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newName, setNewName] = useState('');
  const [registering, setRegistering] = useState(false);

  // Personas seleccionables para el paso de identidad (miembro / coordinador).
  const pickerRole = profileRole && profileRole !== 'board' && !user ? profileRole : null;
  const { people, loading: peopleLoading } = usePeopleByRole(pickerRole);

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'board') router.push('/board');
      else if (user.role === 'coordinator') router.push('/coordinator');
      else router.push('/member');
    }
  }, [user, loading, router]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || submitting) return;
    setSubmitting(true);
    await signInProfile(selectedRole, password);
    setSubmitting(false);
    setPassword('');
  };

  const handleRegister = async () => {
    if (!newName.trim() || registering) return;
    setRegistering(true);
    const person = await registerMember(newName);
    if (person) selectPerson(person);
    setRegistering(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-slate-500 font-medium tracking-tight">Cargando...</div>
        </div>
      </div>
    );
  }

  // Paso 2: perfil desbloqueado, falta elegir identidad (miembro / coordinador).
  if (profileRole && !user && profileRole !== 'board') {
    const profile = PROFILES[profileRole];
    const accent = ACCENT[profile.accent as keyof typeof ACCENT];
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 max-w-md w-full">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest mb-6 ${accent.soft}`}>
            {profile.icon} {profile.label}
          </div>
          <h1 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">¿Quién eres?</h1>
          <p className="text-slate-500 mb-6 text-sm">
            {profileRole === 'coordinator'
              ? 'Selecciona tu nombre para ver el tablero de tu equipo.'
              : 'Selecciona tu nombre para cargar tus actividades.'}
          </p>

          {peopleLoading ? (
            <div className="text-slate-400 text-sm py-6 text-center">Cargando nombres…</div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1 mb-5">
              {people.map(p => (
                <button
                  key={p.uid}
                  onClick={() => selectPerson(p as AppUser)}
                  className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-3"
                >
                  <span className={`w-9 h-9 rounded-lg text-white flex items-center justify-center font-bold text-sm ${accent.badge}`}>
                    {p.name.charAt(0).toUpperCase()}
                  </span>
                  <span>
                    <span className="block font-bold text-slate-900 text-sm">{p.name}</span>
                    {p.team && <span className="block text-[11px] text-slate-400">{p.team}</span>}
                  </span>
                </button>
              ))}
              {people.length === 0 && (
                <div className="text-slate-400 text-sm py-4 text-center">Aún no hay nombres registrados.</div>
              )}
            </div>
          )}

          {profileRole === 'member' && (
            <div className="border-t border-slate-100 pt-5">
              <div className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">¿No estás en la lista?</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleRegister(); }}
                  placeholder="Escribe tu nombre completo"
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-500"
                />
                <button
                  onClick={handleRegister}
                  disabled={!newName.trim() || registering}
                  className={`px-4 py-2.5 rounded-xl text-white text-sm font-bold disabled:bg-slate-300 transition-colors ${accent.button}`}
                >
                  {registering ? '…' : 'Registrarme'}
                </button>
              </div>
            </div>
          )}

          {authError && (
            <div className="mt-4 p-3 bg-red-50 text-red-600 text-[12px] rounded-xl border border-red-100">{authError}</div>
          )}

          <button
            onClick={logOut}
            className="mt-6 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
          >
            ← Cambiar de perfil
          </button>
        </div>
      </div>
    );
  }

  // Paso 1: selección de perfil + contraseña.
  if (!profileRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
        <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-100 max-w-md w-full">
          <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6 shadow-lg rotate-3">🚀</div>
          <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight text-center">eScire Mm</h1>
          <p className="text-slate-500 mb-8 text-sm leading-relaxed text-center">
            Plataforma de gestión de actividades y métricas de rendimiento.
          </p>

          <form onSubmit={handleUnlock}>
            <div className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Perfil</div>
            <div className="space-y-2 mb-6">
              {(Object.values(PROFILES)).map(p => {
                const accent = ACCENT[p.accent as keyof typeof ACCENT];
                const active = selectedRole === p.role;
                return (
                  <button
                    type="button"
                    key={p.role}
                    onClick={() => setSelectedRole(p.role)}
                    className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all flex items-center gap-3 ${
                      active ? `${accent.ring} ring-1 bg-slate-50/50` : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-2xl">{p.icon}</span>
                    <span className="flex-1">
                      <span className="block font-bold text-slate-900 text-sm">{p.label}</span>
                      <span className="block text-[11px] text-slate-400">{p.description}</span>
                    </span>
                    <span className={`w-4 h-4 rounded-full border-2 ${active ? `${accent.badge} border-transparent` : 'border-slate-300'}`} />
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">Contraseña del perfil</div>
            <div className="relative mb-4">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••-••••-••••-••••"
                autoComplete="current-password"
                className="w-full px-4 py-3 pr-12 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-500 font-mono tracking-wider"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            {authError && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 text-[12px] rounded-xl border border-red-100">{authError}</div>
            )}

            <button
              type="submit"
              disabled={!password || submitting}
              className={`w-full text-white font-bold py-3.5 px-6 rounded-2xl transition-all shadow-lg disabled:bg-slate-300 disabled:shadow-none ${ACCENT[PROFILES[selectedRole].accent as keyof typeof ACCENT].button}`}
            >
              {submitting ? 'Verificando…' : `Entrar como ${PROFILES[selectedRole].label}`}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Sesión completa: redirigiendo al panel del perfil.
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-slate-400 font-bold animate-pulse uppercase tracking-widest text-xs">Redirigiendo a tu perfil...</div>
    </div>
  );
}
