import { api } from '@/lib/api';

export const notesService = {
  async list(memberId?: string) {
    const params = memberId ? `?memberId=${encodeURIComponent(memberId)}` : '';
    return api.get<Record<string, unknown>[]>(`/api/notes${params}`);
  },

  async getById(id: string) {
    return api.get<Record<string, unknown>>(`/api/notes?id=${encodeURIComponent(id)}`);
  },

  async create(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/notes', data);
  },

  async update(id: string, data: Record<string, unknown>) {
    return api.put<Record<string, unknown>>(`/api/notes?id=${encodeURIComponent(id)}`, data);
  },

  async remove(id: string) {
    return api.delete<{ success: boolean }>(`/api/notes?id=${encodeURIComponent(id)}`);
  },
};
