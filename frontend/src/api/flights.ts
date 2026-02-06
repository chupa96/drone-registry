import { httpClient } from './client';
import { FlightMission, PaginatedResponse } from '@/types';

export const flightService = {
  async fetchAll(params?: {
    skip?: number;
    limit?: number;
    drone_id?: number;
    status?: string;
  }): Promise<PaginatedResponse<FlightMission>> {
    const response = await httpClient.get<PaginatedResponse<FlightMission>>('/flights/', { params });
    return response.data;
  },

  async fetchById(id: number): Promise<FlightMission> {
    const response = await httpClient.get<FlightMission>(`/flights/${id}`);
    return response.data;
  },

  async create(data: Partial<FlightMission>): Promise<FlightMission> {
    const response = await httpClient.post<FlightMission>('/flights/', data);
    return response.data;
  },

  async update(id: number, data: Partial<FlightMission>): Promise<FlightMission> {
    const response = await httpClient.put<FlightMission>(`/flights/${id}`, data);
    return response.data;
  },

  async complete(id: number, data: {
    end_time: string;
    landing_location: { latitude: number; longitude: number };
  }): Promise<FlightMission> {
    const response = await httpClient.patch<FlightMission>(`/flights/${id}/complete`, data);
    return response.data;
  },
};
