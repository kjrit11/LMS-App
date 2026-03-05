import { api } from '@/lib/api';

export const careGapService = {
  async list(memberId?: string) {
    const params = memberId ? `?memberId=${encodeURIComponent(memberId)}` : '';
    return api.get<Record<string, unknown>[]>(`/api/caregaps${params}`);
  },

  async getById(id: string) {
    return api.get<Record<string, unknown>>(`/api/caregaps?id=${encodeURIComponent(id)}`);
  },

  async create(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/caregaps', data);
  },

  async update(id: string, data: Record<string, unknown>) {
    return api.put<Record<string, unknown>>(`/api/caregaps?id=${encodeURIComponent(id)}`, data);
  },

  async remove(id: string) {
    return api.delete<{ success: boolean }>(`/api/caregaps?id=${encodeURIComponent(id)}`);
  },
};
