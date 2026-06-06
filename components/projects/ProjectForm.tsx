'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { projectSchema, ProjectSchema } from '@/lib/validators';
import { Project, User } from '@/types';
import { PROJECT_COLORS, PROJECT_STATUSES } from '@/lib/constants';
import { formatInputDate } from '@/lib/formatters';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { cn } from '@/lib/cn';

interface ProjectFormProps {
  project?: Project | null;
  users: User[];
  loading?: boolean;
  onSubmit: (data: ProjectSchema) => void;
  onCancel: () => void;
}

export default function ProjectForm({ project, users, loading, onSubmit, onCancel }: ProjectFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProjectSchema>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      description: '',
      status: 'planning',
      dueDate: '',
      memberIds: [],
      color: PROJECT_COLORS[0],
    },
  });

  useEffect(() => {
    if (project) {
      reset({
        name: project.name,
        description: project.description,
        status: project.status,
        dueDate: formatInputDate(project.dueDate),
        memberIds: project.memberIds,
        color: project.color,
      });
    }
  }, [project, reset]);

  const watchedColor = watch('color');
  const watchedMembers = watch('memberIds');

  const toggleMember = (userId: string) => {
    const current = watchedMembers ?? [];
    setValue(
      'memberIds',
      current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId]
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Project name"
        placeholder="My awesome project"
        error={errors.name?.message}
        {...register('name')}
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
        <textarea
          className={cn(
            'min-h-[80px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900',
            'placeholder:text-slate-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500',
            'dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100',
            errors.description && 'border-red-500'
          )}
          placeholder="Describe the project goals and scope..."
          {...register('description')}
        />
        {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Status"
          options={PROJECT_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
          error={errors.status?.message}
          {...register('status')}
        />
        <Input
          label="Due date"
          type="date"
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />
      </div>

      {/* Color picker */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Color</label>
        <div className="flex flex-wrap gap-2">
          {PROJECT_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setValue('color', color)}
              className={cn(
                'h-7 w-7 rounded-full transition-transform hover:scale-110',
                watchedColor === color && 'ring-2 ring-offset-2 ring-offset-white ring-slate-700 dark:ring-offset-slate-900 dark:ring-slate-300 scale-110'
              )}
              style={{ backgroundColor: color }}
              aria-label={color}
            />
          ))}
        </div>
        {errors.color && <p className="text-xs text-red-500">{errors.color.message}</p>}
      </div>

      {/* Member selection */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Team members <span className="text-slate-400">({watchedMembers?.length ?? 0} selected)</span>
        </label>
        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto rounded-lg border border-slate-200 p-2 dark:border-slate-700">
          {users.map((user) => {
            const selected = watchedMembers?.includes(user.id);
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => toggleMember(user.id)}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors',
                  selected
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                    : 'hover:bg-slate-50 text-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                )}
              >
                <Avatar name={user.name} size="xs" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">{user.name}</p>
                  <p className="truncate text-xs capitalize text-slate-400">{user.role}</p>
                </div>
              </button>
            );
          })}
        </div>
        {errors.memberIds && <p className="text-xs text-red-500">{errors.memberIds.message}</p>}
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>
          {project ? 'Update project' : 'Create project'}
        </Button>
      </div>
    </form>
  );
}
