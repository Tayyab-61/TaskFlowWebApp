import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Project, CreateProjectDTO, UpdateProjectDTO, ProjectStatus } from '@/types';
import { projectService } from '@/services/projectService';

interface ProjectsState {
  items: Project[];
  selectedProject: Project | null;
  loading: boolean;
  error: string | null;
  filters: {
    status: ProjectStatus | 'all';
    search: string;
  };
}

const initialState: ProjectsState = {
  items: [],
  selectedProject: null,
  loading: false,
  error: null,
  filters: {
    status: 'all',
    search: '',
  },
};

export const fetchProjects = createAsyncThunk('projects/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await projectService.getProjects();
  } catch (err: unknown) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to load projects');
  }
});

export const fetchProjectById = createAsyncThunk(
  'projects/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await projectService.getProjectById(id);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Project not found');
    }
  }
);

export const createProject = createAsyncThunk(
  'projects/create',
  async (data: CreateProjectDTO & { ownerId: string }, { rejectWithValue }) => {
    try {
      return await projectService.createProject(data);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to create project');
    }
  }
);

export const updateProject = createAsyncThunk(
  'projects/update',
  async ({ id, data }: { id: string; data: UpdateProjectDTO }, { rejectWithValue }) => {
    try {
      return await projectService.updateProject(id, data);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update project');
    }
  }
);

export const deleteProject = createAsyncThunk(
  'projects/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await projectService.deleteProject(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to delete project');
    }
  }
);

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    setStatusFilter(state, action: PayloadAction<ProjectStatus | 'all'>) {
      state.filters.status = action.payload;
    },
    setSearchFilter(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
    },
    clearSelectedProject(state) {
      state.selectedProject = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProjects.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchProjects.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(fetchProjectById.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProjectById.fulfilled, (state, action) => { state.loading = false; state.selectedProject = action.payload; })
      .addCase(fetchProjectById.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createProject.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createProject.fulfilled, (state, action) => { state.loading = false; state.items.unshift(action.payload); })
      .addCase(createProject.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(updateProject.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateProject.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.items.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
        if (state.selectedProject?.id === action.payload.id) state.selectedProject = action.payload;
      })
      .addCase(updateProject.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(deleteProject.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((p) => p.id !== action.payload);
      })
      .addCase(deleteProject.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; });
  },
});

export const { setStatusFilter, setSearchFilter, clearSelectedProject, clearError } = projectsSlice.actions;
export default projectsSlice.reducer;
