import { httpClient } from './client';
import { TransferRequest, PaginatedResponse } from '@/types';

export const transferService = {
  async fetchAll(params?: {
    skip?: number;
    limit?: number;
    status?: string;
    unit_id?: number;
  }): Promise<PaginatedResponse<TransferRequest>> {
    const response = await httpClient.get<PaginatedResponse<TransferRequest>>('/transfers/', { params });
    return response.data;
  },

  async fetchById(id: number): Promise<TransferRequest> {
    const response = await httpClient.get<TransferRequest>(`/transfers/${id}`);
    return response.data;
  },

  async create(data: {
    drone_id: number;
    from_unit_id: number;
    to_unit_id: number;
    reason: string;
  }): Promise<TransferRequest> {
    const response = await httpClient.post<TransferRequest>('/transfers/', data);
    return response.data;
  },

  async approve(id: number): Promise<TransferRequest> {
    const response = await httpClient.post<TransferRequest>(`/transfers/${id}/approve`);
    return response.data;
  },

  async reject(id: number, reason: string): Promise<TransferRequest> {
    const response = await httpClient.post<TransferRequest>(`/transfers/${id}/reject`, { reason });
    return response.data;
  },

  async complete(id: number): Promise<TransferRequest> {
    const response = await httpClient.post<TransferRequest>(`/transfers/${id}/complete`);
    return response.data;
  },
};
