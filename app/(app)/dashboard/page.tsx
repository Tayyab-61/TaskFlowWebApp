'use client';

import { useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { FolderKanban, CheckSquare, CheckCheck, AlertTriangle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchProjects } from '@/store/slices/projectsSlice';
import { fetchTasks } from '@/store/slices/tasksSlice';
import StatsCard from '@/components/dashboard/StatsCard';
import RecentActivity from '@/components/dashboard/RecentActivity';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { isOverdue } from '@/lib/formatters';

const TaskSummaryChart = dynamic(() => import('@/components/dashboard/TaskSummaryChart'), { ssr: false });
const ProjectOverviewChart = dynamic(() => import('@/components/dashboard/ProjectOverviewChart'), { ssr: false });

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { items: projects, loading: projectsLoading } = useAppSelector((s) => s.projects);
  const { items: tasks, loading: tasksLoading } = useAppSelector((s) => s.tasks);
  const currentUser = useAppSelector((s) => s.auth.currentUser);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchTasks());
  }, [dispatch]);

  const stats = useMemo(() => ({
    totalProjects: projects.length,
    activeProjects: projects.filter((p) => p.status === 'active').length,
    totalTasks: tasks.length,
    completedTasks: tasks.filter((t) => t.status === 'done').length,
    pendingTasks: tasks.filter((t) => t.status !== 'done').length,
    overdueTasks: tasks.filter((t) => t.status !== 'done' && isOverdue(t.dueDate)).length,
  }), [projects, tasks]);

  const isLoading = projectsLoading || tasksLoading;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Good morning, {currentUser?.name?.split(' ')[0]} 👋
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Here&apos;s what&apos;s happening with your projects today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatsCard
              title="Total Projects"
              value={stats.totalProjects}
              icon={<FolderKanban className="h-5 w-5 text-primary-600 dark:text-primary-400" />}
              iconBg="bg-primary-100 dark:bg-primary-900/30"
              trend={12}
            />
            <StatsCard
              title="Total Tasks"
              value={stats.totalTasks}
              icon={<CheckSquare className="h-5 w-5 text-purple-600 dark:text-purple-400" />}
              iconBg="bg-purple-100 dark:bg-purple-900/30"
              trend={8}
            />
            <StatsCard
              title="Completed"
              value={stats.completedTasks}
              icon={<CheckCheck className="h-5 w-5 text-green-600 dark:text-green-400" />}
              iconBg="bg-green-100 dark:bg-green-900/30"
              trend={15}
            />
            <StatsCard
              title="Overdue"
              value={stats.overdueTasks}
              icon={<AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />}
              iconBg="bg-red-100 dark:bg-red-900/30"
              trend={-3}
              trendLabel="from last week"
            />
          </>
        )}
      </div>

      {/* Progress Overview */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Overall Progress</h3>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {stats.completedTasks} / {stats.totalTasks} tasks
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-primary-500 transition-all duration-500"
            style={{ width: stats.totalTasks ? `${(stats.completedTasks / stats.totalTasks) * 100}%` : '0%' }}
          />
        </div>
        <div className="mt-2 flex gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-primary-500" /> Completed ({stats.completedTasks})
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-blue-400" /> In Progress ({tasks.filter(t => t.status === 'in-progress').length})
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" /> To Do ({tasks.filter(t => t.status === 'todo').length})
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TaskSummaryChart />
        <ProjectOverviewChart />
      </div>

      {/* Active Projects */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Active Projects</h3>
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700" />)}</div>
          ) : (
            <div className="space-y-3">
              {projects.filter((p) => p.status === 'active').slice(0, 5).map((project) => {
                const projectTasks = tasks.filter((t) => t.projectId === project.id);
                const done = projectTasks.filter((t) => t.status === 'done').length;
                const progress = projectTasks.length ? Math.round((done / projectTasks.length) * 100) : project.progress;
                return (
                  <div key={project.id} className="flex items-center gap-3">
                    <div className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{project.name}</p>
                        <span className="ml-2 shrink-0 text-xs text-slate-500">{progress}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-700">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${progress}%`, backgroundColor: project.color }}
                        />
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">{done}/{projectTasks.length}</span>
                  </div>
                );
              })}
              {projects.filter((p) => p.status === 'active').length === 0 && (
                <p className="text-sm text-slate-400">No active projects</p>
              )}
            </div>
          )}
        </div>

        <RecentActivity />
      </div>
    </div>
  );
}
