import { api } from '@/lib/api';
import type { WorkflowEntityDoc } from '@/config/careManagementWorkflowTemplates';

export const workflowEntityService = {
  async upsertMany(documents: WorkflowEntityDoc[]) {
    if (!documents.length) return { items: [] as Record<string, unknown>[] };
    return api.post<{ items: Record<string, unknown>[] }>('/api/care-workflow-entities', { documents });
  },

  async list(filters?: {
    entityType?: string;
    module?: 'care' | 'assessment';
    memberId?: string;
    planId?: string;
    templateId?: string;
    limit?: number;
  }) {
    const params = new URLSearchParams();
    if (filters?.entityType) params.set('entityType', filters.entityType);
    if (filters?.module) params.set('module', filters.module);
    if (filters?.memberId) params.set('memberId', filters.memberId);
    if (filters?.planId) params.set('planId', filters.planId);
    if (filters?.templateId) params.set('templateId', filters.templateId);
    if (typeof filters?.limit === 'number') params.set('limit', String(filters.limit));
    const query = params.toString() ? `?${params.toString()}` : '';
    return api.get<Record<string, unknown>[]>(`/api/care-workflow-entities${query}`);
  },
};
