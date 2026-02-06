import { httpClient } from './client';
import { StatisticsOverview, RiskAnalysis } from '@/types';

export const analyticsService = {
  async getStatistics(): Promise<StatisticsOverview> {
    const response = await httpClient.get<StatisticsOverview>('/analytics/statistics');
    return response.data;
  },

  async getRiskAnalysis(droneId: number): Promise<RiskAnalysis> {
    const response = await httpClient.get<RiskAnalysis>(`/analytics/risk/${droneId}`);
    return response.data;
  },

  async getFlightTrends(params?: { period?: string }): Promise<any> {
    const response = await httpClient.get('/analytics/flight-trends', { params });
    return response.data;
  },

  async getMaintenanceSchedule(): Promise<any[]> {
    const response = await httpClient.get('/analytics/maintenance-schedule');
    return response.data;
  },

  async getUtilizationReport(unitId?: number): Promise<any> {
    const response = await httpClient.get('/analytics/utilization', { params: { unit_id: unitId } });
    return response.data;
  },
};
