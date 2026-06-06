export type ProjectStatus = 'planning' | 'active' | 'on-hold' | 'completed' | 'cancelled';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  dueDate: string;
  ownerId: string;
  memberIds: string[];
  color: string;
  progress: number;
}

export interface CreateProjectDTO {
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  memberIds: string[];
  color: string;
}

export type UpdateProjectDTO = Partial<CreateProjectDTO>;
