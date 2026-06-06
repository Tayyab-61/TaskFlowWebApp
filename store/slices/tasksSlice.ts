import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Task, CreateTaskDTO, UpdateTaskDTO, TaskFilters } from '@/types';
import { taskService } from '@/services/taskService';

interface TasksState {
  items: Task[];
  loading: boolean;
  error: string | null;
  filters: TaskFilters;
  sortBy: 'dueDate' | 'priority' | 'createdAt';
  sortOrder: 'asc' | 'desc';
  viewMode: 'table' | 'board';
}

const initialState: TasksState = {
  items: [],
  loading: false,
  error: null,
  filters: {
    status: 'all',
    priority: 'all',
    projectId: 'all',
    assignedUserId: 'all',
    search: '',
  },
  sortBy: 'dueDate',
  sortOrder: 'asc',
  viewMode: 'board',
};

export const fetchTasks = createAsyncThunk('tasks/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await taskService.getTasks();
  } catch (err: unknown) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to load tasks');
  }
});

export const fetchTasksByProject = createAsyncThunk(
  'tasks/fetchByProject',
  async (projectId: string, { rejectWithValue }) => {
    try {
      return await taskService.getTasksByProject(projectId);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to load tasks');
    }
  }
);

export const createTask = createAsyncThunk(
  'tasks/create',
  async (data: CreateTaskDTO, { rejectWithValue }) => {
    try {
      return await taskService.createTask(data);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to create task');
    }
  }
);

export const updateTask = createAsyncThunk(
  'tasks/update',
  async ({ id, data }: { id: string; data: UpdateTaskDTO }, { rejectWithValue }) => {
    try {
      return await taskService.updateTask(id, data);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update task');
    }
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await taskService.deleteTask(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to delete task');
    }
  }
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<Partial<TaskFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    setSortBy(state, action: PayloadAction<TasksState['sortBy']>) {
      state.sortBy = action.payload;
    },
    setSortOrder(state, action: PayloadAction<'asc' | 'desc'>) {
      state.sortOrder = action.payload;
    },
    setViewMode(state, action: PayloadAction<'table' | 'board'>) {
      state.viewMode = action.payload;
    },
    clearFilters(state) {
      state.filters = initialState.filters;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTasks.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchTasks.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(fetchTasksByProject.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTasksByProject.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(fetchTasksByProject.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(createTask.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createTask.fulfilled, (state, action) => { state.loading = false; state.items.unshift(action.payload); })
      .addCase(createTask.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(updateTask.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.items.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(updateTask.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })
      .addCase(deleteTask.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((t) => t.id !== action.payload);
      })
      .addCase(deleteTask.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; });
  },
});

export const { setFilters, setSortBy, setSortOrder, setViewMode, clearFilters, clearError } = tasksSlice.actions;
export default tasksSlice.reducer;
