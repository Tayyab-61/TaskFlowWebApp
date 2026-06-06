import { useMemo } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchTasks, createTask, updateTask, deleteTask } from '@/store/slices/tasksSlice';
import { CreateTaskDTO, UpdateTaskDTO, TaskPriority } from '@/types';

const PRIORITY_ORDER: Record<TaskPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function useTasks() {
  const dispatch = useAppDispatch();
  const { items, loading, error, filters, sortBy, sortOrder, viewMode } = useAppSelector((s) => s.tasks);
  const currentUser = useAppSelector((s) => s.auth.currentUser);

  const filteredAndSortedTasks = useMemo(() => {
    let result = [...items];

    if (filters.status && filters.status !== 'all') {
      result = result.filter((t) => t.status === filters.status);
    }
    if (filters.priority && filters.priority !== 'all') {
      result = result.filter((t) => t.priority === filters.priority);
    }
    if (filters.projectId && filters.projectId !== 'all') {
      result = result.filter((t) => t.projectId === filters.projectId);
    }
    if (filters.assignedUserId && filters.assignedUserId !== 'all') {
      result = result.filter((t) => t.assignedUserId === filters.assignedUserId);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'dueDate') {
        cmp = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (sortBy === 'priority') {
        cmp = PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
      } else {
        cmp = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [items, filters, sortBy, sortOrder]);

  const myTasks = useMemo(() => {
    if (!currentUser) return filteredAndSortedTasks;
    if (currentUser.role === 'admin' || currentUser.role === 'manager') return filteredAndSortedTasks;
    return filteredAndSortedTasks.filter((t) => t.assignedUserId === currentUser.id);
  }, [filteredAndSortedTasks, currentUser]);

  return {
    tasks: items,
    filteredTasks: myTasks,
    loading,
    error,
    filters,
    sortBy,
    sortOrder,
    viewMode,
    load: () => dispatch(fetchTasks()),
    create: (data: CreateTaskDTO) => dispatch(createTask(data)),
    update: (id: string, data: UpdateTaskDTO) => dispatch(updateTask({ id, data })),
    remove: (id: string) => dispatch(deleteTask(id)),
  };
}
