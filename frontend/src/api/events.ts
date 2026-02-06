import { httpClient } from './client';
import { AuditEvent, PaginatedResponse } from '@/types';

export const eventService = {
  async fetchAll(params?: {
    skip?: number;
    limit?: number;
    entity_type?: string;
    entity_id?: number;
    user_id?: number;
    event_type?: string;
  }): Promise<PaginatedResponse<AuditEvent>> {
    const response = await httpClient.get<PaginatedResponse<AuditEvent>>('/events/', { params });
    return response.data;
  },

  async fetchById(id: number): Promise<AuditEvent> {
    const response = await httpClient.get<AuditEvent>(`/events/${id}`);
    return response.data;
  },

  async verifyChain(entityType: string, entityId: number): Promise<{ valid: boolean; message: string }> {
    const response = await httpClient.get(`/events/verify-chain`, {
      params: { entity_type: entityType, entity_id: entityId },
    });
    return response.data;
  },
};
