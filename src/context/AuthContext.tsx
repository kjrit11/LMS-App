import { createContext, useContext, useCallback, type ReactNode } from 'react';

/* ═══════════════════════════════════════════════════════════════
   AUTH CONTEXT — Stub (no backend in demo mode)
   Provides a no-op auth context so components that reference
   useAuth() continue to compile without making API calls.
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const login = useCallback(async (_email: string, _password: string): Promise<{ success: boolean; error?: string }> => {
    // No backend — always fail gracefully
    return { success: false, error: 'Backend not available in demo mode' };
  }, []);

  const logout = useCallback(() => { /* no-op */ }, []);

  const value: AuthContextType = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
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
