'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Calendar, Users, BarChart2, Edit } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchProjectById, updateProject } from '@/store/slices/projectsSlice';
import { fetchTasksByProject, createTask, updateTask } from '@/store/slices/tasksSlice';
import { userService } from '@/services/userService';
import { User, Task } from '@/types';
import { ProjectSchema, TaskSchema } from '@/lib/validators';
import { ProjectStatusBadge, TaskStatusBadge, TaskPriorityBadge } from '@/components/ui/Badge';
import { TaskForm } from '@/components/tasks/TaskForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/common/EmptyState';
import ProjectForm from '@/components/projects/ProjectForm';
import { formatDate, isOverdue } from '@/lib/formatters';
import { cn } from '@/lib/cn';
import { useAuth } from '@/hooks/useAuth';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAdmin, isManager, canManageProject } = useAuth();

  const { selectedProject: project, loading: projectLoading } = useAppSelector((s) => s.projects);
  const { items: tasks, loading: tasksLoading } = useAppSelector((s) => s.tasks);
  const [users, setUsers] = useState<User[]>([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showEditProject, setShowEditProject] = useState(false);
  const projectId = params.id as string;

  useEffect(() => {
    dispatch(fetchProjectById(projectId));
    dispatch(fetchTasksByProject(projectId));
    userService.getUsers().then(setUsers);
  }, [dispatch, projectId]);

  const canManage = isAdmin || isManager || (project ? canManageProject(project.ownerId) : false);

  const getUser = (id: string | null) => users.find((u) => u.id === id);

  const handleCreateTask = async (data: TaskSchema) => {
    await dispatch(createTask({ ...data, projectId }));
    setShowTaskForm(false);
  };

  const handleUpdateTask = async (data: TaskSchema) => {
    if (!editingTask) return;
    await dispatch(updateTask({ id: editingTask.id, data }));
    setEditingTask(null);
  };

  const handleUpdateProject = async (data: ProjectSchema) => {
    if (!project) return;
    await dispatch(updateProject({ id: project.id, data }));
    setShowEditProject(false);
  };

  if (projectLoading && !project) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  }

  if (!project) {
    return (
      <EmptyState title="Project not found" description="This project may have been deleted." action={<Button onClick={() => router.push('/projects')}>Back to Projects</Button>} />
    );
  }

  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : project.progress;
  const projectMembers = users.filter((u) => project.memberIds.includes(u.id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button
          onClick={() => router.back()}
          className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="h-4 w-4 rounded-full shrink-0" style={{ backgroundColor: project.color }} />
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{project.name}</h1>
            <ProjectStatusBadge status={project.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{project.description}</p>
        </div>

        {canManage && (
          <Button variant="outline" size="sm" onClick={() => setShowEditProject(true)}>
            <Edit className="h-3.5 w-3.5" /> Edit
          </Button>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <BarChart2 className="h-4 w-4" />
            <span className="text-xs">Progress</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">{progress}%</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Tasks</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">{tasks.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed</p>
          <p className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">{completedTasks}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <Calendar className="h-4 w-4" />
            <span className="text-xs">Due date</span>
          </div>
          <p className={cn('mt-1 text-sm font-semibold', isOverdue(project.dueDate) && project.status !== 'completed' ? 'text-red-500' : 'text-slate-900 dark:text-slate-100')}>
            {formatDate(project.dueDate)}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-300">Overall Progress</span>
          <span className="text-slate-500">{completedTasks}/{tasks.length} tasks</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: project.color }} />
        </div>
      </div>

      {/* Team */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Users className="h-4 w-4" /> Team ({projectMembers.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {projectMembers.map((m) => (
            <div key={m.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-1.5 dark:bg-slate-900">
              <Avatar name={m.name} size="xs" />
              <div>
                <p className="text-xs font-medium text-slate-900 dark:text-slate-100">{m.name}</p>
                <p className="text-xs capitalize text-slate-400">{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tasks */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Tasks ({tasks.length})</h2>
          {canManage && (
            <Button size="sm" onClick={() => setShowTaskForm(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Task
            </Button>
          )}
        </div>

        {tasksLoading && tasks.length === 0 ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : tasks.length === 0 ? (
          <EmptyState
            title="No tasks yet"
            description="Add tasks to start tracking progress on this project."
            action={canManage ? <Button size="sm" onClick={() => setShowTaskForm(true)}><Plus className="h-3.5 w-3.5" /> Add Task</Button> : undefined}
          />
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => {
              const assignee = getUser(task.assignedUserId);
              return (
                <div
                  key={task.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{task.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <TaskStatusBadge status={task.status} />
                      <TaskPriorityBadge priority={task.priority} />
                      <span className={cn('text-xs', isOverdue(task.dueDate) && task.status !== 'done' ? 'text-red-500' : 'text-slate-400')}>
                        {formatDate(task.dueDate)}
                      </span>
                    </div>
                  </div>
                  {assignee && <Avatar name={assignee.name} size="sm" />}
                  {canManage && (
                    <div className="flex gap-1">
                      <Button size="icon-sm" variant="ghost" onClick={() => setEditingTask(task)} aria-label="Edit task">
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal open={showTaskForm} onClose={() => setShowTaskForm(false)} title="Add Task" size="md">
        <TaskForm
          defaultProjectId={projectId}
          projects={project ? [project] : []}
          users={users}
          loading={false}
          onSubmit={handleCreateTask}
          onCancel={() => setShowTaskForm(false)}
        />
      </Modal>

      <Modal open={!!editingTask} onClose={() => setEditingTask(null)} title="Edit Task" size="md">
        <TaskForm
          task={editingTask}
          defaultProjectId={projectId}
          projects={project ? [project] : []}
          users={users}
          loading={false}
          onSubmit={handleUpdateTask}
          onCancel={() => setEditingTask(null)}
        />
      </Modal>

      <Modal open={!!showEditProject} onClose={() => setShowEditProject(false)} title="Edit Project" size="lg">
        <ProjectForm project={project} users={users} loading={projectLoading} onSubmit={handleUpdateProject} onCancel={() => setShowEditProject(false)} />
      </Modal>
    </div>
  );
}
