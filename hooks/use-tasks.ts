"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase-utils';
import { useAuth } from './use-auth';

export interface Task {
  id: string;
  userId: string;
  userName: string;
  team: string;
  area: string;
  pais?: 'España' | 'México';
  institucion?: string;
  tipoProyecto?: string;
  tipoServicio?: 'Implementación' | 'Soporte';
  project: string;
  activity: string;
  effort: 'XS' | 'S' | 'M' | 'L' | 'XL';
  estimatedHours: number;
  actualHours?: number;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  date: string;
  notes?: string;
  coordinatorId?: string;
  coordinatorName?: string;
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
    if (user.role === 'board') {
      q = query(collection(db, 'tasks'));
    } else if (user.role === 'coordinator') {
      // Coordinators see all tasks; filtering by their members is done client-side
      // to support tasks created before coordinatorId was tracked (legacy team fallback).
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

  const addTask = async (task: Omit<Task, 'id' | 'userId' | 'userName' | 'team' | 'area' | 'coordinatorId' | 'coordinatorName' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return;
    try {
      const newTaskRef = doc(collection(db, 'tasks'));
      const newTask: Omit<Task, 'id'> = {
        ...task,
        userId: user.uid,
        userName: user.name,
        team: user.team || 'General',
        area: user.area || 'TI',
        coordinatorId: user.coordinatorId,
        coordinatorName: user.coordinatorName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      // Firestore rejects undefined values; strip them.
      const sanitized: Record<string, unknown> = {};
      Object.entries(newTask).forEach(([k, v]) => { if (v !== undefined) sanitized[k] = v; });
      await setDoc(newTaskRef, sanitized);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'tasks');
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      const sanitized: Record<string, unknown> = { updatedAt: new Date().toISOString() };
      Object.entries(updates).forEach(([k, v]) => { if (v !== undefined) sanitized[k] = v; });
      await updateDoc(taskRef, sanitized);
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
