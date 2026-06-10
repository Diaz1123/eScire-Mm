"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { PROFILES, profileForEmail, BOARD_PERSON_UID, ProfileRole } from '@/lib/auth-profiles';

export type UserRole = ProfileRole;

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  area?: string;
  team?: string;
  coordinatorId?: string;
  coordinatorName?: string;
}

interface AuthContextType {
  /** Identidad de persona activa dentro del perfil (null hasta seleccionarla). */
  user: AppUser | null;
  /** Perfil desbloqueado con contraseña (null si no hay sesión). */
  profileRole: UserRole | null;
  loading: boolean;
  signInProfile: (role: UserRole, password: string) => Promise<boolean>;
  selectPerson: (person: AppUser) => void;
  registerMember: (name: string) => Promise<AppUser | null>;
  clearPerson: () => void;
  logOut: () => Promise<void>;
  authError: string | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profileRole: null,
  loading: true,
  signInProfile: async () => false,
  selectPerson: () => {},
  registerMember: async () => null,
  clearPerson: () => {},
  logOut: async () => {},
  authError: null,
});

const personKey = (role: UserRole) => `escire-mm.person.${role}`;

function loginErrorMessage(code: string): string {
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'Contraseña incorrecta. Verifica e inténtalo de nuevo.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
    case 'auth/network-request-failed':
      return 'Sin conexión. Revisa tu red e inténtalo de nuevo.';
    default:
      return 'No se pudo iniciar sesión (' + code + ').';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [personUid, setPersonUid] = useState<string | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [personLoading, setPersonLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const profileRole = profileForEmail(firebaseUser?.email);

  // Sesión de perfil (cuenta de servicio).
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      const role = profileForEmail(fbUser?.email);
      if (!role) {
        setPersonUid(null);
      } else if (role === 'board') {
        setPersonUid(BOARD_PERSON_UID);
      } else {
        setPersonUid(localStorage.getItem(personKey(role)));
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Identidad de persona: suscripción viva al doc seleccionado.
  useEffect(() => {
    if (!profileRole || !personUid) {
      setUser(null); // eslint-disable-line react-hooks/set-state-in-effect
      setPersonLoading(false);
      return;
    }

    setPersonLoading(true);
    const ref = doc(db, 'users', personUid);
    const unsubscribe = onSnapshot(ref, async (snap) => {
      if (!snap.exists()) {
        if (profileRole === 'board' && personUid === BOARD_PERSON_UID) {
          // Auto-reparación: el doc de la Junta debe existir siempre.
          await setDoc(ref, {
            uid: BOARD_PERSON_UID,
            name: 'Junta Directiva / CEO',
            email: '',
            role: 'board',
            area: 'Dirección',
            team: 'Junta',
            createdAt: new Date().toISOString(),
          }, { merge: true });
          return; // el snapshot se reemite con el doc creado
        }
        localStorage.removeItem(personKey(profileRole));
        setPersonUid(null);
        setUser(null);
        setPersonLoading(false);
        return;
      }

      const data = snap.data() as AppUser;
      // La identidad debe corresponder al perfil desbloqueado.
      const roleMatches =
        profileRole === 'board' ? data.role === 'board' :
        profileRole === 'coordinator' ? data.role === 'coordinator' :
        data.role === 'member';
      if (!roleMatches) {
        localStorage.removeItem(personKey(profileRole));
        setPersonUid(null);
        setUser(null);
        setPersonLoading(false);
        return;
      }

      setUser(data);
      setPersonLoading(false);
    }, (error) => {
      console.error('Person doc snapshot error:', error);
      setUser(null);
      setPersonLoading(false);
    });

    return () => unsubscribe();
  }, [profileRole, personUid]);

  const signInProfile = useCallback(async (role: UserRole, password: string): Promise<boolean> => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, PROFILES[role].email, password);
      return true;
    } catch (error: any) {
      setAuthError(loginErrorMessage(error.code || 'desconocido'));
      return false;
    }
  }, []);

  const selectPerson = useCallback((person: AppUser) => {
    const role = profileForEmail(auth.currentUser?.email);
    if (!role) return;
    localStorage.setItem(personKey(role), person.uid);
    setPersonUid(person.uid);
  }, []);

  const registerMember = useCallback(async (name: string): Promise<AppUser | null> => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const slug = trimmed.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '_');
    const uid = `person_${slug}`;
    const ref = doc(db, 'users', uid);
    try {
      const existing = await getDoc(ref);
      if (existing.exists()) {
        const data = existing.data() as AppUser;
        if (data.role !== 'member') {
          setAuthError('Ese nombre pertenece a un perfil de coordinación. Elige otro.');
          return null;
        }
        return data;
      }
      const newPerson: AppUser = {
        uid,
        email: '',
        name: trimmed,
        role: 'member',
        area: 'TI',
        team: 'General',
      };
      await setDoc(ref, { ...newPerson, createdAt: new Date().toISOString() });
      return newPerson;
    } catch (error: any) {
      console.error('Register member error:', error);
      setAuthError('No se pudo registrar el nombre. Inténtalo de nuevo.');
      return null;
    }
  }, []);

  const clearPerson = useCallback(() => {
    const role = profileForEmail(auth.currentUser?.email);
    if (role) localStorage.removeItem(personKey(role));
    setPersonUid(null);
    setUser(null);
  }, []);

  const logOut = useCallback(async () => {
    const role = profileForEmail(auth.currentUser?.email);
    if (role) localStorage.removeItem(personKey(role));
    setPersonUid(null);
    setUser(null);
    await signOut(auth);
  }, []);

  const loading = !authReady || personLoading;

  return (
    <AuthContext.Provider value={{ user, profileRole, loading, signInProfile, selectPerson, registerMember, clearPerson, logOut, authError }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
