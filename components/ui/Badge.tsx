import { cn } from '@/lib/cn';
import { TASK_STATUSES, TASK_PRIORITIES, PROJECT_STATUSES } from '@/lib/constants';
import { TaskStatus, TaskPriority, ProjectStatus } from '@/types';

interface BadgeProps {
  className?: string;
  children: React.ReactNode;
  variant?: 'default' | 'outline';
}

export function Badge({ className, children, variant = 'default' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        variant === 'outline' && 'border',
        className
      )}
    >
      {children}
    </span>
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const config = TASK_STATUSES.find((s) => s.value === status);
  return <Badge className={config?.color}>{config?.label ?? status}</Badge>;
}

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  const config = TASK_PRIORITIES.find((p) => p.value === priority);
  return <Badge className={config?.color}>{config?.label ?? priority}</Badge>;
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const config = PROJECT_STATUSES.find((s) => s.value === status);
  return <Badge className={config?.color}>{config?.label ?? status}</Badge>;
}

export default Badge;
