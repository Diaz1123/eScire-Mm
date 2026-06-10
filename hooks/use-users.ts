"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase-utils';
import { useAuth, AppUser, UserRole } from './use-auth';

// Lista de personas por rol para los selectores de identidad del login.
// Se usa con el perfil ya autenticado pero antes de seleccionar persona,
// por eso no depende de `user` como useUsers.
export function usePeopleByRole(role: UserRole | null) {
  const [people, setPeople] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!role) {
      setPeople([]); // eslint-disable-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(collection(db, 'users'), where('role', '==', role));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs: AppUser[] = [];
      snapshot.forEach(d => docs.push({ ...d.data() } as AppUser));
      docs.sort((a, b) => a.name.localeCompare(b.name));
      setPeople(docs);
      setLoading(false);
    }, (error) => {
      console.error('People query error:', error);
      handleFirestoreError(error, OperationType.LIST, `users (role=${role})`);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [role]);

  return { people, loading };
}

export function useUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setUsers([]); // eslint-disable-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs: AppUser[] = [];
      snapshot.forEach(doc => {
        docs.push({ ...doc.data() } as AppUser);
      });
      setUsers(docs);
      setLoading(false);
    }, (error) => {
      console.error("Users query error:", error);
      setLoading(false);
      handleFirestoreError(error, OperationType.GET, 'users');
    });

    return () => unsubscribe();
  }, [user]);

  const updateUserRole = async (userId: string, newRole: UserRole) => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { role: newRole });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const updateUserAreaTeam = async (userId: string, area: string, team: string) => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { area, team });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const updateUserCoordinator = async (userId: string, coordinatorId: string, coordinatorName: string) => {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { coordinatorId, coordinatorName });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const createCoordinator = async (name: string) => {
    const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '_');
    const uid = `coord_${slug}`;
    try {
      const userRef = doc(db, 'users', uid);
      const newDoc: Record<string, unknown> = {
        uid,
        name,
        email: '',
        role: 'coordinator',
        area: 'TI',
        team: 'General',
        createdAt: new Date().toISOString(),
      };
      await setDoc(userRef, newDoc, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${uid}`);
    }
  };

  return { users, loading, updateUserRole, updateUserAreaTeam, updateUserCoordinator, createCoordinator };
}
