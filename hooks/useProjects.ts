import { useMemo } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchProjects, createProject, updateProject, deleteProject } from '@/store/slices/projectsSlice';
import { CreateProjectDTO, UpdateProjectDTO } from '@/types';

export function useProjects() {
  const dispatch = useAppDispatch();
  const { items, loading, error, filters, selectedProject } = useAppSelector((s) => s.projects);
  const currentUser = useAppSelector((s) => s.auth.currentUser);

  const filteredProjects = useMemo(() => {
    return items
      .filter((p) => {
        if (filters.status !== 'all' && p.status !== filters.status) return false;
        if (filters.search) {
          const q = filters.search.toLowerCase();
          if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
        }
        return true;
      });
  }, [items, filters]);

  return {
    projects: items,
    filteredProjects,
    selectedProject,
    loading,
    error,
    filters,
    load: () => dispatch(fetchProjects()),
    create: (data: CreateProjectDTO) =>
      dispatch(createProject({ ...data, ownerId: currentUser?.id ?? 'u1' })),
    update: (id: string, data: UpdateProjectDTO) => dispatch(updateProject({ id, data })),
    remove: (id: string) => dispatch(deleteProject(id)),
  };
}
