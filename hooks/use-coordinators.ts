"use client";

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase-utils';
import { useAuth, AppUser } from './use-auth';

// Lightweight hook to fetch the list of users that can act as a coordinator
// (role === 'coordinator' OR role === 'board'). Used by members to declare
// who their coordinator is without having to load every user in the org.
export function useCoordinators() {
  const { user } = useAuth();
  const [coordinators, setCoordinators] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setCoordinators([]); // eslint-disable-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'users'),
      where('role', 'in', ['coordinator', 'board'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs: AppUser[] = [];
      snapshot.forEach(doc => docs.push({ ...doc.data() } as AppUser));
      docs.sort((a, b) => a.name.localeCompare(b.name));
      setCoordinators(docs);
      setLoading(false);
    }, (error) => {
      console.error('Coordinators query error:', error);
      setLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'users (coordinators)');
    });

    return () => unsubscribe();
  }, [user]);

  return { coordinators, loading };
}
