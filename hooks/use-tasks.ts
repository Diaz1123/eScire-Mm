"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase-utils';
import { useAuth, UserRole } from './use-auth';

export interface Task {
  id: string;
  userId: string;
  userName: string;
  team: string;
  area: string;
  project: string;
  activity: string;
  effort: 'XS' | 'S' | 'M' | 'L' | 'XL';
  estimatedHours: number;
  actualHours?: number;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  date: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      const t = setTimeout(() => {
        setTasks([]);
        setLoading(false);
      }, 0);
      return () => clearTimeout(t);
    }

    let q;
    if (user.role === 'leader') {
      // Leaders can see all tasks. The list rule needs to allow it.
      q = query(collection(db, 'tasks'));
    } else {
      q = query(collection(db, 'tasks'), where('userId', '==', user.uid));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs: Task[] = [];
      snapshot.forEach(doc => {
        docs.push({ id: doc.id, ...doc.data() } as Task);
      });
      setTasks(docs);
      setLoading(false);
    }, (error) => {
      console.error("Task query error:", error);
      setLoading(false);
      handleFirestoreError(error, OperationType.GET, 'tasks');
    });

    return () => unsubscribe();
  }, [user]);

  const addTask = async (task: Omit<Task, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'coordinatorName'>) => {
    if (!user) return;
    try {
      const newTaskRef = doc(collection(db, 'tasks'));
      const newTask = {
        ...task,
        userId: user.uid,
        userName: user.name,
        team: user.team || 'General',
        area: user.area || 'TI',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await setDoc(newTaskRef, newTask);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'tasks');
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `tasks/${taskId}`);
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `tasks/${taskId}`);
    }
  };

  return { tasks, loading, addTask, updateTask, deleteTask };
}
