import { create } from 'zustand';
import { InventoryItem } from '@/types';
import { inventoryService } from '@/api/inventory';

interface InventoryState {
  items: InventoryItem[];
  selectedItem: InventoryItem | null;
  totalCount: number;
  isLoading: boolean;
  errorMessage: string | null;

  fetchItems: (params?: any) => Promise<void>;
  fetchItemById: (id: number) => Promise<void>;
  createItem: (data: Partial<InventoryItem>) => Promise<void>;
  updateItem: (id: number, data: Partial<InventoryItem>) => Promise<void>;
  deleteItem: (id: number) => Promise<void>;
  adjustQuantity: (id: number, adjustment: number) => Promise<void>;
  clearSelected: () => void;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: [],
  selectedItem: null,
  totalCount: 0,
  isLoading: false,
  errorMessage: null,

  fetchItems: async (params) => {
    set({ isLoading: true, errorMessage: null });
    try {
      const response = await inventoryService.fetchAll(params);
      set({ 
        items: response.items, 
        totalCount: response.total,
        isLoading: false 
      });
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка завантаження'
      });
    }
  },

  fetchItemById: async (id) => {
    set({ isLoading: true, errorMessage: null });
    try {
      const item = await inventoryService.fetchById(id);
      set({ selectedItem: item, isLoading: false });
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка завантаження'
      });
    }
  },

  createItem: async (data) => {
    set({ isLoading: true, errorMessage: null });
    try {
      await inventoryService.create(data);
      set({ isLoading: false });
      await get().fetchItems();
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка створення'
      });
      throw error;
    }
  },

  updateItem: async (id, data) => {
    set({ isLoading: true, errorMessage: null });
    try {
      await inventoryService.update(id, data);
      set({ isLoading: false });
      await get().fetchItems();
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка оновлення'
      });
      throw error;
    }
  },

  deleteItem: async (id) => {
    set({ isLoading: true, errorMessage: null });
    try {
      await inventoryService.remove(id);
      set({ isLoading: false });
      await get().fetchItems();
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка видалення'
      });
      throw error;
    }
  },

  adjustQuantity: async (id, adjustment) => {
    set({ isLoading: true, errorMessage: null });
    try {
      await inventoryService.adjustQuantity(id, adjustment);
      set({ isLoading: false });
      await get().fetchItems();
    } catch (error: any) {
      set({ 
        isLoading: false, 
        errorMessage: error.response?.data?.detail || 'Помилка коригування'
      });
      throw error;
    }
  },

  clearSelected: () => set({ selectedItem: null }),
}));
