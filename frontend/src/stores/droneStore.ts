import { create } from 'zustand';
import { DroneRecord } from '@/types';
import { droneService } from '@/api/drones';

interface DroneState {
  drones: DroneRecord[];
  selectedDrone: DroneRecord | null;
  totalCount: number;
  isLoading: boolean;
  errorMessage: string | null;

  fetchDrones: (params?: any) => Promise<void>;
  fetchDroneById: (id: number) => Promise<void>;
  createDrone: (data: Partial<DroneRecord>) => Promise<void>;
  updateDrone: (id: number, data: Partial<DroneRecord>) => Promise<void>;
  deleteDrone: (id: number) => Promise<void>;
  clearSelected: () => void;
  setError: (message: string | null) => void;
}

export const useDroneStore = create<DroneState>((set, get) => ({
  drones: [],
  selectedDrone: null,
  totalCount: 0,
  isLoading: false,
  errorMessage: null,

  fetchDrones: async (params) => {
    set({ isLoading: true, errorMessage: null });
    try {
      const response = await droneService.fetchAll(params);
      set({ 
        drones: response.items, 
        totalCount: response.total,
        isLoading: false 
      });
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка завантаження дронів'
      });
    }
  },

  fetchDroneById: async (id) => {
    set({ isLoading: true, errorMessage: null });
    try {
      const drone = await droneService.fetchById(id);
      set({ selectedDrone: drone, isLoading: false });
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка завантаження дрона'
      });
    }
  },

  createDrone: async (data) => {
    set({ isLoading: true, errorMessage: null });
    try {
      await droneService.create(data);
      set({ isLoading: false });
      await get().fetchDrones();
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка створення дрона'
      });
      throw error;
    }
  },

  updateDrone: async (id, data) => {
    set({ isLoading: true, errorMessage: null });
    try {
      await droneService.update(id, data);
      set({ isLoading: false });
      await get().fetchDrones();
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка оновлення дрона'
      });
      throw error;
    }
  },

  deleteDrone: async (id) => {
    set({ isLoading: true, errorMessage: null });
    try {
      await droneService.remove(id);
      set({ isLoading: false });
      await get().fetchDrones();
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка видалення дрона'
      });
      throw error;
    }
  },

  clearSelected: () => set({ selectedDrone: null }),
  
  setError: (message) => set({ errorMessage: message }),
}));
