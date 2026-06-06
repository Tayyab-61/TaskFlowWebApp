import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type ModalType =
  | 'create-project'
  | 'edit-project'
  | 'create-task'
  | 'edit-task'
  | 'delete-project'
  | 'delete-task'
  | null;

interface UIState {
  sidebarOpen: boolean;
  activeModal: ModalType;
  modalPayload: string | null;
}

const initialState: UIState = {
  sidebarOpen: true,
  activeModal: null,
  modalPayload: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload;
    },
    openModal(state, action: PayloadAction<{ type: ModalType; payload?: string }>) {
      state.activeModal = action.payload.type;
      state.modalPayload = action.payload.payload ?? null;
    },
    closeModal(state) {
      state.activeModal = null;
      state.modalPayload = null;
    },
  },
});

export const { toggleSidebar, setSidebarOpen, openModal, closeModal } = uiSlice.actions;
export default uiSlice.reducer;
