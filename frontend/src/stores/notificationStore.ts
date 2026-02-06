import { create } from 'zustand';

interface Notification {
  id: string;
  message: string;
  severity: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

interface NotificationState {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],

  addNotification: (notification) => {
    const id = `notification-${Date.now()}-${Math.random()}`;
    const newNotification = { ...notification, id };
    
    set((state) => ({
      notifications: [...state.notifications, newNotification],
    }));

    if (notification.duration !== 0) {
      setTimeout(() => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      }, notification.duration || 5000);
    }
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  showSuccess: (message) => {
    set((state) => {
      state.addNotification({ message, severity: 'success' });
      return state;
    });
  },

  showError: (message) => {
    set((state) => {
      state.addNotification({ message, severity: 'error' });
      return state;
    });
  },

  showWarning: (message) => {
    set((state) => {
      state.addNotification({ message, severity: 'warning' });
      return state;
    });
  },

  showInfo: (message) => {
    set((state) => {
      state.addNotification({ message, severity: 'info' });
      return state;
    });
  },
}));
