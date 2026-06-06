import { Task, CreateTaskDTO, UpdateTaskDTO } from '@/types';
import tasksData from '@/mock/tasks.json';

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

let tasks: Task[] = [...(tasksData as Task[])];

export const taskService = {
  async getTasks(): Promise<Task[]> {
    await delay(400);
    return [...tasks];
  },

  async getTasksByProject(projectId: string): Promise<Task[]> {
    await delay(300);
    return tasks.filter((t) => t.projectId === projectId);
  },

  async getTaskById(id: string): Promise<Task> {
    await delay(200);
    const task = tasks.find((t) => t.id === id);
    if (!task) throw new Error('Task not found');
    return { ...task };
  },

  async createTask(data: CreateTaskDTO): Promise<Task> {
    await delay(500);
    const newTask: Task = {
      id: `t${Date.now()}`,
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      dueDate: data.dueDate,
      assignedUserId: data.assignedUserId,
      projectId: data.projectId,
      tags: data.tags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    tasks.unshift(newTask);
    return { ...newTask };
  },

  async updateTask(id: string, data: UpdateTaskDTO): Promise<Task> {
    await delay(400);
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Task not found');
    tasks[idx] = { ...tasks[idx], ...data, updatedAt: new Date().toISOString() };
    return { ...tasks[idx] };
  },

  async deleteTask(id: string): Promise<void> {
    await delay(300);
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Task not found');
    tasks.splice(idx, 1);
  },
};
