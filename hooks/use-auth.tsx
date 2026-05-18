"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, Unsubscribe } from 'firebase/firestore';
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
  coordinatorId?: string;
  coordinatorName?: string;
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
    let userDocUnsub: Unsubscribe | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      // Tear down any previous user-doc subscription whenever auth changes.
      if (userDocUnsub) { userDocUnsub(); userDocUnsub = null; }

      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const initialDoc = await getDoc(userDocRef);

        if (!initialDoc.exists()) {
          const newUser: AppUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            name: firebaseUser.displayName || 'Usuario',
            role: firebaseUser.email === 'germandiazhernandez1123@gmail.com' ? 'board' : 'member',
            area: firebaseUser.email === 'germandiazhernandez1123@gmail.com' ? 'Dirección' : 'TI',
            team: firebaseUser.email === 'germandiazhernandez1123@gmail.com' ? 'Junta' : 'General',
          };
          await setDoc(userDocRef, { ...newUser, createdAt: new Date().toISOString() });
        }

        // Subscribe to live updates of the user doc so that role / coordinator
        // changes propagate to the UI immediately.
        userDocUnsub = onSnapshot(userDocRef, (snap) => {
          if (!snap.exists()) {
            setUser(null);
            setLoading(false);
            return;
          }
          const data = snap.data() as AppUser;
          if (firebaseUser.email === 'germandiazhernandez1123@gmail.com') {
            if (data.role !== 'board') {
              updateDoc(userDocRef, { role: 'board', area: 'Dirección', team: 'Junta' }).catch(() => {});
            }
            data.role = 'board';
          }
          setUser(data);
          setLoading(false);
        }, (error) => {
          console.error('User doc snapshot error:', error);
          handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
          setLoading(false);
        });
      } catch (error: any) {
        console.error('Auth setup error:', error.code, error.message);
        setAuthError('[ERROR ' + (error.code || 'UNKNOWN') + '] ' + (error.message || 'Error al acceder a la base de datos.'));
        setLoading(false);
      }
    });

    return () => {
      if (userDocUnsub) userDocUnsub();
      unsubscribe();
    };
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
