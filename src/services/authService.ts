import { api, setToken, clearToken } from '@/lib/api';

export interface LoginResponse {
  token: string;
  user: UserProfile;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName?: string;
  displayName: string;
  role: string;
  personaId: string | null;
  isActive?: boolean;
  createdAt?: string;
  passwordStatus?: 'set' | 'not_set';
}

export interface RegisterData {
  email: string;
  password: string;
  displayName: string;
  role?: string;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const result = await api.post<LoginResponse>('/api/auth/login', { email, password });
    setToken(result.token);
    return result;
  },

  async register(data: RegisterData): Promise<UserProfile> {
    return api.post<UserProfile>('/api/register', data);
  },

  async logout(): Promise<void> {
    try {
      await api.post<{ success: boolean }>('/api/auth/logout', {});
    } finally {
      clearToken();
    }
  },

  async verify(): Promise<UserProfile> {
    return api.get<UserProfile>('/api/verify');
  },
};
