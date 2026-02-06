import { httpClient } from './client';
import { InventoryItem, PaginatedResponse } from '@/types';

export const inventoryService = {
  async fetchAll(params?: {
    skip?: number;
    limit?: number;
    unit_id?: number;
    item_type?: string;
  }): Promise<PaginatedResponse<InventoryItem>> {
    const response = await httpClient.get<PaginatedResponse<InventoryItem>>('/inventory/', { params });
    return response.data;
  },

  async fetchById(id: number): Promise<InventoryItem> {
    const response = await httpClient.get<InventoryItem>(`/inventory/${id}`);
    return response.data;
  },

  async create(data: Partial<InventoryItem>): Promise<InventoryItem> {
    const response = await httpClient.post<InventoryItem>('/inventory/', data);
    return response.data;
  },

  async update(id: number, data: Partial<InventoryItem>): Promise<InventoryItem> {
    const response = await httpClient.put<InventoryItem>(`/inventory/${id}`, data);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await httpClient.delete(`/inventory/${id}`);
  },

  async adjustQuantity(id: number, adjustment: number): Promise<InventoryItem> {
    const response = await httpClient.patch<InventoryItem>(`/inventory/${id}/adjust`, { adjustment });
    return response.data;
  },
};
