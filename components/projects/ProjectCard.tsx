'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, MoreVertical, Edit, Trash2, ExternalLink } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Project, Task, User } from '@/types';
import { ProjectStatusBadge } from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import { formatDate, isOverdue } from '@/lib/formatters';
import { cn } from '@/lib/cn';

interface ProjectCardProps {
  project: Project;
  tasks: Task[];
  members: User[];
  canManage?: boolean;
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
}

export default function ProjectCard({ project, tasks, members, canManage, onEdit, onDelete }: ProjectCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : project.progress;
  const due = isOverdue(project.dueDate) && project.status !== 'completed' && project.status !== 'cancelled';

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <motion.div
      className="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-slate-800"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
    >
      {/* Top color bar */}
      <div className="absolute inset-x-0 top-0 h-1 rounded-t-xl" style={{ backgroundColor: project.color }} />

      <div className="flex items-start justify-between pt-1">
        <div className="min-w-0 flex-1">
          <Link href={`/projects/${project.id}`} className="group/link">
            <h3 className="truncate text-sm font-semibold text-slate-900 group-hover/link:text-primary-600 dark:text-slate-100 dark:group-hover/link:text-primary-400">
              {project.name}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{project.description}</p>
        </div>

        {canManage && (
          <div className="relative ml-2" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-md p-1 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 w-36 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                <button
                  onClick={() => { onEdit?.(project); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Edit className="h-3.5 w-3.5" /> Edit
                </button>
                <Link
                  href={`/projects/${project.id}`}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  onClick={() => setMenuOpen(false)}
                >
                  <ExternalLink className="h-3.5 w-3.5" /> View details
                </Link>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <button
                  onClick={() => { onDelete?.(project); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-3">
        <ProjectStatusBadge status={project.status} />
      </div>

      {/* Progress */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, backgroundColor: project.color }}
          />
        </div>
        <p className="mt-1 text-xs text-slate-400">{completedTasks}/{tasks.length} tasks done</p>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex -space-x-2">
          {members.slice(0, 4).map((m) => (
            <Avatar key={m.id} name={m.name} size="xs" className="ring-2 ring-white dark:ring-slate-800" />
          ))}
          {members.length > 4 && (
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 ring-2 ring-white text-xs font-medium text-slate-600 dark:bg-slate-700 dark:ring-slate-800 dark:text-slate-400">
              +{members.length - 4}
            </div>
          )}
        </div>

        <div className={cn('flex items-center gap-1 text-xs', due ? 'text-red-500' : 'text-slate-400 dark:text-slate-500')}>
          <Calendar className="h-3 w-3" />
          <span>{formatDate(project.dueDate)}</span>
        </div>
      </div>
    </motion.div>
  );
}
