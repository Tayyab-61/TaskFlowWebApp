'use client';

import { memo } from 'react';
import { Calendar, Edit, Trash2 } from 'lucide-react';
import { Task, User } from '@/types';
import { TaskPriorityBadge } from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import { formatDate, isOverdue, truncate } from '@/lib/formatters';
import { cn } from '@/lib/cn';

interface TaskCardProps {
  task: Task;
  users: User[];
  canEdit?: boolean;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  isDragging?: boolean;
}

const TaskCard = memo(function TaskCard({ task, users, canEdit, onEdit, onDelete, isDragging }: TaskCardProps) {
  const assignee = users.find((u) => u.id === task.assignedUserId);
  const overdue = isOverdue(task.dueDate) && task.status !== 'done';

  return (
    <div
      className={cn(
        'group rounded-xl border bg-white p-4 transition-shadow dark:bg-slate-800',
        isDragging
          ? 'rotate-2 border-primary-300 shadow-xl dark:border-primary-700'
          : 'border-slate-200 shadow-sm hover:shadow-md dark:border-slate-700'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-2">{task.title}</p>
        {canEdit && (
          <div className="flex shrink-0 gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit?.(task)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
              aria-label="Edit task"
            >
              <Edit className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onDelete?.(task)}
              className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
              aria-label="Delete task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {task.description && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{truncate(task.description, 70)}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        <TaskPriorityBadge priority={task.priority} />
        {task.tags.slice(0, 2).map((tag) => (
          <span key={tag} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-700 dark:text-slate-400">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className={cn('flex items-center gap-1 text-xs', overdue ? 'text-red-500' : 'text-slate-400 dark:text-slate-500')}>
          <Calendar className="h-3 w-3" />
          <span>{formatDate(task.dueDate)}</span>
        </div>
        {assignee ? (
          <Avatar name={assignee.name} size="xs" />
        ) : (
          <div className="h-6 w-6 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600" />
        )}
      </div>
    </div>
  );
});

export default TaskCard;
