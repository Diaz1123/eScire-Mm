"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase-utils';

export type UserRole = 'member' | 'coordinator' | 'board';

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  area?: string;
  team?: string;
}

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logOut: () => Promise<void>;
  authError: string | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: async () => {},
  logOut: async () => {},
  authError: null,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            const userData = userDoc.data() as AppUser;
            // Bypass temporal para asegurar que Germán tenga acceso total
            if (firebaseUser.email === 'germandiazhernandez@gmail.com') {
              userData.role = 'board';
            }
            setUser(userData);
          } else {
            const newUser: AppUser = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              name: firebaseUser.displayName || 'Usuario',
              role: firebaseUser.email === 'germandiazhernandez@gmail.com' ? 'board' : 'member',
              area: firebaseUser.email === 'germandiazhernandez@gmail.com' ? 'Dirección' : 'TI',
              team: firebaseUser.email === 'germandiazhernandez@gmail.com' ? 'Junta' : 'General',
            };
            await setDoc(userDocRef, { ...newUser, createdAt: new Date().toISOString() });
            setUser(newUser);
          }
        } catch (error: any) {
          console.error('Auth setup error:', error.code, error.message);
          setAuthError('[ERROR ' + (error.code || 'UNKNOWN') + '] ' + (error.message || 'Error al acceder a la base de datos.'));
          setLoading(false);
          return;
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error('Sign in error:', error);
      setAuthError('Error al abrir la ventana de Google: ' + (error.message || 'Inténtalo de nuevo.'));
    }
  };

  const logOut = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, logOut, authError }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
