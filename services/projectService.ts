import { Project, CreateProjectDTO, UpdateProjectDTO } from '@/types';
import projectsData from '@/mock/projects.json';

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

let projects: Project[] = [...(projectsData as Project[])];

export const projectService = {
  async getProjects(): Promise<Project[]> {
    await delay(400);
    return [...projects];
  },

  async getProjectById(id: string): Promise<Project> {
    await delay(300);
    const project = projects.find((p) => p.id === id);
    if (!project) throw new Error('Project not found');
    return { ...project };
  },

  async createProject(data: CreateProjectDTO & { ownerId: string }): Promise<Project> {
    await delay(500);
    const newProject: Project = {
      id: `p${Date.now()}`,
      name: data.name,
      description: data.description,
      status: data.status,
      dueDate: data.dueDate,
      memberIds: data.memberIds,
      color: data.color,
      ownerId: data.ownerId,
      progress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    projects.unshift(newProject);
    return { ...newProject };
  },

  async updateProject(id: string, data: UpdateProjectDTO): Promise<Project> {
    await delay(400);
    const idx = projects.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Project not found');
    projects[idx] = { ...projects[idx], ...data, updatedAt: new Date().toISOString() };
    return { ...projects[idx] };
  },

  async deleteProject(id: string): Promise<void> {
    await delay(300);
    const idx = projects.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Project not found');
    projects.splice(idx, 1);
  },
};
