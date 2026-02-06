import { httpClient } from './client';
import { WriteOffRecord, PaginatedResponse } from '@/types';

export const writeoffService = {
  async fetchAll(params?: {
    skip?: number;
    limit?: number;
    status?: string;
  }): Promise<PaginatedResponse<WriteOffRecord>> {
    const response = await httpClient.get<PaginatedResponse<WriteOffRecord>>('/writeoffs/', { params });
    return response.data;
  },

  async fetchById(id: number): Promise<WriteOffRecord> {
    const response = await httpClient.get<WriteOffRecord>(`/writeoffs/${id}`);
    return response.data;
  },

  async create(data: {
    drone_id: number;
    reason: string;
    description: string;
    incident_date: string;
  }): Promise<WriteOffRecord> {
    const response = await httpClient.post<WriteOffRecord>('/writeoffs/', data);
    return response.data;
  },

  async approve(id: number): Promise<WriteOffRecord> {
    const response = await httpClient.post<WriteOffRecord>(`/writeoffs/${id}/approve`);
    return response.data;
  },

  async reject(id: number, reason: string): Promise<WriteOffRecord> {
    const response = await httpClient.post<WriteOffRecord>(`/writeoffs/${id}/reject`, { reason });
    return response.data;
  },
};
