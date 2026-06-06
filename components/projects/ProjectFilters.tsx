'use client';

import { PROJECT_STATUSES } from '@/lib/constants';
import { ProjectStatus } from '@/types';
import { cn } from '@/lib/cn';

interface ProjectFiltersProps {
  status: ProjectStatus | 'all';
  onStatusChange: (status: ProjectStatus | 'all') => void;
}

const ALL_STATUSES = [{ value: 'all' as const, label: 'All' }, ...PROJECT_STATUSES];

export default function ProjectFilters({ status, onStatusChange }: ProjectFiltersProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {ALL_STATUSES.map((s) => (
        <button
          key={s.value}
          onClick={() => onStatusChange(s.value as ProjectStatus | 'all')}
          className={cn(
            'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
            status === s.value
              ? 'bg-primary-600 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 dark:hover:bg-slate-700'
          )}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
