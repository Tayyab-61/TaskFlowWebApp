'use client';

import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { Task, User, TaskStatus } from '@/types';
import { KANBAN_COLUMNS } from '@/lib/constants';
import TaskBoardColumn from './TaskBoardColumn';

interface TaskBoardProps {
  tasks: Task[];
  users: User[];
  canEdit?: boolean;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
}

export default function TaskBoard({ tasks, users, canEdit, onEdit, onDelete, onStatusChange }: TaskBoardProps) {
  const getColumnTasks = (status: TaskStatus) =>
    tasks.filter((t) => t.status === status);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const newStatus = result.destination.droppableId as TaskStatus;
    const oldStatus = result.source.droppableId as TaskStatus;
    if (newStatus === oldStatus) return;
    onStatusChange?.(result.draggableId, newStatus);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {KANBAN_COLUMNS.map((status) => (
          <TaskBoardColumn
            key={status}
            status={status}
            tasks={getColumnTasks(status)}
            users={users}
            canEdit={canEdit}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </DragDropContext>
  );
}
