import { api } from '@/lib/api';

export type ConfigType = 'navigation' | 'branding' | 'aiModels' | 'personas' | 'markets' | 'sectionAccess';

export const configService = {
  async get(type: ConfigType) {
    return api.get<Record<string, unknown> | null>(`/api/config?type=${encodeURIComponent(type)}`);
  },

  async getAll() {
    return api.get<Record<string, unknown>[]>('/api/config');
  },

  async save(type: ConfigType, data: unknown) {
    return api.put<Record<string, unknown>>(`/api/config?type=${encodeURIComponent(type)}`, { data });
  },
};
