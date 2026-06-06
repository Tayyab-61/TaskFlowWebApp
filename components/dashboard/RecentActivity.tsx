'use client';

import { useMemo } from 'react';
import { useAppSelector } from '@/store/hooks';
import { TaskStatusBadge } from '@/components/ui/Badge';
import { formatRelativeTime } from '@/lib/formatters';
import { Task } from '@/types';

export default function RecentActivity() {
  const tasks = useAppSelector((s) => s.tasks.items);
  const projects = useAppSelector((s) => s.projects.items);

  const recentTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 8);
  }, [tasks]);

  const getProjectName = (projectId: string) =>
    projects.find((p) => p.id === projectId)?.name ?? 'Unknown project';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Recent Activity</h3>
      <div className="space-y-3">
        {recentTasks.length === 0 && (
          <p className="text-sm text-slate-400 dark:text-slate-500">No recent activity</p>
        )}
        {recentTasks.map((task: Task) => (
          <div key={task.id} className="flex items-start gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
              T
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{task.title}</p>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{getProjectName(task.projectId)}</span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">{formatRelativeTime(task.updatedAt)}</span>
              </div>
            </div>
            <TaskStatusBadge status={task.status} />
          </div>
        ))}
      </div>
    </div>
  );
}
