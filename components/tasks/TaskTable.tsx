'use client';

import { memo } from 'react';
import { ChevronUp, ChevronDown, Edit, Trash2 } from 'lucide-react';
import { Task, User, Project } from '@/types';
import { TaskStatusBadge, TaskPriorityBadge } from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import { formatDate, isOverdue } from '@/lib/formatters';
import { cn } from '@/lib/cn';
import Button from '@/components/ui/Button';

interface TaskTableProps {
  tasks: Task[];
  users: User[];
  projects: Project[];
  canEdit?: boolean;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onSort: (field: string) => void;
}

function SortableHeader({ label, field, sortBy, sortOrder, onSort }: { label: string; field: string; sortBy: string; sortOrder: string; onSort: (f: string) => void }) {
  return (
    <th
      className="cursor-pointer select-none whitespace-nowrap px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortBy === field ? (
          sortOrder === 'asc' ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
        ) : (
          <ChevronDown className="h-3 w-3 opacity-30" />
        )}
      </div>
    </th>
  );
}

const TaskTable = memo(function TaskTable({ tasks, users, projects, canEdit, onEdit, onDelete, sortBy, sortOrder, onSort }: TaskTableProps) {
  const getUser = (id: string | null) => users.find((u) => u.id === id);
  const getProject = (id: string) => projects.find((p) => p.id === id);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="w-full border-collapse text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Task</th>
            <SortableHeader label="Status" field="status" sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
            <SortableHeader label="Priority" field="priority" sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Project</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Assignee</th>
            <SortableHeader label="Due date" field="dueDate" sortBy={sortBy} sortOrder={sortOrder} onSort={onSort} />
            {canEdit && <th className="px-4 py-3" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-800">
          {tasks.map((task) => {
            const assignee = getUser(task.assignedUserId);
            const project = getProject(task.projectId);
            const overdue = isOverdue(task.dueDate) && task.status !== 'done';

            return (
              <tr key={task.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <td className="px-4 py-3 max-w-xs">
                  <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{task.title}</p>
                  {task.tags.length > 0 && (
                    <div className="mt-1 flex gap-1">
                      {task.tags.slice(0, 2).map((t) => (
                        <span key={t} className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500 dark:bg-slate-700">{t}</span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3"><TaskStatusBadge status={task.status} /></td>
                <td className="px-4 py-3"><TaskPriorityBadge priority={task.priority} /></td>
                <td className="px-4 py-3">
                  {project && (
                    <div className="flex items-center gap-1.5">
                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: project.color }} />
                      <span className="truncate text-xs text-slate-600 dark:text-slate-400">{project.name}</span>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  {assignee ? (
                    <div className="flex items-center gap-2">
                      <Avatar name={assignee.name} size="xs" />
                      <span className="text-xs text-slate-600 dark:text-slate-400 hidden sm:block">{assignee.name}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Unassigned</span>
                  )}
                </td>
                <td className={cn('px-4 py-3 text-xs whitespace-nowrap', overdue ? 'text-red-500' : 'text-slate-500 dark:text-slate-400')}>
                  {formatDate(task.dueDate)}
                </td>
                {canEdit && (
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      <Button size="icon-sm" variant="ghost" onClick={() => onEdit?.(task)} aria-label="Edit">
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="icon-sm" variant="ghost" onClick={() => onDelete?.(task)} aria-label="Delete" className="text-red-400 hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
          {tasks.length === 0 && (
            <tr>
              <td colSpan={canEdit ? 7 : 6} className="px-4 py-12 text-center text-sm text-slate-400">
                No tasks found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
});

export default TaskTable;
