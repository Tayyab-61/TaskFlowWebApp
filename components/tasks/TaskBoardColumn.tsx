'use client';

import { Droppable, Draggable } from '@hello-pangea/dnd';
import { Task, User } from '@/types';
import { TASK_STATUSES } from '@/lib/constants';
import TaskCard from './TaskCard';
import { cn } from '@/lib/cn';

interface TaskBoardColumnProps {
  status: Task['status'];
  tasks: Task[];
  users: User[];
  canEdit?: boolean;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export default function TaskBoardColumn({ status, tasks, users, canEdit, onEdit, onDelete }: TaskBoardColumnProps) {
  const config = TASK_STATUSES.find((s) => s.value === status)!;

  const colColors: Record<Task['status'], string> = {
    'todo': 'border-t-slate-400',
    'in-progress': 'border-t-blue-500',
    'review': 'border-t-amber-500',
    'done': 'border-t-green-500',
  };

  return (
    <div className={cn('flex flex-col rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/50 border-t-4', colColors[status])}>
      <div className="flex items-center justify-between px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{config.label}</h3>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-400">
          {tasks.length}
        </span>
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              'flex-1 space-y-2 overflow-y-auto p-3 transition-colors min-h-[200px]',
              snapshot.isDraggingOver && 'bg-primary-50/50 dark:bg-primary-900/10'
            )}
          >
            {tasks.map((task, index) => (
              <Draggable key={task.id} draggableId={task.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                  >
                    <TaskCard
                      task={task}
                      users={users}
                      canEdit={canEdit}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      isDragging={snapshot.isDragging}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex h-20 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-700">
                <p className="text-xs text-slate-400 dark:text-slate-500">Drop tasks here</p>
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}
