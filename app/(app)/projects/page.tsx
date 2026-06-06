'use client';

import { useEffect, useState, useCallback } from 'react';
import { Plus, FolderKanban } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchProjects, createProject, updateProject, deleteProject, setStatusFilter, setSearchFilter } from '@/store/slices/projectsSlice';
import { fetchTasks } from '@/store/slices/tasksSlice';
import { useProjects } from '@/hooks/useProjects';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { userService } from '@/services/userService';
import { Project, User } from '@/types';
import { ProjectSchema } from '@/lib/validators';
import ProjectCard from '@/components/projects/ProjectCard';
import ProjectFilters from '@/components/projects/ProjectFilters';
import ProjectForm from '@/components/projects/ProjectForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import SearchInput from '@/components/common/SearchInput';
import EmptyState from '@/components/common/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';

export default function ProjectsPage() {
  const dispatch = useAppDispatch();
  const { filteredProjects, loading, filters } = useProjects();
  const { items: tasks } = useAppSelector((s) => s.tasks);
  const { isAdmin, isManager, currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const debouncedSearch = useDebounce(searchValue, 300);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchTasks());
    userService.getUsers().then(setUsers);
  }, [dispatch]);

  useEffect(() => {
    dispatch(setSearchFilter(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  const getProjectMembers = useCallback((memberIds: string[]) =>
    users.filter((u) => memberIds.includes(u.id)), [users]);

  const handleCreate = async (data: ProjectSchema) => {
    await dispatch(createProject({ ...data, ownerId: currentUser?.id ?? 'u1' }));
    setShowCreateModal(false);
  };

  const handleUpdate = async (data: ProjectSchema) => {
    if (!editingProject) return;
    await dispatch(updateProject({ id: editingProject.id, data }));
    setEditingProject(null);
  };

  const handleDelete = async () => {
    if (!deletingProject) return;
    await dispatch(deleteProject(deletingProject.id));
    setDeletingProject(null);
  };

  const canManage = isAdmin || isManager;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Projects</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''}</p>
        </div>
        {canManage && (
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4" /> New Project
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={searchValue}
          onChange={setSearchValue}
          placeholder="Search projects..."
          className="sm:w-64"
        />
        <ProjectFilters
          status={filters.status}
          onStatusChange={(s) => dispatch(setStatusFilter(s))}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-8 w-8" />}
          title="No projects found"
          description={filters.search ? 'Try adjusting your search or filters.' : 'Create your first project to get started.'}
          action={canManage ? <Button onClick={() => setShowCreateModal(true)}><Plus className="h-4 w-4" /> New Project</Button> : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              tasks={tasks.filter((t) => t.projectId === project.id)}
              members={getProjectMembers(project.memberIds)}
              canManage={canManage}
              onEdit={setEditingProject}
              onDelete={setDeletingProject}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Project" size="lg">
        <ProjectForm users={users} loading={loading} onSubmit={handleCreate} onCancel={() => setShowCreateModal(false)} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editingProject} onClose={() => setEditingProject(null)} title="Edit Project" size="lg">
        <ProjectForm project={editingProject} users={users} loading={loading} onSubmit={handleUpdate} onCancel={() => setEditingProject(null)} />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={!!deletingProject} onClose={() => setDeletingProject(null)} title="Delete Project" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Are you sure you want to delete <span className="font-semibold">{deletingProject?.name}</span>? This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setDeletingProject(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} loading={loading}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
