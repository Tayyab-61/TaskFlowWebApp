'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Plus, CheckSquare, LayoutGrid, List } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchTasks, updateTask, deleteTask, createTask, setFilters, setSortBy, setSortOrder, setViewMode } from '@/store/slices/tasksSlice';
import { fetchProjects } from '@/store/slices/projectsSlice';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { userService } from '@/services/userService';
import { Task, User, TaskStatus } from '@/types';
import { TaskSchema } from '@/lib/validators';
import TaskFilters from '@/components/tasks/TaskFilters';
import TaskTable from '@/components/tasks/TaskTable';
import TaskForm from '@/components/tasks/TaskForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import SearchInput from '@/components/common/SearchInput';
import EmptyState from '@/components/common/EmptyState';
import Spinner from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';

const TaskBoard = dynamic(() => import('@/components/tasks/TaskBoard'), { ssr: false });

export default function TasksPage() {
  const dispatch = useAppDispatch();
  const { filteredTasks, loading, filters, sortBy, sortOrder, viewMode } = useTasks();
  const { items: projects } = useAppSelector((s) => s.projects);
  const { isAdmin, isManager } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const debouncedSearch = useDebounce(searchValue, 300);

  useEffect(() => {
    dispatch(fetchTasks());
    dispatch(fetchProjects());
    userService.getUsers().then(setUsers);
  }, [dispatch]);

  useEffect(() => {
    dispatch(setFilters({ search: debouncedSearch }));
  }, [debouncedSearch, dispatch]);

  const canEdit = isAdmin || isManager;

  const handleCreate = async (data: TaskSchema) => {
    await dispatch(createTask(data));
    setShowCreateModal(false);
  };

  const handleUpdate = async (data: TaskSchema) => {
    if (!editingTask) return;
    await dispatch(updateTask({ id: editingTask.id, data }));
    setEditingTask(null);
  };

  const handleDelete = async () => {
    if (!deletingTask) return;
    await dispatch(deleteTask(deletingTask.id));
    setDeletingTask(null);
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    dispatch(updateTask({ id: taskId, data: { status: newStatus } }));
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      dispatch(setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'));
    } else {
      dispatch(setSortBy(field as 'dueDate' | 'priority' | 'createdAt'));
      dispatch(setSortOrder('asc'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
            <button
              onClick={() => dispatch(setViewMode('board'))}
              className={cn('flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors', viewMode === 'board' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300')}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Board
            </button>
            <button
              onClick={() => dispatch(setViewMode('table'))}
              className={cn('flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors', viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300')}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
          </div>

          {canEdit && (
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4" /> New Task
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput
          value={searchValue}
          onChange={setSearchValue}
          placeholder="Search tasks..."
          className="lg:w-56"
        />
        <TaskFilters
          filters={filters}
          projects={projects}
          users={users}
          onChange={(f) => dispatch(setFilters(f))}
        />
      </div>

      {loading && filteredTasks.length === 0 ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-8 w-8" />}
          title="No tasks found"
          description={filters.search ? 'Try adjusting your search or filters.' : 'Create your first task to get started.'}
          action={canEdit ? <Button onClick={() => setShowCreateModal(true)}><Plus className="h-4 w-4" /> New Task</Button> : undefined}
        />
      ) : viewMode === 'board' ? (
        <TaskBoard
          tasks={filteredTasks}
          users={users}
          canEdit={canEdit}
          onEdit={setEditingTask}
          onDelete={setDeletingTask}
          onStatusChange={handleStatusChange}
        />
      ) : (
        <TaskTable
          tasks={filteredTasks}
          users={users}
          projects={projects}
          canEdit={canEdit}
          onEdit={setEditingTask}
          onDelete={setDeletingTask}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
        />
      )}

      {/* Create Modal */}
      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Task" size="md">
        <TaskForm
          projects={projects}
          users={users}
          loading={false}
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editingTask} onClose={() => setEditingTask(null)} title="Edit Task" size="md">
        <TaskForm
          task={editingTask}
          projects={projects}
          users={users}
          loading={false}
          onSubmit={handleUpdate}
          onCancel={() => setEditingTask(null)}
        />
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deletingTask} onClose={() => setDeletingTask(null)} title="Delete Task" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Are you sure you want to delete <span className="font-semibold">{deletingTask?.title}</span>?
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setDeletingTask(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} loading={loading}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
