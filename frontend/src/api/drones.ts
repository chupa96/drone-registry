import { httpClient } from './client';
import { DroneRecord, PaginatedResponse } from '@/types';

export const droneService = {
  async fetchAll(params?: {
    skip?: number;
    limit?: number;
    status?: string;
    category?: string;
    unit_id?: number;
  }): Promise<PaginatedResponse<DroneRecord>> {
    const response = await httpClient.get<PaginatedResponse<DroneRecord>>('/drones/', { params });
    return response.data;
  },

  async fetchById(id: number): Promise<DroneRecord> {
    const response = await httpClient.get<DroneRecord>(`/drones/${id}`);
    return response.data;
  },

  async create(data: Partial<DroneRecord>): Promise<DroneRecord> {
    const response = await httpClient.post<DroneRecord>('/drones/', data);
    return response.data;
  },

  async update(id: number, data: Partial<DroneRecord>): Promise<DroneRecord> {
    const response = await httpClient.put<DroneRecord>(`/drones/${id}`, data);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await httpClient.delete(`/drones/${id}`);
  },

  async updateStatus(id: number, status: string): Promise<DroneRecord> {
    const response = await httpClient.patch<DroneRecord>(`/drones/${id}/status`, { status });
    return response.data;
  },

  async getHistory(id: number): Promise<any[]> {
    const response = await httpClient.get<any[]>(`/drones/${id}/history`);
    return response.data;
  },
};
