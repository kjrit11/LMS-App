import { api } from '@/lib/api';

export const assessmentService = {
  async list(memberId?: string) {
    const params = memberId ? `?memberId=${encodeURIComponent(memberId)}` : '';
    return api.get<Record<string, unknown>[]>(`/api/assessments${params}`);
  },

  async getById(id: string) {
    return api.get<Record<string, unknown>>(`/api/assessments?id=${encodeURIComponent(id)}`);
  },

  async create(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/assessments', data);
  },

  async update(id: string, data: Record<string, unknown>) {
    return api.put<Record<string, unknown>>(`/api/assessments?id=${encodeURIComponent(id)}`, data);
  },

  async remove(id: string) {
    return api.delete<{ success: boolean }>(`/api/assessments?id=${encodeURIComponent(id)}`);
  },
};
