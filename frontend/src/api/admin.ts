import { httpClient } from './client';
import { FeatureToggle, WorkflowDefinition, MilitaryUnit, UserProfile } from '@/types';

export const adminService = {
  async getFeatureFlags(): Promise<FeatureToggle[]> {
    const response = await httpClient.get<FeatureToggle[]>('/admin/feature-flags');
    return response.data;
  },

  async toggleFeature(id: number, enabled: boolean): Promise<FeatureToggle> {
    const response = await httpClient.patch<FeatureToggle>(`/admin/feature-flags/${id}`, { is_enabled: enabled });
    return response.data;
  },

  async getWorkflows(): Promise<WorkflowDefinition[]> {
    const response = await httpClient.get<WorkflowDefinition[]>('/admin/workflows');
    return response.data;
  },

  async createWorkflow(data: Partial<WorkflowDefinition>): Promise<WorkflowDefinition> {
    const response = await httpClient.post<WorkflowDefinition>('/admin/workflows', data);
    return response.data;
  },

  async updateWorkflow(id: number, data: Partial<WorkflowDefinition>): Promise<WorkflowDefinition> {
    const response = await httpClient.put<WorkflowDefinition>(`/admin/workflows/${id}`, data);
    return response.data;
  },

  async getUnits(): Promise<MilitaryUnit[]> {
    const response = await httpClient.get<MilitaryUnit[]>('/units/');
    return response.data;
  },

  async createUnit(data: Partial<MilitaryUnit>): Promise<MilitaryUnit> {
    const response = await httpClient.post<MilitaryUnit>('/units/', data);
    return response.data;
  },

  async getUsers(): Promise<UserProfile[]> {
    const response = await httpClient.get<UserProfile[]>('/users/');
    return response.data;
  },

  async createUser(data: Partial<UserProfile> & { password: string }): Promise<UserProfile> {
    const response = await httpClient.post<UserProfile>('/users/', data);
    return response.data;
  },

  async updateUser(id: number, data: Partial<UserProfile>): Promise<UserProfile> {
    const response = await httpClient.put<UserProfile>(`/users/${id}`, data);
    return response.data;
  },
};
