import { httpClient } from './client';
import { TelemetryRecord, PaginatedResponse } from '@/types';

export const telemetryService = {
  async fetchAll(params?: {
    skip?: number;
    limit?: number;
    drone_id?: number;
    flight_id?: number;
    start_time?: string;
    end_time?: string;
  }): Promise<PaginatedResponse<TelemetryRecord>> {
    const response = await httpClient.get<PaginatedResponse<TelemetryRecord>>('/telemetry/', { params });
    return response.data;
  },

  async fetchById(id: number): Promise<TelemetryRecord> {
    const response = await httpClient.get<TelemetryRecord>(`/telemetry/${id}`);
    return response.data;
  },

  async upload(file: File, droneId: number, flightId?: number): Promise<void> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('drone_id', droneId.toString());
    if (flightId) {
      formData.append('flight_id', flightId.toString());
    }

    await httpClient.post('/telemetry/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  async create(data: Partial<TelemetryRecord>): Promise<TelemetryRecord> {
    const response = await httpClient.post<TelemetryRecord>('/telemetry/', data);
    return response.data;
  },
};
