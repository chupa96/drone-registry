import { httpClient } from './client';
import { MapHeatmapData } from '@/types';

export const geoService = {
  async getHeatmapData(params?: {
    start_date?: string;
    end_date?: string;
    category?: string;
  }): Promise<MapHeatmapData[]> {
    const response = await httpClient.get<MapHeatmapData[]>('/geo/heatmap', { params });
    return response.data;
  },

  async getActivePositions(): Promise<any[]> {
    const response = await httpClient.get('/geo/active-positions');
    return response.data;
  },

  async getFlightPath(flightId: number): Promise<any[]> {
    const response = await httpClient.get(`/geo/flight-path/${flightId}`);
    return response.data;
  },
};
