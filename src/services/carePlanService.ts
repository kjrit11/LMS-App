import { api } from '@/lib/api';

export const carePlanService = {
  // Care Plans
  async list(memberId?: string) {
    const params = memberId ? `?memberId=${encodeURIComponent(memberId)}` : '';
    return api.get<Record<string, unknown>[]>(`/api/careplans${params}`);
  },

  async getById(id: string) {
    return api.get<Record<string, unknown>>(`/api/careplans?id=${encodeURIComponent(id)}`);
  },

  async create(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/careplans', data);
  },

  async update(id: string, data: Record<string, unknown>) {
    return api.put<Record<string, unknown>>(`/api/careplans?id=${encodeURIComponent(id)}`, data);
  },

  async remove(id: string) {
    return api.delete<{ success: boolean }>(`/api/careplans?id=${encodeURIComponent(id)}`);
  },

  // Goals
  async listGoals(carePlanId: string) {
    return api.get<Record<string, unknown>[]>(`/api/care-plan-goals?carePlanId=${encodeURIComponent(carePlanId)}`);
  },

  async createGoal(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/care-plan-goals', data);
  },

  async updateGoal(id: string, data: Record<string, unknown>) {
    return api.put<Record<string, unknown>>(`/api/care-plan-goals?id=${encodeURIComponent(id)}`, data);
  },

  // Tasks
  async listTasks(carePlanId: string) {
    return api.get<Record<string, unknown>[]>(`/api/care-plan-tasks?carePlanId=${encodeURIComponent(carePlanId)}`);
  },

  async createTask(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/care-plan-tasks', data);
  },

  async updateTask(id: string, data: Record<string, unknown>) {
    return api.put<Record<string, unknown>>(`/api/care-plan-tasks?id=${encodeURIComponent(id)}`, data);
  },

  // Versions
  async listVersions(planId: string) {
    return api.get<Record<string, unknown>[]>(`/api/versions?planId=${encodeURIComponent(planId)}`);
  },

  async createVersion(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/versions', data);
  },
};
