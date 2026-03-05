import { api } from '@/lib/api';

export const referralService = {
  async list(memberId?: string) {
    const params = memberId ? `?memberId=${encodeURIComponent(memberId)}` : '';
    return api.get<Record<string, unknown>[]>(`/api/referrals${params}`);
  },

  async getById(id: string) {
    return api.get<Record<string, unknown>>(`/api/referrals?id=${encodeURIComponent(id)}`);
  },

  async create(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/referrals', data);
  },

  async update(id: string, data: Record<string, unknown>) {
    return api.put<Record<string, unknown>>(`/api/referrals?id=${encodeURIComponent(id)}`, data);
  },

  async remove(id: string) {
    return api.delete<{ success: boolean }>(`/api/referrals?id=${encodeURIComponent(id)}`);
  },
};
