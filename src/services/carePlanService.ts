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
  async listGoals(carePlanId?: string) {
    const params = carePlanId ? `?carePlanId=${encodeURIComponent(carePlanId)}` : '';
    return api.get<Record<string, unknown>[]>(`/api/care-plan-goals${params}`);
  },

  async createGoal(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/care-plan-goals', data);
  },

  async updateGoal(id: string, data: Record<string, unknown>) {
    return api.put<Record<string, unknown>>(`/api/care-plan-goals?id=${encodeURIComponent(id)}`, data);
  },

  // Tasks
  async listTasks(carePlanId?: string) {
    const params = carePlanId ? `?carePlanId=${encodeURIComponent(carePlanId)}` : '';
    return api.get<Record<string, unknown>[]>(`/api/care-plan-tasks${params}`);
  },

  async createTask(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/care-plan-tasks', data);
  },

  async updateTask(id: string, data: Record<string, unknown>) {
    return api.put<Record<string, unknown>>(`/api/care-plan-tasks?id=${encodeURIComponent(id)}`, data);
  },

  // Versions
  async listVersions(planId?: string) {
    const params = planId ? `?planId=${encodeURIComponent(planId)}` : '';
    return api.get<Record<string, unknown>[]>(`/api/versions${params}`);
  },

  async createVersion(data: Record<string, unknown>) {
    return api.post<Record<string, unknown>>('/api/versions', data);
  },
};
