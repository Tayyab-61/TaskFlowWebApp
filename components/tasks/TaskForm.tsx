'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taskSchema, TaskSchema } from '@/lib/validators';
import { Task, Project, User } from '@/types';
import { TASK_STATUSES, TASK_PRIORITIES } from '@/lib/constants';
import { formatInputDate } from '@/lib/formatters';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/cn';

interface TaskFormProps {
  task?: Task | null;
  defaultProjectId?: string;
  projects: Project[];
  users: User[];
  loading?: boolean;
  onSubmit: (data: TaskSchema) => void;
  onCancel: () => void;
}

export function TaskForm({ task, defaultProjectId, projects, users, loading, onSubmit, onCancel }: TaskFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskSchema>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: '',
      assignedUserId: null,
      projectId: defaultProjectId ?? '',
      tags: [],
    },
  });

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: formatInputDate(task.dueDate),
        assignedUserId: task.assignedUserId,
        projectId: task.projectId,
        tags: task.tags,
      });
    } else {
      reset({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        dueDate: '',
        assignedUserId: null,
        projectId: defaultProjectId ?? '',
        tags: [],
      });
    }
  }, [task, defaultProjectId, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Task title"
        placeholder="What needs to be done?"
        error={errors.title?.message}
        {...register('title')}
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
        <textarea
          className={cn(
            'min-h-[70px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm',
            'placeholder:text-slate-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500',
            'dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'
          )}
          placeholder="Add more details..."
          {...register('description')}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Status"
          options={TASK_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
          error={errors.status?.message}
          {...register('status')}
        />
        <Select
          label="Priority"
          options={TASK_PRIORITIES.map((p) => ({ value: p.value, label: p.label }))}
          error={errors.priority?.message}
          {...register('priority')}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Due date"
          type="date"
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />
        <Select
          label="Assigned to"
          options={[{ value: '', label: 'Unassigned' }, ...users.map((u) => ({ value: u.id, label: u.name }))]}
          {...register('assignedUserId')}
        />
      </div>

      {projects.length > 1 && (
        <Select
          label="Project"
          options={projects.map((p) => ({ value: p.id, label: p.name }))}
          error={errors.projectId?.message}
          {...register('projectId')}
        />
      )}

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>
          {task ? 'Update task' : 'Create task'}
        </Button>
      </div>
    </form>
  );
}

export default TaskForm;
