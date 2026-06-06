'use client';

import { TaskFilters as ITaskFilters, TaskStatus, TaskPriority, Project, User } from '@/types';
import { TASK_STATUSES, TASK_PRIORITIES } from '@/lib/constants';
import Select from '@/components/ui/Select';

interface TaskFiltersProps {
  filters: ITaskFilters;
  projects: Project[];
  users: User[];
  onChange: (filters: Partial<ITaskFilters>) => void;
}

export default function TaskFilters({ filters, projects, users, onChange }: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <Select
        options={[{ value: 'all', label: 'All statuses' }, ...TASK_STATUSES.map((s) => ({ value: s.value, label: s.label }))]}
        value={filters.status ?? 'all'}
        onChange={(e) => onChange({ status: e.target.value as TaskStatus | 'all' })}
        className="w-36"
      />
      <Select
        options={[{ value: 'all', label: 'All priorities' }, ...TASK_PRIORITIES.map((p) => ({ value: p.value, label: p.label }))]}
        value={filters.priority ?? 'all'}
        onChange={(e) => onChange({ priority: e.target.value as TaskPriority | 'all' })}
        className="w-36"
      />
      <Select
        options={[{ value: 'all', label: 'All projects' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]}
        value={filters.projectId ?? 'all'}
        onChange={(e) => onChange({ projectId: e.target.value })}
        className="w-44"
      />
      <Select
        options={[{ value: 'all', label: 'All members' }, ...users.map((u) => ({ value: u.id, label: u.name }))]}
        value={filters.assignedUserId ?? 'all'}
        onChange={(e) => onChange({ assignedUserId: e.target.value })}
        className="w-36"
      />
    </div>
  );
}
