import { api } from '@/lib/api';
import type { UserProfile } from './authService';

export interface AuditEntry {
  id: string;
  performedBy: string;
  performedByName: string;
  role: string;
  action: string;
  entity: string;
  entityId: string;
  memberId: string | null;
  memberName: string | null;
  previousValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  device?: string | null;
  sessionId?: string | null;
  loginTime?: string | null;
  logoutTime?: string | null;
  sessionDuration?: string | null;
  sessionDurationSeconds?: number | null;
  sessionStatus?: 'active' | 'completed' | 'expired' | null;
  sessionExpiresAt?: string | null;
  timestamp: string;
}

export interface AuditLogResponse {
  total: number;
  page: number;
  pageSize: number;
  items: AuditEntry[];
  // Backward compatibility with older API responses
  offset?: number;
  limit?: number;
  results?: AuditEntry[];
}

export interface AuditFilters {
  startDate?: string;
  endDate?: string;
  user?: string;
  action?: string;
  entity?: string;
  memberId?: string;
  sessionStatus?: string;
  page?: number;
  pageSize?: number;
  // Backward compatibility for existing callers
  performedBy?: string;
  limit?: number;
  offset?: number;
}

function buildAuditParams(filters: AuditFilters): string {
  const params = new URLSearchParams();
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);
  if (filters.user) params.set('user', filters.user);
  else if (filters.performedBy) params.set('user', filters.performedBy);
  if (filters.action) params.set('action', filters.action);
  if (filters.entity) params.set('entity', filters.entity);
  if (filters.memberId) params.set('memberId', filters.memberId);
  if (filters.sessionStatus) params.set('sessionStatus', filters.sessionStatus);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.pageSize) params.set('pageSize', String(filters.pageSize));
  else if (filters.limit) params.set('pageSize', String(filters.limit));
  if (filters.offset && !filters.page) params.set('offset', String(filters.offset));
  const str = params.toString();
  return str ? `?${str}` : '';
}

export const adminService = {
  // User Management
  async listUsers(): Promise<UserProfile[]> {
    return api.get<UserProfile[]>('/api/useradmin');
  },

  async getUser(id: string): Promise<UserProfile> {
    return api.get<UserProfile>(`/api/useradmin?id=${encodeURIComponent(id)}`);
  },

  async createUser(data: { email: string; password: string; displayName: string; role?: string; personaId?: string }): Promise<UserProfile> {
    return api.post<UserProfile>('/api/useradmin', data);
  },

  async updateUser(id: string, data: Record<string, unknown>): Promise<UserProfile> {
    return api.put<UserProfile>(`/api/useradmin?id=${encodeURIComponent(id)}`, data);
  },

  async updateUserPassword(id: string, password: string): Promise<UserProfile> {
    return api.put<UserProfile>(`/api/useradmin?id=${encodeURIComponent(id)}`, { password });
  },

  async deactivateUser(id: string): Promise<UserProfile> {
    return api.put<UserProfile>(`/api/useradmin?id=${encodeURIComponent(id)}`, { isActive: false });
  },

  async reactivateUser(id: string): Promise<UserProfile> {
    return api.put<UserProfile>(`/api/useradmin?id=${encodeURIComponent(id)}`, { isActive: true });
  },

  async deleteUser(id: string): Promise<void> {
    return api.delete<void>(`/api/useradmin?id=${encodeURIComponent(id)}`);
  },

  // Audit Log
  async getAuditLog(filters: AuditFilters = {}): Promise<AuditLogResponse> {
    return api.get<AuditLogResponse>(`/api/auditlog${buildAuditParams(filters)}`);
  },

  async exportAuditCsv(filters: AuditFilters = {}): Promise<Blob> {
    return api.blob(`/api/auditlog/export${buildAuditParams(filters)}`);
  },
};
