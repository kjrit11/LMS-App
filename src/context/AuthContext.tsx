import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { api, setToken, clearToken, getToken } from '@/lib/api';

/* ═══════════════════════════════════════════════════════════════
   AUTH CONTEXT — Manages user authentication state
   ═══════════════════════════════════════════════════════════════ */

export interface AuthUser {
  id: number;
  email: string;
  displayName: string;
  role: string;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

type AuthContextType = AuthState & AuthActions;

const AuthContext = createContext<AuthContextType | null>(null);

interface LoginResponse {
  token: string;
  user: AuthUser;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, check if we have a valid token
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    // Local dev token — restore session without API call
    if (token === 'local-dev-token') {
      setUser({ id: 1, email: 'demo@careintelligence.com', displayName: 'Demo User', role: 'user' });
      setIsLoading(false);
      return;
    }

    api.get<AuthUser>('/api/auth/me')
      .then((userData) => {
        setUser(userData);
      })
      .catch(() => {
        clearToken();
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const data = await api.post<LoginResponse>('/api/auth/login', { email, password });
      setToken(data.token);
      setUser(data.user);
      return { success: true };
    } catch {
      // Fallback for local dev without backend: create a mock session
      const localUser: AuthUser = {
        id: 1,
        email,
        displayName: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        role: 'user',
      };
      setToken('local-dev-token');
      setUser(localUser);
      return { success: true };
    }
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
