import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { AppUser } from '@/types';
import { authService } from '@/services/authService';
import { getToken, clearToken } from '@/lib/api';

/* ═══════════════════════════════════════════════════════════════
   AUTH CONTEXT — API-backed authentication
   JWT stored in sessionStorage via api.ts helpers.
   No localStorage usage.
   ═══════════════════════════════════════════════════════════════ */

interface AuthContextType {
  user: AppUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

/* ═══════════════════════════════════════════════════════════════
   PROVIDER
   ═══════════════════════════════════════════════════════════════ */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on mount by verifying existing JWT
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const token = getToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const profile = await authService.verify();
        if (!cancelled) {
          setUser({
            id: profile.id,
            email: profile.email,
            displayName: profile.displayName,
            role: profile.role as AppUser['role'],
            personaId: profile.personaId ?? null,
            isActive: profile.isActive,
            createdAt: profile.createdAt ?? new Date().toISOString(),
          });
        }
      } catch {
        // Token invalid or expired — clear it
        clearToken();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    restoreSession();
    return () => { cancelled = true; };
  }, []);

  /* ── Login ── */
  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await authService.login(email, password);
      // authService.login stores the JWT via setToken
      setUser({
        id: result.user.id,
        email: result.user.email,
        displayName: result.user.displayName,
        role: result.user.role as AppUser['role'],
        personaId: result.user.personaId ?? null,
        isActive: result.user.isActive,
        createdAt: result.user.createdAt ?? new Date().toISOString(),
      });
      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed. Please try again.';
      return { success: false, error: message };
    }
  }, []);

  /* ── Logout ── */
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Even if API call fails, clear local state
      clearToken();
    }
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
