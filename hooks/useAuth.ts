'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { hydrateAuth } from '@/store/slices/authSlice';

interface UseAuthOptions {
  requireAuth?: boolean;
}

export function useAuth(options?: UseAuthOptions) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { currentUser, isAuthenticated, loading, error } = useAppSelector((s) => s.auth);

  useEffect(() => {
    dispatch(hydrateAuth());
  }, [dispatch]);

  useEffect(() => {
    if (loading) return;

    if (options?.requireAuth === true && !isAuthenticated) {
      router.replace('/login');
    }

    if (options?.requireAuth === false && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, loading, options?.requireAuth, router]);

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  const canManageProject = (ownerId: string): boolean => {
    if (!currentUser) return false;
    return isAdmin || currentUser.id === ownerId;
  };

  const canEditTask = (assignedUserId: string | null, projectOwnerId: string): boolean => {
    if (!currentUser) return false;
    if (isAdmin || isManager) return true;
    return currentUser.id === assignedUserId || currentUser.id === projectOwnerId;
  };

  return {
    currentUser,
    isAuthenticated,
    loading,
    error,
    isAdmin,
    isManager,
    canManageProject,
    canEditTask,
  };
}
