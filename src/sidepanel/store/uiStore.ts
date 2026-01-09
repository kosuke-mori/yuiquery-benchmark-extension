import { create } from 'zustand';

export type ViewType = 'home' | 'setup' | 'session' | 'task' | 'settings';
export type ModalType = 'export' | 'deleteSession' | 'deleteTask' | 'deleteTrial' | null;

interface UIState {
  // Navigation
  currentView: ViewType;
  previousView: ViewType | null;

  // Modals
  activeModal: ModalType;
  modalData: Record<string, unknown>;

  // Notifications
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;

  // Actions
  setView: (view: ViewType) => void;
  goBack: () => void;
  openModal: (modal: ModalType, data?: Record<string, unknown>) => void;
  closeModal: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  currentView: 'home',
  previousView: null,
  activeModal: null,
  modalData: {},
  toast: null,

  setView: (view) => {
    const { currentView } = get();
    set({
      currentView: view,
      previousView: currentView,
    });
  },

  goBack: () => {
    const { previousView } = get();
    if (previousView) {
      set({
        currentView: previousView,
        previousView: null,
      });
    }
  },

  openModal: (modal, data = {}) => {
    set({
      activeModal: modal,
      modalData: data,
    });
  },

  closeModal: () => {
    set({
      activeModal: null,
      modalData: {},
    });
  },

  showToast: (message, type) => {
    set({ toast: { message, type } });

    // Auto-clear after 3 seconds
    setTimeout(() => {
      set({ toast: null });
    }, 3000);
  },

  clearToast: () => {
    set({ toast: null });
  },
}));
