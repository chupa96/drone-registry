import { create } from 'zustand';
import { UserProfile } from '@/types';
import { authService } from '@/api/auth';

interface AuthState {
  currentUser: UserProfile | null;
  authToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  
  setUser: (user: UserProfile | null) => void;
  setToken: (token: string | null) => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  loadUserFromStorage: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  authToken: null,
  isAuthenticated: false,
  isLoading: false,
  errorMessage: null,

  setUser: (user) => set({ currentUser: user, isAuthenticated: !!user }),
  
  setToken: (token) => {
    set({ authToken: token });
    if (token) {
      authService.storeToken(token);
    } else {
      authService.removeToken();
    }
  },

  login: async (username, password) => {
    set({ isLoading: true, errorMessage: null });
    try {
      const tokenData = await authService.authenticate({ username, password });
      get().setToken(tokenData.access_token);
      
      const userProfile = await authService.getCurrentUser();
      get().setUser(userProfile);
      authService.storeUserProfile(userProfile);
      
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка авторизації'
      });
      throw error;
    }
  },

  logout: () => {
    get().setToken(null);
    get().setUser(null);
    set({ errorMessage: null });
  },

  loadUserFromStorage: async () => {
    const token = authService.getStoredToken();
    const storedUser = authService.getStoredUserProfile();
    
    if (token && storedUser) {
      set({ authToken: token, currentUser: storedUser, isAuthenticated: true });
      try {
        const freshUser = await authService.getCurrentUser();
        get().setUser(freshUser);
        authService.storeUserProfile(freshUser);
      } catch {
        get().logout();
      }
    }
  },

  hasPermission: (permission) => {
    const user = get().currentUser;
    return user?.permissions?.includes(permission) || false;
  },

  hasRole: (role) => {
    const user = get().currentUser;
    return user?.role === role;
  },
}));
